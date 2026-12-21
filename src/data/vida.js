// Seres vivos de cada periodo y los grandes momentos de la vida.
// ma: edad aproximada en millones de años. tam: largo aproximado en metros (o alto, si se dice).
// Los tamaños de animales fósiles son estimaciones redondeadas de la bibliografía.

export const SERES = [
  // Precámbrico
  { id: 'estromatolito', emoji: '🪨', nombre: 'Estromatolitos', periodo: 'arcaico', ma: 3480, tam: 1, tipo: 'microbio', texto: 'Montoncitos de roca hechos por alfombras de bacterias, capa a capa. Fueron las primeras "construcciones" de la vida y empezaron a llenar el aire de oxígeno.', espana: null },
  { id: 'dickinsonia', emoji: '🥞', nombre: 'Dickinsonia', periodo: 'proterozoico', ma: 558, tam: 1.4, tipo: 'animal', texto: 'Uno de los primeros animales grandes: una especie de alfombrilla blanda que vivía en el fondo del mar. No tenía boca, ni patas, ni cabeza.', espana: null },
  // Cámbrico
  { id: 'trilobites', emoji: '🪲', nombre: 'Trilobites', periodo: 'cambrico', ma: 520, tam: 0.07, tipo: 'animal', texto: 'Parientes lejanos de los cangrejos y los insectos, con el cuerpo dividido en tres partes. Tenían ojos de cristal de calcita: ¡los primeros ojos de piedra!', espana: 'Hay trilobites del Cámbrico en Murero (Zaragoza), uno de los yacimientos más famosos de Europa.' },
  { id: 'anomalocaris', emoji: '🦐', nombre: 'Anomalocaris', periodo: 'cambrico', ma: 508, tam: 0.5, tipo: 'animal', texto: 'El gran cazador del mar cámbrico: nadaba ondulando y atrapaba presas con dos brazos con pinchos delante de la boca.', espana: null },
  // Ordovícico
  { id: 'graptolito', emoji: '〰️', nombre: 'Graptolitos', periodo: 'ordovicico', ma: 470, tam: 0.05, tipo: 'animal', texto: 'Colonias diminutas que flotaban en el mar. En las pizarras parecen dibujos de sierra hechos con lápiz. Sirven de reloj: cada especie vivió poco tiempo.', espana: 'Abundan en las pizarras de Sierra Morena y los Montes de Toledo.' },
  { id: 'ortocono', emoji: '🦑', nombre: 'Ortocono', periodo: 'ordovicico', ma: 460, tam: 3, tipo: 'animal', texto: 'Un pariente del calamar con una concha recta como un cucurucho. Los más grandes eran los reyes del mar ordovícico.', espana: null },
  // Silúrico
  { id: 'euripterido', emoji: '🦂', nombre: 'Escorpión marino', periodo: 'silurico', ma: 425, tam: 2, tipo: 'animal', texto: 'Los euriptéridos eran parientes de los escorpiones que vivían en el agua. ¡Algunos eran más largos que una persona!', espana: null },
  { id: 'cooksonia', emoji: '🌱', nombre: 'Cooksonia', periodo: 'silurico', ma: 430, tam: 0.05, tipo: 'planta', texto: 'Una de las primeras plantas con tallo que vivió fuera del agua. Era tan pequeña como una cerilla y no tenía hojas.', espana: null },
  // Devónico
  { id: 'dunkleosteus', emoji: '🐟', nombre: 'Dunkleosteus', periodo: 'devonico', ma: 372, tam: 4, tipo: 'animal', texto: 'Un pez acorazado con la cabeza cubierta de placas de hueso. En vez de dientes tenía cuchillas afiladas.', espana: null },
  { id: 'tiktaalik', emoji: '🦎', nombre: 'Tiktaalik', periodo: 'devonico', ma: 375, tam: 2, tipo: 'animal', texto: 'Un pez con aletas que parecían patas y cuello para mover la cabeza. Muestra cómo los peces empezaron a salir del agua.', espana: null },
  { id: 'archaeopteris', emoji: '🌳', nombre: 'Archaeopteris', periodo: 'devonico', ma: 370, tam: 10, tipo: 'planta', texto: 'Uno de los primeros árboles de verdad. Con él aparecieron los primeros bosques de la Tierra.', espana: null },
  // Carbonífero
  { id: 'meganeura', emoji: '🪰', nombre: 'Meganeura', periodo: 'carbonifero', ma: 300, tam: 0.7, tipo: 'animal', texto: 'Una libélula gigante: con las alas abiertas medía como un brazo. Había tanto oxígeno en el aire que los insectos podían crecer muchísimo.', espana: null },
  { id: 'arthropleura', emoji: '🐛', nombre: 'Arthropleura', periodo: 'carbonifero', ma: 310, tam: 2.5, tipo: 'animal', texto: 'Un ciempiés gigante, más largo que una cama. Es el bicho con patas articuladas más grande que ha caminado por la tierra.', espana: null },
  { id: 'lepidodendron', emoji: '🌴', nombre: 'Árbol de escamas', periodo: 'carbonifero', ma: 320, tam: 30, tipo: 'planta', texto: 'Los Lepidodendron eran árboles altísimos con la corteza llena de escamas. Sus bosques pantanosos se convirtieron en carbón.', espana: 'El carbón de Asturias y León viene de estos bosques.' },
  // Pérmico
  { id: 'dimetrodon', emoji: '🦎', nombre: 'Dimetrodon', periodo: 'permico', ma: 285, tam: 3, tipo: 'animal', texto: 'Tenía una gran vela en la espalda. Parece un dinosaurio, pero no lo es: es pariente lejano de los mamíferos, ¡y de ti!', espana: null },
  // Triásico
  { id: 'eoraptor', emoji: '🦖', nombre: 'Eoraptor', periodo: 'triasico', ma: 231, tam: 1, tipo: 'animal', texto: 'Uno de los primeros dinosaurios. Era pequeño y corría a dos patas.', espana: null },
  { id: 'morganucodon', emoji: '🐭', nombre: 'Morganucodon', periodo: 'triasico', ma: 205, tam: 0.1, tipo: 'animal', texto: 'Uno de los primeros mamíferos: del tamaño de una musaraña. Salía de noche para no cruzarse con los dinosaurios.', espana: null },
  { id: 'notosaurio', emoji: '🐊', nombre: 'Notosaurio', periodo: 'triasico', ma: 240, tam: 4, tipo: 'animal', texto: 'Un reptil de cuello largo que nadaba en los mares poco profundos y pescaba con sus dientes de aguja.', espana: 'Se han encontrado notosaurios en el Triásico de Cataluña y de Guadalajara.' },
  // Jurásico
  { id: 'turiasaurus', emoji: '🦕', nombre: 'Turiasaurus', periodo: 'jurasico', ma: 150, tam: 30, tipo: 'animal', texto: 'Un saurópodo enorme de cuello larguísimo. Es uno de los dinosaurios más grandes de Europa. ¡Pesaba como siete elefantes!', espana: 'Lo descubrieron en Riodeva (Teruel). Su nombre significa "lagarto de Teruel".' },
  { id: 'archaeopteryx', emoji: '🐦', nombre: 'Archaeopteryx', periodo: 'jurasico', ma: 150, tam: 0.5, tipo: 'animal', texto: 'Medio dinosaurio y medio pájaro: tenía plumas y alas, pero también dientes y una cola larga de hueso.', espana: null },
  { id: 'ammonites', emoji: '🐚', nombre: 'Ammonites', periodo: 'jurasico', ma: 180, tam: 0.2, tipo: 'animal', texto: 'Parientes de los pulpos con una concha en espiral. Son fósiles guía: cada especie vivió poco tiempo y sirve para saber la edad de la roca.', espana: 'Las calizas jurásicas de la Cordillera Ibérica y de las Béticas están llenas de ammonites.' },
  // Cretácico
  { id: 'concavenator', emoji: '🦖', nombre: 'Concavenator', periodo: 'cretacico', ma: 125, tam: 6, tipo: 'animal', texto: 'Un dinosaurio carnívoro con una joroba muy rara en la espalda. Es un fósil casi completo, ¡único en el mundo!', espana: 'Apareció en Las Hoyas (Cuenca). Su nombre quiere decir "cazador jorobado de Cuenca".' },
  { id: 'iguanodon', emoji: '🦕', nombre: 'Iguanodon', periodo: 'cretacico', ma: 125, tam: 10, tipo: 'animal', texto: 'Un dinosaurio herbívoro con un pincho en el pulgar. Caminaba a cuatro patas o a dos, según le conviniera.', espana: 'Hay muchos en Morella (Castellón), Teruel y Burgos.' },
  { id: 'montsechia', emoji: '🌸', nombre: 'Montsechia', periodo: 'cretacico', ma: 130, tam: 0.3, tipo: 'planta', texto: 'Una de las primeras plantas con flor que se conocen. Vivía bajo el agua de los lagos.', espana: 'Se encontró en el Montsec (Lleida), por eso se llama así.' },
  { id: 'tiranosaurio', emoji: '🦖', nombre: 'Tiranosaurio', periodo: 'cretacico', ma: 67, tam: 12, tipo: 'animal', texto: 'Uno de los últimos grandes dinosaurios, con una mordida fortísima. Vivió en Norteamérica justo antes de que cayera el asteroide.', espana: null },
  // Paleógeno
  { id: 'eohippus', emoji: '🐎', nombre: 'Primer caballo', periodo: 'paleogeno', ma: 52, tam: 0.6, tipo: 'animal', texto: 'Los primeros caballos eran del tamaño de un perro pequeño y tenían varios dedos en las patas.', espana: null },
  { id: 'gastornis', emoji: '🦤', nombre: 'Gastornis', periodo: 'paleogeno', ma: 50, tam: 2, tipo: 'animal', texto: 'Un ave enorme que no volaba, con un pico gigante. Tras los dinosaurios, las aves grandes fueron las reinas por un tiempo.', espana: null },
  { id: 'ballena-patas', emoji: '🐋', nombre: 'Ballena con patas', periodo: 'paleogeno', ma: 48, tam: 3, tipo: 'animal', texto: 'Los antepasados de las ballenas vivían en la orilla y tenían patas. Poco a poco se fueron quedando a vivir en el mar.', espana: null },
  // Neógeno
  { id: 'megalodon', emoji: '🦈', nombre: 'Megalodón', periodo: 'neogeno', ma: 10, tam: 15, tipo: 'animal', texto: 'El tiburón más grande que ha existido. Sus dientes eran del tamaño de una mano.', espana: 'Se han encontrado dientes de megalodón en Andalucía y en Cataluña.' },
  { id: 'machairodus', emoji: '🐅', nombre: 'Tigre de dientes de sable', periodo: 'neogeno', ma: 9, tam: 2, tipo: 'animal', texto: 'Un gran felino con colmillos larguísimos. Cazaba animales grandes.', espana: 'En el Cerro de los Batallones (Madrid) cayeron en trampas naturales y quedaron muchísimos esqueletos.' },
  { id: 'hipparion', emoji: '🐴', nombre: 'Hipparion', periodo: 'neogeno', ma: 10, tam: 1.5, tipo: 'animal', texto: 'Un caballo con tres dedos en cada pata que corría por las praderas.', espana: 'Abunda en los yacimientos del Mioceno de Teruel y de Madrid.' },
  // Cuaternario
  { id: 'mamut', emoji: '🦣', nombre: 'Mamut lanudo', periodo: 'cuaternario', ma: 0.05, tam: 5, tipo: 'animal', texto: 'Un elefante con pelo largo para aguantar el frío de las glaciaciones. Se extinguió hace solo unos miles de años.', espana: 'Se han encontrado mamuts lanudos hasta en Padul (Granada).' },
  { id: 'oso-cavernas', emoji: '🐻', nombre: 'Oso de las cavernas', periodo: 'cuaternario', ma: 0.1, tam: 3, tipo: 'animal', texto: 'Un oso enorme que pasaba el invierno en las cuevas. Allí se han encontrado sus huesos y los arañazos de sus garras.', espana: 'Hay muchos en las cuevas del norte de España.' },
  { id: 'homo-antecessor', emoji: '🧍', nombre: 'Homo antecessor', periodo: 'cuaternario', ma: 0.85, tam: 1.7, tipo: 'humano', texto: 'Uno de los primeros humanos que vivieron en Europa. Hacían herramientas de piedra.', espana: 'Se descubrió en Atapuerca (Burgos).' },
];
export const serPorId = Object.fromEntries(SERES.map((s) => [s.id, s]));

