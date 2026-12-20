import { REDES } from '../data/redes.js';
// Generadores de redes cristalinas. Devuelven átomos en "unidades de celda" y reglas de enlace.
// Son modelos simplificados pero fieles a la idea de cada estructura.

const FCC = [[0, 0, 0], [0, 0.5, 0.5], [0.5, 0, 0.5], [0.5, 0.5, 0]];
const mover = (base, v) => base.map((p) => [p[0] + v[0], p[1] + v[1], p[2] + v[2]]);

// Direcciones de los 4 enlaces tetraédricos (diamante).
const TETRA = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]];

/**
 * Repite una base en una caja de n×n×n celdas.
 * base: [{ el, p:[x,y,z], extra?: [{ el, o:[dx,dy,dz] }] }]
 * El centro "p" debe caer dentro de la caja; los "extra" se añaden pegados a él.
 */
function cubica(base, n) {
  const atomos = [];
  const vistos = new Set();
  const dentro = (v) => v >= -1e-6 && v <= n + 1e-6;
  for (let i = 0; i <= n; i++)
    for (let j = 0; j <= n; j++)
      for (let k = 0; k <= n; k++)
        for (const b of base) {
          const c = [i + b.p[0], j + b.p[1], k + b.p[2]];
          if (!c.every(dentro)) continue;
          const clave = c.map((v) => v.toFixed(3)).join(',');
          if (vistos.has(clave)) continue;
          vistos.add(clave);
          atomos.push({ el: b.el, p: c });
          for (const x of b.extra || []) atomos.push({ el: x.el, p: [c[0] + x.o[0], c[1] + x.o[1], c[2] + x.o[2]] });
        }
  return atomos;
}

/**
 * Red hexagonal real: a y c en ångströms, posiciones en fracciones de celda.
 * El eje c queda vertical. Se añaden las caras de la caja para que se vea entera.
 */
function hexagonal(a, c, base, [na, nb, nc], margen = 0) {
  const vec = [[a, 0, 0], [-a / 2, 0, (a * Math.sqrt(3)) / 2], [0, c, 0]];
  const n = [na, nb, nc], atomos = [];
  for (const { el, p } of base)
    for (let i = -1 - margen; i <= na + margen; i++)
      for (let j = -1 - margen; j <= nb + margen; j++)
        for (let k = -1 - margen; k <= nc + margen; k++) {
          const q = [p[0] + i, p[1] + j, p[2] + k];
          if (!q.every((v, e) => v > -margen - 0.001 && v < n[e] + margen + 0.001)) continue;
          const fuera = !q.every((v, e) => v > -0.001 && v < n[e] + 0.001);
          atomos.push({ el, fuera, p: [0, 1, 2].map((e) => q[0] * vec[0][e] + q[1] * vec[1][e] + q[2] * vec[2][e]) });
        }
  return { atomos, vectores: vec };
}

