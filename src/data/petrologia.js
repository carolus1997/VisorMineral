// Laboratorio de rocas: cristalización del magma y metamorfismo.

// ---------- Minerales que salen del magma ----------
// de/a: temperatura (°C) a la que empieza y termina de crecer. n: cuántos cristales se dibujan.
export const MAGMAS = {
  basaltico: {
    nombre: 'Basáltico', mote: 'oscuro y muy líquido', caliente: 1250, solido: 1000, color: ['#ffb05c', '#c8452c'],
    donde: 'Nace cuando se derrite un poco del manto, por ejemplo bajo Islandia o Canarias.',
    dentro: { nombre: 'Gabro', foto: 'p_gabro' }, fuera: { nombre: 'Basalto', foto: 'p_basalto' },
    minerales: [
      { nombre: 'Olivino', color: '#9cb84e', forma: 'grano', de: 1230, a: 1130, n: 11 },
      { nombre: 'Piroxeno', color: '#4d5f4a', forma: 'prisma', de: 1180, a: 1020, n: 24 },
      { nombre: 'Plagioclasa con calcio', color: '#c9ccd6', forma: 'tabla', de: 1170, a: 1000, n: 34 },
    ],
  },
  andesitico: {
    nombre: 'Andesítico', mote: 'intermedio', caliente: 1080, solido: 820, color: ['#f59a52', '#b03f33'],
    donde: 'Típico de los volcanes que están donde una placa se hunde bajo otra, como los Andes.',
    dentro: { nombre: 'Diorita', foto: 'p_diorita' }, fuera: { nombre: 'Andesita', foto: 'p_andesita' },
    minerales: [
      { nombre: 'Piroxeno', color: '#4d5f4a', forma: 'prisma', de: 1060, a: 950, n: 8 },
      { nombre: 'Plagioclasa intermedia', color: '#dfe1e8', forma: 'tabla', de: 1040, a: 830, n: 40 },
      { nombre: 'Anfíbol', color: '#2e3a35', forma: 'aguja', de: 980, a: 830, n: 22 },
      { nombre: 'Biotita', color: '#4a372b', forma: 'hoja', de: 880, a: 820, n: 7 },
    ],
  },
  granitico: {
    nombre: 'Granítico', mote: 'claro y muy espeso', caliente: 900, solido: 680, color: ['#ef8a5a', '#a33b3d'],
    donde: 'Sale sobre todo al derretirse la corteza de los continentes, como en la sierra de Guadarrama.',
    dentro: { nombre: 'Granito', foto: 'r_granito' }, fuera: { nombre: 'Riolita', foto: 'p_riolita' },
    minerales: [
      { nombre: 'Biotita', color: '#3b2f2a', forma: 'hoja', de: 870, a: 740, n: 12 },
      { nombre: 'Plagioclasa con sodio', color: '#f0f0ee', forma: 'tabla', de: 850, a: 700, n: 22 },
      { nombre: 'Feldespato potásico', color: '#e3a796', forma: 'tabla', de: 790, a: 690, n: 18 },
      { nombre: 'Cuarzo', color: '#aab4c0', forma: 'relleno', de: 750, a: 680, n: 20 },
    ],
  },
};

// ---------- Metamorfismo ----------
export const PROTOLITOS = {
  barro: { nombre: 'Lutita', mote: 'barro endurecido' },
  basalto: { nombre: 'Basalto', mote: 'lava fría' },
  caliza: { nombre: 'Caliza', mote: 'conchas y calcita' },
  arenisca: { nombre: 'Arenisca', mote: 'arena pegada' },
};

// Escala del diagrama
export const T_MAX = 1000, Z_MAX = 70;

// Facies metamórficas, con límites simplificados. c: color en el diagrama.
export const FACIES = {
  nada: { nombre: 'Casi sin cambios', c: '#4b5872', minerales: 'arcillas', desc: 'Hace poco calor. La roca se aprieta, pero sus minerales siguen casi iguales.' },
  baja: { nombre: 'Grado muy bajo', c: '#5f7f8c', minerales: 'clorita', desc: 'Empieza el cambio: las arcillas se alinean y la roca ya se parte en láminas.' },
  verde: { nombre: 'Esquistos verdes', c: '#6f9a63', minerales: 'clorita y biotita', desc: 'Crecen minerales verdes y brillantes, todos tumbados en la misma dirección.' },
  anfibolita: { nombre: 'Anfibolitas', c: '#a8964f', minerales: 'granate y estaurolita', desc: 'Mucho calor y presión. ¡Aparecen granates rojos y las cruces de estaurolita!' },
  granulita: { nombre: 'Granulitas', c: '#b8703f', minerales: 'granate y sillimanita', desc: 'Tanto calor que los minerales con agua ya no aguantan. La roca está a punto de derretirse.' },
  azul: { nombre: 'Esquistos azules', c: '#5577b8', minerales: 'glaucofana', desc: 'Muchísima presión, pero poco calor. Solo pasa donde una placa se hunde deprisa. Nace un mineral azul.' },
  eclogita: { nombre: 'Eclogitas', c: '#9a5a86', minerales: 'granate y onfacita', desc: 'Presión tremenda. La roca se vuelve tan densa que tira de la placa hacia abajo.' },
  corneana: { nombre: 'Contacto (corneanas)', c: '#c98a52', minerales: 'andalucita', desc: 'Un magma cercano la ha horneado con poca presión. Queda dura y sin láminas.' },
  fusion: { nombre: '¡Se derrite!', c: '#c4483a', minerales: 'magma nuevo', desc: 'Demasiado calor: la roca empieza a fundirse. Aquí acaba el metamorfismo y nace un magma.' },
};

