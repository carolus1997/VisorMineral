// Yacimientos: tipos de mina, juego de prospección y para qué sirve cada metal.
import { YACIMIENTOS, yacimientoPorId, OBJETOS, LEYES, ENTORNO, CASOS } from '../data/yacimientos.js';
import { Visor } from '../three/visor.js';
import { mostrarBloque, ROCAS, esAbierta, colorMena } from '../three/bloques.js';
import { porId } from '../data/minerales.js';
import { gema } from '../three/formas.js';
import { foto } from '../ui/fotos.js';
import { selector, pestanas } from '../ui/piezas.js';
import { h, sonar, chispa, chispaLuego, confeti, logro, sumarGemas } from '../ui/ayudantes.js';

const PESTANAS = [
  { id: 'tipos', texto: '⛏️ Tipos de yacimiento' },
  { id: 'buscar', texto: '🧭 Encuentra el tesoro' },
  { id: 'usos', texto: '📱 ¿Para qué sirve?' },
];

export default function pantallaYacimientos(raiz, parametro = 'tipos') {
  const [pest, cual] = parametro.split('-');
  const actual = PESTANAS.some((x) => x.id === pest) ? pest : 'tipos';
  const p = h(`
    <section class="pantalla">
      <h1 class="titulo-neon">Yacimientos minerales</h1>
      <p class="subtitulo">Un yacimiento es un sitio donde la Tierra ha juntado muchísimo de un mineral útil.</p>
      ${pestanas(PESTANAS, actual, 'yacimientos')}
      <div class="contenido"></div>
    </section>`);
  raiz.append(p);
  return { tipos: verTipos, buscar: verBuscar, usos: verUsos }[actual](p.querySelector('.contenido'), cual);
}

const ETAPAS = [
  { id: 'antes', texto: '🌿 Antes' },
  { id: 'mina', texto: '⛏️ Con la mina' },
  { id: 'despues', texto: '🌳 Restaurada' },
];

