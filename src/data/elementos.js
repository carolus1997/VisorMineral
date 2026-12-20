// Datos de los 118 elementos, pensados para un niño de 7 años.

const SIMBOLOS = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' ');

const NOMBRES = ['Hidrógeno', 'Helio', 'Litio', 'Berilio', 'Boro', 'Carbono', 'Nitrógeno', 'Oxígeno', 'Flúor', 'Neón',
  'Sodio', 'Magnesio', 'Aluminio', 'Silicio', 'Fósforo', 'Azufre', 'Cloro', 'Argón', 'Potasio', 'Calcio',
  'Escandio', 'Titanio', 'Vanadio', 'Cromo', 'Manganeso', 'Hierro', 'Cobalto', 'Níquel', 'Cobre', 'Zinc',
  'Galio', 'Germanio', 'Arsénico', 'Selenio', 'Bromo', 'Kriptón', 'Rubidio', 'Estroncio', 'Itrio', 'Circonio',
  'Niobio', 'Molibdeno', 'Tecnecio', 'Rutenio', 'Rodio', 'Paladio', 'Plata', 'Cadmio', 'Indio', 'Estaño',
  'Antimonio', 'Telurio', 'Yodo', 'Xenón', 'Cesio', 'Bario', 'Lantano', 'Cerio', 'Praseodimio', 'Neodimio',
  'Prometio', 'Samario', 'Europio', 'Gadolinio', 'Terbio', 'Disprosio', 'Holmio', 'Erbio', 'Tulio', 'Iterbio',
  'Lutecio', 'Hafnio', 'Tantalio', 'Wolframio', 'Renio', 'Osmio', 'Iridio', 'Platino', 'Oro', 'Mercurio',
  'Talio', 'Plomo', 'Bismuto', 'Polonio', 'Astato', 'Radón', 'Francio', 'Radio', 'Actinio', 'Torio',
  'Protactinio', 'Uranio', 'Neptunio', 'Plutonio', 'Americio', 'Curio', 'Berkelio', 'Californio', 'Einstenio', 'Fermio',
  'Mendelevio', 'Nobelio', 'Lawrencio', 'Rutherfordio', 'Dubnio', 'Seaborgio', 'Bohrio', 'Hasio', 'Meitnerio', 'Darmstatio',
  'Roentgenio', 'Copernicio', 'Nihonio', 'Flerovio', 'Moscovio', 'Livermorio', 'Teneso', 'Oganesón'];

// Número másico (protones + neutrones) del isótopo MÁS ABUNDANTE en la naturaleza,
// o el más estable conocido en los elementos radiactivos. Así cada núcleo es uno real.
const MASAS = [1, 4, 7, 9, 11, 12, 14, 16, 19, 20, 23, 24, 27, 28, 31, 32, 35, 40, 39, 40,
  45, 48, 51, 52, 55, 56, 59, 58, 63, 64, 69, 74, 75, 80, 79, 84, 85, 88, 89, 90,
  93, 98, 98, 102, 103, 106, 107, 114, 115, 120, 121, 130, 127, 132, 133, 138, 139, 140, 141, 142,
  145, 152, 153, 158, 159, 164, 165, 166, 169, 174, 175, 180, 181, 184, 187, 192, 193, 195, 197, 202,
  205, 208, 209, 209, 210, 222, 223, 226, 227, 232, 231, 238, 237, 244, 243, 247, 247, 251, 252, 257,
  258, 259, 266, 267, 268, 269, 270, 277, 278, 281, 282, 285, 286, 289, 290, 293, 294, 294];

