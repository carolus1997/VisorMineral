// Forma exterior de cada mineral. La misma geometría sirve para la "piedra" 3D y para los iconos SVG.
import * as THREE from 'three';
import { ConvexGeometry } from 'three/addons/geometries/ConvexGeometry.js';

const v = (x, y, z) => new THREE.Vector3(x, y, z);
const anillo = (n, r, y, giro = 0) =>
  Array.from({ length: n }, (_, i) => v(r * Math.cos((i / n) * 2 * Math.PI + giro), y, r * Math.sin((i / n) * 2 * Math.PI + giro)));
export const cubo = (f = (p) => p) => {
  const p = [];
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) p.push(f(v(x, y, z)));
  return p;
};
const octaedro = (alto = 1, ancho = 1, fondo = 1) => [v(ancho, 0, 0), v(-ancho, 0, 0), v(0, alto, 0), v(0, -alto, 0), v(0, 0, fondo), v(0, 0, -fondo)];
export const prisma = (n, r, alto, punta) => [...anillo(n, r, alto), ...anillo(n, r, -alto), v(0, alto + punta, 0), v(0, -alto - punta, 0)];
// Pepita: puntos repartidos en una bola, con bultos siempre iguales.
const pepita = (n, semilla, aplasta) =>
  Array.from({ length: n }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996;
    const bulto = 0.88 + 0.12 * Math.sin(i * semilla);
    return v(r * Math.cos(a) * bulto * 1.15, y * bulto * aplasta, r * Math.sin(a) * bulto);
  });

/** Piritoedro: 12 caras de pentágono, la forma típica de la pirita. */
export const piritoedro = () => {
  const p = cubo();
  for (const a of [-1, 1]) for (const b of [-1, 1]) p.push(v(0, a * 0.75, b * 1.5), v(a * 0.75, b * 1.5, 0), v(b * 1.5, 0, a * 0.75));
  return p;
};

const PUNTOS = {
  halita: () => cubo(),
  pirita: () => cubo(),
  galena: () => cubo(),
  fluorita: () => cubo(),
  calcita: () => cubo((p) => v(p.x + p.y * 0.35, p.y * 0.85, p.z + p.y * 0.2)),
  diamante: () => octaedro(1.15),
  cuprita: () => octaedro(),
  azufre: () => octaedro(1.5, 0.8, 1),
  yeso: () => cubo((p) => v(p.x * 0.3 + p.y * 0.25, p.y * 1.25, p.z * 0.75)),
  aragonito: () => prisma(6, 0.62, 0.95, 0.001),
  barita: () => [...cubo((p) => v(p.x * 1.15, p.y * 0.32, p.z * 0.8)), v(1.5, 0, 0), v(-1.5, 0, 0)],
  magnetita: () => octaedro(),
  hematites: () => [...anillo(6, 1, 0.2), ...anillo(6, 0.75, 0.38, Math.PI / 6), ...anillo(6, 1, -0.2), ...anillo(6, 0.75, -0.38, Math.PI / 6)],
  corindon: () => prisma(6, 0.55, 0.9, 0.55),
  olivino: () => [...cubo((p) => v(p.x * 0.6, p.y * 0.95, p.z * 0.42)), v(0, 1.35, 0), v(0, -1.35, 0)],
  cinabrio: () => cubo((p) => v(p.x + p.y * 0.3, p.y * 0.95, p.z + p.y * 0.3)),
  berilo: () => prisma(6, 0.55, 1.05, 0.001),
  plata: () => pepita(18, 7.1, 0.6),
  casiterita: () => prisma(4, 0.5, 0.55, 0.55),
  calcopirita: () => [v(1, 1, 1), v(1, -1, -1), v(-1, 1, -1), v(-1, -1, 1)],
  malaquita: () => pepita(16, 2.3, 0.85),
  azurita: () => cubo((p) => v(p.x * 0.8 + p.y * 0.2, p.y * 0.7, p.z * 0.6)),
  celestina: () => [...cubo((p) => v(p.x * 1.1, p.y * 0.3, p.z * 0.75)), v(1.45, 0, 0), v(-1.45, 0, 0)],
  dolomita: () => cubo((p) => v(p.x + p.y * 0.35, p.y * 0.85, p.z + p.y * 0.2)),
  ortosa: () => [...cubo((p) => v(p.x * 0.6 + p.y * 0.3, p.y, p.z * 0.45)), v(0.3, 1.3, 0), v(-0.3, -1.3, 0)],
  moscovita: () => [...anillo(6, 1, 0.13), ...anillo(6, 1, -0.13)],
  turmalina: () => [...anillo(3, 0.62, 1.1), ...anillo(3, 0.62, -1.1), ...anillo(3, 0.5, 1.1, Math.PI / 3), ...anillo(3, 0.5, -1.1, Math.PI / 3), v(0, 1.4, 0)],
  topacio: () => prisma(4, 0.55, 0.85, 0.55),
  circon: () => prisma(4, 0.45, 0.7, 0.5),
  andalucita: () => [...anillo(4, 0.6, 1.0, Math.PI / 4), ...anillo(4, 0.6, -1.0, Math.PI / 4)],
  uraninita: () => cubo(),
  platino: () => pepita(17, 3.3, 0.62),
  silvina: () => cubo(),
  scheelita: () => [...anillo(4, 0.8, 0, Math.PI / 4), v(0, 1.25, 0), v(0, -1.25, 0)],
  estibina: () => prisma(4, 0.24, 1.55, 0.25),
  molibdenita: () => [...anillo(6, 1, 0.16), ...anillo(6, 1, -0.16)],
  apatito: () => prisma(6, 0.6, 0.85, 0.001),
  espodumena: () => cubo((p) => v(p.x * 0.5 + p.y * 0.12, p.y * 1.3, p.z * 0.28)),
  cianita: () => cubo((p) => v(p.x * 0.42 + p.y * 0.1, p.y * 1.45, p.z * 0.12 + p.x * 0.04)),
  espinela: () => octaedro(),
  cromita: () => octaedro(0.9, 0.85, 0.85),
  granate: () => [...cubo(), ...[[2, 0, 0], [-2, 0, 0], [0, 2, 0], [0, -2, 0], [0, 0, 2], [0, 0, -2]].map((p) => v(...p))],
  cuarzo: () => prisma(6, 0.62, 0.75, 0.6),
  rutilo: () => prisma(4, 0.36, 1.1, 0.3),
  grafito: () => [...anillo(6, 1, 0.16), ...anillo(6, 1, -0.16)],
  hielo: () => [...anillo(6, 0.95, 0.42), ...anillo(6, 0.95, -0.42)],
  esfalerita: () => [v(1, 1, 1), v(1, -1, -1), v(-1, 1, -1), v(-1, -1, 1)],
  oro: () => pepita(22, 5.3, 0.75),
  cobre: () => pepita(13, 3.1, 0.95),
};