// ---------- Tipos ----------
function verTipos(zona, cual) {
  const ficha = h(`<article class="zona-ficha yacimiento">
      <div class="bloque-col">
        <div class="escenario bloque-escena"><div class="pista">🤏 Gira · 👆 Toca un cubito</div></div>
        <div class="mandos-bloque"></div>
        <label class="deslizador">🔪 Cortar el bloque <input type="range" min="0" max="1" step="0.02" value="0.5" class="cortar"></label>
        <p class="nota etapa-texto"></p>
        <div class="capas leyenda-bloque"></div>
      </div>
      <div class="texto-yac"></div>
    </article>`);
  const orden = [...YACIMIENTOS].sort((a, b) => familias.indexOf(a.familia) - familias.indexOf(b.familia));
  let y = null, etapa = 'antes', bloque = null, primera = true;
  const visor = new Visor(ficha.querySelector('.bloque-escena'), {
    autoGiro: false,
    alTocar: (d, hit) => {
      if (d.tipo !== 'roca' || !y) return;
      const k = d.claves[hit.instanceId];
      if (!k) return;
      sonar.pop();
      const texto = k === 'mena' ? `¡Mena! ${y.mena}: de aquí se saca ${y.metales.toLowerCase()}.`
        : k === 'agua' ? (etapa === 'despues' && esAbierta(y.id) ? 'Un lago: al cerrar la mina, el agua de lluvia llena el hueco. Se vigila que esté limpia.' : 'Agua.')
        : `${ROCAS[k].nombre}: ${ROCAS[k].texto}`;
      chispa(texto, { duracion: 5000 });
    },
  });
  const cortar = ficha.querySelector('.cortar');
  cortar.oninput = () => bloque?.cortar(+cortar.value);
  function dibujar() {
    bloque = mostrarBloque(visor, y.id, etapa);
    bloque.cortar(+cortar.value);
    const abierta = esAbierta(y.id);
    ficha.querySelector('.etapa-texto').textContent = {
      antes: 'Así era el terreno antes de la mina: desde arriba nadie sabía lo que había debajo. Corta el bloque para verlo.',
      mina: abierta ? 'Mina a cielo abierto: se cava un embudo con escalones, la corta, hasta llegar a la mena. A un lado quedan la escombrera y la balsa de lodos.' : 'Mina subterránea: un pozo baja hasta la mena y las galerías llegan hasta ella. El castillete sube la roca. A un lado quedan la escombrera y la balsa de lodos.',
      despues: abierta ? 'Mina restaurada: la corta se ha llenado de agua, y la escombrera y la balsa se han cubierto de tierra y árboles.' : 'Mina restaurada: las galerías se han rellenado, y la escombrera y la balsa se han cubierto de tierra y árboles.',
    }[etapa];
    const color = (k) => (k === 'mena' ? colorMena(y.id) : ROCAS[k].c);
    ficha.querySelector('.leyenda-bloque').innerHTML = bloque.presentes
      .map((k) => `<span class="chip" style="--c:${color(k)}"><i class="punto-color" style="background:${color(k)}"></i>${k === 'mena' ? 'Mena' : ROCAS[k].nombre}</span>`).join('');
  }
  const etapas = selector(ETAPAS.map((x) => ({ id: x.id, texto: x.texto, color: '#7fc98f' })), 'antes', (id) => { etapa = id; if (y) dibujar(); });
  ficha.querySelector('.mandos-bloque').append(etapas);
  const fila = selector(orden.map((x) => ({ id: x.id, texto: x.nombre, color: x.c, grupo: x.familia })), cual, (id) => {
    y = yacimientoPorId[id];
    ficha.style.setProperty('--c', y.c);
    dibujar();
    ficha.querySelector('.texto-yac').innerHTML = `
        <h2>${y.nombre}</h2>
        <dl class="carne">
          <div><dt>Se saca</dt><dd>${y.metales}</dd></div>
          <div><dt>Mena</dt><dd>${y.mena}</dd></div>
          <div><dt>Mina</dt><dd>${esAbierta(y.id) ? 'A cielo abierto' : 'Subterránea'}</dd></div>
        </dl>
        <h3>¿Cómo se forma?</h3>
        <ol class="pasos">${y.pasos.map((t) => `<li>${t}</li>`).join('')}</ol>
        <p class="curiosidad">💡 ${y.dato}</p>
        <p>📍 ${y.lugar}</p>
        <div class="entorno-caja"><h3>🌱 Cuidar el entorno</h3><p>${ENTORNO[y.id] || ''}</p></div>
        ${foto(y.foto || 'y_' + y.id, `${y.nombre} real`)}
        ${y.minerales.length ? `<h3>Minerales de tu colección que salen aquí</h3><div class="capas">${y.minerales.map((m) => porId[m]).map((m) => `<a class="chip enlace" style="--c:${m.color}" href="#mineral-${m.id}">${gema(m)} ${m.nombre}</a>`).join('')}</div>` : ''}`;
    logro('yacimiento-' + id);
    if (!primera) ficha.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    primera = false;
  });
  zona.append(
    fila, ficha,
    h(`<div class="palabras">
      <p><b>Mena:</b> el mineral que tiene el metal que buscamos.</p>
      <p><b>Ganga:</b> lo que viene con la mena y no nos sirve.</p>
      <p><b>Ley:</b> cuánto metal hay en cada tonelada de roca.</p>
    </div>`),
    h(`<section class="casos-minas"><h2>🌍 Las minas y la naturaleza</h2>
      <p>Sacar metales es necesario: están en tu móvil, en tu bici y en tu casa. Pero una mina cambia el paisaje y, si no se cuida, puede ensuciar el agua. Hoy, antes de abrir una mina hay que explicar cómo se va a proteger el entorno y cómo quedará al final.</p>
      <div class="casos">${CASOS.map((c) => `<div class="caso"><b>${c.icono} ${c.nombre}</b><p>${c.texto}</p></div>`).join('')}</div>
    </section>`),
  );
  etapas.empezar();
  fila.empezar();
  return () => visor.destruir();
}
const familias = ['Dentro del magma', 'Magma y agua caliente', 'Fondo del mar', 'Agua subterránea', 'En la superficie'];