/** Facies según temperatura (°C) y profundidad (km). Límites simplificados. */
export function facies(T, z) {
  if (T > 900 || (T > 780 && z > 12 && z < 45)) return 'fusion';
  if (z > 42 && T > 420) return 'eclogita';
  if (z > 17 && T > 160 && T < 500 && z > 17 + (T - 160) * 0.06) return 'azul';
  if (z < 8 && T > 350) return 'corneana';
  if (T < 180) return 'nada';
  if (T < 300) return 'baja';
  if (T < 480) return 'verde';
  if (T < 680) return 'anfibolita';
  return 'granulita';
}

const R = (nombre, foto, desc) => ({ nombre, foto, desc });
export const RESULTADOS = {
  barro: {
    nada: R('Lutita', 'p_lutita', 'Barro compactado, todavía blando.'), baja: R('Pizarra', 'p_pizarra', 'Se abre en láminas finas y lisas. ¡Con ella se hacen tejados!'),
    verde: R('Esquisto', 'p_esquisto', 'Brilla porque está lleno de laminitas de mica.'), anfibolita: R('Esquisto con granates', 'p_esquisto', 'Granates y estaurolitas crecen entre las micas.'),
    granulita: R('Gneis', 'r_gneis', 'Los minerales claros y oscuros se separan en bandas.'), azul: R('Esquisto de alta presión', null, 'Micas claras nacidas a mucha profundidad.'),
    eclogita: R('Esquisto de muy alta presión', null, 'Ha viajado a más de 40 km de profundidad. ¡Y alguno ha vuelto!'), corneana: R('Corneana', 'p_corneana', 'Horneada: muy dura, sin láminas.'), fusion: R('Migmatita', 'p_migmatita', 'Mitad roca, mitad magma, con remolinos congelados.'),
  },
  basalto: {
    nada: R('Basalto', 'p_basalto', 'Sigue siendo lava fría.'), baja: R('Metabasalto', null, 'Los huecos de las burbujas se rellenan de minerales nuevos.'),
    verde: R('Esquisto verde', 'p_verde', 'Verde por la clorita, la epidota y la actinolita.'), anfibolita: R('Anfibolita', 'p_anfibolita', 'Oscura y pesada, llena de anfíbol.'),
    granulita: R('Granulita', null, 'Seca y durísima, con piroxeno y granate.'), azul: R('Esquisto azul', 'p_azul', 'Azul de verdad, por la glaucofana.'),
    eclogita: R('Eclogita', 'p_eclogita', 'Granates rojos sobre fondo verde: ¡parece Navidad!'), corneana: R('Corneana', 'p_corneana', 'Oscura, dura y sin láminas.'), fusion: R('Magma', null, 'El basalto vuelve a ser líquido.'),
  },
  caliza: {
    nada: R('Caliza', 'p_caliza', 'Aún se pueden ver fósiles.'), baja: R('Caliza recristalizada', 'p_caliza', 'Los fósiles empiezan a borrarse.'),
    verde: R('Mármol', 'p_marmol', 'Los granos de calcita crecen y encajan.'), anfibolita: R('Mármol', 'p_marmol', 'Granos grandes y brillantes, como azúcar.'),
    granulita: R('Mármol de grano grueso', 'p_marmol', 'La calcita aguanta muchísimo calor.'), azul: R('Mármol con aragonito', null, 'Con tanta presión, la calcita se reordena y se hace aragonito.'),
    eclogita: R('Mármol con aragonito', null, 'La calcita se ha convertido en aragonito, más apretado.'), corneana: R('Skarn', 'y_skarn', 'El magma le regala elementos nuevos: granates ¡y a veces metales!'), fusion: R('Mármol', 'p_marmol', 'La calcita casi no se funde: aguanta más que sus vecinas.'),
  },
  arenisca: {
    nada: R('Arenisca', 'r_arenisca', 'Granitos de arena pegados.'), baja: R('Arenisca muy dura', 'r_arenisca', 'Los granos empiezan a soldarse.'),
    verde: R('Cuarcita', 'p_cuarcita', 'Los granos de cuarzo se han soldado.'), anfibolita: R('Cuarcita', 'p_cuarcita', 'Tan dura que forma crestas en las montañas.'),
    granulita: R('Cuarcita', 'p_cuarcita', 'El cuarzo aguanta: solo crecen los granos.'), azul: R('Cuarcita', 'p_cuarcita', 'El cuarzo casi no cambia con la presión.'),
    eclogita: R('Cuarcita', 'p_cuarcita', 'Si bajara a unos 90 km, el cuarzo se volvería coesita.'), corneana: R('Cuarcita', 'p_cuarcita', 'Horneada por el magma.'), fusion: R('Cuarcita a medio fundir', null, 'El cuarzo puro aguanta mucho, pero sus impurezas se derriten.'),
  },
};

// Viajes reales de una roca: puntos [temperatura, profundidad]
export const VIAJES = [
  { id: 'choque', texto: '⛰️ Chocan continentes', ruta: [[20, 0], [220, 10], [420, 20], [600, 29], [700, 30], [620, 20], [300, 8], [20, 0]], cuento: 'La roca baja y se calienta poco a poco. Luego la montaña se desgasta y la roca vuelve a la superficie.' },
  { id: 'placa', texto: '🌊 Una placa se hunde', ruta: [[10, 0], [150, 15], [270, 32], [400, 45], [520, 58], [480, 38], [330, 18], [20, 0]], cuento: 'Baja tan deprisa que no le da tiempo a calentarse: mucha presión y poco calor.' },
  { id: 'horno', texto: '🌋 Llega un magma', ruta: [[90, 3], [250, 3.5], [450, 4], [650, 4], [400, 3.5], [100, 2.5]], cuento: 'El magma la calienta como un horno, casi sin apretarla.' },
];
