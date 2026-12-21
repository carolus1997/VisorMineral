// Bloques 3D de yacimientos hechos con cubitos: se pueden girar, cortar y ver antes, durante y después de la mina.
import * as THREE from 'three';

const NX = 48, NZ = 28, ABAJO = 24, ARRIBA = 6, NY = ABAJO + ARRIBA, S = 0.16;

export const ROCAS = {
  suelo: { c: '#5f8a4a', nombre: 'Suelo con hierba', texto: 'La capa de tierra donde crecen las plantas. Se guarda aparte para devolverla al final.' },
  tierra: { c: '#8a6a48', nombre: 'Tierra', texto: 'Tierra y piedras sueltas de la superficie.' },
  roca: { c: '#6b6f7d', nombre: 'Roca', texto: 'Roca normal, sin metal que merezca la pena.' },
  pizarra: { c: '#4f5566', nombre: 'Pizarra', texto: 'Roca oscura hecha de barro apretado.' },
  caliza: { c: '#b8b0a0', nombre: 'Caliza', texto: 'Roca de conchas y barro del fondo del mar.' },
  marmol: { c: '#e2ddd2', nombre: 'Mármol', texto: 'Caliza cocinada por el calor del granito.' },
  granito: { c: '#c9a8a0', nombre: 'Granito', texto: 'Magma que se enfrió despacio bajo tierra.' },
  basalto: { c: '#3c3f48', nombre: 'Basalto', texto: 'Lava oscura del fondo del mar.' },
  gabro: { c: '#4a5048', nombre: 'Gabro', texto: 'Magma oscuro enfriado despacio, en capas.' },
  arcilla: { c: '#c9a06a', nombre: 'Arcilla', texto: 'Roca blanda que se hace cuando la lluvia deshace otras rocas.' },
  arena: { c: '#d8c48a', nombre: 'Arena', texto: 'Granitos sueltos que trajo el agua.' },
  grava: { c: '#a89a80', nombre: 'Grava', texto: 'Cantos rodados que arrastró un río antiguo.' },
  sal: { c: '#e8eef8', nombre: 'Sal', texto: 'Capas de sal de un mar que se secó.' },
  yeso: { c: '#f2eadc', nombre: 'Yeso', texto: 'El primer mineral que cristaliza cuando se seca el mar.' },
  chert: { c: '#c9c0b0', nombre: 'Sílex', texto: 'Capas de sílice entre las de hierro.' },
  kimberlita: { c: '#4a6a5a', nombre: 'Kimberlita', texto: 'La roca que sube del manto como un ascensor y trae diamantes.' },
  alteracion: { c: '#a98fc0', nombre: 'Roca alterada', texto: 'Roca cambiada por el agua caliente. ¡Avisa de que la mena está cerca!' },
  oxido: { c: '#c96a3a', nombre: 'Montera de óxidos', texto: 'Arriba, la lluvia y el aire oxidan la mena y la dejan roja: es una pista para los buscadores.' },
  mena: { c: '#f0c45c', nombre: 'Mena', texto: '' },
  diamante: { c: '#e8f6ff', nombre: 'Diamante', texto: '¡Un diamante! Hay muy pocos: de cada 100 toneladas de kimberlita salen unos pocos gramos.' },
  agua: { c: '#3f7fc9', nombre: 'Agua', texto: '' },
  escombro: { c: '#8a8078', nombre: 'Escombrera', texto: 'Montaña de roca sin metal que se ha sacado para llegar a la mena.' },
  lodo: { c: '#9a9a8e', nombre: 'Balsa de lodos', texto: 'El polvo de roca que sobra al sacar el metal, mezclado con agua. Hay que vigilar su presa siempre.' },
  dique: { c: '#7a6a58', nombre: 'Presa de la balsa', texto: 'El muro que sujeta los lodos. Si se rompe, el lodo llega a los ríos.' },
  relleno: { c: '#7a7066', nombre: 'Galería rellena', texto: 'Al cerrar la mina, los huecos se rellenan con la roca sobrante para que nada se hunda.' },
};

