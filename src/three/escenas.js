// Escenas de cristalografía: crecimiento, sistemas cristalinos y maclas.
import * as THREE from 'three';
import { ConvexGeometry } from 'three/addons/geometries/ConvexGeometry.js';
import { formaDe, piedra, prisma, piritoedro, cubo } from './formas.js';
import { brillo, cajaCelda } from './visor.js';

// ---------- Crecimiento ----------
const VECINOS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const MODOS = {
  despacio: { radio: 6, ritmo: 260, semillas: [[0, 0, 0]] },
  deprisa: { radio: 11, ritmo: 110, semillas: [[0, 0, 0]] },
  juntos: { radio: 7, ritmo: 420, semillas: [[-5, -4, -3], [4, -5, 4], [5, 3, -4], [-3, 5, 3], [0, 0, 6], [-6, 2, -6], [6, -2, 0], [1, 6, -5], [-5, -2, 5]] },
};
const TONOS = ['#00f0ff', '#ff5ad9', '#ffe066', '#7cff6b', '#b388ff', '#ff9f5a', '#7db4ff', '#ff6b81', '#5affd2'];

// Con prisa crecen las puntas: tronco en los 6 ejes, ramas laterales y ramitas (dendrita cúbica).
const enRama = (p, R) => {
  const [x, y, z] = p.map(Math.abs).sort((a, b) => b - a);
  if (!y) return true;
  if (!z) return x % 2 === 0 && y <= (R - x) * 0.75;
  return x % 2 === 0 && y % 2 === 0 && z <= Math.min(2, (R - x) * 0.3);
};

/** Bloquecitos que se van pegando. alCambiar(puestos, total, fin) informa del avance. */
export function crecer(visor, modo, alCambiar) {
  visor.limpiar();
  const { radio: R, ritmo, semillas } = MODOS[modo];
  const lado = 2 * R + 1, total = lado ** 3;
  let meta = total;
  if (modo === 'deprisa') {
    meta = 0;
    for (let x = -R; x <= R; x++) for (let y = -R; y <= R; y++) for (let z = -R; z <= R; z++) meta += enRama([x, y, z], R);
  }
  const clave = (p) => (p[0] + R) * lado * lado + (p[1] + R) * lado + p[2] + R;
  const ocupado = new Int8Array(lado ** 3).fill(-1);
  // Cada cristal lleva su cuenta de sitios libres, ordenados según cuántos vecinos suyos tocan.
  const contactos = semillas.map(() => new Uint8Array(lado ** 3));
  const cubetas = semillas.map(() => Array.from({ length: 7 }, () => []));
  const e = 7 / lado;

  const mat = new THREE.MeshStandardMaterial({ roughness: 0.75 });
  // Cada bloque brilla un poco con su propio color, para que no haya caras negras.
  mat.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * 0.4;');
  };
  const malla = new THREE.InstancedMesh(new THREE.BoxGeometry(0.93, 0.93, 0.93), mat, total);
  malla.count = 0;
  malla.frustumCulled = false;
  const m = new THREE.Matrix4(), color = new THREE.Color();
  visor.grupo.add(malla);

  function poner(p, dueno) {
    ocupado[clave(p)] = dueno;
    malla.setMatrixAt(malla.count, m.makeScale(e, e, e).setPosition(p[0] * e, p[1] * e, p[2] * e));
    if (modo === 'juntos') color.set(TONOS[dueno]);
    else {
      // Anillos de color: como los de un árbol, cuentan qué capa creció antes.
      const capa = Math.max(...p.map(Math.abs));
      color.set(TONOS[[0, 4, 1][Math.floor(capa / (modo === 'deprisa' ? 4 : 2)) % 3]]);
    }
    malla.setColorAt(malla.count++, color);
    for (const d of VECINOS) {
      const q = [p[0] + d[0], p[1] + d[1], p[2] + d[2]];
      if (q.some((v) => Math.abs(v) > R) || (modo === 'deprisa' && !enRama(q, R))) continue;
      const k = clave(q);
      if (ocupado[k] < 0) cubetas[dueno][++contactos[dueno][k]].push([q, dueno]);
    }
  }
  semillas.forEach((s, i) => poner(s, i));

  const sacar = (quien, n) => {
    // Saca un sitio al azar de la cubeta, descartando los que ya no valen.
    const c = cubetas[quien][n];
    while (c.length) {
      const i = Math.floor(Math.random() * c.length), s = c[i];
      c[i] = c[c.length - 1];
      c.pop();
      const k = clave(s[0]);
      if (ocupado[k] < 0 && contactos[quien][k] === n) return s;
    }
    return null;
  };
  function siguiente() {
    // Todos los cristales crecen a la vez: se reparten los turnos al azar.
    const turno = Math.floor(Math.random() * semillas.length);
    for (let i = 0; i < semillas.length; i++) {
      const quien = (turno + i) % semillas.length;
      // Con prisa se pega en cualquier sitio; con calma busca el rincón con más vecinos: caras planas.
      const orden = modo === 'deprisa' ? [1, 2, 3, 4, 5, 6] : [6, 5, 4, 3, 2, 1];
      for (const n of orden) {
        const s = sacar(quien, n);
        if (s) return s;
      }
    }
    return null;
  }

  let deuda = 0, fin = false;
  visor.actualizadores.push((dt) => {
    if (fin) return;
    // Empieza despacio para que se vean llegar los primeros bloques.
    deuda += dt * Math.min(ritmo, 12 + malla.count * 0.9);
    while (deuda >= 1) {
      deuda--;
      const s = malla.count < total ? siguiente() : null;
      if (!s) { fin = true; break; }
      poner(s[0], s[1]);
    }
    malla.instanceMatrix.needsUpdate = true;
    if (malla.instanceColor) malla.instanceColor.needsUpdate = true;
    alCambiar?.(malla.count, meta, fin);
  });
  visor.encuadrar(5);
}

