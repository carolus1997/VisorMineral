// Datos de las pestañas nuevas del taller de cristales.

// ---------- Formas y caras: hábitos de minerales reales ----------
// valores: cuánto manda cada familia de caras (0 = no está, 1 = manda). inclinacion: grados de los romboedros respecto al eje c.
export const HABITOS = [
  { id: 'halita', mineral: 'halita', nombre: 'Halita en cubo', sistema: 'cubico', valores: { cubo: 1 }, texto: 'La sal casi siempre forma cubos: solo tiene caras {1 0 0}.' },
  { id: 'galena', mineral: 'galena', nombre: 'Galena cubooctaédrica', sistema: 'cubico', valores: { cubo: 1, octaedro: 0.62 }, texto: 'Un cubo con las esquinas cortadas por las caras del octaedro. La galena lo hace a menudo.' },
  { id: 'fluorita', mineral: 'fluorita', nombre: 'Fluorita en octaedro', sistema: 'cubico', valores: { octaedro: 1 }, texto: 'La fluorita suele ser cúbica, pero según el agua en la que crece sale en octaedros. ¡Y siempre se rompe en octaedros!' },
  { id: 'diamante', mineral: 'diamante', nombre: 'Diamante', sistema: 'cubico', valores: { octaedro: 1, dodecaedro: 0.3 }, texto: 'Los diamantes en bruto suelen ser octaedros, a veces con las aristas redondeadas.' },
  { id: 'pirita-cubo', mineral: 'pirita', nombre: 'Pirita en cubo', sistema: 'cubico', valores: { cubo: 1 }, texto: 'Los cubos de pirita de Navajún (La Rioja) son famosos en todo el mundo.' },
  { id: 'pirita-pirito', mineral: 'pirita', nombre: 'Pirita en piritoedro', sistema: 'cubico', valores: { piritoedro: 1 }, texto: 'Doce caras de cinco lados. Esta forma solo la pueden tener cristales como la pirita: ¡por eso se llama así!' },
  { id: 'pirita-mezcla', mineral: 'pirita', nombre: 'Pirita mezclada', sistema: 'cubico', valores: { cubo: 1, piritoedro: 0.55 }, texto: 'Un cubo con aristas biseladas por el piritoedro. Mira las rayitas de los cubos de pirita: ¡vienen de esta pelea entre caras!' },
  { id: 'granate-dodeca', mineral: 'granate', nombre: 'Granate dodecaedro', sistema: 'cubico', valores: { dodecaedro: 1 }, texto: 'Doce caras con forma de rombo. Es la forma más típica del granate.' },
  { id: 'granate-trapez', mineral: 'granate', nombre: 'Granate trapezoedro', sistema: 'cubico', valores: { trapezoedro: 1 }, texto: 'Veinticuatro caras: parece casi una pelota. También es muy de granate.' },
  { id: 'magnetita', mineral: 'magnetita', nombre: 'Magnetita en octaedro', sistema: 'cubico', valores: { octaedro: 1 }, texto: 'La magnetita y la espinela forman octaedros casi perfectos.' },
  { id: 'cuarzo', mineral: 'cuarzo', nombre: 'Cuarzo', sistema: 'hexagonal', valores: { prisma: 0.9, romboedro: 1, romboedroZ: 0.9 }, inclinacion: 51.8, texto: 'Prisma de 6 caras con una punta de dos romboedros: tres caras grandes y tres pequeñas que se alternan.' },
  { id: 'berilo', mineral: 'berilo', nombre: 'Berilo (esmeralda)', sistema: 'hexagonal', valores: { prisma: 1, pinacoide: 0.35 }, texto: 'Un prisma de 6 caras cortado recto arriba y abajo, como un lápiz sin afilar.' },
  { id: 'calcita-rombo', mineral: 'calcita', nombre: 'Calcita en romboedro', sistema: 'hexagonal', valores: { romboedro: 1 }, inclinacion: 44.6, texto: 'La calcita siempre se rompe así: en romboedros, como dados empujados por una esquina.' },
  { id: 'calcita-clavo', mineral: 'calcita', nombre: 'Calcita cabeza de clavo', sistema: 'hexagonal', valores: { prisma: 1, romboedro: 0.8 }, inclinacion: 26.3, texto: 'Un prisma con una punta muy chata: parece la cabeza de un clavo.' },
  { id: 'corindon', mineral: 'corindon', nombre: 'Zafiro en barril', sistema: 'hexagonal', valores: { romboedro: 0.92, romboedroZ: 0.92, pinacoide: 0.25 }, inclinacion: 78, texto: 'Los zafiros y rubíes a menudo parecen barriles de 6 lados acabados en punta.' },
  { id: 'apatito', mineral: 'apatito', nombre: 'Apatito', sistema: 'hexagonal', valores: { prisma: 1, pinacoide: 0.55, romboedro: 0.4, romboedroZ: 0.4 }, inclinacion: 40, texto: 'Prisma de 6 caras con tapa plana y las esquinas de arriba cortadas.' },
  { id: 'hielo', mineral: 'hielo', nombre: 'Placa de hielo', sistema: 'hexagonal', valores: { prisma: 1, pinacoide: 1 }, texto: 'Un copo de nieve muy sencillo: una placa hexagonal. ¡Por eso todos los copos tienen 6 puntas!' },
];