// ---------- Prospección ----------
const COLS = 14, FILAS = 9;
// señal: cuánto se nota cada yacimiento con cada herramienta (0 nada, 1 mucho).
const CUERPOS = {
  filon: { nombre: 'un filón inclinado', señal: { suelo: 0.7, iman: 0.1, peso: 0.25 }, pista: 'Los filones son estrechos y van en diagonal: si lo tocas, prueba justo al lado. Casi no se notan con el imán.' },
  porfido: { nombre: 'un pórfido de cobre', señal: { suelo: 1, iman: 0.6, peso: 0.3 }, pista: 'Los pórfidos son grandes y redondeados, con un anillo de roca alterada alrededor. Arriba dejan una montera roja.' },
  masivo: { nombre: 'una lente de sulfuros', señal: { suelo: 0.6, iman: 0.2, peso: 1 }, pista: 'Las lentes de sulfuros pesan muchísimo: ¡el gravímetro es su mejor amigo!' },
  kimberlita: { nombre: 'una chimenea de kimberlita', señal: { suelo: 0.25, iman: 1, peso: 0.2 }, pista: 'Las kimberlitas son chimeneas verticales y estrechas. El magnetómetro las encuentra muy bien.' },
  skarn: { nombre: 'un skarn con magnetita', señal: { suelo: 0.5, iman: 1, peso: 0.6 }, pista: 'Los skarn nacen donde el granito toca la caliza, y suelen tener magnetita: el imán los delata.' },
  placer: { nombre: 'un placer de oro', señal: { suelo: 0.9, iman: 0.5, peso: 0.15 }, pista: 'Los placeres están poco hondos, en el fondo de ríos antiguos. Las arenas negras con magnetita acompañan al oro.' },
};
const HERRAMIENTAS = {
  suelo: { icono: '🧪', nombre: 'Muestras de suelo', precio: 60, texto: 'Mide el metal que hay en la tierra. ¡Ojo: la lluvia a veces lo arrastra lejos!' },
  iman: { icono: '🧲', nombre: 'Magnetómetro', precio: 80, texto: 'Nota las rocas con magnetita, que atraen a los imanes.' },
  peso: { icono: '⚖️', nombre: 'Gravímetro', precio: 80, texto: 'Nota las rocas que pesan más de lo normal, como los sulfuros.' },
  mapa: { icono: '🗺️', nombre: 'Mapa geológico', precio: 40, texto: 'Dibuja las rocas que asoman en la superficie.' },
};
const SONDEO = 200;
const NIVELES = [
  { id: 'facil', texto: '🐣 Fácil', dinero: 1300, ruido: 0.5, falsa: false, tipos: ['porfido', 'masivo', 'placer'] },
  { id: 'normal', texto: '🦊 Normal', dinero: 1100, ruido: 0.9, falsa: true, tipos: Object.keys(CUERPOS) },
  { id: 'experto', texto: '🦉 Experto', dinero: 900, ruido: 1.3, falsa: true, tipos: Object.keys(CUERPOS) },
];

/** Subsuelo secreto: 0 roca normal, 1 roca alterada, 2 mena. tam < 1 hace yacimientos pequeños. */
export function generarSubsuelo(tipo, azar = Math.random, tam = 1) {
  const mapa = Array.from({ length: FILAS }, () => new Array(COLS).fill(0));
  const c0 = 3 + azar() * (COLS - 7), dir = azar() < 0.5 ? 1 : -1;
  for (let f = 0; f < FILAS; f++) for (let c = 0; c < COLS; c++) {
    let d; // distancia al cuerpo: <1 mena, <2 alteración
    if (tipo === 'filon') d = Math.abs(c - (c0 + 0.5 + dir * (f - FILAS / 2) * 0.6)) / (0.62 * tam) + (f < 3 ? 1 : 0);
    else if (tipo === 'porfido') d = Math.hypot((c - c0) / (1.75 * tam), (f - 5.2) / (2.3 * tam));
    else if (tipo === 'masivo') d = Math.hypot((c - c0) / (2.1 * tam), (f - 5.8) / 1.05);
    else if (tipo === 'kimberlita') d = Math.abs(c - c0) / ((0.55 + 0.22 * (FILAS - f) / FILAS * 3) * tam) + (f < 1 ? 1 : 0);
    else if (tipo === 'skarn') d = Math.hypot((c - c0 - 0.35 * (f - 4)) / (0.9 * tam), (f - 4.8) / (2.4 * tam));
    else d = Math.hypot((c - c0) / (2.6 * tam), (f - 2.1) / 0.55);
    mapa[f][c] = d < 1 ? 2 : d < 1.9 && tipo !== 'placer' ? 1 : 0;
  }
  return mapa;
}