// Cada yacimiento: qué roca hay en cada punto (u horizontal 0…1, v profundidad 0…1, w fondo 0…1) y cómo es su mina.
const capas = (v, lista) => { for (const [hasta, k] of lista) if (v < hasta) return k; return lista[lista.length - 1][1]; };
const MODELOS = {
  porfido: {
    color: '#d9a05c', abierta: { u: 0.5, R: 0.36, D: 0.45 },
    roca(u, v, w) {
      const d = Math.hypot(u - 0.5, (w - 0.5) * 0.85), r = 0.1 + 0.12 * v;
      if (v > 0.28 && d < r) return 'granito';
      if (v > 0.22 && d < r + 0.07 && v < 0.85) return 'mena';
      if (d < r + 0.18 && v > 0.12) return 'alteracion';
      if (v < 0.12 && d < 0.3) return 'oxido';
      return capas(v, [[0.5, 'roca'], [1, 'basalto']]);
    },
  },
  filon: {
    color: '#ecc94f', galerias: [0.38, 0.66], veta: (v) => 0.38 + 0.4 * v,
    roca(u, v, w) {
      const x = 0.38 + 0.4 * v, d = Math.abs(u - x);
      if (v > 0.12 && d < 0.022) return 'mena';
      if (v > 0.08 && d < 0.06) return 'alteracion';
      if (v > 0.82 && u < 0.45) return 'granito';
      return Math.floor(v * 14 + u * 3) % 2 ? 'pizarra' : 'roca';
    },
  },
  vms: {
    color: '#c99a4a', abierta: { u: 0.5, R: 0.34, D: 0.55 },
    roca(u, v, w) {
      const e = ((u - 0.5) / 0.24) ** 2 + ((v - 0.47) / 0.08) ** 2 + ((w - 0.5) / 0.3) ** 2;
      if (e < 1) return 'mena';
      if (v > 0.52 && v < 0.85 && Math.hypot(u - 0.5, w - 0.5) < 0.08) return 'alteracion';
      if (v < 0.1 && Math.abs(u - 0.5) < 0.2) return 'oxido';
      return capas(v, [[0.42, 'pizarra'], [1, 'basalto']]);
    },
  },
  skarn: {
    color: '#9fb06a', galerias: [0.45, 0.7], veta: (v) => 0.42 + 0.12 * v,
    roca(u, v, w) {
      const contacto = 0.36 + 0.12 * v + 0.04 * Math.sin(w * 6);
      if (u < contacto && v > 0.25) return 'granito';
      const d = u - contacto;
      if (v > 0.25 && d < 0.07) return 'mena';
      if (v > 0.2 && d < 0.15) return 'marmol';
      return capas(v, [[0.06, 'tierra'], [1, 'caliza']]);
    },
  },
  cromita: {
    color: '#2a2a2e', galerias: [0.42, 0.72], veta: () => 0.6,
    roca(u, v) {
      const t = v + 0.18 * u;
      if (Math.abs(t - 0.5) < 0.025 || Math.abs(t - 0.8) < 0.02) return 'mena';
      return Math.floor(t * 18) % 2 ? 'gabro' : 'basalto';
    },
  },
  kimberlita: {
    color: '#4a6a5a', abierta: { u: 0.5, R: 0.32, D: 0.6 },
    roca(u, v, w, r) {
      const d = Math.hypot(u - 0.5, (w - 0.5) * 0.9), radio = 0.05 + 0.17 * (1 - v);
      if (d < radio) return r < 0.03 ? 'diamante' : 'kimberlita';
      return capas(v, [[0.08, 'tierra'], [0.4, 'arena'], [0.6, 'caliza'], [1, 'granito']]);
    },
  },
  placer: {
    color: '#ecc94f', abierta: { u: 0.5, R: 0.3, D: 0.22 },
    roca(u, v, w) {
      const cauce = 0.16 + 0.32 * (1 - ((u - 0.5) / 0.3) ** 2);
      if (v < 0.05 && Math.abs(u - 0.5) < 0.07) return 'agua';
      if (Math.abs(u - 0.5) < 0.3 && v < cauce) return v > cauce - 0.04 ? 'mena' : v < 0.06 ? 'arena' : 'grava';
      return capas(v, [[0.05, 'suelo'], [1, 'pizarra']]);
    },
  },
  bif: {
    color: '#b5403a', abierta: { u: 0.46, R: 0.36, D: 0.5 },
    roca(u, v) {
      const t = v - 0.55 * (u - 0.5);
      if (t > 0.15 && t < 0.7) return Math.floor(t * 40) % 2 ? 'mena' : 'chert';
      return capas(t, [[0.15, 'pizarra'], [1, 'roca']]);
    },
  },
  mvt: {
    color: '#8a8f99', galerias: [0.55], veta: () => 0.5,
    roca(u, v, w) {
      const k = Math.sin(u * 23) * Math.sin(w * 17) * Math.sin(v * 9);
      if (Math.abs(v - 0.55) < 0.12 && k > 0.35) return 'mena';
      return capas(v, [[0.06, 'tierra'], [0.35, 'roca'], [1, 'caliza']]);
    },
  },
  evaporita: {
    color: '#e69a8a', galerias: [0.62], veta: () => 0.5,
    roca(u, v) {
      const t = v + 0.05 * Math.sin(u * 7);
      if (Math.abs(t - 0.62) < 0.035 || Math.abs(t - 0.74) < 0.025) return 'mena';
      return capas(t, [[0.06, 'tierra'], [0.3, 'arcilla'], [0.42, 'yeso'], [1, 'sal']]);
    },
  },
  laterita: {
    color: '#c9603a', abierta: { u: 0.4, R: 0.36, D: 0.16 },
    roca(u, v) {
      const ondula = 0.03 * Math.sin(u * 9);
      return capas(v - ondula, [[0.04, 'suelo'], [0.2, 'mena'], [0.55, 'arcilla'], [1, 'granito']]);
    },
  },
  pegmatita: {
    color: '#c9a8d8', abierta: { u: 0.45, R: 0.22, D: 0.3 },
    roca(u, v, w) {
      const x = 0.3 + 0.35 * v + 0.05 * Math.sin(w * 5);
      if (Math.abs(u - x) < 0.04 && v > 0.06) return 'mena';
      if (Math.abs(u - x - 0.32) < 0.025 && v > 0.2) return 'mena';
      return capas(v, [[0.05, 'tierra'], [1, 'granito']]);
    },
  },
};
export const esAbierta = (id) => !!MODELOS[id].abierta;

