// Cristalografía, mineralogía y petrogénesis contadas para un niño de 7 años.

// ---------- Los 7 sistemas cristalinos ----------
// lados a, b, c y ángulos alfa, beta, gamma (en grados)
export const SISTEMAS = [
  { id: 'cubico', nombre: 'Cúbico', lados: [1, 1, 1], angulos: [90, 90, 90], mote: 'El dado', desc: 'Todos los lados miden igual y todas las esquinas son rectas. ¡Es el más ordenado!', minerales: ['halita', 'pirita', 'fluorita', 'galena', 'diamante', 'oro', 'cobre', 'cuprita', 'esfalerita'] },
  { id: 'tetragonal', nombre: 'Tetragonal', lados: [1, 1, 1.6], angulos: [90, 90, 90], mote: 'El dado estirado', desc: 'Es como un dado al que le has tirado de la cabeza (o lo has aplastado). Dos lados iguales y uno distinto.', minerales: ['rutilo'] },
  { id: 'ortorrombico', nombre: 'Ortorrómbico', lados: [1, 1.35, 1.75], angulos: [90, 90, 90], mote: 'La caja de zapatos', desc: 'Esquinas rectas, pero los tres lados miden distinto.', minerales: ['azufre'] },
  { id: 'hexagonal', nombre: 'Hexagonal', lados: [1, 1, 1.5], angulos: [90, 90, 120], mote: 'La celdilla de abeja', desc: 'Tres de estas cajas juntas forman un hexágono, como en un panal. Por eso los copos tienen 6 puntas.', minerales: ['hielo', 'grafito'] },
  { id: 'trigonal', nombre: 'Trigonal', lados: [1, 1, 1], angulos: [75, 75, 75], mote: 'El dado torcido', desc: 'Un dado empujado por una esquina: todos los lados iguales, pero ninguna esquina recta. Si lo giras, se repite 3 veces.', minerales: ['cuarzo', 'calcita'] },
  { id: 'monoclinico', nombre: 'Monoclínico', lados: [1, 1.5, 1.2], angulos: [90, 112, 90], mote: 'La caja que se cae', desc: 'Una caja de zapatos que se inclina hacia un solo lado.', minerales: [], otros: 'Yeso' },
  { id: 'triclinico', nombre: 'Triclínico', lados: [1, 1.3, 1.6], angulos: [78, 106, 114], mote: 'La caja loca', desc: 'Nada mide igual y ninguna esquina es recta. ¡Es el más desordenado de los ordenados!', minerales: [], otros: 'Microclina (la amazonita verde)' },
];
export const sistemaPorId = Object.fromEntries(SISTEMAS.map((s) => [s.id, s]));

// ---------- Maclas ----------
export const MACLAS = [
  { id: 'pirita', mineral: 'Pirita', color: '#ffb84d', color2: '#ff6fae', nombre: 'La cruz de hierro', grados: 90, tipo: 'Se atraviesan', desc: 'Dos cristales de 12 caras con forma de pentágono, uno dentro del otro y girados un cuarto de vuelta.', truco: 'Mira los bordes que sobresalen: dibujan una cruz en cada cara.' },
  { id: 'fluorita', mineral: 'Fluorita', color: '#b47cff', color2: '#4de1ff', nombre: 'Los cubos atravesados', grados: 60, tipo: 'Se atraviesan', desc: 'Dos cubos que comparten una diagonal. Uno gira alrededor de ella y sus esquinas asoman por las caras del otro.', truco: 'Busca piquitos que salen de las caras planas de un cubo.' },
  { id: 'estaurolita', mineral: 'Estaurolita', color: '#d98a5b', color2: '#ffd166', nombre: 'La piedra de la cruz', grados: 90, tipo: 'Se atraviesan', desc: 'Dos prismas cruzados. "Staurós" significa "cruz" en griego. A veces se cruzan en aspa, a unos 60 grados.', truco: 'Nace en rocas que la Tierra ha apretado y calentado: las metamórficas.' },
  { id: 'yeso', mineral: 'Yeso', color: '#8fe9ff', color2: '#c9a6ff', nombre: 'La punta de flecha', grados: 180, tipo: 'Se tocan por una cara', desc: 'Dos mitades pegadas, como si una fuera el reflejo de la otra en un espejo. También la llaman "cola de golondrina".', truco: 'Por un lado parece una flecha y por el otro una cola de golondrina.' },
  { id: 'cuarzo', mineral: 'Cuarzo', color: '#ffe08a', color2: '#7de8c8', nombre: 'La macla de Japón', grados: 84.55, tipo: 'Se tocan por una cara', desc: 'Dos cristales de cuarzo que crecen juntos en forma de V o de corazón. ¡Siempre con el mismo ángulo: casi 85 grados!', truco: 'Se hizo famosa por los cristales que salían en Japón.' },
];

