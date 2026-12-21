// Línea del tiempo: seres vivos de cada época y juegos de ordenar la historia.
import { PERIODOS, edadTexto } from '../data/tiempo.js';
import { SERES, serPorId, MOMENTOS, PUZLES } from '../data/vida.js';
import { IMAGENES_VIDA } from '../data/imagenesVida.js';
import { pestanas, selector } from '../ui/piezas.js';
import { h, sonar, chispa, chispaLuego, confeti, logro, sumarGemas, barajar } from '../ui/ayudantes.js';

export const TABS_TIEMPO = [
  { id: '', texto: '🪨 Las capas' },
  { id: 'vida', texto: '🦖 Seres vivos' },
  { id: 'juego', texto: '🧩 Ordena la historia' },
];
const periodoPorId = Object.fromEntries(PERIODOS.map((p) => [p.id, p]));
const ERAS = ['Precámbrico', 'Paleozoico', 'Mesozoico', 'Cenozoico'];
const metros = (m) => (m < 1 ? `${Math.round(m * 100)} cm` : `${m.toLocaleString('es-ES', { maximumFractionDigits: 1 })} m`);

function cabecera(actual) {
  return `<h1 class="titulo-neon">La línea del tiempo de las rocas</h1>
    <p class="subtitulo">Las rocas guardan la historia de la Tierra y de todos los seres que han vivido en ella.</p>
    ${pestanas(TABS_TIEMPO, actual, 'tiempo')}`;
}

const rutaSer = (id) => `${import.meta.env.BASE_URL}vida/${id}.jpg`;
/** Reconstrucción del ser (imagen de Wikimedia Commons). */
export function imgSer(s, clase = 'img-ser') {
  const im = IMAGENES_VIDA[s.id];
  return `<img class="${clase}" src="${rutaSer(s.id)}" alt="Reconstrucción de ${s.nombre}" loading="lazy" width="${im?.w || 400}" height="${im?.h || 300}">`;
}
/** Imagen grande con su crédito. */
function figuraSer(s) {
  const im = IMAGENES_VIDA[s.id];
  const esFosil = s.id === 'graptolito' || s.id === 'montsechia';
  return `<figure class="foto foto-ser">${imgSer(s, 'img-ser-grande')}
    <figcaption>${esFosil ? 'Fósil real' : s.tipo === 'microbio' ? 'Estromatolitos vivos de hoy, en Australia' : 'Reconstrucción'} · ${im.autor} · <a href="${im.fuente}" target="_blank" rel="noopener">${im.licencia}</a></figcaption></figure>`;
}

/** Dibujo comparando el tamaño de un ser con un niño de 1,2 m. */
export function comparaTamano(s) {
  const nino = 1.2, alto = 150, mayor = Math.max(nino, s.tam);
  const px = (m) => Math.max(10, (m / mayor) * alto);
  const tNino = px(nino), tSer = px(s.tam);
  const diminuto = s.tam / mayor * alto < 10;
  return `<svg class="compara" viewBox="0 0 340 200" role="img" aria-label="${s.nombre} mide ${metros(s.tam)}; un niño mide 1,2 m">
    <line x1="10" y1="180" x2="330" y2="180" stroke="#ffffff55" stroke-width="2"/>
    <text x="80" y="${180 - tNino * 0.12}" font-size="${tNino}" text-anchor="middle">🧒</text>
    <text x="80" y="196" text-anchor="middle" class="txt">Tú: 1,2 m</text>
    ${tSer > 12 ? `<image href="${rutaSer(s.id)}" x="${235 - Math.min(150, tSer * ((IMAGENES_VIDA[s.id]?.w || 4) / (IMAGENES_VIDA[s.id]?.h || 3))) / 2}" y="${180 - tSer}" width="${Math.min(150, tSer * ((IMAGENES_VIDA[s.id]?.w || 4) / (IMAGENES_VIDA[s.id]?.h || 3)))}" height="${tSer}" preserveAspectRatio="xMidYMax meet"/>` : `<rect x="231" y="${180 - tSer}" width="8" height="${tSer}" rx="2" fill="#e0c46a"/>`}
    <text x="235" y="196" text-anchor="middle" class="txt">${s.nombre}: ${metros(s.tam)}${diminuto ? ' (¡diminuto!)' : ''}</text>
  </svg>`;
}