// Grandes momentos de la historia de la vida. extincion: una de las cinco grandes.
export const MOMENTOS = [
  { ma: 4567, emoji: '🌋', titulo: 'Nace la Tierra', texto: 'Una bola de roca fundida, bombardeada por meteoritos.' },
  { ma: 3500, emoji: '🦠', titulo: 'La vida más antigua', texto: 'Ya hay bacterias que construyen estromatolitos en el mar.' },
  { ma: 2400, emoji: '🫧', titulo: 'Llega el oxígeno', texto: 'Las bacterias llenan poco a poco el aire de oxígeno. El hierro del mar se oxida y forma las rocas de hierro en bandas.' },
  { ma: 1800, emoji: '🔬', titulo: 'Células con núcleo', texto: 'Aparecen células más grandes y complejas, como las de los animales y las plantas.' },
  { ma: 650, emoji: '❄️', titulo: 'La Tierra bola de nieve', texto: 'El hielo llega casi hasta el ecuador. Luego todo se derrite.' },
  { ma: 558, emoji: '🥞', titulo: 'Los primeros animales grandes', texto: 'Animales blandos y raros, como Dickinsonia, en el fondo del mar.' },
  { ma: 539, emoji: '💥', titulo: 'La explosión cámbrica', texto: 'En poco tiempo aparecen casi todos los grupos de animales: con ojos, patas, conchas y caparazones.' },
  { ma: 470, emoji: '🌱', titulo: 'Las plantas salen del agua', texto: 'Las primeras plantas colonizan la tierra firme.' },
  { ma: 445, emoji: '☠️', titulo: '1.ª gran extinción', texto: 'Una glaciación enfría los mares y desaparecen muchísimas especies.', extincion: true },
  { ma: 375, emoji: '🦎', titulo: 'Animales con patas', texto: 'Los primeros vertebrados salen del agua: son los antepasados de anfibios, reptiles, aves… y de ti.' },
  { ma: 372, emoji: '☠️', titulo: '2.ª gran extinción', texto: 'Los mares se quedan sin oxígeno y mueren muchos arrecifes.', extincion: true },
  { ma: 312, emoji: '🥚', titulo: 'El huevo con cáscara', texto: 'Los reptiles pueden poner huevos lejos del agua: ya no la necesitan para nacer.' },
  { ma: 252, emoji: '☠️', titulo: '3.ª gran extinción: la peor', texto: 'Enormes volcanes en Siberia calientan la Tierra. Desaparecen casi 9 de cada 10 especies del mar.', extincion: true },
  { ma: 231, emoji: '🦖', titulo: 'Los primeros dinosaurios', texto: 'Pequeños y rápidos al principio. Luego dominarán la Tierra 165 millones de años.' },
  { ma: 205, emoji: '🐭', titulo: 'Los primeros mamíferos', texto: 'Pequeñitos y nocturnos, a la sombra de los dinosaurios.' },
  { ma: 201, emoji: '☠️', titulo: '4.ª gran extinción', texto: 'Se abre el océano Atlántico y los volcanes cambian el clima. Los dinosaurios salen ganando.', extincion: true },
  { ma: 150, emoji: '🐦', titulo: 'Las primeras aves', texto: 'Algunos dinosaurios pequeños con plumas empiezan a volar.' },
  { ma: 130, emoji: '🌸', titulo: 'Las primeras flores', texto: 'Aparecen las plantas con flor. Hoy son casi todas las plantas que ves.' },
  { ma: 66, emoji: '☄️', titulo: '5.ª gran extinción: el asteroide', texto: 'Un asteroide de 10 km cae en México. Desaparecen los dinosaurios, menos las aves.', extincion: true },
  { ma: 6, emoji: '🐒', titulo: 'Nuestra rama', texto: 'Los antepasados de los humanos se separan de los de los chimpancés.' },
  { ma: 0.3, emoji: '🧒', titulo: 'Llegamos nosotros', texto: 'Aparece el Homo sapiens en África. ¡Somos los recién llegados!' },
];