// ---------- Simetría: formas para buscar ejes ----------
export const FORMAS_SIMETRIA = [
  { id: 'cubo', nombre: 'Cubo', sistema: 'cubico', valores: { cubo: 1 }, mineral: 'Halita, pirita, galena' },
  { id: 'octaedro', nombre: 'Octaedro', sistema: 'cubico', valores: { octaedro: 1 }, mineral: 'Fluorita, magnetita, diamante' },
  { id: 'piritoedro', nombre: 'Piritoedro', sistema: 'cubico', valores: { piritoedro: 1 }, mineral: 'Pirita' },
  { id: 'prisma', nombre: 'Prisma hexagonal', sistema: 'hexagonal', valores: { prisma: 1, pinacoide: 0.35 }, mineral: 'Berilo, apatito' },
  { id: 'romboedro', nombre: 'Romboedro', sistema: 'hexagonal', valores: { romboedro: 1 }, inclinacion: 44.6, mineral: 'Calcita, dolomita' },
  { id: 'cuarzo', nombre: 'Cuarzo', sistema: 'hexagonal', valores: { prisma: 0.9, romboedro: 1, romboedroZ: 0.9 }, inclinacion: 51.8, mineral: 'Cuarzo' },
];
export const COLOR_ORDEN = { 2: '#e88f8f', 3: '#8ee283', 4: '#54c1d7', 6: '#e1ce81' };

// ---------- Cristalizador libre ----------
// forma: puntos de la forma (ver taller.js de three), color por defecto, cómo sale con prisa y en qué mineral se convierte.
export const SUSTANCIAS = [
  { id: 'sal', nombre: 'Sal de cocina', icono: '🧂', mineral: 'halita', forma: 'cubo', color: '#f2f6ff', prisa: 'tolva',
    texto: 'Sus cristales son cubos. Con prisa salen cubos huecos con escalones: tolvas.', colorantes: false },
  { id: 'alumbre', nombre: 'Alumbre', icono: '💎', mineral: null, forma: 'octaedro', color: '#f4f0ff', prisa: 'racimo',
    texto: 'Forma octaedros transparentes. Es el que se usa en los kits de cristales: admite colorante.', colorantes: true },
  { id: 'azucar', nombre: 'Azúcar', icono: '🍬', mineral: null, forma: 'azucar', color: '#fff7e8', prisa: 'costra',
    texto: 'Sus cristales son prismas inclinados (monoclínicos). Así se hace el caramelo de roca.', colorantes: true },
  { id: 'epsom', nombre: 'Sal de Epsom', icono: '🧪', mineral: null, forma: 'aguja', color: '#eef8ff', prisa: 'agujas',
    texto: 'Sulfato de magnesio. Hace agujas largas, sobre todo si se enfría deprisa.', colorantes: false },
  { id: 'cuarzo', nombre: 'Cuarzo (en la naturaleza)', icono: '🏔️', mineral: 'cuarzo', forma: 'cuarzo', color: '#f0f6ff', prisa: 'racimo',
    texto: 'En la naturaleza crece en grietas con agua muy caliente, durante miles de años. Aquí lo aceleramos un poco.', colorantes: false, lento: true },
];
export const COLORANTES = [
  { id: 'nada', texto: 'Sin color', color: null },
  { id: 'azul', texto: '🔵 Azul', color: '#6fa8ff' },
  { id: 'rosa', texto: '🩷 Rosa', color: '#ff8fc8' },
  { id: 'verde', texto: '🟢 Verde', color: '#7fe0a0' },
  { id: 'amarillo', texto: '🟡 Amarillo', color: '#ffd86f' },
];
export const VELOCIDADES = [
  { id: 'lento', texto: '🐢 Muy despacio', nota: 'tapado, en un sitio tranquilo', nucleos: 1.5, tau: 5 },
  { id: 'normal', texto: '🚶 Normal', nota: 'a temperatura de casa', nucleos: 5, tau: 2 },
  { id: 'rapido', texto: '🐇 Deprisa', nota: 'en la nevera o al sol', nucleos: 22, tau: 0.6 },
];
export const CONCENTRACIONES = [
  { id: 'poca', texto: '💧 Poca', nota: 'el agua aún podría disolver más', factor: 0 },
  { id: 'justa', texto: '🥄 Justa', nota: 'ya no se disuelve más (saturada)', factor: 1 },
  { id: 'mucha', texto: '🧱 Muchísima', nota: 'en caliente y luego enfriada (sobresaturada)', factor: 1.8 },
];