// ---------- Carné de cada mineral y cómo nace ----------
// raya: color del polvo que deja al frotarlo. peso: cuántas veces pesa más que el agua.
export const FICHAS = {
  halita: { sistema: 'cubico', raya: ['Blanca', '#ffffff'], brillo: 'Como el vidrio', rompe: 'En cubitos', peso: 2.2, zona: 'mar', nace: 'Un mar o un lago salado se queda atrapado, el sol evapora el agua… ¡y la sal se queda en el fondo formando cubos!' },
  cuarzo: { sistema: 'trigonal', raya: ['Blanca', '#ffffff'], brillo: 'Como el vidrio', rompe: 'En curvas, como una botella', peso: 2.65, zona: 'vetas', nace: 'El agua muy caliente sube por las grietas de las rocas cargada de silicio. Al enfriarse, los cristales crecen hacia el hueco. También nace dentro del magma que forma el granito.', macla: 'cuarzo' },
  diamante: { sistema: 'cubico', raya: ['¡Raya él a todos!', '#bdf6ff'], brillo: 'El más brillante: adamantino', rompe: 'En octaedros', peso: 3.5, zona: 'manto', nace: 'A más de 150 kilómetros bajo tus pies, el carbono está tan apretado y caliente que se convierte en diamante. Luego, un volcán muy especial lo dispara hacia arriba.' },
  grafito: { sistema: 'hexagonal', raya: ['Negra', '#4a4a55'], brillo: 'Como el metal', rompe: 'En láminas', peso: 2.2, zona: 'metamorfica', nace: 'Restos de seres vivos antiguos quedan enterrados. Las montañas los aprietan y calientan hasta que solo queda el carbono, ordenado en capas.' },
  pirita: { sistema: 'cubico', raya: ['Negra verdosa', '#3d463c'], brillo: 'Como el metal', rompe: 'En trozos irregulares', peso: 5, zona: 'vetas', nace: 'El hierro y el azufre se juntan en agua caliente que corre por las grietas. También puede nacer en barros sin oxígeno. ¡La de Navajún creció dentro de un barro convertido en roca!', macla: 'pirita' },
  fluorita: { sistema: 'cubico', raya: ['Blanca', '#ffffff'], brillo: 'Como el vidrio', rompe: 'En octaedros', peso: 3.2, zona: 'vetas', nace: 'Crece en grietas por donde pasa agua caliente con flúor. Sus bandas de colores cuentan cómo iba cambiando el agua.', macla: 'fluorita' },
  oro: { sistema: 'cubico', raya: ['Amarilla dorada', '#ffd54a'], brillo: 'Como el metal', rompe: 'No se rompe: ¡se aplasta!', peso: 19.3, zona: 'vetas', nace: 'Viaja disuelto en agua muy caliente y se queda en las grietas junto al cuarzo. Luego los ríos arrastran trocitos: ¡las pepitas!' },
  hielo: { sistema: 'hexagonal', raya: ['Transparente', '#dff6ff'], brillo: 'Como el vidrio', rompe: 'En curvas', peso: 0.92, zona: 'hielo', nace: 'En las nubes frías, el vapor de agua se pega a una motita de polvo y crece en 6 direcciones: nace un copo.' },
  calcita: { sistema: 'trigonal', raya: ['Blanca', '#ffffff'], brillo: 'Como el vidrio', rompe: 'En romboedros', peso: 2.7, zona: 'cueva', nace: 'El agua de lluvia disuelve la roca caliza. Dentro de la cueva, cada gota deja un poquito de calcita. También la fabrican los animales con concha.' },
  galena: { sistema: 'cubico', raya: ['Gris plomo', '#7d8594'], brillo: 'Como el metal', rompe: 'En cubitos', peso: 7.6, zona: 'vetas', nace: 'El agua caliente y salada arrastra plomo por las grietas. Cuando encuentra azufre, ¡zas!, crece la galena.' },
  esfalerita: { sistema: 'cubico', raya: ['Amarilla o marrón clara', '#d9b36a'], brillo: 'Como la resina', rompe: 'En 6 direcciones distintas', peso: 4, zona: 'vetas', nace: 'Crece en las mismas grietas de agua caliente que la galena. ¡Casi siempre van juntas!' },
  cobre: { sistema: 'cubico', raya: ['Roja cobre', '#d9794a'], brillo: 'Como el metal', rompe: 'No se rompe: se dobla', peso: 8.9, zona: 'oxido', nace: 'Cerca de la superficie, el agua de lluvia deshace otros minerales de cobre, y el metal vuelve a crecer puro en forma de ramitas.' },
  cuprita: { sistema: 'cubico', raya: ['Roja marrón', '#a5432f'], brillo: 'Muy brillante, casi como el diamante', rompe: 'En trozos irregulares', peso: 6.1, zona: 'oxido', nace: 'Cuando el cobre se encuentra con el oxígeno del aire y el agua, se oxida y aparece la cuprita.' },
  rutilo: { sistema: 'tetragonal', raya: ['Marrón clara', '#b98a5a'], brillo: 'Entre diamante y metal', rompe: 'En prismas', peso: 4.2, zona: 'metamorfica', nace: 'Crece en rocas apretadas y calentadas bajo las montañas. A veces el cuarzo crece a su alrededor y deja las agujas atrapadas.' },
  azufre: { sistema: 'ortorrombico', raya: ['Blanca amarillenta', '#fff3a0'], brillo: 'Como la resina', rompe: 'En trozos irregulares', peso: 2.1, zona: 'volcan', nace: 'Los gases del volcán salen calentísimos. Al tocar el aire frío, el azufre pasa de gas a cristal ¡sin ser líquido!' },
};

