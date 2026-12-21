// Más maneras de crecer: espiral, copo de nieve y carrera de caras.
import * as THREE from 'three';
import { V, caras, poliedro } from './poliedro.js';

/** Material de cristal pulido que brilla un poco con el color de cada pieza. */
export function materialBloque(opciones = {}) {
  // Cristal pulido: barniz brillante que refleja la habitación (ver ambiente() en cristal3d.js).
  const mat = new THREE.MeshPhysicalMaterial({ roughness: 0.16, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.06, ior: 1.55, specularIntensity: 1, ...opciones, ...(opciones.roughness !== undefined ? { roughness: Math.min(opciones.roughness, 0.2) } : {}) });
  mat.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * 0.2;');
  };
  return mat;
}

// ---------- Escalera de caracol (dislocación helicoidal) ----------
export function crecerEspiral(visor, alCambiar) {
  visor.limpiar();
  const R = 22, lado = 2 * R + 1, e = 6.4 / lado, escalon = 0.2, vueltas = 9, ancho = 4.4;
  const malla = new THREE.InstancedMesh(new THREE.BoxGeometry(0.96, 1, 0.96), materialBloque(), lado * lado);
  malla.frustumCulled = false;
  visor.grupo.add(malla);
  const m = new THREE.Matrix4(), c = new THREE.Color();
  const base = 0.5;
  let t = 0, fin = false;
  function pintar() {
    let i = 0;
    for (let x = -R; x <= R; x++) for (let z = -R; z <= R; z++, i++) {
      // El escalón gira alrededor del centro y nunca se acaba.
      const r = Math.max(Math.abs(x), Math.abs(z)), a = Math.atan2(z, x) / (2 * Math.PI) + 0.5;
      const piso = Math.max(0, Math.floor(t - r / ancho + a));
      const alto = base + piso * escalon;
      malla.setMatrixAt(i, m.makeScale(e, alto, e).setPosition(x * e, alto / 2 - 1.3, z * e));
      malla.setColorAt(i, c.setHSL((0.5 + piso * 0.075) % 1, 0.9, 0.55));
    }
    malla.instanceMatrix.needsUpdate = malla.instanceColor.needsUpdate = true;
  }
  pintar();
  visor.actualizadores.push((dt) => {
    if (fin) return;
    t = Math.min(t + dt * 0.75, vueltas);
    fin = t === vueltas;
    pintar();
    alCambiar?.({ avance: t / vueltas, texto: `${Math.floor(t)} vueltas de escalera`, fin });
  });
  visor.camara.position.set(5, 7, 8);
  visor.encuadrar(4.3);
}

// ---------- Copo de nieve (autómata de Reiter) ----------
export const COPOS = {
  placa: { beta: 0.3, gamma: 0.12 },
  estrella: { beta: 0.5, gamma: 0.01 },
  helecho: { beta: 0.7, gamma: 0.0005 },
};
const SEIS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, -1], [-1, 1]];

/** Simula vapor de agua que se difunde y se congela en una red hexagonal. */
export function simularCopo({ beta, gamma }, R = 48) {
  const W = 2 * R + 3, celdas = [], id = (q, r) => (q + R + 1) * W + r + R + 1;
  const agua = new Float64Array(W * W).fill(beta), hielo = new Uint8Array(W * W), junto = new Uint8Array(W * W);
  const vecinos = SEIS.map(([q, r]) => q * W + r);
  for (let q = -R; q <= R; q++) for (let r = -R; r <= R; r++) if (Math.abs(q + r) <= R) celdas.push([q, r, id(q, r)]);
  const libre = new Float64Array(W * W).fill(beta);
  let tope = 0;
  const congelar = (q, r, i, lista) => {
    hielo[i] = 1;
    junto[i] = 1;
    for (const v of vecinos) junto[i + v] = 1;
    tope = Math.max(tope, Math.abs(q), Math.abs(r), Math.abs(q + r));
    lista.push([q, r]);
  };
  const primeros = [];
  agua[id(0, 0)] = 1;
  congelar(0, 0, id(0, 0), primeros);
  return {
    R,
    primeros,
    get radio() { return tope; },
    /** Un paso de tiempo; devuelve las celdas recién congeladas. */
    paso() {
      for (const [, , i] of celdas) libre[i] = junto[i] ? 0 : agua[i]; // junto al hielo el agua ya no se mueve
      const nuevas = [], candidatas = [];
      for (const [q, r, i] of celdas) {
        let suma = 0;
        for (const v of vecinos) suma += libre[i + v];
        const difuso = libre[i] + 0.5 * (suma / 6 - libre[i]);
        agua[i] = difuso + (junto[i] ? agua[i] + gamma : 0);
        if (!hielo[i] && agua[i] >= 1) candidatas.push([q, r, i]);
      }
      for (const [q, r, i] of candidatas) congelar(q, r, i, nuevas);
      return nuevas;
    },
  };
}