// ---------- Experimentos en casa ----------
export const EXPERIMENTOS = [
  {
    id: 'sal', icono: '🧂', nombre: 'Cubos de sal', mineral: 'halita', dias: '2 a 5 días', dificultad: 1, cristalizador: 'sal',
    materiales: ['Sal de cocina', 'Agua caliente (la calienta un adulto)', 'Un vaso', 'Un plato oscuro', 'Una cuchara', 'Una lupa'],
    pasos: [
      'Un adulto calienta un vaso de agua (no hace falta que hierva).',
      'Echa sal cucharada a cucharada y remueve. Para cuando ya no se disuelva más y quede un poco en el fondo.',
      'Echa un poco del agua clara, sin los granos del fondo, en el plato oscuro.',
      'Deja el plato en un sitio tranquilo y calentito, como una ventana.',
      'Míralo cada día con la lupa.',
    ],
    veras: [[1, 'Aparecen cuadraditos diminutos en los bordes.'], [2, 'Los cuadraditos son cubos. Algunos tienen escalones hacia dentro: ¡son tolvas!'], [4, 'El agua casi se ha ido y el plato está lleno de cubos.']],
    cuidado: 'El agua caliente la maneja un adulto.',
  },
  {
    id: 'alumbre', icono: '💎', nombre: 'Octaedros de alumbre', mineral: null, dias: '1 a 3 semanas', dificultad: 2, cristalizador: 'alumbre',
    materiales: ['Alumbre (piedra de alumbre o polvo de droguería o farmacia)', 'Agua caliente (la calienta un adulto)', 'Dos tarros de cristal', 'Hilo de pescar fino', 'Un lápiz', 'Papel para tapar'],
    pasos: [
      'Un adulto disuelve alumbre en agua caliente hasta que ya no se disuelva más.',
      'Echa un poco en un plato y déjalo una noche: saldrán cristalitos. Son tus semillas.',
      'Elige la semilla más bonita y átala al hilo. Ata el otro extremo al lápiz.',
      'Cuelga la semilla dentro del tarro con el resto del agua, ya fría, sin que toque el fondo ni las paredes.',
      'Tapa el tarro con papel y no lo muevas. Si salen cristalitos en el fondo, pasa la semilla a agua nueva.',
    ],
    veras: [[2, 'La semilla empieza a engordar y se ven caras planas.'], [7, 'Ya es un octaedro: como dos pirámides pegadas por la base.'], [14, '¡Puede medir más de 2 centímetros!']],
    cuidado: 'El alumbre no se come. Lávate las manos después de tocarlo.',
  },
  {
    id: 'azucar', icono: '🍬', nombre: 'Caramelo de roca', mineral: null, dias: '1 a 2 semanas', dificultad: 2, cristalizador: 'azucar',
    materiales: ['2 vasos de azúcar', '1 vaso de agua', 'Un cazo (solo para el adulto)', 'Un palo de brocheta', 'Un tarro alto', 'Una pinza de la ropa'],
    pasos: [
      'Moja el palo y rebózalo en azúcar. Déjalo secar: esos granitos serán las semillas.',
      'Un adulto calienta el agua y va echando el azúcar hasta que se disuelva todo.',
      'El adulto lo deja templar unos 20 minutos y lo echa en el tarro.',
      'Mete el palo con la pinza para que no toque el fondo, y tapa con papel.',
      'Espera sin moverlo.',
    ],
    veras: [[3, 'El palo se llena de cristalitos brillantes.'], [7, 'Son prismas inclinados, como pequeñas cajas torcidas.'], [12, 'Ya tienes un caramelo de roca. Este sí se puede comer.']],
    cuidado: 'El almíbar caliente quema muchísimo: lo prepara y lo maneja solo un adulto.',
  },
  {
    id: 'epsom', icono: '❄️', nombre: 'Agujas en la nevera', mineral: null, dias: '3 horas', dificultad: 1, cristalizador: 'epsom',
    materiales: ['Sal de Epsom (farmacia)', 'Agua muy caliente del grifo', 'Un vaso', 'Una cuchara'],
    pasos: [
      'Pon media taza de sal de Epsom y media taza de agua muy caliente en el vaso.',
      'Remueve un minuto (no se disolverá toda).',
      'Mete el vaso en la nevera.',
      'Espera unas 3 horas sin abrir mucho la nevera.',
    ],
    veras: [[0, 'En pocas horas el vaso se llena de agujas largas y finas. ¡Enfriar deprisa da muchos cristales delgados!']],
    cuidado: 'La sal de Epsom no se come.',
  },
  {
    id: 'estalactita', icono: '🧶', nombre: 'Estalactita entre dos vasos', mineral: 'calcita', dias: '3 a 7 días', dificultad: 1, cristalizador: null,
    materiales: ['Bicarbonato', 'Agua templada', 'Dos vasos', 'Un trozo de lana gorda', 'Un plato', 'Dos clips'],
    pasos: [
      'Llena los dos vasos de agua templada y disuelve bicarbonato hasta que ya no se disuelva más.',
      'Pon los vasos separados un palmo, con el plato en medio.',
      'Mete cada punta de la lana en un vaso (sujeta con un clip para que se hunda). La lana debe colgar un poco sobre el plato.',
      'Espera sin moverlo.',
    ],
    veras: [[1, 'El agua sube por la lana y gotea en el centro.'], [3, 'Del centro de la lana cuelga una estalactita blanca.'], [6, 'Debajo, en el plato, puede crecer una estalagmita.']],
    cuidado: 'Es seguro, pero no te bebas el agua.',
  },
];
