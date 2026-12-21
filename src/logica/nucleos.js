// Consultas sobre el mapa de núcleos (datos del OIEA en src/data/nucleidos.js).
import { NUCLEIDOS } from '../data/nucleidos.js';

/** Código de 2 letras del núcleo con z protones y n neutrones, o null si nadie lo ha visto. */
export function codigo(z, n) {
  const fila = NUCLEIDOS[z - 1];
  if (!fila) return null;
  const i = n - fila[0];
  const c = fila[1].slice(2 * i, 2 * i + 2);
  return i < 0 || c.length < 2 || c === '..' ? null : c;
}

/** Números de neutrones con los que el elemento z es estable (o casi). */
export function estables(z) {
  const fila = NUCLEIDOS[z - 1];
  if (!fila) return [];
  const r = [];
  for (let i = 0; i < fila[1].length / 2; i++) if ('EP'.includes(fila[1][2 * i])) r.push(fila[0] + i);
  return r;
}

const DURA = ['más de un año', 'más de un día', 'unos segundos o minutos', 'menos de un segundo'];
const MOTIVO = {
  b: 'Le sobran neutrones: uno de ellos se convertirá en protón.',
  c: 'Le faltan neutrones: los protones se empujan demasiado y uno se convierte en neutrón.',
  a: 'Es demasiado grande: escupe una bolita de helio (2 protones y 2 neutrones).',
  f: 'Es tan grande que se parte en dos trozos.',
  p: 'No hay pegamento para tantos protones: escupe uno.',
  n: 'No hay sitio para tantos neutrones: escupe uno.',
  x: 'Es tan raro que casi no se sabe cómo se rompe.',
};

/** Cómo es ese núcleo, contado para un niño. */
export function describir(z, n) {
  const c = codigo(z, n);
  if (z < 1) return { estado: 'nada', titulo: 'Sin protones no hay elemento', texto: 'Pon al menos un protón.' };
  if (!c) {
    const lista = estables(z);
    const pocos = lista.length ? n < lista[0] : n < z;
    return { estado: 'imposible', titulo: 'Se deshace al instante', texto: pocos
      ? 'Faltan muchísimos neutrones: el empuje de los protones lo rompe antes de formarse.'
      : 'Sobran muchísimos neutrones: se escapan antes de quedarse pegados.' };
  }
  if (c === 'E0') return { estado: 'estable', titulo: '¡Estable!', texto: 'Este núcleo dura para siempre: el pegamento gana al empuje.' };
  if (c === 'P0') return { estado: 'estable', titulo: 'Casi estable', texto: 'Se rompe, pero tarda más de 30 millones de años. ¡Todavía queda en la Tierra desde que se formó!' };
  return { estado: 'inestable', titulo: `Inestable: dura ${DURA[+c[1]]}`, texto: MOTIVO[c[0]] || MOTIVO.x, tipo: c[0], dura: +c[1] };
}

/**
 * Fuerzas del núcleo (fórmula de Weizsäcker, en MeV): el pegamento de la fuerza fuerte
 * crece con todas las bolitas; el empuje eléctrico solo con los protones, y mucho más deprisa.
 */
export function fuerzas(z, n) {
  const a = z + n;
  if (!a) return { pegamento: 0, empuje: 0 };
  const pegamento = Math.max(0, 15.75 * a - 17.8 * a ** (2 / 3));
  const empuje = (0.711 * z * (z - 1)) / Math.cbrt(a);
  return { pegamento, empuje };
}
