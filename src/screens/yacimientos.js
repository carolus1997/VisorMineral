// Yacimientos: tipos de mina, juego de prospección y para qué sirve cada metal.
import { YACIMIENTOS, yacimientoPorId, OBJETOS, LEYES } from '../data/yacimientos.js';
import { porId } from '../data/minerales.js';
import { gema } from '../three/formas.js';
import { foto } from '../ui/fotos.js';
import { selector, conVoz, pestanas } from '../ui/piezas.js';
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

const corte = (y) => `<svg class="corte" viewBox="0 0 400 240" role="img" aria-label="Corte de un yacimiento: ${y.nombre}">${y.dibujo}</svg>`;

// ---------- Tipos ----------
function verTipos(zona, cual) {
  const ficha = h('<article class="zona-ficha yacimiento"></article>');
  const orden = [...YACIMIENTOS].sort((a, b) => familias.indexOf(a.familia) - familias.indexOf(b.familia));
  let primera = true;
  const fila = selector(orden.map((y) => ({ id: y.id, texto: y.nombre, color: y.c, grupo: y.familia })), cual, (id) => {
    const y = yacimientoPorId[id];
    ficha.style.setProperty('--c', y.c);
    ficha.innerHTML = `
      <div>${corte(y)}${foto(y.foto || 'y_' + y.id, `${y.nombre} real`)}</div>
      <div>
        <h2>${y.nombre}</h2>
        <dl class="carne">
          <div><dt>Se saca</dt><dd>${y.metales}</dd></div>
          <div><dt>Mena</dt><dd>${y.mena}</dd></div>
        </dl>
        <h3>¿Cómo se forma?</h3>
        <ol class="pasos">${y.pasos.map((t) => `<li>${t}</li>`).join('')}</ol>
        <p class="curiosidad">💡 ${y.dato}</p>
        <p>📍 ${y.lugar}</p>
        ${y.minerales.length ? `<h3>Minerales de tu colección que salen aquí</h3><div class="capas">${y.minerales.map((m) => porId[m]).map((m) => `<a class="chip enlace" style="--c:${m.color}" href="#mineral-${m.id}">${gema(m)} ${m.nombre}</a>`).join('')}</div>` : ''}
      </div>`;
    ficha.querySelector('h2').append(conVoz(`${y.nombre}. ${y.pasos.join(' ')} ${y.dato}`));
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
  );
  fila.empezar();
}
const familias = ['Dentro del magma', 'Magma y agua caliente', 'Fondo del mar', 'Agua subterránea', 'En la superficie'];

// ---------- Prospección ----------
const COLS = 14, FILAS = 9, SONDEOS = 5;
const CUERPOS = {
  filon: { nombre: 'un filón inclinado', pista: 'Los filones son estrechos y van en diagonal: si lo tocas, prueba justo al lado.' },
  porfido: { nombre: 'un pórfido', pista: 'Los pórfidos son grandes y redondeados, con un anillo de roca alterada alrededor.' },
  masivo: { nombre: 'una lente de sulfuros', pista: 'Las lentes son anchas y tumbadas, como una lenteja.' },
};

/** Subsuelo secreto: 0 roca normal, 1 roca alterada, 2 mena. */
export function generarSubsuelo(tipo, azar = Math.random) {
  const mapa = Array.from({ length: FILAS }, () => new Array(COLS).fill(0));
  const c0 = 3 + azar() * (COLS - 7), dir = azar() < 0.5 ? 1 : -1;
  for (let f = 0; f < FILAS; f++) for (let c = 0; c < COLS; c++) {
    let d; // distancia al cuerpo: <1 mena, <2 alteración
    if (tipo === 'filon') d = Math.abs(c - (c0 + 0.5 + dir * (f - FILAS / 2) * 0.6)) / 0.62 + (f < 3 ? 1 : 0); // no llega a la superficie
    else if (tipo === 'porfido') d = Math.hypot((c - c0) / 1.75, (f - 5.2) / 2.3);
    else d = Math.hypot((c - c0) / 2.1, (f - 5.8) / 1.05);
    mapa[f][c] = d < 1 ? 2 : d < 1.9 ? 1 : 0;
  }
  return mapa;
}

/** Geoquímica de suelos: lo hondo se nota menos, hay ruido y una pista falsa (metal arrastrado por la lluvia). */
export function muestrasDeSuelo(mapa, azar = Math.random) {
  const s = Array.from({ length: COLS }, (_, c) => mapa.reduce((t, f, i) => t + [0, 0.45, 1][f[c]] / (i + 2), 0) + azar() * 1.2);
  const falsa = Math.floor(azar() * COLS), max = Math.max(...s);
  for (const [d, k] of [[0, 1], [1, 0.75]]) if (falsa + d < COLS) s[falsa + d] = Math.max(s[falsa + d], max * k * (0.85 + azar() * 0.2));
  return s;
}

function verBuscar(zona) {
  const p = h(`
    <div class="taller">
      <div class="taller-escena"><svg class="sondeos" viewBox="0 0 560 440"></svg></div>
      <div class="taller-info">
        <h2>Eres geólogo de exploración</h2>
        <p>Ahí abajo hay un yacimiento escondido. Solo tienes dinero para <b>${SONDEOS} sondeos</b>. ¡Piensa antes de perforar!</p>
        <ol class="pasos">
          <li>Mira las barras: son muestras de suelo. Las altas tienen más metal.</li>
          <li>Toca una columna para perforarla.</li>
          <li><span>Si sale roca <b style="color:#c9a8d8">alterada</b>, la mena está cerca.</span></li>
        </ol>
        <p class="marcador-sondeos" aria-live="polite"></p>
        <div class="capas leyenda-sondeo"><span><i style="background:#59607a"></i> Roca normal</span><span><i style="background:#9b7fb0"></i> Roca alterada</span><span><i style="background:#f0c45c"></i> Mena</span></div>
        <div class="final"></div>
      </div>
    </div>`);
  zona.append(p);
  const svg = p.querySelector('svg'), marcador = p.querySelector('.marcador-sondeos'), final = p.querySelector('.final');
  const CW = 40, Y0 = 115, FH = 36;
  let mapa, tipo, hechos, aciertos, fin;

  function nueva() {
    const tipos = Object.keys(CUERPOS);
    tipo = tipos[Math.floor(Math.random() * tipos.length)];
    mapa = generarSubsuelo(tipo);
    hechos = new Set();
    aciertos = 0;
    fin = false;
    final.innerHTML = '';
    const senal = muestrasDeSuelo(mapa);
    const max = Math.max(...senal);
    svg.innerHTML = `<rect width="560" height="${Y0}" fill="#1a2440"/><text x="10" y="20" class="txt">Muestras de suelo</text>
      ${senal.map((s, c) => `<rect x="${c * CW + 9}" y="${Y0 - 8 - (s / max) * 70}" width="22" height="${(s / max) * 70}" rx="4" fill="${s / max > 0.7 ? '#e0945c' : '#6f86b5'}"/>`).join('')}
      <rect y="${Y0 - 8}" width="560" height="8" fill="#6f8a56"/>
      <rect y="${Y0}" width="560" height="${FILAS * FH + 4}" fill="#2a3350"/>
      <g class="celdas"></g>
      ${senal.map((_, c) => `<rect class="columna" data-c="${c}" x="${c * CW}" y="24" width="${CW}" height="416" tabindex="0" role="button" aria-label="Perforar la columna ${c + 1}"/>`).join('')}`;
    svg.querySelectorAll('.columna').forEach((r) => {
      r.onclick = () => perforar(+r.dataset.c);
      r.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); perforar(+r.dataset.c); } };
    });
    contar();
  }
  const contar = () => { marcador.innerHTML = `🪛 Te quedan <b>${SONDEOS - hechos.size}</b> sondeos · 🎯 Han tocado mena <b>${aciertos}</b>`; };
  const celda = (f, c, tenue, i = f) => `<rect class="celda" style="animation-delay:${i * 45}ms" x="${c * CW + (tenue ? 1 : 5)}" y="${Y0 + 2 + f * FH}" width="${CW - (tenue ? 2 : 10)}" height="${FH - 2}" rx="4" fill="${['#59607a', '#9b7fb0', '#f0c45c'][mapa[f][c]]}" ${tenue ? 'fill-opacity=".45"' : ''}/>`;

  function perforar(c) {
    if (fin || hechos.has(c)) return;
    hechos.add(c);
    const grupo = svg.querySelector('.celdas');
    grupo.insertAdjacentHTML('beforeend', mapa.map((_, f) => celda(f, c)).join('') + `<path d="M${c * CW + 20} 92 l-9 22h18z" fill="#eef3ff"/>`);
    const col = mapa.map((f) => f[c]);
    if (col.includes(2)) { aciertos++; sonar.bien(); chispa('¡Mena! Has dado en el yacimiento.', { duracion: 2500 }); }
    else if (col.includes(1)) { sonar.pop(); chispa('Roca alterada: por aquí pasó agua caliente. ¡Estás muy cerca!', { duracion: 3000 }); }
    else { sonar.mal(); chispa('Roca normal. Prueba en otro sitio.', { duracion: 2500 }); }
    contar();
    if (hechos.size === SONDEOS) terminar();
  }
  function terminar() {
    fin = true;
    svg.querySelector('.celdas').insertAdjacentHTML('afterbegin', mapa.flatMap((fila, f) => fila.map((v, c) => (v && !hechos.has(c) ? celda(f, c, true, f + 8) : ''))).join(''));
    const estrellas = Math.max(0, Math.min(3, aciertos - 1)); // 4 aciertos = 3 estrellas
    final.innerHTML = `<h3>${'⭐'.repeat(estrellas)}${'☆'.repeat(3 - estrellas)} Era ${CUERPOS[tipo].nombre}</h3><p>${[aciertos ? '¡Lo has tocado una vez! Pero con un solo sondeo no se sabe su tamaño.' : 'No lo has encontrado esta vez. ¡A los geólogos les pasa casi siempre! De cada cien sitios que exploran, muy pocos acaban en mina.', '¡Dos sondeos con mena! Vas por buen camino.', '¡Muy bien! Ya te haces una idea de su forma.', '¡Descubrimiento! Ya conoces su tamaño y su forma.'][estrellas]}</p><p class="curiosidad">🧠 ${CUERPOS[tipo].pista}</p><button class="boton">🔁 Otro terreno</button>`;
    final.querySelector('button').onclick = () => { sonar.toque(); nueva(); svg.scrollIntoView({ behavior: 'smooth', block: 'center' }); };
    if (estrellas) sumarGemas(estrellas);
    if (estrellas === 3) confeti();
  }
  nueva();
  chispaLuego(400, 'Empieza por la barra más alta, pero ojo: ¡el suelo a veces engaña!');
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