/** Lo que mide una herramienta en cada columna: lo hondo se nota menos y siempre hay algo de ruido. */
export function medir(mapa, tipo, herramienta, nivel, azar = Math.random) {
  const s = CUERPOS[tipo].señal[herramienta];
  const peso = herramienta === 'suelo' ? [0, 0.45, 1] : herramienta === 'iman' ? [0, 0.3, 1] : [0, 0.15, 1];
  const valores = Array.from({ length: COLS }, (_, c) => s * mapa.reduce((t, fila, i) => t + peso[fila[c]] / (i + 2), 0) * 1.6 + azar() * 0.35 * nivel.ruido);
  if (herramienta === 'suelo' && nivel.falsa) {
    // Pista falsa: metal que la lluvia arrastró ladera abajo.
    const falsa = Math.floor(azar() * COLS), max = Math.max(...valores);
    for (const [d, k] of [[0, 1], [1, 0.75]]) if (falsa + d < COLS) valores[falsa + d] = Math.max(valores[falsa + d], max * k * (0.85 + azar() * 0.2));
  }
  return valores;
}
// Para compatibilidad con pruebas antiguas.
export const muestrasDeSuelo = (mapa, azar = Math.random) => medir(mapa, 'porfido', 'suelo', NIVELES[1], azar);

