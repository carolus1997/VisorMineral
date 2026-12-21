// La historia de la Tierra contada con sus rocas. Edades en millones de años (Ma),
// según la tabla cronoestratigráfica internacional. Colores oficiales de cada periodo.

export const EDAD_TIERRA = 4567;

// desde: edad del comienzo (Ma). Del más moderno al más antiguo, como las capas de roca.
export const PERIODOS = [
  {
    id: 'cuaternario', icono: '🦣', trama: 'cantos', nombre: 'Cuaternario', era: 'Cenozoico', desde: 2.58, c: '#f9f97f', mote: 'Hielo y humanos',
    resumen: 'Llegan las glaciaciones: grandes capas de hielo avanzan y se retiran muchas veces. Y aparecemos nosotros.',
    hitos: [
      [1.2, 'Los primeros europeos viven en Atapuerca (Burgos).'],
      [0.3, 'Aparece nuestra especie, el Homo sapiens, en África.'],
      [0.1, 'Los volcanes de La Garrotxa (Girona) todavía están activos.'],
      [0.02, 'Termina la última glaciación: los glaciares del Pirineo y de Gredos se derriten.'],
    ],
    espana: 'Los ríos dejan terrazas de grava, crecen las estalactitas de las cuevas y los glaciares excavan los valles de la montaña.',
    rocas: ['Gravas y arenas de los ríos', 'Estalactitas'], minerales: ['calcita', 'hielo'], claves: ['CUATERNARIO', 'HOLOCENO', 'PLEISTOCENO'],
  },
  {
    id: 'neogeno', icono: '🐴', trama: 'lineas', nombre: 'Neógeno', era: 'Cenozoico', desde: 23.03, c: '#ffe619', mote: 'Lagos salados y un mar seco',
    resumen: 'El clima se enfría. En el centro de España hay grandes lagos sin salida al mar que se secan una y otra vez.',
    hitos: [
      [20, 'Empieza a asomar Canarias: primero Fuerteventura y Lanzarote.'],
      [15, 'Los lagos de Madrid dejan capas de yeso y sílex. Ahí crecen las rosas de yeso.'],
      [10, 'Los volcanes de Cabo de Gata (Almería) están en plena erupción.'],
      [5.9, '¡El Mediterráneo se seca casi entero! Deja montañas de yeso, como en Sorbas (Almería).'],
      [6, 'Los antepasados de los humanos se separan de los de los chimpancés.'],
    ],
    espana: 'Se rellenan las grandes cuencas del Tajo, el Duero y el Ebro con arcillas, yesos y calizas de lago.',
    rocas: ['Yesos', 'Arcillas', 'Calizas de lago', 'Rocas volcánicas'], minerales: ['yeso', 'halita', 'azufre', 'celestina'], claves: ['NEOGENO', 'MIOCENO', 'PLIOCENO'],
  },
  {
    id: 'paleogeno', icono: '🐒', trama: 'cantos', nombre: 'Paleógeno', era: 'Cenozoico', desde: 66, c: '#fd9a52', mote: 'Nacen los Pirineos',
    resumen: 'Sin dinosaurios, los mamíferos se hacen grandes. África empuja a Europa y se levantan montañas.',
    hitos: [
      [60, 'Los mamíferos ocupan el sitio de los dinosaurios.'],
      [50, 'Iberia choca con Europa y se levantan los Pirineos.'],
      [34, 'La Antártida se cubre de hielo y la Tierra se enfría.'],
    ],
    espana: 'Los Pirineos y la Cordillera Ibérica se pliegan. De sus montañas bajan ríos que dejan conglomerados, como los de Montserrat.',
    rocas: ['Conglomerados', 'Areniscas'], minerales: ['silvina'], claves: ['PALEOGENO', 'PALEOCENO', 'EOCENO', 'OLIGOCENO'],
  },
  {
    id: 'cretacico', icono: '🦖', trama: 'ladrillo', nombre: 'Cretácico', era: 'Mesozoico', desde: 145, c: '#7fc64e', mote: 'Dinosaurios y flores',
    resumen: 'Aparecen las primeras flores. Los dinosaurios siguen mandando… hasta que cae un meteorito gigante.',
    hitos: [
      [125, 'Los dinosaurios dejan miles de huellas en el barro de La Rioja (Enciso).'],
      [120, 'En el barro sin oxígeno de Navajún crecen los cubos de pirita.'],
      [66, 'Un meteorito cae en México y desaparecen los dinosaurios (menos las aves).'],
    ],
    espana: 'El mar cubre gran parte de Iberia. Quedan calizas con fósiles, arenas blancas (Utrillas) y barros con pirita.',
    rocas: ['Calizas', 'Margas', 'Arenas'], minerales: ['pirita'], claves: ['CRETACICO'],
  },
  {
    id: 'jurasico', icono: '🦕', trama: 'ladrillo', nombre: 'Jurásico', era: 'Mesozoico', desde: 201.4, c: '#34b2c9', mote: 'Mares cálidos y gigantes',
    resumen: 'Pangea se rompe y entra el mar. En tierra viven los dinosaurios más grandes de todos.',
    hitos: [
      [180, 'Mares poco profundos y cálidos, llenos de ammonites.'],
      [150, 'Vive el Turiasaurus en Teruel: ¡uno de los dinosaurios más grandes de Europa!'],
    ],
    espana: 'Se forman muchas de las calizas de la Cordillera Ibérica y de la Cantábrica, con ammonites y belemnites.',
    rocas: ['Calizas', 'Dolomías', 'Margas'], minerales: ['calcita'], claves: ['JURASICO', 'LIAS', 'DOGGER', 'MALM'],
  },
  {
    id: 'triasico', icono: '🐊', trama: 'puntos', nombre: 'Triásico', era: 'Mesozoico', desde: 251.9, c: '#812b92', mote: 'Arenas rojas y lagunas saladas',
    resumen: 'Toda la tierra está junta en un supercontinente: Pangea. Aparecen los primeros dinosaurios.',
    hitos: [
      [245, 'Ríos y desiertos dejan areniscas rojas (el Buntsandstein).'],
      [230, 'Primeros dinosaurios y primeros mamíferos, pequeñitos.'],
      [215, 'Lagunas saladas dejan las arcillas de colores del Keuper, con yeso, aragonito y jacintos.'],
    ],
    espana: 'Areniscas rojas, calizas y, al final, las arcillas de colores del Keuper: la tierra del aragonito de Molina.',
    rocas: ['Areniscas rojas', 'Arcillas de colores', 'Yesos'], minerales: ['aragonito', 'yeso', 'cuarzo', 'halita', 'dolomita', 'celestina'], claves: ['TRIASICO', 'KEUPER', 'MUSCHELKALK', 'BUNTSANDSTEIN'],
  },
  {
    id: 'permico', icono: '🦎', trama: 'puntos', nombre: 'Pérmico', era: 'Paleozoico', desde: 298.9, c: '#f04028', mote: 'La gran extinción',
    resumen: 'Se forma Pangea. Al final, enormes volcanes en Siberia provocan la mayor extinción de la historia.',
    hitos: [
      [290, 'Últimos granitos de la cordillera varisca.'],
      [252, 'Desaparecen 9 de cada 10 especies del mar: la gran extinción.'],
    ],
    espana: 'Las montañas variscas se desgastan y dejan areniscas y conglomerados rojos.',
    rocas: ['Areniscas rojas', 'Rocas volcánicas'], minerales: [], claves: ['PERMICO'],
  },
  {
    id: 'carbonifero', icono: '🌿', trama: 'carbon', nombre: 'Carbonífero', era: 'Paleozoico', desde: 358.9, c: '#67a599', mote: 'Bosques de carbón y granitos',
    resumen: 'Hay bosques de helechos gigantes y libélulas enormes. Los continentes chocan y forman la cordillera varisca.',
    hitos: [
      [320, 'Los bosques de los pantanos se entierran y se convierten en el carbón de Asturias y León.'],
      [310, 'Choque de continentes: nace la cordillera varisca, con rocas muy cocinadas.'],
      [300, 'Se enfrían los granitos de Guadarrama, Gredos y Galicia. Con ellos llegan filones de cuarzo, oro y estaño.'],
    ],
    espana: 'Es la época que más se nota en el oeste de España: granitos, pizarras y las rocas metamórficas de la Sierra.',
    rocas: ['Granitos', 'Pizarras', 'Carbón', 'Gneis'], minerales: ['cuarzo', 'granate', 'casiterita', 'galena', 'fluorita', 'berilo', 'ortosa', 'moscovita', 'scheelita', 'turmalina', 'topacio', 'calcopirita'], claves: ['CARBONIFERO', 'HERCINIC', 'VARISC'],
  },
  {
    id: 'devonico', icono: '🐟', trama: 'ladrillo', nombre: 'Devónico', era: 'Paleozoico', desde: 419.2, c: '#cb8c37', mote: 'La edad de los peces',
    resumen: 'Los peces conquistan los mares y algunos salen del agua: los primeros anfibios.',
    hitos: [
      [400, 'Arrecifes de coral en los mares de lo que hoy es León y Asturias.'],
      [375, 'Un pez con patas, como el Tiktaalik, empieza a caminar por la orilla.'],
    ],
    espana: 'Calizas de arrecife y areniscas en la Cordillera Cantábrica y Sierra Morena.',
    rocas: ['Calizas de arrecife', 'Areniscas'], minerales: ['calcita'], claves: ['DEVONICO'],
  },
  {
    id: 'silurico', icono: '🌱', trama: 'lineas', nombre: 'Silúrico', era: 'Paleozoico', desde: 443.8, c: '#b3e1b6', mote: 'Plantas en tierra firme',
    resumen: 'Las primeras plantas salen del agua. En el fondo del mar se acumulan barros negros.',
    hitos: [
      [430, 'Los barros negros guardan graptolitos, unos fósiles que parecen sierras.'],
      [425, 'Primeras plantas pequeñitas en tierra firme.'],
    ],
    espana: 'Pizarras negras en Sierra Morena, Toledo y Almadén, donde después se formó el cinabrio.',
    rocas: ['Pizarras negras', 'Cuarcitas'], minerales: ['cinabrio', 'pirita'], claves: ['SILURICO'],
  },
  {
    id: 'ordovicico', icono: '🦑', trama: 'puntos', nombre: 'Ordovícico', era: 'Paleozoico', desde: 485.4, c: '#009270', mote: 'Las cuarcitas de las sierras',
    resumen: 'El mar está lleno de vida: trilobites, corales y cefalópodos con concha. Las arenas de las playas se hacen cuarcita.',
    hitos: [
      [475, 'Playas enormes dejan la cuarcita armoricana: hoy forma las crestas de los Montes de Toledo y Despeñaperros.'],
      [445, 'Una glaciación provoca una gran extinción en el mar.'],
    ],
    espana: 'La cuarcita, durísima, aguanta la erosión y forma las sierras de Toledo, Cabañeros y Sierra Morena.',
    rocas: ['Cuarcitas', 'Pizarras'], minerales: ['cuarzo'], claves: ['ORDOVICICO'],
  },
  {
    id: 'cambrico', icono: '🦐', trama: 'lineas', nombre: 'Cámbrico', era: 'Paleozoico', desde: 538.8, c: '#7fa056', mote: 'La explosión de la vida',
    resumen: 'En poco tiempo aparecen casi todos los grupos de animales, muchos ya con concha o caparazón.',
    hitos: [
      [520, 'Trilobites por todas partes. En Murero (Zaragoza) hay fósiles famosos en todo el mundo.'],
      [510, 'Aparecen los primeros parientes lejanos de los peces.'],
    ],
    espana: 'Pizarras y calizas con trilobites en Aragón, Andalucía y los Montes de León.',
    rocas: ['Pizarras', 'Calizas'], minerales: [], claves: ['CAMBRICO'],
  },
  {
    id: 'proterozoico', icono: '❄️', trama: 'ondas', nombre: 'Proterozoico', era: 'Precámbrico', desde: 2500, c: '#f73563', mote: 'Llega el oxígeno',
    resumen: 'Las bacterias llenan el aire de oxígeno. El hierro del mar se oxida y la Tierra llega a congelarse entera.',
    hitos: [
      [2400, 'Gran oxidación: el oxígeno se acumula en el aire.'],
      [2000, 'Se forman los grandes depósitos de hierro en bandas, de donde sale casi todo el acero.'],
      [700, 'La Tierra bola de nieve: el hielo llega casi hasta el ecuador.'],
      [575, 'Primeros animales grandes y blanditos, sin concha.'],
    ],
    espana: 'Las rocas más antiguas de España son de esta época y apenas asoman en algunos puntos del oeste.',
    rocas: ['Hierro en bandas', 'Gneis'], minerales: ['hematites', 'magnetita'], claves: ['PROTEROZOIC', 'PRECAMBRIC', 'NEOPROTEROZOIC'],
  },
  {
    id: 'arcaico', icono: '🦠', trama: 'ondas', nombre: 'Arcaico', era: 'Precámbrico', desde: 4000, c: '#f0047f', mote: 'Los primeros seres vivos',
    resumen: 'Se forman los primeros continentes. En el mar aparece la vida: bacterias que construyen estromatolitos.',
    hitos: [
      [3500, 'Primeros estromatolitos: montoncitos de bacterias en capas.'],
      [3000, 'Crecen los primeros continentes estables.'],
    ],
    espana: 'En España no quedan rocas tan antiguas. Las hay en Australia, Canadá o Groenlandia.',
    rocas: ['Gneis muy antiguos'], minerales: [], claves: ['ARCAICO'],
  },
  {
    id: 'hadico', icono: '☄️', trama: 'fuego', nombre: 'Hádico', era: 'Precámbrico', desde: EDAD_TIERRA, c: '#ae027e', mote: 'La Tierra de fuego',
    resumen: 'La Tierra se forma con trozos que chocan. Un choque gigante crea la Luna. Todo está ardiendo.',
    hitos: [
      [4567, 'Nace la Tierra a partir del polvo que gira alrededor del Sol.'],
      [4500, 'Un planeta del tamaño de Marte choca contra la Tierra: de los trozos nace la Luna.'],
      [4400, 'Cristalizan los minerales más antiguos que conocemos: circones de Jack Hills (Australia).'],
    ],
    espana: 'De esta época solo quedan cristalitos sueltos en otras partes del mundo.',
    rocas: [], minerales: ['circon'], claves: [],
  },
];

/** Hora del día si toda la historia de la Tierra cupiera en 24 horas. */
export function hora(ma) {
  const s = Math.round(((EDAD_TIERRA - ma) / EDAD_TIERRA) * 86400);
  const hh = Math.floor(s / 3600), mm = Math.floor((s % 3600) / 60), ss = s % 60;
  return hh >= 23 && mm >= 59 ? `23:59:${String(ss).padStart(2, '0')}` : `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

/** Periodo al que pertenece un texto de edad del IGME (por ejemplo "NEOGENO" o "Triásico Superior"). */
export function periodoDe(texto) {
  const t = (texto || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
  return PERIODOS.find((p) => p.claves.some((k) => t.includes(k)));
}

/** Formato amable de una edad en millones de años. */
export const edadTexto = (ma) =>
  ma >= 1000 ? `${(ma / 1000).toLocaleString('es-ES', { maximumFractionDigits: 2 })} mil millones de años`
    : ma >= 1 ? `${ma.toLocaleString('es-ES', { maximumFractionDigits: 1 })} millones de años`
      : `${Math.round(ma * 1000).toLocaleString('es-ES')} mil años`;