// ======================================================================
// Seres vivos
// ======================================================================
export function verVida(raiz, cual) {
  const p = h(`<section class="pantalla tiempo-vida">
      ${cabecera('vida')}
      <div class="vida-cuerpo">
        <div>
          <div class="filtro-eras"></div>
          <div class="galeria-seres"></div>
        </div>
        <article class="ser-ficha zona-ficha"></article>
      </div>
      <h2>🌟 Los grandes momentos de la vida</h2>
      <p class="nota">De lo más antiguo (arriba) a lo más moderno. Los ☠️ son las cinco grandes extinciones: después de cada una, la vida volvió a llenar la Tierra con seres nuevos.</p>
      <ol class="momentos">${MOMENTOS.map((m) => {
        const per = PERIODOS.find((x, i) => m.ma <= x.desde && m.ma > (i ? PERIODOS[i - 1].desde : 0));
        return `<li class="${m.extincion ? 'extincion' : ''}" style="--c:${per?.c || '#a9b8e8'}"><span class="emoji">${m.emoji}</span><div><small>Hace ${edadTexto(m.ma)}</small><b>${m.titulo}</b><p>${m.texto}</p></div></li>`;
      }).join('')}</ol>
    </section>`);
  raiz.append(p);
  const galeria = p.querySelector('.galeria-seres'), ficha = p.querySelector('.ser-ficha');
  let era = null;
  const pintarGaleria = () => {
    const lista = SERES.filter((s) => !era || periodoPorId[s.periodo].era === era).sort((a, b) => b.ma - a.ma);
    galeria.innerHTML = lista.map((s) => `<button class="tarjeta-ser" data-id="${s.id}" style="--c:${periodoPorId[s.periodo].c}">${imgSer(s)}<b>${s.nombre}</b><small>${periodoPorId[s.periodo].nombre}</small>${s.espana ? '<i title="Encontrado en España">📍</i>' : ''}</button>`).join('');
    galeria.querySelectorAll('[data-id]').forEach((b) => (b.onclick = () => { sonar.pop(); mostrar(b.dataset.id, true); }));
  };
  function mostrar(id, bajar = false) {
    const s = serPorId[id], per = periodoPorId[s.periodo];
    galeria.querySelectorAll('[data-id]').forEach((b) => b.classList.toggle('activo', b.dataset.id === id));
    ficha.style.setProperty('--c', per.c);
    ficha.innerHTML = `<div class="ser-cabeza"><div><h2>${s.nombre}</h2>
        <a class="chip enlace" style="--c:${per.c}" href="#tiempo-${per.id}">${per.icono} ${per.nombre} · hace ${edadTexto(s.ma)}</a></div></div>
      ${figuraSer(s)}
      <p>${s.texto}</p>
      ${comparaTamano(s)}
      ${s.espana ? `<p class="curiosidad">📍 <b>En España:</b> ${s.espana}</p>` : ''}
      <p class="nota">Lo que sabemos de ${s.nombre.toLowerCase()} viene de sus fósiles: huesos, conchas, huellas o marcas que quedaron en la roca.</p>`;
    history.replaceState(null, '', '#tiempo-vida-' + id);
    logro('ser-' + id);
    if (bajar && innerWidth < 900) ficha.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  const filtro = selector([{ id: 'todas', texto: 'Todas', color: '#a9b8e8' }, ...ERAS.map((e) => ({ id: e, texto: e, color: '#a9b8e8' }))], 'todas', (id) => { era = id === 'todas' ? null : id; pintarGaleria(); });
  p.querySelector('.filtro-eras').append(filtro);
  filtro.empezar();
  mostrar(serPorId[cual] ? cual : 'trilobites');
  chispaLuego(500, 'Toca un ser vivo para ver cuándo vivió y lo grande que era a tu lado.');
}

// ======================================================================
// Juegos de ordenar
// ======================================================================
const MODOS = [
  { id: 'apila', texto: '📚 Apila la historia' },
  { id: 'epoca', texto: '🕰️ ¿En qué época?' },
  { id: 'detective', texto: '🔍 Detective de rocas' },
];

export function verJuego(raiz, cual) {
  const p = h(`<section class="pantalla tiempo-juego">
      ${cabecera('juego')}
      <div class="modos-juego"></div>
      <div class="juego-zona"></div>
    </section>`);
  raiz.append(p);
  const zona = p.querySelector('.juego-zona');
  const fila = selector(MODOS.map((m) => ({ id: m.id, texto: m.texto, color: '#e0c46a' })), MODOS.some((m) => m.id === cual) ? cual : 'apila', (id) => {
    zona.innerHTML = '';
    history.replaceState(null, '', '#tiempo-juego-' + id);
    ({ apila: juegoApila, epoca: juegoEpoca, detective: juegoDetective })[id](zona);
  });
  p.querySelector('.modos-juego').append(fila);
  fila.empezar();
}

// Fichas para ordenar: seres y momentos, con su edad.
const FICHAS = [
  ...SERES.map((s) => ({ ser: s, emoji: s.emoji, texto: s.nombre, ma: s.ma })),
  ...MOMENTOS.filter((m) => !m.extincion).map((m) => ({ emoji: m.emoji, texto: m.titulo, ma: m.ma })),
];
const NIVELES = [
  { id: 'facil', texto: '🐣 3 fichas', n: 3 },
  { id: 'normal', texto: '🦊 4 fichas', n: 4 },
  { id: 'dificil', texto: '🦉 5 fichas', n: 5 },
];

/** Elige n fichas con edades bien separadas (en escala logarítmica). */
function elegirFichas(n) {
  for (let intento = 0; intento < 200; intento++) {
    const lista = barajar([...FICHAS]).slice(0, n);
    const edades = lista.map((f) => Math.log10(f.ma + 0.01)).sort((a, b) => a - b);
    if (edades.every((e, i) => !i || e - edades[i - 1] > 0.25)) return lista;
  }
  return barajar([...FICHAS]).slice(0, n);
}

function juegoApila(zona) {
  const p = h(`<div class="apila">
      <div class="apila-mandos"></div>
      <p>Toca las fichas <b>de la más antigua a la más moderna</b>. Se irán apilando como las capas de roca: la primera, abajo del todo.</p>
      <div class="apila-cuerpo">
        <div class="mesa-fichas"></div>
        <div class="pila-capas"><div class="pila-hoy">⬆️ Hoy</div><div class="pila"></div><div class="pila-fondo">⬇️ Lo más antiguo</div></div>
      </div>
      <div class="resultado-apila"></div>
    </div>`);
  zona.append(p);
  let n = 3, fichas, puestas;
  const mesa = p.querySelector('.mesa-fichas'), pila = p.querySelector('.pila'), res = p.querySelector('.resultado-apila');
  function nueva() {
    fichas = elegirFichas(n);
    puestas = [];
    res.innerHTML = '';
    pila.innerHTML = '';
    mesa.innerHTML = fichas.map((f, i) => `<button class="ficha-tiempo" data-i="${i}">${f.ser ? imgSer(f.ser) : `<span>${f.emoji}</span>`}${f.texto}</button>`).join('');
    mesa.querySelectorAll('[data-i]').forEach((b) => (b.onclick = () => poner(+b.dataset.i, b)));
  }
  function poner(i, b) {
    if (puestas.includes(i)) return;
    sonar.pop();
    puestas.push(i);
    b.disabled = true;
    const f = fichas[i];
    pila.insertAdjacentHTML('afterbegin', `<div class="capa-pila" data-i="${i}">${f.ser ? imgSer(f.ser) : `<span>${f.emoji}</span>`}${f.texto}</div>`);
    if (puestas.length === fichas.length) comprobar();
  }
  function comprobar() {
    const bien = puestas.every((i, k) => !k || fichas[i].ma <= fichas[puestas[k - 1]].ma);
    const correctas = puestas.filter((i, k) => [...fichas.keys()].sort((a, b) => fichas[b].ma - fichas[a].ma)[k] === i).length;
    pila.querySelectorAll('.capa-pila').forEach((c) => {
      const i = +c.dataset.i, k = puestas.indexOf(i), debe = [...fichas.keys()].sort((a, b) => fichas[b].ma - fichas[a].ma)[k];
      c.classList.add(debe === i ? 'bien' : 'mal');
      c.insertAdjacentHTML('beforeend', `<small>hace ${edadTexto(fichas[i].ma)}</small>`);
    });
    if (bien) {
      sonar.bien();
      confeti();
      const gemas = n - 2;
      sumarGemas(gemas);
      chispa(`¡Perfecto! Has apilado la historia en orden. ¡${gemas} ${gemas === 1 ? 'gema' : 'gemas'}!`);
    } else {
      sonar.mal();
      chispa(`Has acertado ${correctas} de ${fichas.length} sitios. Mira las edades y prueba otra vez.`);
    }
    res.innerHTML = `<p>${bien ? '✅ ¡Todo en orden! Igual que en las rocas: lo de abajo es lo más antiguo.' : `🔎 El orden bueno, de abajo arriba: ${[...fichas].sort((a, b) => b.ma - a.ma).map((f) => `${f.emoji} ${f.texto}`).join(' → ')}`}</p><button class="boton">🔁 Otra pila</button>`;
    res.querySelector('button').onclick = () => { sonar.toque(); nueva(); };
  }
  const niv = selector(NIVELES.map((x) => ({ id: x.id, texto: x.texto, color: '#b9d754' })), 'facil', (id) => { n = NIVELES.find((x) => x.id === id).n; nueva(); });
  p.querySelector('.apila-mandos').append(niv);
  niv.empezar();
}

function juegoEpoca(zona) {
  const p = h(`<div class="epoca">
      <div class="epoca-mandos"></div>
      <div class="pregunta-epoca"></div>
      <p class="marcador-epoca nota"></p>
    </div>`);
  zona.append(p);
  let dificil = false, ronda, aciertos, preguntas;
  const caja = p.querySelector('.pregunta-epoca'), marcador = p.querySelector('.marcador-epoca');
  function nueva() {
    ronda = 0; aciertos = 0;
    preguntas = barajar([...SERES]).slice(0, 6);
    preguntar();
  }
  function preguntar() {
    const s = preguntas[ronda], per = periodoPorId[s.periodo];
    const correcta = dificil ? per.nombre : per.era;
    const todas = dificil ? PERIODOS.map((x) => x.nombre) : ERAS;
    const opciones = barajar([correcta, ...barajar(todas.filter((x) => x !== correcta)).slice(0, dificil ? 3 : 2)]);
    marcador.textContent = `Pregunta ${ronda + 1} de ${preguntas.length} · ✅ ${aciertos}`;
    caja.innerHTML = `<div class="ser-pregunta">${imgSer(s, 'img-ser-media')}<div><h2>${s.nombre}</h2><p>${s.texto}</p></div></div>
      <p><b>¿En qué ${dificil ? 'periodo' : 'era'} vivió?</b></p>
      <div class="capas">${opciones.map((o) => `<button class="boton" data-o="${o}">${o}</button>`).join('')}</div>`;
    caja.querySelectorAll('[data-o]').forEach((b) => (b.onclick = () => {
      const ok = b.dataset.o === correcta;
      caja.querySelectorAll('[data-o]').forEach((x) => { x.disabled = true; if (x.dataset.o === correcta) x.classList.add('acierto'); });
      if (ok) { aciertos++; sonar.bien(); } else { sonar.mal(); b.classList.add('fallo'); }
      chispa(ok ? `¡Sí! Vivió en el ${per.nombre}, hace ${edadTexto(s.ma)}.` : `No: vivió en el ${per.nombre} (${per.era}), hace ${edadTexto(s.ma)}.`, { duracion: 3500 });
      setTimeout(() => {
        ronda++;
        if (ronda < preguntas.length) preguntar();
        else {
          const premio = Math.max(0, aciertos - 3) * (dificil ? 2 : 1);
          if (premio) sumarGemas(premio);
          if (aciertos === preguntas.length) confeti();
          caja.innerHTML = `<h2>${aciertos} de ${preguntas.length} ${aciertos === preguntas.length ? '🏆' : ''}</h2><p>${aciertos >= 5 ? '¡Eres un experto del tiempo profundo!' : 'Consulta la pestaña «Seres vivos» y vuelve a intentarlo.'}</p><button class="boton">🔁 Otra ronda</button>`;
          caja.querySelector('button').onclick = () => { sonar.toque(); nueva(); };
          marcador.textContent = premio ? `💎 Has ganado ${premio} ${premio === 1 ? 'gema' : 'gemas'}` : '';
        }
      }, 1600);
    }));
  }
  const niv = selector([{ id: 'eras', texto: '🐣 Eras (4)', color: '#b9d754' }, { id: 'periodos', texto: '🦉 Periodos (15)', color: '#b9d754' }], 'eras', (id) => { dificil = id === 'periodos'; nueva(); });
  p.querySelector('.epoca-mandos').append(niv);
  niv.empezar();
}

function juegoDetective(zona) {
  const p = h(`<div class="detective">
      <div class="detective-mandos"></div>
      <div class="detective-cuerpo">
        <div><svg class="corte-puzle" viewBox="0 0 320 200" role="img"></svg><div class="orden-puesto"></div></div>
        <div class="detective-info"></div>
      </div>
    </div>`);
  zona.append(p);
  const svg = p.querySelector('svg'), puesto = p.querySelector('.orden-puesto'), info = p.querySelector('.detective-info');
  let pz, toques;
  function cargar(id) {
    pz = PUZLES.find((x) => x.id === id);
    toques = [];
    svg.setAttribute('aria-label', pz.nombre);
    svg.innerHTML = pz.svg + pz.letras.map(([l, x, y]) => `<g class="letra" data-l="${l}" tabindex="0" role="button" aria-label="Capa ${l}"><circle cx="${x}" cy="${y}" r="15"/><text x="${x}" y="${y + 6}" text-anchor="middle">${l}</text></g>`).join('');
    svg.querySelectorAll('.letra').forEach((g) => {
      g.onclick = () => tocar(g.dataset.l, g);
      g.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tocar(g.dataset.l, g); } };
    });
    puesto.innerHTML = '<p class="nota">Toca las letras de la más antigua a la más moderna.</p>';
    info.innerHTML = `<h2>${pz.nombre}</h2>
      <p>Eres detective de rocas. Sin saber las fechas, solo mirando, ¿sabes qué pasó primero?</p>
      <h3>Pistas de los geólogos</h3>
      <ul class="reglas-rocas"><li>📚 <b>Superposición:</b> lo de abajo es más antiguo que lo de arriba.</li><li>✂️ <b>Corte:</b> lo que atraviesa una roca es más moderno que ella.</li></ul>`;
  }
  function tocar(l, g) {
    if (toques.includes(l) || toques.length === pz.orden.length) return;
    sonar.pop();
    toques.push(l);
    g.classList.add('tocada');
    g.insertAdjacentHTML('beforeend', `<text x="${+g.querySelector('circle').getAttribute('cx') + 15}" y="${+g.querySelector('circle').getAttribute('cy') - 10}" class="num">${toques.length}</text>`);
    puesto.innerHTML = `<p class="orden-letras">${toques.join(' → ')}</p>`;
    if (toques.length === pz.orden.length) {
      const ok = toques.every((x, i) => x === pz.orden[i]);
      if (ok) { sonar.bien(); confeti(); const nuevo = logro('detective-' + pz.id, 2); chispa(`¡Caso resuelto!${nuevo ? ' ¡2 gemas!' : ''}`); }
      else { sonar.mal(); chispa('Casi. Lee la pista y vuelve a probar.'); }
      puesto.innerHTML += `<p>${ok ? '✅' : '❌'} El orden bueno es <b>${pz.orden.join(' → ')}</b>.</p><p class="curiosidad">🧠 ${pz.regla}</p><button class="boton peq">🔁 Otra vez</button>`;
      puesto.querySelector('button').onclick = () => { sonar.toque(); cargar(pz.id); };
    }
  }
  const fila = selector(PUZLES.map((x, i) => ({ id: x.id, texto: `${'🔎'.repeat(Math.min(3, i + 1))} ${x.nombre}`, color: '#93c9e6' })), PUZLES[0].id, cargar);
  p.querySelector('.detective-mandos').append(fila);
  fila.empezar();
}