function verBuscar(zona) {
  const p = h(`
    <div class="taller">
      <div class="taller-escena">
        <div class="niveles"></div>
        <svg class="sondeos" viewBox="0 0 560 470"></svg>
        <div class="herramientas"></div>
      </div>
      <div class="taller-info">
        <h2>Eres geóloga o geólogo de exploración</h2>
        <p>Ahí abajo puede haber un yacimiento. Tienes un presupuesto: cada herramienta y cada sondeo cuestan dinero. Al final tendrás que decidir: <b>¿merece la pena abrir una mina?</b></p>
        <ol class="pasos">
          <li>Usa las herramientas de arriba para saber dónde mirar.</li>
          <li>Toca una columna para hacer un sondeo (${SONDEO} 🪙).</li>
          <li><span>Si sale roca <b style="color:#c9a8d8">alterada</b>, la mena está cerca. El dorado brillante es mena rica; el apagado, pobre.</span></li>
          <li><span>Merece la pena si el yacimiento es <b>grande</b> (mena en varias columnas) y <b>rico</b>.</span></li>
        </ol>
        <p class="marcador-sondeos" aria-live="polite"></p>
        <div class="capas leyenda-sondeo"><span><i style="background:#59607a"></i> Roca normal</span><span><i style="background:#9b7fb0"></i> Roca alterada</span><span><i style="background:#f0c45c"></i> Mena rica</span><span><i style="background:#a8946a"></i> Mena pobre</span></div>
        <div class="decidir"></div>
        <div class="final"></div>
      </div>
    </div>`);
  zona.append(p);
  const svg = p.querySelector('svg'), marcador = p.querySelector('.marcador-sondeos'), final = p.querySelector('.final'), decidir = p.querySelector('.decidir'), cajaH = p.querySelector('.herramientas');
  const CW = 40, Y0 = 170, FH = 32;
  let nivel = NIVELES[0], mapa, tipo, rico, grande, hechos, usadas, dinero, menaVista, fin;

  function nueva() {
    tipo = nivel.tipos[Math.floor(Math.random() * nivel.tipos.length)];
    grande = Math.random() < 0.6;
    rico = Math.random() < 0.6;
    mapa = generarSubsuelo(tipo, Math.random, grande ? 1 : 0.62);
    hechos = new Set();
    usadas = [];
    menaVista = { columnas: 0, rica: false, pobre: false };
    dinero = nivel.dinero;
    fin = false;
    final.innerHTML = '';
    svg.innerHTML = `<rect width="560" height="${Y0}" fill="#1a2440"/>
      <g class="medidas"></g>
      <rect y="${Y0 - 8}" width="560" height="8" fill="#6f8a56" class="superficie"/>
      <rect y="${Y0}" width="560" height="${FILAS * FH + 4}" fill="#2a3350"/>
      <g class="celdas"></g>
      ${Array.from({ length: COLS }, (_, c) => `<rect class="columna" data-c="${c}" x="${c * CW}" y="${Y0 - 10}" width="${CW}" height="${FILAS * FH + 14}" tabindex="0" role="button" aria-label="Perforar la columna ${c + 1}"/>`).join('')}`;
    svg.querySelectorAll('.columna').forEach((r) => {
      r.onclick = () => perforar(+r.dataset.c);
      r.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); perforar(+r.dataset.c); } };
    });
    cajaH.innerHTML = Object.entries(HERRAMIENTAS).map(([id, x]) => `<button class="boton peq herramienta" data-h="${id}" title="${x.texto}">${x.icono} ${x.nombre} · ${x.precio} 🪙</button>`).join('');
    cajaH.querySelectorAll('[data-h]').forEach((b) => (b.onclick = () => usar(b.dataset.h, b)));
    pintarDecidir();
    contar();
  }
  const contar = () => { marcador.innerHTML = `🪙 Te quedan <b>${dinero}</b> monedas · 🪛 ${hechos.size} ${hechos.size === 1 ? 'sondeo' : 'sondeos'} · 🎯 Mena en <b>${menaVista.columnas}</b>`; };

  function usar(id, boton) {
    if (fin || usadas.includes(id)) return;
    const x = HERRAMIENTAS[id];
    if (dinero < x.precio) { sonar.mal(); chispa('¡No te queda dinero para eso!'); return; }
    dinero -= x.precio;
    usadas.push(id);
    boton.disabled = true;
    sonar.toque();
    const g = svg.querySelector('.medidas');
    if (id === 'mapa') {
      // Lo que asoma en la superficie: solo se ve si el yacimiento llega arriba.
      svg.querySelector('.superficie').insertAdjacentHTML('afterend', mapa[0].map((v, c) => `<rect x="${c * CW}" y="${Y0 - 8}" width="${CW}" height="8" fill="${['#6f8a56', '#b08fd0', '#d9603a'][v]}"/>`).join(''));
      const algo = mapa[0].some((v) => v);
      chispa(algo ? 'En el mapa salen rocas raras en la superficie: moradas (alteradas) o rojas (montera de óxidos). ¡Buena pista!' : 'El mapa no muestra nada raro: si hay yacimiento, está escondido más abajo.', { duracion: 4500 });
    } else {
      const fila = usadas.filter((u) => u !== 'mapa').length - 1, y0 = 10 + fila * 50;
      const v = medir(mapa, tipo, id, nivel);
      g.insertAdjacentHTML('beforeend', `<text x="6" y="${y0 + 12}" class="txt">${x.icono} ${x.nombre}</text>` +
        v.map((s, c) => { const a = Math.min(1, s / 1.6); return `<rect x="${c * CW + 9}" y="${y0 + 46 - a * 30}" width="22" height="${Math.max(2, a * 30)}" rx="4" fill="${a > 0.6 ? '#e0945c' : '#6f86b5'}"/>`; }).join(''));
      const max = Math.max(...v);
      chispa(max < 0.5 ? `El ${x.nombre.toLowerCase()} casi no nota nada. Este yacimiento no se ve bien con esta herramienta… o está muy hondo.` : `¡Mira las barras más altas del ${x.nombre.toLowerCase()}!`, { duracion: 4000 });
    }
    contar();
    pintarDecidir();
  }

  const celda = (f, c, tenue, i = f) => {
    const color = mapa[f][c] === 2 ? (rico ? '#f0c45c' : '#a8946a') : ['#59607a', '#9b7fb0'][mapa[f][c]];
    return `<rect class="celda" style="animation-delay:${i * 45}ms" x="${c * CW + (tenue ? 1 : 5)}" y="${Y0 + 2 + f * FH}" width="${CW - (tenue ? 2 : 10)}" height="${FH - 2}" rx="4" fill="${color}" ${tenue ? 'fill-opacity=".45"' : ''}/>`;
  };

  function perforar(c) {
    if (fin || hechos.has(c)) return;
    if (dinero < SONDEO) { sonar.mal(); chispa('No te queda dinero para otro sondeo. ¡Hora de decidir!'); return; }
    dinero -= SONDEO;
    hechos.add(c);
    svg.querySelector('.celdas').insertAdjacentHTML('beforeend', mapa.map((_, f) => celda(f, c)).join('') + `<path d="M${c * CW + 20} ${Y0 - 22} l-9 18h18z" fill="#eef3ff"/>`);
    const col = mapa.map((f) => f[c]);
    if (col.includes(2)) {
      menaVista.columnas++;
      sonar.bien();
      chispa(rico ? '¡Mena rica! Brilla mucho: tiene mucho metal.' : 'Mena… pero pobre: tiene poquito metal (ley baja).', { duracion: 3000 });
    } else if (col.includes(1)) { sonar.pop(); chispa('Roca alterada: por aquí pasó agua caliente. ¡Estás muy cerca!', { duracion: 3000 }); }
    else { sonar.mal(); chispa('Roca normal. Prueba en otro sitio.', { duracion: 2500 }); }
    contar();
    pintarDecidir();
  }

  function pintarDecidir() {
    if (fin) { decidir.innerHTML = ''; return; }
    const sinDinero = dinero < SONDEO;
    decidir.innerHTML = hechos.size || sinDinero
      ? `<p><b>${sinDinero ? '¡Se acabó el dinero! ' : ''}¿Abrimos la mina?</b></p><div class="capas"><button class="boton" data-d="si">⛏️ Sí, abrir la mina</button><button class="boton" data-d="no">🚫 No merece la pena</button></div>`
      : '';
    decidir.querySelectorAll('[data-d]').forEach((b) => (b.onclick = () => terminar(b.dataset.d === 'si')));
  }

  function terminar(abrir) {
    fin = true;
    pintarDecidir();
    cajaH.querySelectorAll('button').forEach((b) => (b.disabled = true));
    svg.querySelector('.celdas').insertAdjacentHTML('afterbegin', mapa.flatMap((fila, f) => fila.map((v, c) => (v && !hechos.has(c) ? celda(f, c, true, f + 8) : ''))).join(''));
    const rentable = grande && rico;
    const acierto = abrir === rentable;
    const ahorro = dinero >= nivel.dinero * 0.3;
    const estrellas = (acierto ? 2 : 0) + (acierto && ahorro ? 1 : 0);
    const texto = abrir
      ? rentable ? '¡Buena decisión! El yacimiento es grande y rico: la mina dará metal durante muchos años. Antes de empezar se estudia el agua, los animales y cómo quedará el terreno al final.'
        : !grande ? 'Uy: el yacimiento era pequeño y la mina se acabó enseguida. No dio para pagar lo que costó abrirla.'
        : 'La roca tenía poco metal (ley baja): sacarlo costaba más de lo que valía.'
      : rentable ? 'Era un yacimiento grande y rico… ¡otra empresa lo encontró después y abrió la mina!'
        : '¡Bien pensado! No merecía la pena: así no se estropea el paisaje para nada.';
    final.innerHTML = `<h3>${'⭐'.repeat(estrellas)}${'☆'.repeat(3 - estrellas)} Era ${CUERPOS[tipo].nombre} ${grande ? 'grande' : 'pequeño'} y ${rico ? 'rico' : 'pobre'}</h3>
      <p>${texto}</p>${acierto && !ahorro ? '<p class="nota">Has gastado mucho dinero en buscar. ¡Con menos sondeos sería una estrella más!</p>' : ''}
      <p class="curiosidad">🧠 ${CUERPOS[tipo].pista}</p><button class="boton">🔁 Otro terreno</button>`;
    final.querySelector('button').onclick = () => { sonar.toque(); nueva(); svg.scrollIntoView({ behavior: 'smooth', block: 'center' }); };
    if (acierto) { sonar.bien(); sumarGemas(estrellas); } else sonar.mal();
    if (estrellas === 3) confeti();
    final.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  const niveles = selector(NIVELES.map((x) => ({ id: x.id, texto: x.texto, color: '#e0c46a' })), 'facil', (id) => { nivel = NIVELES.find((x) => x.id === id); nueva(); });
  p.querySelector('.niveles').append(niveles);
  niveles.empezar();
  chispaLuego(400, 'Empieza con una herramienta barata. ¡Cada sondeo cuesta mucho dinero!');
}

