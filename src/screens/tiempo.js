// La línea del tiempo de las rocas: un corte de roca (lo más antiguo, abajo), un reloj de 24 horas
// con lupa para la última hora y la ficha de cada periodo con sus hitos a escala.
import { PERIODOS, EDAD_TIERRA, hora, edadTexto } from '../data/tiempo.js';
import { porId } from '../data/minerales.js';
import { gema } from '../three/formas.js';
import { h, sonar, chispaLuego, logro } from '../ui/ayudantes.js';
import { pestanas } from '../ui/piezas.js';
import { SERES } from '../data/vida.js';
import { verVida, verJuego, TABS_TIEMPO, imgSer } from './tiempoVida.js';

const hasta = (i) => (i === 0 ? 0 : PERIODOS[i - 1].desde);
const duracion = (i) => PERIODOS[i].desde - hasta(i);
const ULTIMA_HORA = EDAD_TIERRA / 24; // unos 190 millones de años
const corta = (ma) => (ma >= 1000 ? `${(ma / 1000).toLocaleString('es-ES', { maximumFractionDigits: 1 })} mil` : ma >= 10 ? Math.round(ma) : ma.toLocaleString('es-ES', { maximumFractionDigits: 1 }));

/** Ángulo del reloj: "inicio" y "fin" son las edades (Ma) que ocupan la vuelta completa. */
const enAnillo = (ma, r, inicio, fin, c = 120) => {
  const a = ((inicio - ma) / (inicio - fin)) * 2 * Math.PI;
  return [c + r * Math.sin(a), c - r * Math.cos(a)];
};
const sector = (de, a, r1, r2, inicio, fin) => {
  const d = Math.min(de, inicio), b = Math.max(a, fin);
  if (d <= b) return '';
  const [x1, y1] = enAnillo(d, r2, inicio, fin), [x2, y2] = enAnillo(b, r2, inicio, fin), [x3, y3] = enAnillo(b, r1, inicio, fin), [x4, y4] = enAnillo(d, r1, inicio, fin);
  const g = (d - b) / (inicio - fin) > 0.5 ? 1 : 0;
  return `M${x1} ${y1}A${r2} ${r2} 0 ${g} 1 ${x2} ${y2}L${x3} ${y3}A${r1} ${r1} 0 ${g} 0 ${x4} ${y4}Z`;
};

export default function pantallaTiempo(raiz, param = '') {
  const [a, ...r] = param.split('-');
  if (a === 'vida') return verVida(raiz, r.join('-'));
  if (a === 'juego') return verJuego(raiz, r.join('-'));
  return verCapas(raiz, param);
}