export const CATEGORIAS = {
  alcalino:       { nombre: 'Metales alcalinos',       color: '#ff3b6b', desc: 'Metales blanditos y muy nerviosos: ¡si tocan el agua hacen chispas!' },
  alcalinoterreo: { nombre: 'Metales alcalinotérreos', color: '#ff9f1c', desc: 'Metales que se esconden en rocas, huesos y conchas de mar.' },
  transicion:     { nombre: 'Metales de transición',   color: '#00e5ff', desc: 'Los metales de toda la vida: duros, brillantes y buenos para la electricidad.' },
  otrosmetales:   { nombre: 'Otros metales',           color: '#4dff88', desc: 'Metales más blanditos que se derriten con facilidad.' },
  metaloide:      { nombre: 'Metaloides',              color: '#b388ff', desc: 'Mitad metal, mitad no metal. ¡Son unos indecisos!' },
  nometal:        { nombre: 'No metales',              color: '#c6ff00', desc: 'Los elementos de la vida: ¡tú estás hecho sobre todo de ellos!' },
  halogeno:       { nombre: 'Halógenos',               color: '#ffee00', desc: 'Les encanta juntarse con los metales para formar sales.' },
  noble:          { nombre: 'Gases nobles',            color: '#ff00e5', desc: 'Gases muy tranquilos que no se juntan con nadie. ¡Brillan en los carteles de neón!' },
  lantanido:      { nombre: 'Lantánidos',              color: '#ff6ec7', desc: 'Las "tierras raras": están dentro de imanes, pantallas y móviles.' },
  actinido:       { nombre: 'Actínidos',               color: '#ff7b3d', desc: 'Elementos radiactivos con muchísima energía guardada en su núcleo.' },
};

function categoria(z) {
  if ([3, 11, 19, 37, 55, 87].includes(z)) return 'alcalino';
  if ([4, 12, 20, 38, 56, 88].includes(z)) return 'alcalinoterreo';
  if (z >= 57 && z <= 71) return 'lantanido';
  if (z >= 89 && z <= 103) return 'actinido';
  if ([2, 10, 18, 36, 54, 86, 118].includes(z)) return 'noble';
  if ([9, 17, 35, 53, 85, 117].includes(z)) return 'halogeno';
  if ([1, 6, 7, 8, 15, 16, 34].includes(z)) return 'nometal';
  if ([5, 14, 32, 33, 51, 52].includes(z)) return 'metaloide';
  if ((z >= 21 && z <= 30) || (z >= 39 && z <= 48) || (z >= 72 && z <= 80) || (z >= 104 && z <= 112)) return 'transicion';
  return 'otrosmetales';
}

// Posición en la tabla: fila (1-7, y 9-10 para lantánidos/actínidos) y columna (1-18).
function posicion(z) {
  if (z === 1) return { fila: 1, col: 1, periodo: 1 };
  if (z === 2) return { fila: 1, col: 18, periodo: 1 };
  const inicios = [[3, 2], [11, 3], [19, 4], [37, 5], [55, 6], [87, 7]];
  let periodo = 0, inicio = 0;
  for (const [s, p] of inicios) if (z >= s) { inicio = s; periodo = p; }
  const i = z - inicio;
  if (periodo <= 3) return { fila: periodo, col: i < 2 ? i + 1 : i + 11, periodo };
  if (periodo <= 5) return { fila: periodo, col: i + 1, periodo };
  if (i < 2) return { fila: periodo, col: i + 1, periodo };
  if (i <= 16) return { fila: periodo + 3, col: i + 1, periodo }; // fila 9 o 10
  return { fila: periodo, col: i - 13, periodo };
}

// Electrones por capa (modelo de Bohr) usando el orden de llenado, con las excepciones conocidas.
const ORDEN = ['1s', '2s', '2p', '3s', '3p', '4s', '3d', '4p', '5s', '4d', '5p', '6s', '4f', '5d', '6p', '7s', '5f', '6d', '7p'];
const CAP = { s: 2, p: 6, d: 10, f: 14 };
const EXCEPCIONES = {
  24: [2, 8, 13, 1], 29: [2, 8, 18, 1], 41: [2, 8, 18, 12, 1], 42: [2, 8, 18, 13, 1], 44: [2, 8, 18, 15, 1],
  45: [2, 8, 18, 16, 1], 46: [2, 8, 18, 18], 47: [2, 8, 18, 18, 1], 57: [2, 8, 18, 18, 9, 2], 58: [2, 8, 18, 19, 9, 2],
  64: [2, 8, 18, 25, 9, 2], 78: [2, 8, 18, 32, 17, 1], 79: [2, 8, 18, 32, 18, 1], 89: [2, 8, 18, 32, 18, 9, 2],
  90: [2, 8, 18, 32, 18, 10, 2], 91: [2, 8, 18, 32, 20, 9, 2], 92: [2, 8, 18, 32, 21, 9, 2], 93: [2, 8, 18, 32, 22, 9, 2],
  96: [2, 8, 18, 32, 25, 9, 2], 103: [2, 8, 18, 32, 32, 8, 3],
};
export function capas(z) {
  if (EXCEPCIONES[z]) return EXCEPCIONES[z];
  const res = [];
  let quedan = z;
  for (const orb of ORDEN) {
    if (quedan <= 0) break;
    const n = +orb[0];
    const c = Math.min(CAP[orb[1]], quedan);
    res[n - 1] = (res[n - 1] || 0) + c;
    quedan -= c;
  }
  return Array.from(res, (v) => v || 0);
}