const azar = (x, y, z) => {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
};

/** Qué hay en cada cubito, según el momento: antes, mina o despues. */
function rejilla(id, etapa) {
  const M = MODELOS[id], celdas = new Array(NX * NY * NZ).fill(null);
  const idx = (x, y, z) => (y * NZ + z) * NX + x;
  for (let x = 0; x < NX; x++) for (let z = 0; z < NZ; z++) for (let y = 0; y < ABAJO; y++) {
    const u = (x + 0.5) / NX, v = (ABAJO - 0.5 - y) / ABAJO, w = (z + 0.5) / NZ;
    let k = M.roca(u, v, w, azar(x, y, z));
    if (y === ABAJO - 1 && !['agua', 'oxido', 'mena', 'suelo'].includes(k)) k = 'suelo';
    celdas[idx(x, y, z)] = k;
  }
  if (etapa !== 'antes') {
    if (M.abierta) {
      // La corta: un embudo con escalones.
      const { u: pu, R, D } = M.abierta;
      for (let x = 0; x < NX; x++) for (let z = 0; z < NZ; z++) {
        const d = Math.hypot((x + 0.5) / NX - pu, ((z + 0.5) / NZ - 0.5) * 0.85) / R;
        if (d >= 1) continue;
        const hondo = D * (1 - Math.floor(d * 5) / 5);
        for (let y = 0; y < ABAJO; y++) {
          const v = (ABAJO - 0.5 - y) / ABAJO;
          if (v < hondo) celdas[idx(x, y, z)] = etapa === 'despues' && v > 0.1 ? 'agua' : null;
        }
      }
    } else {
      // Pozo y galerías.
      const pozo = 3, hueco = etapa === 'despues' ? 'relleno' : null;
      const fondo = Math.max(...M.galerias);
      for (let y = 0; y < ABAJO; y++) {
        const v = (ABAJO - 0.5 - y) / ABAJO;
        for (let x = pozo; x < pozo + 2; x++) for (let z = 18; z < 20; z++) if (v < fondo + 0.03) celdas[idx(x, y, z)] = hueco;
        for (const nivel of M.galerias) {
          if (Math.abs(v - nivel) > 0.03) continue;
          const hasta = Math.round(M.veta(nivel) * NX);
          for (let x = pozo; x <= hasta; x++) for (let z = 18; z < 20; z++) celdas[idx(x, y, z)] = hueco;
          for (let z = 4; z < NZ - 4; z++) for (let x = hasta - 1; x <= hasta; x++) celdas[idx(x, y, z)] = hueco;
        }
      }
    }
    // Escombrera y balsa de lodos.
    for (let x = 0; x < NX; x++) for (let z = 0; z < NZ; z++) {
      const u = (x + 0.5) / NX, w = (z + 0.5) / NZ;
      const de = Math.hypot(u - 0.88, (w - 0.78) * 0.9) / 0.13;
      if (de < 1 && celdas[idx(x, ABAJO - 1, z)]) {
        const alto = Math.round(ARRIBA * (1 - de));
        for (let y = ABAJO; y < ABAJO + alto; y++) celdas[idx(x, y, z)] = etapa === 'despues' && y === ABAJO + alto - 1 ? 'suelo' : 'escombro';
      }
      const enBalsa = Math.abs(u - 0.86) < 0.11 && Math.abs(w - 0.25) < 0.17;
      const borde = enBalsa && (Math.abs(u - 0.86) > 0.09 || Math.abs(w - 0.25) > 0.15);
      if (enBalsa && celdas[idx(x, ABAJO - 1, z)]) {
        celdas[idx(x, ABAJO - 1, z)] = etapa === 'despues' ? 'suelo' : borde ? 'dique' : 'lodo';
        if (borde) celdas[idx(x, ABAJO, z)] = etapa === 'despues' ? 'suelo' : 'dique';
      }
    }
  }
  return { celdas, idx };
}