function verCapas(raiz, inicial) {
  let real = false, actual = PERIODOS.findIndex((p) => p.id === inicial);
  if (actual < 0) actual = 0;
  const p = h(`
    <section class="pantalla tiempo">
      <h1 class="titulo-neon">La línea del tiempo de las rocas</h1>
      <p class="subtitulo">Las rocas se apilan como las hojas de un libro: las de abajo son las más antiguas. ¡Excava y lee la historia de la Tierra!</p>
      ${pestanas(TABS_TIEMPO, '', 'tiempo')}
      <div class="tiempo-cuerpo">
        <div class="columna-marco">
          <div class="capas escalas"><button class="chip activo" data-escala="dibujo" aria-pressed="true">📚 Para leer</button><button class="chip" data-escala="real" aria-pressed="false">📏 A escala real</button></div>
          <div class="corte">
            <div class="superficie" aria-hidden="true"><span>🌳</span><span>🏡</span><b>Hoy</b><span>🌲</span></div>
            <div class="columna" role="list" aria-label="Capas de roca de cada época"></div>
            <div class="manto" aria-hidden="true">🔥 Hace 4.567 millones de años 🔥</div>
            <div class="pico-marca" aria-hidden="true"><span>⛏️</span></div>
          </div>
          <p class="nota escala-nota"></p>
        </div>
        <article class="periodo" aria-live="polite"></article>
        <div class="reloj-marco">
          <h2>Si la historia de la Tierra fuera un día…</h2>
          <svg class="reloj" viewBox="0 0 240 240" role="img" aria-label="Reloj de 24 horas con las épocas de la Tierra y una lupa para la última hora"></svg>
          <div class="leyenda-reloj"><span><i class="anillo-fuera"></i> Las 24 horas</span><span><i class="anillo-dentro"></i> 🔍 La última hora, con lupa</span></div>
          <p class="hora-reloj"></p>
        </div>
      </div>
    </section>`);
  raiz.append(p);
  const columna = p.querySelector('.columna'), ficha = p.querySelector('.periodo'), reloj = p.querySelector('.reloj');
  const notaEscala = p.querySelector('.escala-nota'), pico = p.querySelector('.pico-marca');

  // ---------- Corte de roca ----------
  function pintarColumna() {
    // Para leer: grosor según la raíz de la duración. A escala real: proporcional a los años.
    const pesos = PERIODOS.map((_, i) => (real ? duracion(i) : Math.sqrt(duracion(i)) + 2.2));
    const total = pesos.reduce((a, b) => a + b, 0);
    columna.innerHTML = PERIODOS.map((x, i) => `
      <button class="capa trama-${x.trama} ${i === actual ? 'activa' : ''}" role="listitem" data-i="${i}" style="--c:${x.c};flex-grow:${pesos[i] / total}" aria-label="${x.nombre}, desde hace ${edadTexto(x.desde)}" aria-current="${i === actual}">
        <span class="nombre">${x.nombre}</span><span class="fosil" aria-hidden="true">${x.icono}</span><small>${corta(x.desde)} M</small>
      </button>`).join('');
    columna.classList.toggle('real', real);
    notaEscala.innerHTML = real
      ? '¡Mira! Casi todo el corte es del <b>Precámbrico</b>. Los dinosaurios caben en una rayita de arriba.'
      : 'Las capas antiguas están encogidas para que se puedan leer. Prueba <b>«A escala real»</b>.';
    columna.querySelectorAll('.capa').forEach((b) => (b.onclick = () => elegir(+b.dataset.i)));
    seguir();
  }
  // El pico se coloca a la altura de la capa elegida.
  function moverPico() {
    const c = columna.querySelector('.capa.activa');
    if (!c) return;
    // Con medidas de pantalla: no depende de qué contenedor sirve de referencia.
    const a = c.getBoundingClientRect(), b = pico.parentElement.getBoundingClientRect();
    pico.style.top = `${a.top - b.top + a.height / 2 - pico.offsetHeight / 2}px`;
  }
  // Mientras las capas cambian de grosor (0,7 s), el pico las va siguiendo.
  let siguiendo = 0;
  const seguir = () => {
    cancelAnimationFrame(siguiendo);
    const fin = performance.now() + 900;
    const paso = (t) => { moverPico(); if (t < fin) siguiendo = requestAnimationFrame(paso); };
    siguiendo = requestAnimationFrame(paso);
  };
  const ro = new ResizeObserver(moverPico);
  ro.observe(columna);

  // ---------- Reloj ----------
  function pintarReloj() {
    const x = PERIODOS[actual];
    const marcas = Array.from({ length: 24 }, (_, i) => {
      const ma = EDAD_TIERRA - (i / 24) * EDAD_TIERRA, [a, b] = enAnillo(ma, 117, EDAD_TIERRA, 0), [c, d] = enAnillo(ma, i % 6 ? 112 : 107, EDAD_TIERRA, 0);
      return `<path d="M${a} ${b}L${c} ${d}" stroke="#ffffffaa" stroke-width="${i % 6 ? 1 : 2.2}"/>`;
    }).join('');
    const numeros = [0, 6, 12, 18].map((n) => { const [a, b] = enAnillo(EDAD_TIERRA - (n / 24) * EDAD_TIERRA, 97, EDAD_TIERRA, 0); return `<text x="${a}" y="${b + 4}" text-anchor="middle">${n}h</text>`; }).join('');
    // Anillo exterior: todo el día. Anillo interior: la última hora, con lupa (unos 190 millones de años).
    const fuera = PERIODOS.map((y, i) => `<path d="${sector(y.desde, hasta(i), 103, 117, EDAD_TIERRA, 0)}" fill="${y.c}" opacity="${i === actual ? 1 : 0.55}" data-i="${i}"><title>${y.nombre}</title></path>`).join('');
    const dentro = PERIODOS.map((y, i) => {
      const d = sector(y.desde, hasta(i), 52, 84, ULTIMA_HORA, 0);
      if (!d) return '';
      const medio = (Math.min(y.desde, ULTIMA_HORA) + hasta(i)) / 2, [tx, ty] = enAnillo(medio, 68, ULTIMA_HORA, 0);
      return `<path d="${d}" fill="${y.c}" opacity="${i === actual ? 1 : 0.6}" data-i="${i}"><title>${y.nombre}</title></path>${(Math.min(y.desde, ULTIMA_HORA) - hasta(i)) / ULTIMA_HORA > 0.07 ? `<text x="${tx}" y="${ty + 5}" text-anchor="middle" class="icono-anillo">${y.icono}</text>` : ''}`;
    }).join('');
    // Lupa: la última hora en el anillo grande, unida con el anillo pequeño.
    const [l1x, l1y] = enAnillo(ULTIMA_HORA, 119, EDAD_TIERRA, 0), [l2x, l2y] = enAnillo(0, 119, EDAD_TIERRA, 0);
    const [mx, my] = enAnillo(Math.min(x.desde, EDAD_TIERRA), 100, EDAD_TIERRA, 0);
    const enLupa = x.desde <= ULTIMA_HORA * 1.02;
    const [lx, ly] = enAnillo(Math.min(x.desde, ULTIMA_HORA), 82, ULTIMA_HORA, 0);
    reloj.innerHTML = `
      <circle cx="120" cy="120" r="119" fill="#161d30"/>
      ${fuera}
      <path d="M${l1x} ${l1y}A119 119 0 0 1 ${l2x} ${l2y}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
      ${marcas}${numeros}
      <circle cx="120" cy="120" r="86" fill="#0d1220"/>
      ${dentro}
      <circle cx="120" cy="120" r="50" fill="#0d1220"/>
      <text x="120" y="112" text-anchor="middle" class="lupa-txt">🔍 23:00 → 24:00</text>
      <text x="120" y="133" text-anchor="middle" class="centro">${hora(x.desde)}</text>
      <path d="M120 120L${mx} ${my}" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".9"/>
      ${enLupa ? `<circle cx="${lx}" cy="${ly}" r="5" fill="#fff" stroke="#0d1220" stroke-width="2"/>` : ''}
      <circle cx="120" cy="120" r="4" fill="#fff"/>`;
    reloj.querySelectorAll('[data-i]').forEach((s) => (s.onclick = () => elegir(+s.dataset.i)));
    const ultimo = x.hitos.at(-1);
    p.querySelector('.hora-reloj').innerHTML = `El <b>${x.nombre}</b> empieza a las <b>${hora(x.desde)}</b>${enLupa ? ', dentro de la última hora' : ''}. ${ultimo ? `«${ultimo[1].split('.')[0]}» sería a las <b>${hora(ultimo[0])}</b>.` : ''} Los humanos llegamos a las <b>${hora(0.3)}</b>: ¡en el último segundo!`;
  }

  // ---------- Ficha ----------
  function pintarFicha() {
    const x = PERIODOS[actual], hastaMa = hasta(actual), hitos = [...x.hitos].sort((a, b) => b[0] - a[0]);
    const pos = (ma) => Math.min(100, Math.max(0, ((x.desde - ma) / (x.desde - hastaMa)) * 100));
    ficha.style.setProperty('--c', x.c);
    ficha.innerHTML = `
      <header class="periodo-cabeza trama-${x.trama}">
        <span class="fosil-grande" aria-hidden="true">${x.icono}</span>
        <div><p class="era">${x.era}</p><h2>${x.nombre}</h2><p class="mote">${x.mote}</p></div>
      </header>
      <div class="periodo-cuerpo">
        <p>${x.resumen}</p>
        <div class="regla" aria-hidden="true">
          <div class="barra">${hitos.map(([ma], k) => `<i style="left:${pos(ma)}%">${k + 1}</i>`).join('')}</div>
          <div class="extremos"><span>hace ${edadTexto(x.desde)}</span><span>${hastaMa ? `hace ${edadTexto(hastaMa)}` : 'hoy'}</span></div>
        </div>
        <ol class="hitos">${hitos.map(([ma, t], k) => `<li><i>${k + 1}</i><div><b>Hace ${edadTexto(ma)}</b> <small>🕐 ${hora(ma)}</small><span>${t}</span></div></li>`).join('')}</ol>
        <p class="curiosidad">📍 <b>En España:</b> ${x.espana}</p>
        ${SERES.some((s) => s.periodo === x.id) ? `<h3>🦴 Quién vivía entonces</h3><div class="capas">${SERES.filter((s) => s.periodo === x.id).map((s) => `<a class="chip enlace" style="--c:${x.c}" href="#tiempo-vida-${s.id}">${imgSer(s, 'img-ser-chip')} ${s.nombre}</a>`).join('')}</div>` : ''}
        ${x.rocas.length ? `<h3>Rocas de esta época</h3><div class="capas">${x.rocas.map((r) => `<span class="chip" style="--c:${x.c}">${r}</span>`).join('')}</div>` : ''}
        ${x.minerales.length ? `<h3>Minerales que nacieron entonces</h3><div class="capas">${x.minerales.map((m) => porId[m]).filter(Boolean).map((m) => `<a class="chip enlace" style="--c:${m.color}" href="#mineral-${m.id}">${gema(m)} ${m.nombre}</a>`).join('')}</div>` : ''}
        <div class="capas navegar">
          <button class="boton peq" data-ir="${actual + 1}" ${actual === PERIODOS.length - 1 ? 'disabled' : ''}>⬇️ Más antiguo</button>
          <button class="boton peq" data-ir="${actual - 1}" ${actual === 0 ? 'disabled' : ''}>⬆️ Más moderno</button>
        </div>
      </div>`;
    ficha.classList.remove('entra');
    void ficha.offsetWidth;
    ficha.classList.add('entra');
    ficha.querySelectorAll('[data-ir]').forEach((b) => (b.onclick = () => elegir(+b.dataset.ir, true)));
  }

  function elegir(i, desdeFicha = false) {
    if (i < 0 || i >= PERIODOS.length) return;
    actual = i;
    sonar.toque();
    history.replaceState(null, '', '#tiempo-' + PERIODOS[i].id);
    columna.querySelectorAll('.capa').forEach((b) => { const si = +b.dataset.i === i; b.classList.toggle('activa', si); b.setAttribute('aria-current', si); });
    seguir();
    pintarFicha();
    pintarReloj();
    if (!desdeFicha && innerWidth < 700) ficha.scrollIntoView({ behavior: 'smooth', block: 'start' });
    const vistas = new Set([...(JSON.parse(sessionStorage.getItem('capas-vistas') || '[]')), i]);
    sessionStorage.setItem('capas-vistas', JSON.stringify([...vistas]));
    if (vistas.size === PERIODOS.length && logro('tiempo-completo', 3)) chispaLuego(200, '¡Has excavado toda la historia de la Tierra! ¡3 gemas para ti!');
  }

  p.querySelectorAll('[data-escala]').forEach((b) => (b.onclick = () => {
    real = b.dataset.escala === 'real';
    sonar.toque();
    p.querySelectorAll('[data-escala]').forEach((x) => { x.classList.toggle('activo', x === b); x.setAttribute('aria-pressed', x === b); });
    pintarColumna();
  }));
  pintarColumna();
  pintarFicha();
  pintarReloj();
  chispaLuego(500, 'Arriba están las rocas más jóvenes y abajo las más viejas. ¡Toca una capa!');
  return () => { ro.disconnect(); cancelAnimationFrame(siguiendo); };
}
