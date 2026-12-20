// Inferencia geológica: de las rocas de una zona a los minerales que podrían aparecer.
// Las descripciones vienen del IGME (MAGNA 1:50.000 y mapa litoestratigráfico 1:200.000).

/** Mayúsculas, sin acentos y con las erratas frecuentes del mapa arregladas. */
export const normalizar = (t) =>
  (t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/VERICOLOR/g, 'VERSICOLOR').replace(/\s+/g, ' ').trim();

const KEUPER = /KEUPER|ARCILLAS?[^.;]{0,25}(VERSICOLOR|ABIGARRAD|VARIEGAD)/;
const GRANITO = /GRANIT|ADAMELLIT|GRANODIORIT|LEUCOGRANIT/;

// fuerza: 2 = encaja muy bien; 1 = es posible
export const REGLAS = [
  { mineral: 'yeso', fuerza: 2, re: /YESO|YESIFER/, no: /PSEUDOMORFO/, razon: 'El mapa dice que aquí hay yesos: son restos de lagos y mares que se secaron.' },
  { mineral: 'yeso', fuerza: 1, re: /EVAPORIT|KEUPER/, razon: 'Hay rocas de mares evaporados, que suelen llevar yeso.' },
  { mineral: 'rosa', fuerza: 1, re: /(ARCILL|MARGA|LUTITA)[^.]{0,60}YES|YES[^.]{0,60}(ARCILL|MARGA|LUTITA)/, razon: 'Los yesos están entre arcillas y margas: ahí crecen los cristales con forma de rosa.' },
  { mineral: 'jacinto', fuerza: 1, re: KEUPER, razon: 'Son arcillas de colores del Triásico (Keuper), donde crecen cuarzos rojos de dos puntas.' },
  { mineral: 'aragonito', fuerza: 1, re: KEUPER, razon: 'Son arcillas del Keuper, las mismas en las que se descubrió el aragonito.' },
  { mineral: 'halita', fuerza: 2, re: /HALITA|SAL GEMA|\bSALES\b/, razon: 'El mapa señala capas de sal.' },
  { mineral: 'halita', fuerza: 1, re: /KEUPER/, razon: 'En el Keuper suele haber sal enterrada. Busca manantiales y antiguas salinas.' },
  { mineral: 'silex', fuerza: 2, re: /SILEX|PEDERNAL/, razon: 'El mapa nombra el sílex, la piedra de las herramientas prehistóricas.' },
  { mineral: 'calcita', fuerza: 1, re: /CALIZA|DOLOMI|MARMOL/, razon: 'En las grietas de las calizas el agua deja cristales de calcita.' },
  { mineral: 'granate', fuerza: 2, re: /GRANAT/, razon: 'El mapa nombra los granates en esta roca.' },
  { mineral: 'granate', fuerza: 1, re: /MICAESQUIST|MICACIT|PARAGNEIS|MIGMATIT|\bGNEIS/, razon: 'Son rocas muy cocinadas bajo montañas, y ahí crecen granates.' },
  { mineral: 'estaurolita', fuerza: 2, re: /ESTAUROLIT/, razon: 'El mapa nombra la estaurolita, la piedra de la cruz.' },
  { mineral: 'andalucita', fuerza: 2, re: /ANDALUCIT|QUIASTOLIT|CORNEANA|MOSQUEAD/, razon: 'Un magma horneó estas rocas, y en ellas crece la andalucita.' },
  { mineral: 'cuarzo', fuerza: 2, re: /(FILON|DIQUE|VENA)[^.;]{0,25}CUARZO|CUARZO (FILON|DE FILON)/, razon: 'Hay filones de cuarzo dibujados en el mapa.' },
  { mineral: 'cuarzo', fuerza: 1, re: new RegExp(GRANITO.source + '|PEGMATIT|CUARCIT'), razon: 'El granito y la cuarcita llevan cuarzo. En sus huecos a veces hay cristales.' },
  { mineral: 'feldespato', fuerza: 2, re: new RegExp(GRANITO.source + '|PEGMATIT|PORFID'), razon: 'El granito está lleno de feldespato: los granos blancos o rosas.' },
  { mineral: 'mica', fuerza: 2, re: /DOS MICAS|PEGMATIT|MICAESQUIST|MICACIT|MOSCOVIT|BIOTIT/, razon: 'Son rocas con mucha mica: brillan como espejitos.' },
  { mineral: 'turmalina', fuerza: 2, re: /TURMALIN/, razon: 'El mapa nombra la turmalina.' },
  { mineral: 'turmalina', fuerza: 1, re: /PEGMATIT|LEUCOGRANIT/, razon: 'En los granitos más claros y en las pegmatitas crecen turmalinas negras.' },
  { mineral: 'pirita', fuerza: 1, re: /PIRIT(?!IC)|PIRITOS/, razon: 'El mapa nombra la pirita en estas rocas.' },
  { mineral: 'pirita', fuerza: 1, re: /PIZARRAS? NEGR|LUTITAS? NEGR|AMPELIT|CARBONOS/, razon: 'En las rocas negras, que nacieron sin oxígeno, crecen cubitos de pirita.' },
  { mineral: 'olivino', fuerza: 1, re: /BASALT|BASANIT|LIMBURGIT|OLIVIN|LHERZOLIT/, razon: 'En las lavas oscuras se ven granitos verdes de olivino.' },
  { mineral: 'serpentina', fuerza: 2, re: /SERPENTIN|PERIDOTIT|ULTRABASIC/, razon: 'Aquí asoma roca del manto, que se convierte en serpentina verde.' },
  { mineral: 'sepiolita', fuerza: 2, re: /SEPIOLIT/, razon: 'El mapa nombra la sepiolita, una arcilla que flota de lo ligera que es.' },
];

