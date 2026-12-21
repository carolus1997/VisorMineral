// Yacimientos minerales: dónde se junta tanto metal que merece la pena sacarlo.

const f = (d, c, extra = '') => `<path d="${d}" fill="${c}" ${extra}/>`;
const cielo = '<rect width="400" height="240" fill="#1a2440"/>';
const suelo = (y, c) => `<rect y="${y}" width="400" height="${240 - y}" fill="${c}"/>`;
const puntos = (lista, c, r = 4) => `<g fill="${c}">${lista.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`;
const nube = (cx, cy, rx, ry, n, c, r) => puntos(Array.from({ length: n }, (_, i) => { const a = i * 2.4, k = Math.sqrt((i + 0.5) / n); return [Math.round(cx + rx * k * Math.cos(a)), Math.round(cy + ry * k * Math.sin(a))]; }), c, r);

// metales: lo que se saca. mena: mineral que lo contiene. dibujo: corte esquemático (400×240).
export const YACIMIENTOS = [
  {
    id: 'porfido', nombre: 'Pórfido de cobre', familia: 'Magma y agua caliente', c: '#d99a6c', metales: 'Cobre, molibdeno y oro', mena: 'Calcopirita y bornita', minerales: ['pirita', 'cuarzo', 'calcopirita', 'molibdenita'],
    pasos: ['Un magma se queda atascado a pocos kilómetros de la superficie.', 'Suelta agua hirviendo cargada de cobre, que revienta la roca en miles de grietitas.', 'El cobre se queda repartido en esas venitas por toda la roca.'],
    dato: 'Hay muy poco cobre en cada piedra, menos del 1 %, pero la montaña entera lo tiene.', lugar: 'Chuquicamata (Chile): un agujero de casi 1 km de hondo.',
    dibujo: cielo + f('M0 80 L120 70 L190 38 L215 38 L290 72 L400 82 V240 H0Z', '#5b5668') + f('M150 240 Q150 130 200 110 Q255 130 255 240Z', '#b0664f') + f('M120 240 Q110 100 200 80 Q295 100 285 240 H255 Q255 130 200 110 Q150 130 150 240Z', '#8a7a52', 'opacity=".8"') + `<g stroke="#e8b46a" stroke-width="2" fill="none"><path d="M140 190l30-30 18 20 25-40M220 200l20-40 22 14M165 130l20-18 28 12M200 170l16 22"/></g>` + nube(202, 150, 70, 55, 34, '#ffcf7a', 3),
  },
  {
    id: 'filon', nombre: 'Filón hidrotermal', familia: 'Magma y agua caliente', c: '#e0c46a', metales: 'Oro, plata y plomo', mena: 'Oro nativo, galena y esfalerita', minerales: ['oro', 'galena', 'esfalerita', 'cuarzo', 'fluorita', 'barita', 'cinabrio', 'plata', 'estibina', 'uraninita'],
    pasos: ['El agua caliente sube por una fractura de la roca.', 'Al acercarse a la superficie se enfría y pierde presión.', 'Los minerales tapizan las paredes, capa a capa, hasta rellenar la grieta.'],
    dato: 'Los mineros seguían la veta bajo tierra como si fuera un hilo.', lugar: 'Linares-La Carolina (Jaén) para el plomo y Rodalquilar (Almería) para el oro.',
    dibujo: cielo + suelo(70, '#59607a') + f('M95 70 L130 70 L240 240 L195 240Z', '#e9e4d6') + f('M104 70 L121 70 L226 240 L209 240Z', '#9aa0ad') + f('M250 70 L266 70 L300 240 L282 240Z', '#e9e4d6') + puntos([[118, 92], [136, 122], [152, 148], [170, 176], [190, 206], [264, 110], [276, 160], [287, 206]], '#f2cf55', 5) + `<g stroke="#8fd0e0" stroke-width="3" fill="none" stroke-dasharray="7 7"><path class="flujo" d="M222 240 L112 70M292 240 L258 70"/></g>`,
  },
  {
    id: 'vms', nombre: 'Sulfuros masivos', familia: 'Fondo del mar', c: '#7fb8c9', metales: 'Cobre, zinc, plomo y plata', mena: 'Pirita, calcopirita y esfalerita', minerales: ['pirita', 'esfalerita', 'galena', 'calcopirita'],
    pasos: ['El agua del mar se cuela por el fondo y se calienta cerca de un magma.', 'Sale disparada por chimeneas a más de 300 °C, cargada de metales.', 'Al tocar el agua helada, los metales caen y forman un montón de sulfuros.'],
    dato: 'Esas chimeneas se llaman fumarolas negras. ¡Y a su alrededor viven animales rarísimos!', lugar: 'Riotinto (Huelva), en la Faja Pirítica Ibérica, una de las mayores del mundo.',
    dibujo: '<rect width="400" height="240" fill="#1d4a66"/>' + f('M0 130 Q110 118 170 128 T400 130 V240 H0Z', '#4c4a58') + f('M110 132 Q200 84 290 132 Q250 160 200 160 Q150 160 110 132Z', '#c9a94f') + f('M178 165 L222 165 L240 240 L160 240Z', '#8a6f3e') + f('M180 112 L186 66 L196 66 L200 108Z M206 106 L212 78 L220 78 L226 110Z', '#6f6a66') + `<g class="humo-negro" fill="#20242e"><ellipse cx="191" cy="48" rx="14" ry="20"/><ellipse cx="202" cy="24" rx="22" ry="18"/><ellipse cx="217" cy="60" rx="10" ry="16"/></g><g stroke="#8fd0e0" stroke-width="3" fill="none" stroke-dasharray="7 7"><path class="flujo" d="M40 135 Q60 220 165 222"/><path class="flujo" d="M360 135 Q340 220 235 222"/></g>`,
  },
  {
    id: 'skarn', nombre: 'Skarn', familia: 'Magma y agua caliente', c: '#b98fc9', metales: 'Wolframio, hierro, cobre y oro', mena: 'Scheelita, magnetita y calcopirita', minerales: ['calcita', 'pirita', 'granate', 'magnetita', 'calcopirita', 'scheelita'],
    pasos: ['Un magma choca contra una roca caliza.', 'Los fluidos calientes y la caliza intercambian elementos.', 'En la frontera crecen granates, piroxenos… y minerales con metal.'],
    dato: 'La scheelita brilla de color azul con luz ultravioleta. ¡Los geólogos la buscan de noche!', lugar: 'Los Santos (Salamanca), wolframio, y Carlés (Asturias), oro y cobre.',
    dibujo: cielo + suelo(50, '#8f99a8') + `<g stroke="#7a8494" stroke-width="2">${[80, 110, 140, 170, 200].map((y) => `<path d="M0 ${y}H400"/>`).join('')}</g>` + f('M150 240 Q140 110 250 100 Q350 96 400 130 V240Z', '#7a9a5a') + f('M180 240 Q172 136 256 126 Q345 120 400 152 V240Z', '#c98a72') + nube(168, 180, 12, 42, 12, '#f0d27a', 4) + puntos([[200, 122], [226, 112], [258, 108], [290, 107], [324, 109], [360, 120]], '#f0d27a', 5),
  },
  {
    id: 'cromita', nombre: 'Capas de cromita', familia: 'Dentro del magma', c: '#8f97a8', metales: 'Cromo y platino', mena: 'Cromita', minerales: ['olivino', 'cromita', 'platino'],
    pasos: ['Una enorme cámara de magma se enfría muy despacio.', 'Los primeros cristales pesan mucho y se hunden, como arena en un vaso.', 'En el fondo quedan capas negras de cromita.'],
    dato: 'El cromo hace que el acero no se oxide. ¡Los cubiertos de tu casa llevan cromo!', lugar: 'Bushveld (Sudáfrica), la cámara de magma fósil más grande conocida.',
    dibujo: cielo + suelo(40, '#4f5468') + f('M30 80 H370 Q360 200 200 218 Q40 200 30 80Z', '#c87a4e') + f('M42 140 H358 Q340 203 200 218 Q60 203 42 140Z', '#8b8272') + `<g stroke="#23262e" stroke-width="7" fill="none"><path d="M50 158H350M62 178H338M88 197H312"/></g>` + `<g class="caen" fill="#23262e">${[[90, 96], [130, 110], [170, 92], [210, 116], [250, 98], [300, 112], [330, 94]].map(([x, y]) => `<rect x="${x}" y="${y}" width="7" height="7"/>`).join('')}</g>`,
  },
  {
    id: 'kimberlita', nombre: 'Chimenea de kimberlita', familia: 'Dentro del magma', c: '#8fa8dd', metales: 'Diamantes', mena: 'Diamante', minerales: ['diamante', 'granate', 'olivino'],
    pasos: ['A más de 150 km, un magma con mucho gas arranca trozos del manto.', 'Sube como un cohete, en pocas horas, para que el diamante no se convierta en grafito.', 'Explota al llegar arriba y deja una chimenea con forma de zanahoria.'],
    dato: 'Hay que mover toneladas de roca para encontrar unos pocos gramos de diamante.', lugar: 'Kimberley (Sudáfrica), que le dio su nombre.',
    dibujo: cielo + suelo(60, '#5a5f76') + '<rect y="120" width="400" height="60" fill="#494e64"/><rect y="180" width="400" height="60" fill="#6b4848"/>' + f('M130 60 H270 L214 240 H190Z', '#6f86b5') + f('M130 60 Q200 88 270 60 L262 46 Q200 64 138 46Z', '#8c8a80') + puntos([[170, 92], [215, 84], [235, 100], [190, 124], [214, 146], [198, 176], [206, 206]], '#e8f6ff', 5),
  },
  {
    id: 'placer', nombre: 'Placer', familia: 'En la superficie', c: '#e6c25c', metales: 'Oro, estaño y piedras preciosas', mena: 'Oro nativo', minerales: ['oro', 'rutilo', 'diamante', 'granate', 'corindon', 'casiterita', 'circon', 'platino', 'espinela'],
    pasos: ['La lluvia rompe un filón en la montaña.', 'El río arrastra los granitos valle abajo.', 'El oro pesa tanto que se hunde donde el agua va más despacio: en las curvas.'],
    dato: 'Por eso los buscadores de oro usan una batea: agitan, y el oro se queda en el fondo.', lugar: 'Las Médulas (León): los romanos derrumbaron montañas con agua para sacar oro.',
    dibujo: cielo + f('M0 60 L70 40 L130 90 L400 150 V240 H0Z', '#6a6f58') + f('M40 48 L60 43 L84 110 L66 112Z', '#e9e4d6') + f('M110 78 Q200 116 270 128 T400 142 V162 Q300 160 240 150 T116 96Z', '#5fa0bd') + f('M180 124 Q240 168 320 168 L400 172 V184 L300 184 Q220 180 172 130Z', '#b59a62') + puntos([[62, 62], [68, 82], [204, 142], [228, 156], [250, 166], [276, 173], [300, 176], [262, 172], [240, 163]], '#f2cf55', 5) + `<path class="flujo" d="M118 88 Q210 128 400 152" stroke="#bfe6f2" stroke-width="3" fill="none" stroke-dasharray="9 9"/>`,
  },
  {
    id: 'bif', nombre: 'Hierro en bandas', familia: 'Fondo del mar', c: '#c97a68', metales: 'Hierro', mena: 'Hematites y magnetita', minerales: ['cuarzo', 'hematites', 'magnetita'],
    pasos: ['Hace más de 2000 millones de años, el mar estaba lleno de hierro disuelto.', 'Unas bacterias empezaron a fabricar oxígeno.', 'El mar se oxidó: cayó óxido rojo al fondo, capa sobre capa.'],
    dato: 'Casi todo el acero del mundo sale de aquí. ¡Gracias a unas bacterias!', lugar: 'Hamersley (Australia) y Carajás (Brasil).',
    dibujo: '<rect width="400" height="240" fill="#2a5a70"/>' + `<g class="caen" fill="#d9735a">${[[50, 30], [100, 60], [150, 36], [210, 66], [260, 30], [310, 56], [360, 38]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4"/>`).join('')}</g>` + Array.from({ length: 10 }, (_, i) => f(`M0 ${104 + i * 14} q50 -8 100 0 t100 0 t100 0 t100 0 V240 H0Z`, ['#a8483a', '#4a4d58', '#c9735c', '#6d7180'][i % 4])).join(''),
  },
  {
    id: 'mvt', foto: 'fluorita', nombre: 'Zinc y plomo en calizas', familia: 'Agua subterránea', c: '#9fb58a', metales: 'Zinc y plomo', mena: 'Esfalerita y galena', minerales: ['esfalerita', 'galena', 'calcita', 'fluorita', 'barita'],
    pasos: ['El agua salada de una cuenca se mueve bajo tierra cientos de kilómetros.', 'Va templada, a unos 100 °C, y recoge zinc y plomo por el camino.', 'Al llegar a huecos y cuevas de la caliza, los suelta.'],
    dato: '¡Aquí no hace falta ningún volcán! Solo agua, sal y mucho tiempo.', lugar: 'Reocín (Cantabria) fue una de las grandes minas de zinc de Europa.',
    dibujo: cielo + suelo(50, '#7d8a78') + suelo(90, '#a9afb3') + suelo(190, '#8c7a5c') + `<g fill="#39403f"><ellipse cx="230" cy="130" rx="46" ry="20"/><ellipse cx="310" cy="150" rx="34" ry="15"/><ellipse cx="160" cy="158" rx="26" ry="12"/></g>` + nube(230, 130, 40, 15, 16, '#dba653', 4) + nube(310, 150, 28, 10, 10, '#b9c3d6', 4) + nube(160, 158, 20, 8, 7, '#dba653', 4) + `<path class="flujo" d="M10 215 H150 Q200 212 205 160" stroke="#8fd0e0" stroke-width="4" fill="none" stroke-dasharray="9 9"/>`,
  },
  {
    id: 'evaporita', nombre: 'Sales', familia: 'En la superficie', c: '#c5d3e8', metales: 'Sal, potasa y yeso', mena: 'Halita, silvina y yeso', minerales: ['halita', 'yeso', 'celestina', 'silvina'],
    pasos: ['Un mar queda encerrado y el sol lo va secando.', 'Las sales cristalizan por turnos: primero yeso, luego halita y al final potasa.', 'Enterrada, la sal se vuelve blandita y puede subir como una burbuja lentísima.'],
    dato: 'La potasa alimenta a las plantas: es un abono.', lugar: 'Cardona (Barcelona): ¡una montaña entera de sal!',
    dibujo: cielo + suelo(70, '#8d7c5e') + suelo(110, '#7a6c56') + f('M0 190 H120 Q160 186 170 90 Q200 44 232 90 Q242 186 284 190 H400 V240 H0Z', '#e8edf4') + `<g stroke="#e0a9a0" stroke-width="5" fill="none"><path d="M0 206 H130 Q176 196 186 96 Q200 70 216 96 Q226 196 274 206 H400"/></g>` + '<circle cx="340" cy="34" r="17" fill="#f2d27a"/>',
  },
  {
    id: 'laterita', nombre: 'Bauxita', familia: 'En la superficie', c: '#d98f6f', metales: 'Aluminio', mena: 'Bauxita', minerales: [],
    pasos: ['En la selva llueve muchísimo y hace calor todo el año.', 'El agua se va llevando casi todo lo que hay en la roca.', 'Lo que no se disuelve se queda: ¡aluminio y hierro!'],
    dato: 'Reciclar una lata gasta solo un 5 % de la energía que cuesta hacerla con bauxita.', lugar: 'Guinea y Australia, que tienen las mayores reservas.',
    dibujo: cielo + suelo(90, '#c2603f') + suelo(140, '#dba07a') + suelo(185, '#8e8f9a') + `<g fill="#4f8a5b">${[30, 80, 135, 190, 250, 305, 360].map((x, i) => `<circle cx="${x}" cy="${72 - (i % 2) * 8}" r="22"/>`).join('')}</g><g stroke="#6b4a38" stroke-width="5">${[30, 80, 135, 190, 250, 305, 360].map((x) => `<path d="M${x} 92V78"/>`).join('')}</g>` + nube(200, 115, 180, 17, 40, '#f0c8a0', 5) + `<g class="lluvia" stroke="#9fd0ea" stroke-width="2">${[20, 60, 110, 165, 220, 280, 335, 385].map((x) => `<path d="M${x} 8l-5 18"/>`).join('')}</g>`,
  },
  {
    id: 'pegmatita', nombre: 'Pegmatita', familia: 'Dentro del magma', c: '#c9a8d8', metales: 'Litio, estaño y tantalio', mena: 'Espodumena y lepidolita', minerales: ['cuarzo', 'berilo', 'turmalina', 'topacio', 'moscovita', 'casiterita', 'espodumena', 'apatito', 'uraninita'],
    pasos: ['Cuando el granito casi ha terminado de enfriarse, sobra un líquido con mucha agua.', 'En él se juntan los elementos que nadie quería: litio, berilio, tantalio…', 'Con tanta agua, los cristales crecen gigantes.'],
    dato: 'Se han encontrado cristales de espodumena de más de 10 metros. ¡Como un autobús!', lugar: 'Greenbushes (Australia). En España hay en La Fregeneda (Salamanca).',
    dibujo: cielo + suelo(50, '#59607a') + f('M0 190 Q120 150 210 170 T400 165 V240 H0Z', '#c99a8c') + f('M150 172 Q170 110 250 70 L330 60 L335 84 Q240 110 214 172Z', '#efe6e2') + `<g stroke="#fff" stroke-width="1.500"><path d="M190 165l14-46 14 6-14 44z" fill="#b7d6a8"/><path d="M228 130l34-36 11 11-33 34z" fill="#d7b3e3"/><path d="M282 92l34-18 6 10-34 18z" fill="#b7d6a8"/><path d="M214 152l12-22 9 7-9 19z" fill="#c8ccd4"/></g>`,
  },
];
export const yacimientoPorId = Object.fromEntries(YACIMIENTOS.map((y) => [y.id, y]));

// ---------- Del mineral al objeto ----------
export const OBJETOS = [
  { id: 'movil', icono: '📱', nombre: 'Un móvil', piezas: [['Batería', 'Litio', 'Espodumena', 'pegmatita'], ['Cables finísimos', 'Cobre', 'Calcopirita', 'porfido'], ['Contactos', 'Oro', 'Oro nativo', 'filon'], ['Condensadores', 'Tantalio', 'Tantalita', 'pegmatita'], ['Carcasa', 'Aluminio', 'Bauxita', 'laterita']] },
  { id: 'bici', icono: '🚲', nombre: 'Una bici', piezas: [['Cadena', 'Hierro (acero)', 'Hematites', 'bif'], ['Cuadro', 'Aluminio', 'Bauxita', 'laterita'], ['Brillo del manillar', 'Cromo', 'Cromita', 'cromita'], ['Capa que evita el óxido', 'Zinc', 'Esfalerita', 'vms']] },
  { id: 'casa', icono: '🏠', nombre: 'Una casa', piezas: [['Cables de la luz', 'Cobre', 'Calcopirita', 'porfido'], ['Paredes lisas', 'Yeso', 'Yeso', 'evaporita'], ['Vigas', 'Hierro (acero)', 'Magnetita', 'bif'], ['Canalones', 'Zinc', 'Esfalerita', 'mvt']] },
  { id: 'comida', icono: '🍝', nombre: 'La comida', piezas: [['Sal', 'Sodio y cloro', 'Halita', 'evaporita'], ['Abono de las plantas', 'Potasio', 'Silvina', 'evaporita'], ['Cubiertos', 'Cromo y hierro', 'Cromita', 'cromita'], ['Papel de aluminio', 'Aluminio', 'Bauxita', 'laterita']] },
  { id: 'cole', icono: '🎒', nombre: 'El cole', piezas: [['Sacapuntas', 'Hierro (acero)', 'Hematites', 'bif'], ['Batería de la tableta', 'Litio', 'Espodumena', 'pegmatita'], ['Panel de la calculadora solar', 'Plata', 'Galena con plata', 'filon'], ['Herramientas muy duras', 'Wolframio', 'Scheelita', 'skarn']] },
];

// ---------- Cuánta roca hace falta ----------
// ley: gramos de metal por tonelada de roca en una mina típica (cifras redondeadas)
export const LEYES = [
  { id: 'anillo', texto: '💍 Un anillo de oro', gramos: 4, ley: 2, metal: 'oro' },
  { id: 'cable', texto: '🔌 Un kilo de cable de cobre', gramos: 1000, ley: 5000, metal: 'cobre' },
  { id: 'sarten', texto: '🍳 Una sartén de hierro', gramos: 2000, ley: 600000, metal: 'hierro' },
];

// Cómo se cuida el entorno en cada tipo de mina (contado para niños).
export const ENTORNO = {
  porfido: 'Deja una corta enorme y mucha roca molida. Los lodos se guardan en balsas con presa. Al cerrar, la corta se llena de agua y las escombreras se cubren de tierra y plantas.',
  filon: 'Ocupa poco sitio fuera, pero el agua que sale de las galerías puede llevar metales. Se limpia antes de que llegue al río, y las galerías se rellenan.',
  vms: 'La pirita, con la lluvia y el aire, hace agua ácida y roja. Hay que tapar la pirita para que no se moje y limpiar el agua que sale.',
  skarn: 'Es una mina bajo tierra: se ve poco desde fuera. La roca sobrante vuelve a rellenar los huecos de dentro.',
  cromita: 'Bajo tierra. Se riegan los caminos para que no haya polvo, y la roca sobrante rellena las galerías.',
  kimberlita: 'Queda un embudo muy hondo. Al acabar se llena de agua y se vigila que sus paredes no se caigan.',
  placer: 'Se remueve el río. Antes se usaba mercurio para juntar el oro, y es venenoso: hoy está prohibido. Al acabar se devuelve la grava y se replantan las orillas.',
  bif: 'Cortas gigantes y montañas de escombro. El paisaje del final se planea desde el primer día.',
  mvt: 'Bajo tierra. Al cerrar hay que evitar que el agua se lleve el zinc y el plomo. En Reocín (Cantabria) la corta se convirtió en un lago.',
  evaporita: 'La sal que sobra forma montañas blancas. Si la lluvia la disuelve, los ríos se vuelven salados: hay que taparlas y recoger el agua salada.',
  laterita: 'Se quita la capa de suelo para sacar la bauxita. Esa tierra se guarda aparte y, al terminar, se vuelve a poner y se planta el bosque.',
  pegmatita: 'Son minas pequeñas. Al terminar se rellenan los huecos y se devuelve el paisaje.',
};

// Casos reales de España.
export const CASOS = [
  { icono: '🔴', nombre: 'Río Tinto (Huelva)', texto: 'Su agua es roja y ácida porque atraviesa montañas de pirita, y se ha minado durante 5.000 años. Es tan raro que científicos de la NASA lo estudian porque se parece a Marte.' },
  { icono: '💧', nombre: 'Aznalcóllar (Sevilla), 1998', texto: 'Se rompió la presa de una balsa de lodos y el lodo con metales llegó al río Guadiamar, junto a Doñana. Se limpió durante años y hoy sus orillas son un corredor verde protegido. Por eso las balsas se vigilan siempre.' },
  { icono: '⚗️', nombre: 'Almadén (Ciudad Real)', texto: 'Fue la mayor mina de mercurio del mundo durante más de 2.000 años. Cerró en 2003 y hoy es un parque minero que es Patrimonio de la Humanidad.' },
  { icono: '🏔️', nombre: 'Las Médulas (León)', texto: 'Los romanos deshicieron montañas con chorros de agua para sacar oro. Lo que dejaron es hoy un paisaje precioso y Patrimonio de la Humanidad.' },
];
