// Cristales con aspecto real: vidrio que refleja una habitación, caras definidas por índices de Miller
// y búsqueda automática de ejes de simetría.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { V, caras, poliedro } from './poliedro.js';

// ---------- Aspecto ----------
const entornos = new WeakMap();
/** Pone una habitación invisible alrededor para que los cristales tengan reflejos. */
export function ambiente(visor, intensidad = 0.5) {
  let tex = entornos.get(visor.renderer);
  if (!tex) {
    const pm = new THREE.PMREMGenerator(visor.renderer);
    tex = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    pm.dispose();
    entornos.set(visor.renderer, tex);
  }
  visor.escena.environment = tex;
  visor.escena.environmentIntensity = intensidad;
}

/** Material de cristal pulido: refleja, deja pasar algo de luz y conserva su color. */
export function vidrio(color = '#ffffff', { paso = 0.35, brillo = 0.14, ...resto } = {}) {
  const m = new THREE.MeshPhysicalMaterial({
    color, roughness: 0.07, metalness: 0, transmission: paso, thickness: 1.2, ior: 1.55,
    clearcoat: 1, clearcoatRoughness: 0.04, specularIntensity: 1, flatShading: true, ...resto,
  });
  // Un poco de luz propia para que no se pierda sobre el fondo oscuro.
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * ${brillo.toFixed(3)};`);
  };
  return m;
}

/** Poliedro de cristal con aristas finas. */
export function cristalDe(geo, material, colorArista = '#ffffff', opArista = 0.55) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(geo, material));
  g.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 4), new THREE.LineBasicMaterial({ color: colorArista, transparent: true, opacity: opArista })));
  return g;
}

// ---------- Formas por caras (c vertical = eje y) ----------
const signos = (v) => {
  const out = [];
  for (const sx of [1, -1]) for (const sy of [1, -1]) for (const sz of [1, -1]) {
    const w = [v[0] * sx, v[1] * sy, v[2] * sz];
    if (!out.some((o) => o.every((x, i) => Math.abs(x - w[i]) < 1e-9))) out.push(w);
  }
  return out;
};
const permutar = (v, todas) => {
  const p = todas
    ? [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]
    : [[0, 1, 2], [1, 2, 0], [2, 0, 1]];
  const out = [];
  for (const q of p) for (const w of signos(q.map((i) => v[i]))) if (!out.some((o) => o.every((x, i) => Math.abs(x - w[i]) < 1e-9))) out.push(w);
  return out.map((w) => V(...w).normalize());
};
const anilloN = (n, inclinacion, desfase = 0, abajo = false) => Array.from({ length: n }, (_, k) => {
  const a = desfase + (k * 2 * Math.PI) / n, t = (inclinacion * Math.PI) / 180;
  return V(Math.sin(t) * Math.cos(a), (abajo ? -1 : 1) * Math.cos(t), Math.sin(t) * Math.sin(a));
});

// d: distancia de la cara al centro. dCerca = la cara manda; dLejos = casi no se ve.
export const FAMILIAS = {
  cubo: { sistema: 'cubico', nombre: 'Cubo', miller: '{1 0 0}', color: '#54c1d7', dCerca: 0.8, dLejos: 1.0, normales: () => permutar([1, 0, 0]) },
  octaedro: { sistema: 'cubico', nombre: 'Octaedro', miller: '{1 1 1}', color: '#df77bb', dCerca: 0.82, dLejos: 1.7, normales: () => permutar([1, 1, 1]) },
  dodecaedro: { sistema: 'cubico', nombre: 'Dodecaedro rómbico', miller: '{1 1 0}', color: '#8ee283', dCerca: 0.82, dLejos: 1.4, normales: () => permutar([1, 1, 0], true) },
  piritoedro: { sistema: 'cubico', nombre: 'Piritoedro', miller: '{2 1 0}', color: '#e1ce81', dCerca: 0.84, dLejos: 1.32, normales: () => permutar([2, 1, 0]) },
  trapezoedro: { sistema: 'cubico', nombre: 'Trapezoedro', miller: '{2 1 1}', color: '#af90e5', dCerca: 0.86, dLejos: 1.6, normales: () => permutar([2, 1, 1], true) },
  prisma: { sistema: 'hexagonal', nombre: 'Prisma de 6 caras', miller: '{1 0 -1 0}', color: '#54c1d7', dCerca: 0.55, dLejos: 1.15, normales: () => anilloN(6, 90) },
  pinacoide: { sistema: 'hexagonal', nombre: 'Tapas (pinacoide)', miller: '{0 0 0 1}', color: '#e1ce81', dCerca: 0.45, dLejos: 2.2, normales: () => [V(0, 1, 0), V(0, -1, 0)] },
  romboedro: { sistema: 'hexagonal', nombre: 'Romboedro', miller: '{1 0 -1 1}', color: '#df77bb', dCerca: 0.7, dLejos: 2.1, inclinable: true, normales: (t) => [...anilloN(3, t, 0), ...anilloN(3, t, Math.PI / 3, true)] },
  romboedroZ: { sistema: 'hexagonal', nombre: 'Romboedro gemelo', miller: '{0 1 -1 1}', color: '#af90e5', dCerca: 0.7, dLejos: 2.1, inclinable: true, normales: (t) => [...anilloN(3, t, Math.PI / 3), ...anilloN(3, t, 0, true)] },
};
export const familiasDe = (sistema) => Object.entries(FAMILIAS).filter(([, f]) => f.sistema === sistema).map(([id]) => id);

/**
 * Planos de un cristal. valores: {familia: 0…1} (0 = no está, 1 = manda). inclinacion en grados para los romboedros.
 * Siempre se añade una caja lejana para que la forma no quede abierta.
 */
export function planosHabito(sistema, valores, inclinacion = 52) {
  const planos = [];
  for (const id of familiasDe(sistema)) {
    const s = valores[id] || 0, f = FAMILIAS[id];
    if (s <= 0) continue;
    const d = f.dLejos - s * (f.dLejos - f.dCerca);
    for (const n of f.normales(inclinacion)) planos.push({ n, d, color: f.color, familia: id });
  }
  const tope = sistema === 'cubico' ? 2.2 : 2.6;
  for (const n of permutar([1, 0, 0])) planos.push({ n, d: tope, color: '#6b7390', familia: 'abierta' });
  return planos;
}

/** Cuenta las caras que se ven de cada familia. */
export function contarCaras(planos) {
  const cuenta = {};
  for (const c of caras(planos)) cuenta[c.plano.familia] = (cuenta[c.plano.familia] || 0) + 1;
  return cuenta;
}

/** Geometría centrada y escalada a radio 1. */
export function geometriaHabito(planos) {
  const g = poliedro(planos);
  g.computeBoundingSphere();
  const r = g.boundingSphere.radius;
  g.translate(...g.boundingSphere.center.clone().negate().toArray());
  g.scale(1 / r, 1 / r, 1 / r);
  return g;
}

// ---------- Simetría ----------
/** Esquinas únicas de una geometría. */
export function esquinas(geo) {
  const p = geo.attributes.position, out = [];
  for (let i = 0; i < p.count; i++) {
    const v = V().fromBufferAttribute(p, i);
    if (!out.some((q) => q.distanceToSquared(v) < 1e-6)) out.push(v);
  }
  return out;
}

const mismoConjunto = (a, b, tol = 2e-3) => a.every((p) => b.some((q) => q.distanceToSquared(p) < tol));

/** Busca los ejes de giro de un poliedro: dirección y cuántas veces se repite en una vuelta (2, 3, 4 o 6). */
export function ejesDe(geo) {
  const vs = esquinas(geo);
  const candidatos = [];
  const anade = (d) => {
    if (d.lengthSq() < 1e-8) return;
    d.normalize();
    if (!candidatos.some((c) => Math.abs(Math.abs(c.dot(d)) - 1) < 1e-4)) candidatos.push(d);
  };
  vs.forEach((v) => anade(v.clone()));
  for (let i = 0; i < vs.length; i++) for (let j = i + 1; j < vs.length; j++) anade(vs[i].clone().add(vs[j]));
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i += 3) anade(V().fromBufferAttribute(pos, i).add(V().fromBufferAttribute(pos, i + 1)).add(V().fromBufferAttribute(pos, i + 2)));
  const q = new THREE.Quaternion();
  const ejes = [];
  for (const d of candidatos) {
    for (const n of [6, 4, 3, 2]) {
      q.setFromAxisAngle(d, (2 * Math.PI) / n);
      if (mismoConjunto(vs.map((v) => v.clone().applyQuaternion(q)), vs)) { ejes.push({ dir: d, n }); break; }
    }
  }
  return ejes.sort((a, b) => b.n - a.n);
}

/** Planos espejo: normales que reflejan el poliedro sobre sí mismo. */
export function espejosDe(geo) {
  const vs = esquinas(geo), normales = [];
  const anade = (d) => {
    if (d.lengthSq() < 1e-8) return;
    d.normalize();
    if (!normales.some((c) => Math.abs(Math.abs(c.dot(d)) - 1) < 1e-4)) normales.push(d);
  };
  for (let i = 0; i < vs.length; i++) for (let j = i + 1; j < vs.length; j++) anade(vs[i].clone().sub(vs[j]));
  ejesDe(geo).forEach((e) => anade(e.dir.clone()));
  return normales.filter((n) => mismoConjunto(vs.map((v) => v.clone().sub(n.clone().multiplyScalar(2 * v.dot(n)))), vs));
}
