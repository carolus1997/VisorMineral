// Escenas de cristalografía: crecimiento por bloques y sistemas cristalinos.
import * as THREE from 'three';
import { ConvexGeometry } from 'three/addons/geometries/ConvexGeometry.js';
import { materialBloque } from './crecimiento.js';
import { brillo, cajaCelda } from './visor.js';

// ---------- Crecimiento ----------
const VECINOS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const MODOS = {
  despacio: { radio: 6, ritmo: 260, semillas: [[0, 0, 0]] },
  tolva: { radio: 10, ritmo: 420, semillas: [[0, 0, 0]] },
  deprisa: { radio: 11, ritmo: 110, semillas: [[0, 0, 0]] },
  juntos: { radio: 7, ritmo: 420, semillas: [[-5, -4, -3], [4, -5, 4], [5, 3, -4], [-3, 5, 3], [0, 0, 6], [-6, 2, -6], [6, -2, 0], [1, 6, -5], [-5, -2, 5]] },
};
const TONOS = ['#54cfd7', '#e07cc9', '#e1ce81', '#8ee283', '#af90e5', '#e0a67c', '#8bb1e4', '#e28391', '#7ce0c5'];

// Con prisa crecen las puntas: tronco en los 6 ejes, ramas laterales y ramitas (dendrita cúbica).
const enRama = (p, R) => {
  const [x, y, z] = p.map(Math.abs).sort((a, b) => b - a);
  if (!y) return true;
  if (!z) return x % 2 === 0 && y <= (R - x) * 0.75;
  return x % 2 === 0 && y % 2 === 0 && z <= Math.min(2, (R - x) * 0.3);
};

// En tolva, las aristas crecen y el centro de cada cara se queda atrás: pirámides huecas con escalones.
const enTolva = (p) => {
  const [x, y] = p.map(Math.abs).sort((a, b) => b - a);
  return x <= 2 || y >= (x - 2) * 0.95 - 0.5;
};

/** Bloquecitos que se van pegando. alCambiar({ avance, texto, fin }) informa del avance. */
export function crecer(visor, modo, alCambiar) {
  visor.limpiar();
  const { radio: R, ritmo, semillas } = MODOS[modo];
  const lado = 2 * R + 1, total = lado ** 3;
  const mascara = { deprisa: enRama, tolva: enTolva }[modo];
  let meta = total;
  if (mascara) {
    meta = 0;
    for (let x = -R; x <= R; x++) for (let y = -R; y <= R; y++) for (let z = -R; z <= R; z++) meta += mascara([x, y, z], R);
  }
  const clave = (p) => (p[0] + R) * lado * lado + (p[1] + R) * lado + p[2] + R;
  const ocupado = new Int8Array(lado ** 3).fill(-1);
  // Cada cristal lleva su cuenta de sitios libres, ordenados según cuántos vecinos suyos tocan.
  const contactos = semillas.map(() => new Uint8Array(lado ** 3));
  const cubetas = semillas.map(() => Array.from({ length: 7 }, () => []));
  const e = 7 / lado;

  const mat = materialBloque();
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
      color.set(TONOS[[0, 4, 1][Math.floor(capa / (modo === 'despacio' ? 2 : 4)) % 3]]);
    }
    malla.setColorAt(malla.count++, color);
    for (const d of VECINOS) {
      const q = [p[0] + d[0], p[1] + d[1], p[2] + d[2]];
      if (q.some((v) => Math.abs(v) > R) || (mascara && !mascara(q, R))) continue;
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
    alCambiar?.({ avance: malla.count / meta, texto: `${malla.count} bloquecitos`, fin });
  });
  visor.encuadrar(5);
}

// ---------- Sistemas cristalinos ----------
const COLOR_LADO = ['#54cfd7', '#e07cc9', '#e1ce81'];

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
  g.add(new THREE.Mesh(new ConvexGeometry(esquinas), new THREE.MeshBasicMaterial({ color: '#9276df', transparent: true, opacity: 0.16, depthWrite: false })));
  // Las celdas vecinas, en tenue: así se rellena el espacio sin huecos.
  const v = ejes.map((e) => e.toArray());
  if (id === 'hexagonal') {
    for (const giro of [120, 240]) {
      const otra = cajaCelda(v, s, '#94a7e6');
      otra.rotation.y = (giro * Math.PI) / 180;
      otra.material.opacity = 0.55;
      g.add(otra);
    }
  } else {
    for (const q of [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0], [0, -1, 0]]) {
      const otra = cajaCelda(v, s, '#94a7e6');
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
