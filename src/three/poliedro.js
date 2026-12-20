// Cristales definidos por sus caras, como en cristalografía: cada cara es un plano {n, d}.
import * as THREE from 'three';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
const EPS = 1e-5;

/** Intersección de semiespacios n·r ≤ d. Devuelve las caras con sus esquinas ordenadas. */
export function caras(planos) {
  const n = planos.length, porCara = planos.map(() => []);
  const cruz = V(), p = V(), t = V();
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
    const A = planos[i], B = planos[j], C = planos[k];
    const det = A.n.dot(cruz.crossVectors(B.n, C.n));
    if (Math.abs(det) < 1e-7) continue;
    p.copy(cruz).multiplyScalar(A.d)
      .add(t.crossVectors(C.n, A.n).multiplyScalar(B.d))
      .add(t.crossVectors(A.n, B.n).multiplyScalar(C.d))
      .divideScalar(det);
    if (planos.some((q) => q.n.dot(p) > q.d + EPS)) continue;
    for (const q of [i, j, k]) if (!porCara[q].some((v) => v.distanceToSquared(p) < 1e-8)) porCara[q].push(p.clone());
  }
  return porCara.map((vs, i) => {
    if (vs.length < 3) return null;
    const centro = vs.reduce((s, q) => s.add(q), V()).divideScalar(vs.length);
    const u = vs[0].clone().sub(centro).normalize(), w = planos[i].n.clone().cross(u);
    vs.sort((a, b) => Math.atan2(t.copy(a).sub(centro).dot(w), t.dot(u)) - Math.atan2(t.copy(b).sub(centro).dot(w), t.dot(u)));
    return { plano: planos[i], vs };
  }).filter(Boolean);
}

/** Geometría de Three.js; si los planos llevan color, pinta cada cara con el suyo. */
export function poliedro(planos) {
  const pos = [], col = [], c = new THREE.Color();
  for (const { plano, vs } of caras(planos))
    for (let i = 1; i < vs.length - 1; i++)
      for (const q of [vs[0], vs[i], vs[i + 1]]) {
        pos.push(q.x, q.y, q.z);
        c.set(plano.color || '#ffffff');
        col.push(c.r, c.g, c.b);
      }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

/** Ejes de la celda en cartesianas: c vertical (z) y a en el plano xz. Ángulos en grados. */
export function celda(a, b, c, al = 90, be = 90, ga = 90) {
  const [A, B, G] = [al, be, ga].map((x) => (x * Math.PI) / 180);
  const va = V(a * Math.sin(B), 0, a * Math.cos(B));
  const vc = V(0, 0, c);
  const bz = Math.cos(A), bx = (Math.cos(G) - Math.cos(A) * Math.cos(B)) / Math.sin(B);
  const vb = V(bx, Math.sqrt(1 - bx * bx - bz * bz), bz).multiplyScalar(b);
  return { a: va, b: vb, c: vc };
}

/** Normal (unitaria) de la cara de índices de Miller h k l. */
export function normal({ a, b, c }, h, k, l) {
  return V().addScaledVector(V().crossVectors(b, c), h).addScaledVector(V().crossVectors(c, a), k).addScaledVector(V().crossVectors(a, b), l).normalize();
}

/** Una cara y su opuesta. */
export const par = (n, d) => [{ n, d }, { n: n.clone().negate(), d }];