const GENERADORES = {
  halita() {
    const base = [
      ...FCC.map((p) => ({ el: 'Na', p })),
      ...mover(FCC, [0.5, 0, 0]).map((p) => ({ el: 'Cl', p })),
    ];
    return { atomos: cubica(base, 2), celda: 1, escala: 2.6, enlaces: [['Na', 'Cl', 0.55]] };
  },

  diamante() {
    const base = [...FCC, ...mover(FCC, [0.25, 0.25, 0.25])].map((p) => ({ el: 'C', p }));
    return { atomos: cubica(base, 2), celda: 1, escala: 2.6, enlaces: [['C', 'C', 0.45]] };
  },

  oro() {
    const base = FCC.map((p) => ({ el: 'Au', p }));
    return { atomos: cubica(base, 2), celda: 1, escala: 2.4, enlaces: [['Au', 'Au', 0.72]] };
  },

  fluorita() {
    const F = [];
    for (const x of [0.25, 0.75]) for (const y of [0.25, 0.75]) for (const z of [0.25, 0.75]) F.push([x, y, z]);
    const base = [...FCC.map((p) => ({ el: 'Ca', p })), ...F.map((p) => ({ el: 'F', p }))];
    return { atomos: cubica(base, 2), celda: 1, escala: 2.6, enlaces: [['Ca', 'F', 0.45]] };
  },

  pirita() {
    // Hierro en red cúbica centrada en caras; parejas de azufre en los huecos.
    const u = 0.115;
    const base = [
      ...FCC.map((p) => ({ el: 'Fe', p })),
      ...mover(FCC, [0.5, 0, 0]).map((p, i) => {
        const d = TETRA[[2, 0, 1, 3][i]]; // cada pareja mira hacia su diagonal (grupo Pa-3, u = 0,385)
        return { el: 'S', p: [p[0] + d[0] * u, p[1] + d[1] * u, p[2] + d[2] * u], extra: [{ el: 'S', o: [-2 * d[0] * u, -2 * d[1] * u, -2 * d[2] * u] }] };
      }),
    ];
    return { atomos: cubica(base, 2), celda: 1, escala: 2.6, enlaces: [['Fe', 'S', 0.45], ['S', 'S', 0.42]] };
  },

  cuarzo() {
    // Cuarzo alfa real (P3₂21): tetraedros SiO4 que giran en espiral alrededor del eje vertical.
    const u = 0.4697, [x, y, z] = [0.4135, 0.2669, 0.7858], t = 1 / 3;
    const base = [
      ...[[u, 0, 2 * t], [0, u, t], [-u, -u, 0]].map((p) => ({ el: 'Si', p })),
      ...[[x, y, z], [-y, x - y, z + 2 * t], [y - x, -x, z + t], [y, x, -z], [x - y, -y, t - z], [-x, y - x, 2 * t - z]].map((p) => ({ el: 'O', p })),
    ].map((b) => ({ ...b, p: b.p.map((v) => ((v % 1) + 1) % 1) }));
    return { ...hexagonal(4.913, 5.405, base, [2, 2, 2]), escala: 0.62, enlaces: [['Si', 'O', 1.8]] };
  },

  hielo() {
    // Hielo Ih real (el de los copos): oxígenos en anillos de 6, cada uno con 2 hidrógenos.
    const a = 4.5, c = 7.32, z = 0.0622, t = 1 / 3;
    const base = [[t, 2 * t, z], [2 * t, t, 1 - z], [2 * t, t, 0.5 + z], [t, 2 * t, 0.5 - z]].map((p) => ({ el: 'O', p }));
    const red = hexagonal(a, c, base, [2, 2, 1], 1); // con vecinos de fuera para cerrar los bordes
    const O = red.atomos, pares = [];
    O.forEach((o, i) => O.forEach((q, j) => { if (j > i && !(o.fuera && q.fuera) && dist(o.p, q.p) < 3) pares.push([i, j]); }));
    // Reglas del hielo: entre dos oxígenos hay un solo hidrógeno y cada oxígeno es dueño de 2.
    const dueno = pares.map(([i, j], k) => (k % 2 ? i : j));
    const tiene = O.map((_, i) => dueno.filter((d) => d === i).length);
    const falta = (i) => (O[i].fuera ? 0 : 2 - tiene[i]);
    let semilla = 7;
    for (let v = 0; v < 2000 && O.some((_, i) => falta(i)); v++)
      pares.forEach(([i, j], k) => {
        const yo = dueno[k], otro = yo === i ? j : i;
        semilla = (semilla * 16807) % 2147483647;
        const antes = Math.abs(falta(yo)) + Math.abs(falta(otro));
        tiene[yo]--; tiene[otro]++;
        const despues = Math.abs(falta(yo)) + Math.abs(falta(otro));
        if (despues < antes || (despues === antes && semilla % 4 === 0)) dueno[k] = otro;
        else { tiene[yo]++; tiene[otro]--; }
      });
    const H = pares.flatMap(([i, j], k) => {
      if (O[dueno[k]].fuera) return [];
      const A = O[dueno[k]].p, B = O[dueno[k] === i ? j : i].p, f = 0.98 / dist(A, B);
      return [{ el: 'H', p: A.map((v, e) => v + (B[e] - v) * f) }];
    });
    return { atomos: [...O.filter((o) => !o.fuera), ...H], vectores: red.vectores, escala: 0.5, enlaces: [['O', 'H', 1.1]], puentes: [['O', 'H', 2]] };
  },

  galena() {
    const base = [
      ...FCC.map((p) => ({ el: 'Pb', p })),
      ...mover(FCC, [0.5, 0, 0]).map((p) => ({ el: 'S', p })),
    ];
    return { atomos: cubica(base, 2), celda: 1, escala: 2.6, enlaces: [['Pb', 'S', 0.55]] };
  },

  esfalerita() {
    // Como el diamante, pero alternando zinc y azufre.
    const base = [
      ...FCC.map((p) => ({ el: 'Zn', p })),
      ...mover(FCC, [0.25, 0.25, 0.25]).map((p) => ({ el: 'S', p })),
    ];
    return { atomos: cubica(base, 2), celda: 1, escala: 2.6, enlaces: [['Zn', 'S', 0.45]] };
  },

  cobre() {
    const base = FCC.map((p) => ({ el: 'Cu', p }));
    return { atomos: cubica(base, 2), celda: 1, escala: 2.4, enlaces: [['Cu', 'Cu', 0.72]] };
  },

  cuprita() {
    // Oxígenos en las esquinas y el centro; cobres entre ellos.
    const base = [
      ...[[0, 0, 0], [0.5, 0.5, 0.5]].map((p) => ({ el: 'O', p })),
      ...[[0.25, 0.25, 0.25], [0.75, 0.75, 0.25], [0.75, 0.25, 0.75], [0.25, 0.75, 0.75]].map((p) => ({ el: 'Cu', p })),
    ];
    return { atomos: cubica(base, 2), celda: 1, escala: 2.8, enlaces: [['Cu', 'O', 0.45]] };
  },

  calcita() {
    // Calcita real (R-3c): pisos de calcio y pisos de triángulos CO3 que se alternan.
    const x = 0.2578;
    const suelta = [
      { el: 'Ca', p: [0, 0, 0] }, { el: 'Ca', p: [0, 0, 0.5] },
      { el: 'C', p: [0, 0, 0.25] }, { el: 'C', p: [0, 0, 0.75] },
      ...[[x, 0], [0, x], [-x, -x]].map(([i, j]) => ({ el: 'O', p: [i, j, 0.25] })),
      ...[[-x, 0], [0, -x], [x, x]].map(([i, j]) => ({ el: 'O', p: [i, j, 0.75] })),
    ];
    const base = [[0, 0, 0], [2 / 3, 1 / 3, 1 / 3], [1 / 3, 2 / 3, 2 / 3]].flatMap((m) =>
      suelta.map((b) => ({ el: b.el, p: b.p.map((v, e) => (((v + m[e]) % 1) + 1) % 1) })));
    return { ...hexagonal(4.99, 17.06, base, [2, 2, 1]), escala: 0.42, enlaces: [['C', 'O', 1.4], ['Ca', 'O', 2.5]] };
  },

  rutilo() {
    // Red tetragonal (una caja un poco aplastada): cada titanio rodeado por 6 oxígenos.
    const u = 0.305, c = 0.644;
    const base = [
      ...[[0, 0, 0], [0.5, 0.5, 0.5]].map((p) => ({ el: 'Ti', p })),
      ...[[u, u, 0], [1 - u, 1 - u, 0], [0.5 + u, 0.5 - u, 0.5], [0.5 - u, 0.5 + u, 0.5]].map((p) => ({ el: 'O', p })),
    ];
    const atomos = cubica(base, 2).map((a) => ({ ...a, p: [a.p[0], a.p[1], a.p[2] * c] }));
    return { atomos, celda: [1, 1, c], escala: 2.8, enlaces: [['Ti', 'O', 0.45]] };
  },

  azufre() {
    // Moléculas de 8 azufres en forma de corona, apiladas.
    const atomos = [];
    const R = 0.5, alto = 0.12, sep = 1.6;
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 2; j++)
        for (let k = 0; k < 2; k++) {
          const girada = (i + j + k) % 2 === 1;
          for (let n = 0; n < 8; n++) {
            const a = (n * Math.PI) / 4;
            let p = [R * Math.cos(a), (n % 2 ? alto : -alto), R * Math.sin(a)];
            if (girada) p = [p[0], p[2], -p[1]];
            atomos.push({ el: 'S', p: [p[0] + i * sep, p[1] + j * sep, p[2] + k * sep] });
          }
        }
    return { atomos, celda: null, escala: 2.0, enlaces: [['S', 'S', 0.5]] };
  },

  grafito() {
    // Capas de hexágonos (panal de abejas) apiladas.
    const atomos = [];
    const a1 = [1, 0], a2 = [0.5, Math.sqrt(3) / 2];
    const b = [(a1[0] + a2[0]) / 3, (a1[1] + a2[1]) / 3];
    const capas = 3, sep = 1.25, radio = 2.3;
    for (let l = 0; l < capas; l++) {
      const desplaza = l % 2 ? b : [0, 0];
      for (let i = -5; i <= 5; i++)
        for (let j = -5; j <= 5; j++)
          for (const base of [[0, 0], b]) {
            const x = i * a1[0] + j * a2[0] + base[0] + desplaza[0];
            const z = i * a1[1] + j * a2[1] + base[1] + desplaza[1];
            if (Math.hypot(x, z) > radio) continue;
            atomos.push({ el: 'C', p: [x, (l - (capas - 1) / 2) * sep, z] });
          }
    }
    // Quitamos átomos del borde con un solo vecino para que quede bonito.
    const vecinos = (a) => atomos.filter((o) => o !== a && Math.abs(o.p[1] - a.p[1]) < 0.01 && dist(o.p, a.p) < 0.6).length;
    const limpios = atomos.filter((a) => vecinos(a) >= 2);
    return { atomos: limpios, celda: null, escala: 1.9, enlaces: [['C', 'C', 0.6]], centrado: true };
  },
};