// ---------- Petrogénesis: dónde nacen ----------
// x, y: posición en el dibujo (en %)
export const ZONAS = [
  { id: 'volcan', nombre: 'Volcán', x: 25, y: 13, c: '#ff5a3c', temp: 'Hasta 1200 °C', hondo: 'En la superficie', pasos: ['La lava sale y se enfría muy deprisa.', 'Los cristales no tienen tiempo de crecer: quedan diminutos.', 'Los gases dejan azufre amarillo en las paredes.'], roca: 'Basalto: una roca negra de granos tan pequeños que casi no se ven.', minerales: ['azufre'] },
  { id: 'magma', nombre: 'Cámara de magma', x: 25, y: 66, c: '#ff9f1c', temp: 'Unos 700 °C', hondo: 'De 5 a 20 km', pasos: ['La roca derretida se queda atrapada bajo tierra.', 'Se enfría despacito, ¡durante miles y miles de años!', 'Los cristales crecen grandes y se encajan como un puzle.'], roca: 'Granito: cuarzo, feldespato y mica que se ven a simple vista.', minerales: ['cuarzo'] },
  { id: 'vetas', nombre: 'Grietas de agua caliente', x: 44, y: 42, c: '#00f0ff', temp: 'De 50 a 400 °C', hondo: 'De 0 a 10 km', pasos: ['El magma calienta el agua que hay entre las rocas.', 'El agua sube por las grietas cargada de metales disueltos.', 'Al enfriarse, los suelta y crecen cristales en las paredes: es una veta.'], roca: 'Filones hidrotermales: ¡las minas de tesoros!', minerales: ['cuarzo', 'oro', 'pirita', 'galena', 'esfalerita', 'fluorita'] },
  { id: 'oxido', nombre: 'Zona oxidada', x: 43, y: 22, c: '#ff3b6b', temp: 'La del ambiente', hondo: 'Cerca de la superficie', pasos: ['La lluvia y el aire se cuelan en una veta de metal.', 'El oxígeno transforma los minerales, como cuando se oxida una bici.', 'Aparecen minerales nuevos de colores muy vivos.'], roca: 'Los mineros la buscaban porque avisa: ¡hay metal debajo!', minerales: ['cuprita', 'cobre'] },
  { id: 'hielo', nombre: 'Nubes y glaciares', x: 60, y: 8, c: '#8fd8ff', temp: 'Menos de 0 °C', hondo: 'En las alturas', pasos: ['El vapor de agua se enfría dentro de una nube.', 'Se pega a una motita de polvo y crece con 6 brazos.', 'Miles de copos se aprietan y forman un glaciar.'], roca: 'Un glaciar es, en realidad, ¡una roca hecha de hielo!', minerales: ['hielo'] },
  { id: 'cueva', nombre: 'Cueva', x: 70, y: 35, c: '#ffffff', temp: 'Unos 12 °C', hondo: 'Cerca de la superficie', pasos: ['La lluvia, un poquito ácida, disuelve la roca caliza.', 'El agua gotea del techo de la cueva.', 'Cada gota deja un pelín de calcita: crecen unos 10 cm cada mil años.'], roca: 'Caliza: hecha muchas veces de conchas antiguas.', minerales: ['calcita'] },
  { id: 'mar', nombre: 'Mar que se seca', x: 90, y: 24, c: '#4dff88', temp: 'Calor del sol', hondo: 'En la superficie', pasos: ['Un brazo de mar se queda encerrado.', 'El sol evapora el agua, pero la sal no puede irse.', 'Primero cristaliza el yeso y después la halita, en cubos.'], roca: 'Evaporitas: capas gordísimas de sal y yeso.', minerales: ['halita'], macla: 'yeso' },
  { id: 'metamorfica', nombre: 'Cocina de montañas', x: 68, y: 63, c: '#c6ff00', temp: 'De 300 a 700 °C', hondo: 'De 10 a 30 km', pasos: ['Dos continentes chocan y levantan montañas.', 'Abajo, las rocas se aprietan y calientan ¡sin derretirse!', 'Los átomos se recolocan y nacen minerales nuevos, en capas.'], roca: 'Pizarra → esquisto → gneis: cada vez más cocinadas.', minerales: ['grafito', 'rutilo'], macla: 'estaurolita' },
  { id: 'manto', nombre: 'Manto profundo', x: 46, y: 90, c: '#7c9cff', temp: 'Más de 1000 °C', hondo: 'A más de 150 km', pasos: ['El carbono está aplastadísimo y muy caliente.', 'Cada átomo se agarra a otros 4: nace un diamante.', 'Una erupción rapidísima lo sube a la superficie en pocas horas.'], roca: 'Kimberlita: el ascensor de los diamantes.', minerales: ['diamante'] },
];
export const zonaPorId = Object.fromEntries(ZONAS.map((z) => [z.id, z]));