/** unidades: descripciones de roca. Devuelve { mineral: { fuerza, razon, roca } } con la mejor prueba de cada uno. */
export function inferirPorRocas(unidades) {
  const res = {};
  for (const original of unidades) {
    const t = normalizar(original);
    if (t.length < 3) continue;
    for (const r of REGLAS) {
      if (!r.re.test(t) || r.no?.test(t)) continue;
      if (!res[r.mineral] || res[r.mineral].fuerza < r.fuerza) res[r.mineral] = { fuerza: r.fuerza, razon: r.razon, roca: original.trim() };
    }
  }
  return res;
}

/** Distancia en km entre dos puntos [lon, lat]. */
export function distanciaKm([x1, y1], [x2, y2]) {
  const g = Math.PI / 180, dy = (y2 - y1) * g, dx = (x2 - x1) * g;
  const a = Math.sin(dy / 2) ** 2 + Math.cos(y1 * g) * Math.cos(y2 * g) * Math.sin(dx / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(a));
}

/**
 * Junta las tres pruebas. Cuantas más coinciden, más estrellas:
 *  museo  = un museo guarda un ejemplar del municipio
 *  mina   = el IGME tiene registradas minas, canteras o indicios cerca
 *  roca   = el tipo de roca encaja
 */
export function valorar({ rocas = {}, minas = {}, museo = {} }) {
  const todos = new Set([...Object.keys(rocas), ...Object.keys(minas), ...Object.keys(museo)]);
  return [...todos].map((mineral) => {
    const r = rocas[mineral], m = minas[mineral], d = museo[mineral];
    const puntos = (d ? 3 : 0) + (m ? (m.n >= 3 ? 2 : 1) : 0) + (r ? r.fuerza : 0);
    return { mineral, puntos, nivel: d || puntos >= 4 ? 3 : puntos >= 2 ? 2 : 1, roca: r, mina: m, museo: d };
  }).sort((a, b) => b.nivel - a.nivel || b.puntos - a.puntos);
}