const CURIOSIDADES = {
  1: '¡Soy el elemento más ligero y el más abundante del universo! Las estrellas como el Sol están llenas de mí.',
  2: 'Si me metes en un globo, ¡el globo sale volando! Y si me respiras, tu voz suena como la de un dibujo animado.',
  3: 'Estoy dentro de las baterías de las tablets y los móviles.',
  6: 'Soy el rey de los disfraces: puedo ser diamante, súper duro, o grafito, la mina de los lápices.',
  7: 'Casi todo el aire que respiras soy yo: ¡4 de cada 5 trocitos de aire!',
  8: 'Me respiras ahora mismo. Sin mí no podrías vivir... ¡ni el fuego podría arder!',
  9: 'Estoy en la pasta de dientes para que tus dientes sean fuertes.',
  10: 'Brillo de color rojo-naranja en los carteles luminosos. ¡Este visor está inspirado en mí!',
  11: 'Junto al cloro formo la sal. Solo, soy un metal tan blandito que se corta con un cuchillo.',
  12: 'Ardo con una luz blanca súper brillante, ¡como en los fuegos artificiales!',
  13: 'Conmigo se hacen las latas de refresco y el papel de aluminio de los bocadillos.',
  14: 'Soy el cerebro de los ordenadores: los chips están hechos conmigo. ¡Y también estoy en la arena de la playa!',
  15: 'Estoy en la cabeza de las cerillas y también en tus huesos.',
  16: 'Soy amarillo y huelo a huevo podrido... ¡puaj! Los volcanes me echan por la boca.',
  17: 'Limpio el agua de las piscinas. Con el sodio formo la sal.',
  18: 'Soy un gas muy tranquilo que no se pelea con nadie. Vivo dentro de algunas bombillas.',
  19: 'Los plátanos tienen mucho de mí. ¡Cómete uno!',
  20: 'Hago que tus huesos y dientes sean fuertes. Estoy en la leche y en las conchas.',
  22: 'Soy fuerte y ligero a la vez: me usan para hacer aviones y cohetes.',
  26: 'Estoy en tu sangre llevando oxígeno, en los imanes y en los barcos. ¡El centro de la Tierra está lleno de mí!',
  29: 'Soy el metal naranja de los cables. Por mí viaja la electricidad hasta tu casa.',
  30: 'Protejo al hierro para que no se oxide.',
  47: 'Soy el metal que mejor lleva la electricidad. Las medallas de segundo puesto se hacen conmigo.',
  53: 'Si me pones en una herida, la desinfecto... ¡y la pinto de marrón!',
  55: 'Con mi ayuda se hacen los relojes más exactos del mundo.',
  74: 'Aguanto más calor que ningún otro metal sin derretirme: ¡más de 3400 grados!',
  78: 'Soy todavía más raro y valioso que el oro.',
  79: 'Nunca me oxido, por eso brillo siempre. Soy tan blandito que me pueden aplastar en láminas finísimas.',
  80: 'Soy un metal... ¡líquido! Ruedo como gotitas plateadas.',
  82: 'Soy muy, muy pesado. Antes me usaban para hacer tuberías.',
  92: 'Tengo muchísima energía escondida dentro de mi núcleo.',
  118: 'Soy el último de la tabla. Solo se han fabricado unos poquitos átomos de mí en laboratorios.',
};

export const ELEMENTOS = SIMBOLOS.map((simbolo, i) => {
  const z = i + 1;
  const cat = categoria(z);
  return {
    z,
    simbolo,
    nombre: NOMBRES[i],
    masa: MASAS[i],
    protones: z,
    electrones: z,
    neutrones: MASAS[i] - z,
    categoria: cat,
    color: CATEGORIAS[cat].color,
    capas: capas(z),
    ...posicion(z),
    curiosidad: CURIOSIDADES[z] || CATEGORIAS[cat].desc,
  };
});

export const porSimbolo = Object.fromEntries(ELEMENTOS.map((e) => [e.simbolo, e]));
export const porZ = (z) => ELEMENTOS[z - 1];