// ---------- Ciclo de las rocas ----------
export const ROCAS = {
  magma: { nombre: 'Magma', familia: 'Roca derretida', c: '#ff5a3c', desc: 'Roca tan caliente que fluye como la miel.', foto: null, acciones: { despacio: 'granito', deprisa: 'basalto' } },
  granito: { nombre: 'Granito', familia: 'Ígnea (nace del fuego)', c: '#ff9fb0', desc: 'Se enfrió muy despacio bajo tierra: por eso ves cristales grandes.', foto: 'r_granito', acciones: { romper: 'arena', cocinar: 'gneis', derretir: 'magma' } },
  basalto: { nombre: 'Basalto', familia: 'Ígnea (nace del fuego)', c: '#8f93ad', desc: 'Se enfrió muy deprisa al salir del volcán: cristales chiquititos.', foto: null, acciones: { romper: 'arena', cocinar: 'anfibolita', derretir: 'magma' } },
  arena: { nombre: 'Arena', familia: 'Sedimento', c: '#ffe08a', desc: 'La lluvia, el viento y los ríos han roto la roca en granitos.', foto: null, acciones: { apretar: 'arenisca' } },
  arenisca: { nombre: 'Arenisca', familia: 'Sedimentaria (nace en capas)', c: '#ffb300', desc: 'Granos de arena apretados y pegados. ¡Aquí puede haber fósiles!', foto: 'r_arenisca', acciones: { romper: 'arena', cocinar: 'cuarcita', derretir: 'magma' } },
  gneis: { nombre: 'Gneis', familia: 'Metamórfica (nace cocinada)', c: '#c6ff00', desc: 'La presión ha ordenado sus minerales en bandas claras y oscuras.', foto: 'r_gneis', acciones: { romper: 'arena', derretir: 'magma' } },
  anfibolita: { nombre: 'Anfibolita', familia: 'Metamórfica (nace cocinada)', c: '#4dff88', desc: 'Un basalto cocinado a presión: verde oscuro y muy duro.', foto: null, acciones: { romper: 'arena', derretir: 'magma' } },
  cuarcita: { nombre: 'Cuarcita', familia: 'Metamórfica (nace cocinada)', c: '#e6d4ff', desc: 'Arenisca cocinada: sus granos de cuarzo se han soldado. ¡Durísima!', foto: null, acciones: { romper: 'arena', derretir: 'magma' } },
};
export const ACCIONES = {
  despacio: '🐢 Enfriar despacio', deprisa: '🐇 Enfriar deprisa', romper: '🌧️ Lluvia y viento',
  apretar: '🧱 Apretar las capas', cocinar: '⛰️ Calor y presión', derretir: '🔥 Derretir',
};