/** Geometría convexa a partir de sus esquinas, centrada y con el radio pedido. */
export function formaDe(puntos, radio = 1) {
  const g = new ConvexGeometry(puntos);
  g.center();
  g.computeBoundingSphere();
  g.scale(...Array(3).fill(radio / g.boundingSphere.radius));
  return g;
}

export const formaExterior = (id) => formaDe(PUNTOS[id]());

/** Piedra translúcida con aristas de neón. */
export function piedra(geo, color, opacidad = 0.62) {
  const g = new THREE.Group();
  const cara = new THREE.MeshPhysicalMaterial({
    color, emissive: color, emissiveIntensity: 0.12, roughness: 0.38, metalness: 0.1,
    clearcoat: 0.35, flatShading: true, transparent: true, opacity: opacidad, side: THREE.DoubleSide, depthWrite: false,
  });
  const arista = new THREE.LineBasicMaterial({ color: new THREE.Color(color).lerp(new THREE.Color('#fff'), 0.35), transparent: true });
  g.add(new THREE.Mesh(geo, cara), new THREE.LineSegments(new THREE.EdgesGeometry(geo, 4), arista));
  g.userData = { cara, arista };
  return g;
}

const cache = {};
/** Icono SVG neón de un mineral, dibujado a partir de su forma 3D real. */
export function gema(m) {
  if (cache[m.id]) return cache[m.id];
  const g = formaExterior(m.id);
  g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0.42, 0.6, 0.06)));
  const xy = (p) => `${(50 + p.x * 44).toFixed(1)},${(50 - p.y * 44).toFixed(1)}`;
  const pos = g.attributes.position;
  const luz = v(-0.45, 0.75, 0.5).normalize();
  const delante = new Set();
  let caras = '';
  for (let i = 0; i < pos.count; i += 3) {
    const t = [0, 1, 2].map((k) => v(0, 0, 0).fromBufferAttribute(pos, i + k));
    const n = t[1].clone().sub(t[0]).cross(t[2].clone().sub(t[0])).normalize();
    if (n.z <= 0.001) continue;
    t.forEach((p) => delante.add(xy(p)));
    const claro = Math.round(18 + 62 * Math.max(0, n.dot(luz)));
    const tono = `color-mix(in srgb, ${m.color} ${claro}%, #12052e)`;
    caras += `<polygon points="${t.map(xy).join(' ')}" style="fill:${tono};stroke:${tono}" stroke-width=".6"/>`;
  }
  const e = new THREE.EdgesGeometry(g, 4).attributes.position;
  let aristas = '';
  for (let i = 0; i < e.count; i += 2) {
    const a = v(0, 0, 0).fromBufferAttribute(e, i), b = v(0, 0, 0).fromBufferAttribute(e, i + 1);
    const visible = delante.has(xy(a)) && delante.has(xy(b));
    aristas += `<path d="M${xy(a)}L${xy(b)}" opacity="${visible ? 1 : 0.22}"/>`;
  }
  g.dispose();
  return (cache[m.id] = `<svg class="gema" viewBox="0 0 100 100" aria-hidden="true">${caras}<g fill="none" stroke="color-mix(in srgb, ${m.color} 55%, #fff)" stroke-width="2" stroke-linecap="round">${aristas}</g></svg>`);
}