// ---------- Sistemas cristalinos ----------
const COLOR_LADO = ['#00f0ff', '#ff5ad9', '#ffe066'];

export function mostrarSistema(visor, { id, lados: [a, b, c], angulos }) {
  visor.limpiar();
  const [al, be, ga] = angulos.map((g) => (g * Math.PI) / 180);
  // Vectores de la celda: a hacia la derecha, b hacia el fondo y c hacia arriba.
  const cy = (Math.cos(al) - Math.cos(be) * Math.cos(ga)) / Math.sin(ga);
  const va = new THREE.Vector3(a, 0, 0);
  const vb = new THREE.Vector3(b * Math.cos(ga), 0, -b * Math.sin(ga));
  const vc = new THREE.Vector3(c * Math.cos(be), c * Math.sqrt(1 - Math.cos(be) ** 2 - cy ** 2), -c * cy);
  const ejes = [va, vb, vc];
  const s = 2.6;
  const g = new THREE.Group();
  const punto = (i, j, k) => new THREE.Vector3().addScaledVector(va, i).addScaledVector(vb, j).addScaledVector(vc, k).multiplyScalar(s);

  const bola = new THREE.SphereGeometry(0.15, 20, 14), matBola = brillo('#ffffff', 0.4);
  // Lados que miden lo mismo llevan el mismo color.
  const colores = [a, b, c].map((l, i, t) => COLOR_LADO[t.indexOf(l)]);
  const arriba = new THREE.Vector3(0, 1, 0);
  const mats = colores.map((col) => brillo(col, 0.6));
  for (const i of [0, 1]) for (const j of [0, 1]) {
    for (const k of [0, 1]) { const m = new THREE.Mesh(bola, matBola); m.position.copy(punto(i, j, k)); g.add(m); }
    [[0, i, j], [i, 0, j], [i, j, 0]].forEach((q, eje) => {
      const largo = ejes[eje].length() * s;
      const palo = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, largo, 10), mats[eje]);
      palo.quaternion.setFromUnitVectors(arriba, ejes[eje].clone().normalize());
      palo.position.copy(punto(...q)).addScaledVector(ejes[eje], s / 2);
      g.add(palo);
    });
  }
  const esquinas = [];
  for (const i of [0, 1]) for (const j of [0, 1]) for (const k of [0, 1]) esquinas.push(punto(i, j, k));
  g.add(new THREE.Mesh(new ConvexGeometry(esquinas), new THREE.MeshBasicMaterial({ color: '#7c4dff', transparent: true, opacity: 0.16, depthWrite: false })));
  // Las celdas vecinas, en tenue: así se rellena el espacio sin huecos.
  const v = ejes.map((e) => e.toArray());
  if (id === 'hexagonal') {
    for (const giro of [120, 240]) {
      const otra = cajaCelda(v, s, '#9db4ff');
      otra.rotation.y = (giro * Math.PI) / 180;
      otra.material.opacity = 0.55;
      g.add(otra);
    }
  } else {
    for (const q of [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0], [0, -1, 0]]) {
      const otra = cajaCelda(v, s, '#9db4ff');
      otra.position.copy(punto(...q));
      otra.material.opacity = 0.16;
      g.add(otra);
    }
  }
  const centro = id === 'hexagonal' ? punto(0, 0, 0.5) : punto(0.5, 0.5, 0.5);
  g.position.copy(centro).negate();
  visor.grupo.add(g);
  visor.encuadrar(Math.max(...esquinas.map((p) => p.distanceTo(centro))) + 0.9);
}

