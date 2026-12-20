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
        const d = TETRA[i]; // cada pareja mira hacia un lado distinto
        return { el: 'S', p: [p[0] + d[0] * u, p[1] + d[1] * u, p[2] + d[2] * u], extra: [{ el: 'S', o: [-2 * d[0] * u, -2 * d[1] * u, -2 * d[2] * u] }] };
      }),
    ];
    return { atomos: cubica(base, 2), celda: 1, escala: 2.6, enlaces: [['Fe', 'S', 0.45], ['S', 'S', 0.42]] };
  },

  cuarzo() {
    // Red de tetraedros SiO4 que comparten esquinas (modelo tipo cristobalita).
    const k = 0.125;
    const base = [
      ...FCC.map((p) => ({ el: 'Si', p, extra: TETRA.map((d) => ({ el: 'O', o: [d[0] * k, d[1] * k, d[2] * k] })) })),
      ...mover(FCC, [0.25, 0.25, 0.25]).map((p) => ({ el: 'Si', p })),
    ];
    let atomos = cubica(base, 1);
    // Quitamos oxígenos sueltos que se salen de la caja.
    atomos = atomos.filter((a) => a.p.every((v) => v >= -0.01 && v <= 1.01));
    return { atomos, celda: 1, escala: 4.6, enlaces: [['Si', 'O', 0.25]] };
  },

  hielo() {
    // Oxígenos en red tipo diamante; cada uno con 2 hidrógenos (reglas del hielo).
    const k = 0.35 * 0.25;
    const [d1, d2, d3, d4] = TETRA;
    const base = [
      ...FCC.map((p) => ({ el: 'O', p, extra: [d1, d2].map((d) => ({ el: 'H', o: [d[0] * k, d[1] * k, d[2] * k] })) })),
      ...mover(FCC, [0.25, 0.25, 0.25]).map((p) => ({ el: 'O', p, extra: [d3, d4].map((d) => ({ el: 'H', o: [-d[0] * k, -d[1] * k, -d[2] * k] })) })),
    ];
    return { atomos: cubica(base, 1), celda: 1, escala: 4.6, enlaces: [['O', 'H', 0.16]], puentes: [['O', 'H', 0.3]] };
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
    // Modelo simplificado: calcios y grupos carbonato (un carbono con 3 oxígenos en triángulo).
    const r = 0.16;
    const e1 = [1 / Math.SQRT2, -1 / Math.SQRT2, 0];
    const e2 = [1 / Math.sqrt(6), 1 / Math.sqrt(6), -2 / Math.sqrt(6)];
    const triangulo = [0, 1, 2].map((k) => {
      const a = (k * 2 * Math.PI) / 3;
      return { el: 'O', o: [0, 1, 2].map((i) => r * (Math.cos(a) * e1[i] + Math.sin(a) * e2[i])) };
    });
    const base = [
      ...FCC.map((p) => ({ el: 'Ca', p })),
      ...mover(FCC, [0.5, 0, 0]).map((p) => ({ el: 'C', p, extra: triangulo })),
    ];
    return { atomos: cubica(base, 2), celda: 1, escala: 2.8, enlaces: [['C', 'O', 0.2], ['Ca', 'O', 0.42]] };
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

export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** Devuelve { atomos, enlaces:[[i,j]], puentes:[[i,j]], celda, escala } listo para dibujar. */
export function generarCristal(tipo) {
  const g = GENERADORES[tipo]();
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
