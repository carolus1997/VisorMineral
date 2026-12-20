// Empaqueta protones y neutrones en una bola compacta, como en un núcleo real:
// bolitas iguales, tocándose sin atravesarse y bien mezcladas.

const cache = new Map();

/** Devuelve { puntos: [[x,y,z,esProton]], radio } con bolitas de radio 1. */
export function empaquetarNucleo(protones, neutrones) {
  const clave = protones + '-' + neutrones;
  if (cache.has(clave)) return cache.get(clave);
  const n = protones + neutrones;
  const p = [];
  // Salida: puntos repartidos por todo el volumen de una bola algo holgada.
  const R = 1.35 * Math.cbrt(n);
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n, a = i * 2.399963;
    // La distancia al centro usa otra secuencia: así no se forma una espiral.
    const r = n === 1 ? 0 : R * Math.cbrt(((i * 0.7548776662 + 0.5) % 1) * 0.98 + 0.02);
    const c = Math.sqrt(1 - y * y);
    p.push([r * c * Math.cos(a), r * y, r * c * Math.sin(a)]);
  }
  // La "fuerza fuerte" las junta hacia el centro y las bolas no se dejan atravesar.
  const vueltas = n > 150 ? 110 : 180;
  for (let v = 0; v < vueltas; v++) {
    const tiron = 0.06 * (1 - v / vueltas);
    for (const q of p) for (let k = 0; k < 3; k++) q[k] *= 1 - tiron;
    for (let rep = 0; rep < 3; rep++)
      for (let i = 0; i < n; i++)
        for (let j = i + 1; j < n; j++) {
          const A = p[i], B = p[j];
          const dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2];
          const d2 = dx * dx + dy * dy + dz * dz;
          if (d2 >= 4) continue;
          const d = Math.sqrt(d2) || 1e-6, e = (2 - d) / (2 * d);
          A[0] -= dx * e; A[1] -= dy * e; A[2] -= dz * e;
          B[0] += dx * e; B[1] += dy * e; B[2] += dz * e;
        }
  }
  const centro = [0, 1, 2].map((k) => p.reduce((s, q) => s + q[k], 0) / (n || 1));
  p.forEach((q) => centro.forEach((c, k) => (q[k] -= c)));

  // Los protones se repelen entre sí: los repartimos intercalados entre los neutrones.
  const esP = new Array(n).fill(false);
  const repulsion = new Float64Array(n);
  for (let k = 0; k < protones; k++) {
    let mejor = -1;
    for (let i = 0; i < n; i++)
      if (!esP[i] && (mejor < 0 || repulsion[i] + 1e-4 * Math.hypot(...p[i]) < repulsion[mejor] + 1e-4 * Math.hypot(...p[mejor]))) mejor = i;
    esP[mejor] = true;
    for (let i = 0; i < n; i++) {
      const d = Math.hypot(p[i][0] - p[mejor][0], p[i][1] - p[mejor][1], p[i][2] - p[mejor][2]);
      if (d < 3.2 && i !== mejor) repulsion[i] += 1 / d ** 2; // solo cuentan las vecinas
    }
  }
  const res = {
    puntos: p.map((q, i) => [...q, esP[i]]),
    radio: n ? Math.max(...p.map((q) => Math.hypot(...q))) + 1 : 1,
  };
  cache.set(clave, res);
  return res;
}