export function crecerCopo(visor, tipo, alCambiar) {
  visor.limpiar();
  // Un poquito de azar en la nube: no hay dos copos iguales.
  const p = COPOS[tipo], azar = (x) => x * (0.94 + Math.random() * 0.12);
  const sim = simularCopo({ beta: Math.min(0.97, azar(p.beta)), gamma: azar(p.gamma) });
  const e = 3.6 / sim.R;
  const forma = new THREE.CylinderGeometry(0.585, 0.585, 1, 6);
  const total = 3 * sim.R * (sim.R + 1) + 1;
  const malla = new THREE.InstancedMesh(forma, materialBloque({ roughness: 0.35 }), total);
  malla.count = 0;
  malla.frustumCulled = false;
  const copo = new THREE.Group();
  copo.rotation.x = Math.PI / 2.4;
  copo.add(malla);
  visor.grupo.add(copo);
  const m = new THREE.Matrix4(), c = new THREE.Color();
  const poner = (lista) => {
    for (const [q, r] of lista) {
      const d = Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r)) / sim.R;
      malla.setMatrixAt(malla.count, m.makeScale(e, 0.16 * (1.25 - d), e).setPosition(Math.sqrt(3) * e * (q + r / 2) * 0.5774 * 1.0, 0, 1.5 * e * r * 0.5774));
      malla.setColorAt(malla.count++, c.setHSL(0.52 + 0.14 * d, 0.85, 0.72 - 0.2 * d));
    }
  };
  poner(sim.primeros);
  let fin = false, pasos = 0, t = 0;
  visor.actualizadores.push((dt) => {
    if (fin) return;
    t += dt;
    if (sim.radio / (sim.R - 2) > t / 7) return; // unos 7 segundos, para verlo crecer
    const limite = performance.now() + 7; // ms de cálculo por fotograma
    const antes = malla.count;
    do { poner(sim.paso()); pasos++; } while (malla.count === antes && pasos <= 12000 && performance.now() < limite);
    fin = sim.radio >= sim.R - 2 || pasos > 12000;
    malla.instanceMatrix.needsUpdate = true;
    if (malla.instanceColor) malla.instanceColor.needsUpdate = true;
    alCambiar?.({ avance: sim.radio / (sim.R - 2), texto: `${malla.count} trocitos de hielo`, fin });
  });
  visor.camara.position.set(0, 0, 10);
  visor.encuadrar(3.7);
}

// ---------- Carrera de caras ----------
export const COLOR_CUBO = '#54c1d7', COLOR_OCTA = '#df77bb';
const NC = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].flatMap((n) => [1, -1].map((s) => V(...n).multiplyScalar(s)));
const NO = [1, -1].flatMap((x) => [1, -1].flatMap((y) => [1, -1].map((z) => V(x, y, z).normalize())));

/** Planos del cristal en el instante t (0 a 1): cada tipo de cara avanza a su velocidad. */
export function planosCarrera(ventaja, t) {
  // ventaja: -1 = las caras del cubo corren más; +1 = corren más las del octaedro
  const vc = ventaja < 0 ? 1 : 1 - 0.72 * ventaja, vo = ventaja > 0 ? 1 : 1 + 0.72 * ventaja;
  return [...NC.map((n) => ({ n, d: 0.6 + 2 * vc * t, color: COLOR_CUBO })), ...NO.map((n) => ({ n, d: 0.71 + 2 * vo * t, color: COLOR_OCTA }))];
}

export function carreraCaras(visor, ventaja, alCambiar) {
  visor.limpiar();
  const final = caras(planosCarrera(ventaja, 1));
  let r = 0;
  final.forEach((f) => f.vs.forEach((q) => (r = Math.max(r, q.length()))));
  const g = new THREE.Group();
  g.scale.setScalar(3 / r);
  const malla = new THREE.Mesh(new THREE.BufferGeometry(), materialBloque({ vertexColors: true, flatShading: true, roughness: 0.4, transparent: true, opacity: 0.9, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }));
  const aristas = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: '#ffffff' }));
  g.add(malla, aristas);
  visor.grupo.add(g);
  let t = 0, fin = false;
  const pintar = () => {
    const ps = planosCarrera(ventaja, t), geo = poliedro(ps);
    malla.geometry.dispose();
    aristas.geometry.dispose();
    malla.geometry = geo;
    aristas.geometry = new THREE.EdgesGeometry(geo, 4);
    return new Set(caras(ps).map((f) => f.plano.color));
  };
  pintar();
  visor.actualizadores.push((dt) => {
    if (fin) return;
    t = Math.min(t + dt / 4, 1);
    fin = t === 1;
    const quedan = pintar();
    alCambiar?.({ avance: t, texto: quedan.size === 2 ? 'Quedan los dos tipos de cara' : quedan.has(COLOR_CUBO) ? '¡Solo quedan las caras azules: un cubo!' : '¡Solo quedan las caras rosas: un octaedro!', fin, quedan });
  });
  visor.encuadrar(3.3);
}