// ---------- Maclas ----------
const V = (x, y, z) => new THREE.Vector3(x, y, z);

/** Devuelve girar(f): f = 0 es un solo cristal y f = 1 la macla completa. */
export function mostrarMacla(visor, { id, color, color2, grados }) {
  visor.limpiar();
  const casos = {
    pirita: () => [formaDe(piritoedro(), 2.6), null, V(0, 1, 0)],
    fluorita: () => [formaDe(cubo(), 2.6), null, V(1, 1, 1).normalize()],
    estaurolita: () => {
      const g = formaDe(prisma(6, 0.42, 1.25, 0.001).map((p) => V(p.x, p.y, p.z * 0.8)), 2.8);
      return [g, null, V(0, 0, 1)];
    },
    yeso: () => {
      // Una sola lámina inclinada, cortada por el plano de macla (x = 0).
      const media = (x0, x1) => new ConvexGeometry([x0, x1].flatMap((x) => [-0.28, 0.28].flatMap((z) => [V(x, 2.1 + 1.1 * x, z), V(x, -2.1 + 1.1 * x, z)])));
      return [media(-0.95, 0), media(0, 0.95), V(1, 0, 0)];
    },
    cuarzo: () => {
      const g = new ConvexGeometry(prisma(6, 0.75, 1.15, 0.75).map((p) => V(p.x, p.y, p.z * 0.6)));
      g.translate(0, 1.35, 0);
      return [g, null, V(0, 0, 1)];
    },
  };
  const [g1, g2, eje] = casos[id]();
  const A = piedra(g1, color, 0.92), B = piedra(g2 || g1.clone(), color2, 0.92);
  for (const x of [A, B]) {
    // Casi opacas, para ver bien por dónde se cortan.
    Object.assign(x.userData.cara, { depthWrite: true, side: THREE.FrontSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
  }
  if (!g2) B.scale.setScalar(0.997);
  const g = new THREE.Group();
  g.add(A, B);
  // El eje de giro, para que se vea alrededor de qué se gira.
  const linea = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([eje.clone().multiplyScalar(-4), eje.clone().multiplyScalar(4)]),
    new THREE.LineDashedMaterial({ color: '#ff00e5', dashSize: 0.2, gapSize: 0.14 }),
  );
  linea.computeLineDistances();
  g.add(linea);
  visor.grupo.add(g);
  visor.encuadrar(id === 'cuarzo' ? 2.7 : 3.1);

  const angulo = (grados * Math.PI) / 180;
  return (f) => {
    B.quaternion.setFromAxisAngle(eje, angulo * f);
    if (id === 'cuarzo') {
      g.rotation.z = (-angulo * f) / 2; // la V queda derecha
      g.position.y = -1.5;
    }
  };
}