// ---------- Usos ----------
function verUsos(zona) {
  const lista = h('<div class="piezas"></div>');
  const fila = selector(OBJETOS.map((o) => ({ id: o.id, texto: `${o.icono} ${o.nombre}`, color: '#8fa8dd' })), null, (id) => {
    const o = OBJETOS.find((x) => x.id === id);
    lista.innerHTML = o.piezas.map(([pieza, metal, mena, y]) => `
      <a class="pieza" href="#yacimientos-tipos-${y}" style="--c:${yacimientoPorId[y].c}">
        <small>${pieza}</small><b>${metal}</b><span>viene de: ${mena}</span><em>⛏️ ${yacimientoPorId[y].nombre} ➜</em></a>`).join('');
    logro('objeto-' + id);
  });
  const roca = h('<div class="roca-necesaria" aria-live="polite"></div>');
  const calculo = selector(LEYES.map((x) => ({ id: x.id, texto: x.texto, color: '#e0c46a' })), null, (id) => {
    const x = LEYES.find((y) => y.id === id), kg = (x.gramos / x.ley) * 1000;
    const num = (n) => n.toLocaleString('es-ES', { maximumFractionDigits: 1 });
    const cubos = Math.max(1, Math.round(kg / 20));
    roca.innerHTML = `
      <p class="gran-cifra">${kg >= 1000 ? num(kg / 1000) + ' toneladas' : num(kg) + ' kg'} de roca</p>
      <div class="cubos" aria-hidden="true">${'<i></i>'.repeat(Math.min(cubos, 100))}</div>
      <p class="nota">${cubos > 1 ? `Son unos ${cubos} cubos de 20 kg.` : 'Menos de un cubo de 20 kg.'} En una mina típica de ${x.metal}, cada tonelada de roca tiene ${x.ley >= 1000 ? num(x.ley / 1000) + ' kg' : num(x.ley) + ' gramos'} de metal.</p>`;
  });
  zona.append(
    h('<h2>Estás rodeado de minerales</h2>'), h('<p>Toca un objeto y descubre de qué yacimiento sale cada parte.</p>'), fila, lista,
    h('<h2>¿Cuánta roca hay que mover?</h2>'), h('<p>El metal está muy repartido. Para sacar un poquito, hay que mover mucha roca.</p>'), calculo, roca,
    h(`<p class="curiosidad">♻️ <b>La mejor mina está en casa.</b> Una tonelada de móviles viejos tiene mucho más oro que una tonelada de roca de mina. Por eso hay que reciclarlos. Y cuando una mina se cierra, hay que curar el terreno: rellenarlo, limpiar el agua y volver a plantar.</p>`),
  );
  fila.empezar();
  calculo.empezar();
}