/** Celda real (de src/data/redes.js) repetida unas cuantas veces. El eje c queda vertical. */
function desdeRed({ celda: [a, b, c, al, be, ga], atomos: base, repetir: n }) {
  const [A, B, G] = [al, be, ga].map((x) => (x * Math.PI) / 180);
  const cx = c * Math.cos(B), cy = (c * (Math.cos(A) - Math.cos(B) * Math.cos(G))) / Math.sin(G);
  // x, y, z de cristalografía -> pantalla (x, z, y): así c apunta hacia arriba
  const vec = [[a, 0, 0], [b * Math.cos(G), 0, b * Math.sin(G)], [cx, Math.sqrt(c * c - cx * cx - cy * cy), cy]];
  const atomos = [];
  for (const [el, ...p] of base)
    for (let i = -1; i <= n[0]; i++) for (let j = -1; j <= n[1]; j++) for (let k = -1; k <= n[2]; k++) {
      const q = [p[0] + i, p[1] + j, p[2] + k];
      if (!q.every((v, e) => v > -0.001 && v < n[e] + 0.001)) continue;
      atomos.push({ el, p: [0, 1, 2].map((e) => q[0] * vec[0][e] + q[1] * vec[1][e] + q[2] * vec[2][e]) });
    }
  return { atomos, vectores: vec };
}