let CAJA = null;
/** Dibuja el bloque. Devuelve cortar(f) para quitar la parte de delante (0 = entero, 1 = medio bloque). */
export function mostrarBloque(visor, id, etapa) {
  visor.limpiar();
  const M = MODELOS[id];
  const { celdas, idx } = rejilla(id, etapa);
  CAJA ??= new THREE.BoxGeometry(0.97, 0.97, 0.97);
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0 });
  mat.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * 0.28;'); };
  const matAgua = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.15, transparent: true, opacity: 0.6, depthWrite: false });
  const lista = [], agua = [];
  for (let yy = 0; yy < NY; yy++) for (let z = 0; z < NZ; z++) for (let x = 0; x < NX; x++) {
    const k = celdas[idx(x, yy, z)];
    if (!k) continue;
    // Solo los cubitos que tocan aire o el corte (los de dentro no se ven).
    (k === 'agua' ? agua : lista).push([x, yy, z, k]);
  }
  const color = new THREE.Color(), m = new THREE.Matrix4();
  const hacer = (datos, material) => {
    const malla = new THREE.InstancedMesh(CAJA, material, datos.length);
    malla.frustumCulled = false;
    malla.userData = { tocable: true, tipo: 'roca', claves: [] };
    visor.grupo.add(malla);
    return malla;
  };
  const rocas = hacer(lista, mat), aguas = hacer(agua, matAgua);
  const centro = [NX / 2, ABAJO, NZ / 2];
  function cortar(f) {
    const limite = NZ - Math.round(f * NZ * 0.6);
    for (const [malla, datos] of [[rocas, lista], [aguas, agua]]) {
      let n = 0;
      malla.userData.claves = [];
      for (const [x, yy, z, k] of datos) {
        if (z >= limite) continue;
        if (!visible(x, yy, z, limite)) continue;
        m.makeScale(S, S, S).setPosition((x - centro[0] + 0.5) * S, (yy - centro[1] + 0.5) * S, (z - centro[2] + 0.5) * S);
        malla.setMatrixAt(n, m);
        malla.setColorAt(n, color.set(k === 'mena' ? M.color : ROCAS[k].c));
        malla.userData.claves.push(k);
        n++;
      }
      malla.count = n;
      malla.instanceMatrix.needsUpdate = true;
      if (malla.instanceColor) malla.instanceColor.needsUpdate = true;
    }
  }
  const vacio = (x, yy, z, limite) => x < 0 || x >= NX || yy < 0 || yy >= NY || z < 0 || z >= limite || !celdas[idx(x, yy, z)] || celdas[idx(x, yy, z)] === 'agua';
  const visible = (x, yy, z, limite) => vacio(x + 1, yy, z, limite) || vacio(x - 1, yy, z, limite) || vacio(x, yy + 1, z, limite) || vacio(x, yy - 1, z, limite) || vacio(x, yy, z + 1, limite) || vacio(x, yy, z - 1, limite);
  cortar(0);

  // Árboles, castillete y luz.
  const g = new THREE.Group();
  const hoja = new THREE.MeshStandardMaterial({ color: '#4f9a52', roughness: 0.8 }), tronco = new THREE.MeshStandardMaterial({ color: '#6a4a30' });
  const conoG = new THREE.ConeGeometry(0.16, 0.42, 7), troncoG = new THREE.CylinderGeometry(0.03, 0.03, 0.14, 5);
  for (let i = 0; i < 60; i++) {
    const x = Math.floor(azar(i, 1, 2) * NX), z = Math.floor(azar(i, 3, 4) * NZ);
    let top = -1;
    for (let yy = NY - 1; yy >= 0; yy--) if (celdas[idx(x, yy, z)]) { top = yy; break; }
    if (top < 0 || celdas[idx(x, top, z)] !== 'suelo') continue;
    if (etapa === 'mina' && top <= ABAJO - 1 && i % 3) continue;
    const t = new THREE.Group(), esc = etapa === 'despues' && top >= ABAJO - 1 && azar(i, 5, 6) < 0.6 ? 0.6 : 1;
    const c = new THREE.Mesh(conoG, hoja), tr = new THREE.Mesh(troncoG, tronco);
    c.position.y = 0.28; tr.position.y = 0.07;
    t.add(c, tr);
    t.scale.setScalar(esc);
    t.position.set((x - centro[0] + 0.5) * S, (top - centro[1] + 1) * S, (z - centro[2] + 0.5) * S);
    t.userData.z = z;
    g.add(t);
  }
  if (etapa === 'mina' && !M.abierta) {
    const acero = new THREE.MeshStandardMaterial({ color: '#c9ced8', metalness: 0.6, roughness: 0.4 });
    const torre = new THREE.Group();
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const pata = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.1, 5), acero);
      pata.position.set(a * 0.13, 0.55, b * 0.13);
      pata.rotation.set(b * 0.12, 0, -a * 0.12);
      torre.add(pata);
    }
    const rueda = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.02, 6, 20), acero);
    rueda.position.y = 1.1;
    torre.add(rueda);
    torre.position.set((4 - centro[0]) * S, 0, (19 - centro[2]) * S);
    torre.userData.z = 18;
    g.add(torre);
  }
  visor.grupo.add(g);
  const recortar = (f) => {
    cortar(f);
    const limite = NZ - Math.round(f * NZ * 0.6);
    g.children.forEach((o) => (o.visible = o.userData.z < limite));
  };
  visor.camara.position.set(3.8, 3.2, 7.5);
  visor.encuadrar(4.1);
  visor.controles.target.set(0, -0.6, 0);
  return { cortar: recortar, presentes: [...new Set(lista.map((d) => d[3]).concat(agua.length ? ['agua'] : []))] };
}
export const colorMena = (id) => MODELOS[id].color;