// Puzles de rocas: el niño toca las letras de la más antigua a la más moderna.
// capas: [letra, color, forma SVG]. orden: solución. regla: lo que enseña.
export const PUZLES = [
  {
    id: 'pila', nombre: 'Una pila de capas',
    regla: 'Las capas se van poniendo encima: las de abajo son las más antiguas.',
    svg: `<rect x="0" y="150" width="320" height="50" fill="#b98a5a"/><rect x="0" y="100" width="320" height="50" fill="#c9c0a0"/><rect x="0" y="50" width="320" height="50" fill="#8aa0b9"/><rect x="0" y="0" width="320" height="50" fill="#d9b0c0"/>`,
    letras: [['C', 160, 180], ['A', 160, 130], ['D', 160, 80], ['B', 160, 30]],
    orden: ['C', 'A', 'D', 'B'],
  },
  {
    id: 'dique', nombre: 'Un dique de magma',
    regla: 'Lo que corta a una roca es más moderno que ella. El magma subió atravesando las capas que ya estaban.',
    svg: `<rect x="0" y="134" width="320" height="66" fill="#8aa0b9"/><rect x="0" y="67" width="320" height="67" fill="#c9c0a0"/><rect x="0" y="0" width="320" height="67" fill="#b98a5a"/><path d="M140 200 L170 200 L195 0 L165 0 Z" fill="#d9603a"/>`,
    letras: [['B', 70, 172], ['D', 70, 105], ['A', 70, 38], ['C', 172, 110]],
    orden: ['B', 'D', 'A', 'C'],
  },
  {
    id: 'dique-tapado', nombre: 'Un dique tapado',
    regla: 'El dique corta las dos capas de abajo, pero no la de arriba: esa capa se depositó después.',
    svg: `<rect x="0" y="134" width="320" height="66" fill="#8aa0b9"/><rect x="0" y="67" width="320" height="67" fill="#c9c0a0"/><path d="M140 200 L170 200 L186 67 L156 67 Z" fill="#d9603a"/><rect x="0" y="0" width="320" height="67" fill="#d9b0c0"/>`,
    letras: [['D', 70, 172], ['A', 70, 105], ['C', 165, 140], ['B', 160, 38]],
    orden: ['D', 'A', 'C', 'B'],
  },
  {
    id: 'falla', nombre: 'Capas inclinadas y una falla',
    regla: 'Primero se depositan las capas, luego se inclinan y se rompen por una falla, y al final se gastan y se tapan con capas nuevas.',
    svg: `<rect x="0" y="0" width="320" height="200" fill="#b98a5a"/><g transform="skewY(14)"><rect x="0" y="60" width="150" height="45" fill="#b98a5a"/><rect x="0" y="105" width="150" height="45" fill="#8aa0b9"/><rect x="0" y="150" width="150" height="60" fill="#c9c0a0"/><rect x="150" y="30" width="170" height="45" fill="#b98a5a"/><rect x="150" y="75" width="170" height="45" fill="#8aa0b9"/><rect x="150" y="120" width="170" height="60" fill="#c9c0a0"/></g><path d="M150 50 L150 200" stroke="#f5f0e0" stroke-width="4" stroke-dasharray="8 5"/><rect x="0" y="0" width="320" height="55" fill="#d9b0c0"/>`,
    letras: [['B', 70, 185], ['E', 70, 135], ['A', 230, 108], ['F', 160, 175], ['D', 160, 30]],
    orden: ['B', 'E', 'A', 'F', 'D'],
  },
];