export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** Devuelve { atomos, enlaces:[[i,j]], puentes:[[i,j]], celda, escala } listo para dibujar. */
export function generarCristal(tipo) {
  const r = REDES[tipo];
  const g = r ? { ...desdeRed(r), escala: 0.55, enlaces: r.enlaces } : GENERADORES[tipo]();
  let atomos = g.atomos;
  const buscar = (reglas) => {
    const res = [];
    if (!reglas) return res;
    for (let i = 0; i < atomos.length; i++)
      for (let j = i + 1; j < atomos.length; j++) {
        const a = atomos[i], b = atomos[j];
        const d = dist(a.p, b.p);
        for (const [x, y, max] of reglas) {
          if (((a.el === x && b.el === y) || (a.el === y && b.el === x)) && d < max) {
            res.push([i, j]);
            break;
          }
        }
      }
    return res;
  };
  // Fuera átomos sueltos (sin ningún enlace) que quedan en los bordes.
  const conEnlace = new Set(buscar(g.enlaces).flat());
  atomos = atomos.filter((_, i) => conEnlace.has(i));
  const enlaces = buscar(g.enlaces);
  // Los "puentes" (enlaces de hidrógeno) excluyen los enlaces normales.
  const normales = new Set(enlaces.map(([i, j]) => i + '-' + j));
  const puentes = buscar(g.puentes).filter(([i, j]) => !normales.has(i + '-' + j));
  return { ...g, atomos, enlaces, puentes };
}
