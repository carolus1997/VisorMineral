// La línea del tiempo de las rocas: una columna de capas (lo más antiguo, abajo) y un reloj de 24 horas.
import { PERIODOS, EDAD_TIERRA, hora, edadTexto } from '../data/tiempo.js';
import { porId } from '../data/minerales.js';
import { gema } from '../three/formas.js';
import { h, sonar, chispaLuego, logro } from '../ui/ayudantes.js';

const hasta = (i) => (i === 0 ? 0 : PERIODOS[i - 1].desde);
const duracion = (i) => PERIODOS[i].desde - hasta(i);

/** Punto del reloj (0 h arriba, sentido horario) para una edad en millones de años. */
const enReloj = (ma, r, c = 110) => {
  const a = ((EDAD_TIERRA - ma) / EDAD_TIERRA) * 2 * Math.PI;
  return [c + r * Math.sin(a), c - r * Math.cos(a)];
};
const arco = (de, a, r1, r2) => {
  const [x1, y1] = enReloj(de, r2), [x2, y2] = enReloj(a, r2), [x3, y3] = enReloj(a, r1), [x4, y4] = enReloj(de, r1);
  const grande = (de - a) / EDAD_TIERRA > 0.5 ? 1 : 0;
  return `M${x1} ${y1}A${r2} ${r2} 0 ${grande} 1 ${x2} ${y2}L${x3} ${y3}A${r1} ${r1} 0 ${grande} 0 ${x4} ${y4}Z`;
};

export default function pantallaTiempo(raiz, inicial) {
  let real = false, actual = PERIODOS.findIndex((p) => p.id === inicial);
  if (actual < 0) actual = 0;
  const p = h(`
    <section class="pantalla tiempo">
      <h1 class="titulo-neon">La línea del tiempo de las rocas</h1>
      <p class="subtitulo">Las rocas se apilan como las hojas de un libro: las de abajo son las más antiguas. ¡Excava y lee la historia de la Tierra!</p>
      <div class="tiempo-cuerpo">
        <div class="columna-marco">
          <div class="capas"><button class="chip" data-escala="dibujo" aria-pressed="true">📚 Para leer</button><button class="chip" data-escala="real" aria-pressed="false">📏 A escala real</button></div>
          <div class="columna" role="list" aria-label="Capas de roca de cada época"></div>
          <p class="nota escala-nota"></p>
        </div>
        <article class="periodo zona-ficha" aria-live="polite"></article>
        <div class="reloj-marco">
          <h2>Si la historia de la Tierra fuera un día…</h2>
          <svg class="reloj" viewBox="0 0 220 220" role="img" aria-label="Reloj de 24 horas con las épocas de la Tierra"></svg>
          <p class="hora-reloj"></p>
        </div>
      </div>
    </section>`);
  raiz.append(p);
  const columna = p.querySelector('.columna'), ficha = p.querySelector('.periodo'), reloj = p.querySelector('.reloj'), notaEscala = p.querySelector('.escala-nota');

  function pintarColumna() {
    // Para leer: grosor según la raíz de la duración. A escala real: proporcional a los años.
    const pesos = PERIODOS.map((_, i) => (real ? duracion(i) : Math.sqrt(duracion(i)) + 2));
    const total = pesos.reduce((a, b) => a + b, 0);
    columna.innerHTML = PERIODOS.map((x, i) => `
      <button class="capa ${i === actual ? 'activa' : ''}" role="listitem" data-i="${i}" style="--c:${x.c};flex-grow:${pesos[i] / total}" aria-label="${x.nombre}, desde hace ${edadTexto(x.desde)}">
        <span>${x.nombre}</span><small>${x.desde >= 1000 ? (x.desde / 1000).toLocaleString('es-ES', { maximumFractionDigits: 1 }) + ' mil' : Math.round(x.desde)} M</small>
      </button>`).join('');
    columna.classList.toggle('real', real);
    notaEscala.textContent = real
      ? '¡Mira! Casi toda la columna es del Precámbrico. Los dinosaurios caben en una rayita.'
      : 'Las capas antiguas están encogidas para que se puedan leer. Prueba «A escala real».';
    columna.querySelectorAll('.capa').forEach((b) => (b.onclick = () => elegir(+b.dataset.i)));
  }

  function pintarReloj() {
    const x = PERIODOS[actual];
    const marcas = Array.from({ length: 24 }, (_, i) => {
      const [a, b] = enReloj(EDAD_TIERRA - (i / 24) * EDAD_TIERRA, 103), [c, d] = enReloj(EDAD_TIERRA - (i / 24) * EDAD_TIERRA, i % 6 ? 99 : 94);
      return `<path d="M${a} ${b}L${c} ${d}" stroke="#ffffff88" stroke-width="${i % 6 ? 1 : 2}"/>`;
    }).join('');
    const numeros = [0, 6, 12, 18].map((n) => { const [a, b] = enReloj(EDAD_TIERRA - (n / 24) * EDAD_TIERRA, 84); return `<text x="${a}" y="${b + 4}" text-anchor="middle">${n}h</text>`; }).join('');
    const [ax, ay] = enReloj(x.desde, 70);
    reloj.innerHTML = `
      <circle cx="110" cy="110" r="106" fill="#161d30"/>
      ${PERIODOS.map((y, i) => `<path d="${arco(y.desde, hasta(i), 44, 104)}" fill="${y.c}" opacity="${i === actual ? 1 : 0.45}" data-i="${i}"/>`).join('')}
      ${marcas}${numeros}
      <circle cx="110" cy="110" r="42" fill="#0d1220"/>
      <path d="M110 110L${ax} ${ay}" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
      <circle cx="110" cy="110" r="5" fill="#fff"/>
      <text x="110" y="134" text-anchor="middle" class="centro">${hora(x.desde)}</text>`;
    reloj.querySelectorAll('[data-i]').forEach((s) => (s.onclick = () => elegir(+s.dataset.i)));
    const ultimo = PERIODOS[actual].hitos.at(-1);
    p.querySelector('.hora-reloj').innerHTML = `El <b>${x.nombre}</b> empieza a las <b>${hora(x.desde)}</b>. ${ultimo ? `«${ultimo[1].split('.')[0]}» sería a las <b>${hora(ultimo[0])}</b>.` : ''} Los humanos llegamos a las <b>${hora(0.3)}</b>: ¡en el último segundo!`;
  }

  function pintarFicha() {
    const x = PERIODOS[actual], hastaMa = hasta(actual);
    ficha.style.setProperty('--c', x.c);
    ficha.innerHTML = `
      <p class="era">${x.era}</p>
      <h2>${x.nombre}: ${x.mote}</h2>
      <p class="nota">De hace ${edadTexto(x.desde)} ${hastaMa ? `a hace ${edadTexto(hastaMa)}` : 'hasta hoy'}.</p>
      <p>${x.resumen}</p>
      <ol class="hitos">${[...x.hitos].sort((a, b) => b[0] - a[0]).map(([ma, t]) => `<li><b>Hace ${edadTexto(ma)}</b> <small>🕐 ${hora(ma)}</small><span>${t}</span></li>`).join('')}</ol>
      <p class="curiosidad">📍 <b>En España:</b> ${x.espana}</p>
      ${x.rocas.length ? `<h3>Rocas de esta época</h3><div class="capas">${x.rocas.map((r) => `<span class="chip" style="--c:${x.c}">${r}</span>`).join('')}</div>` : ''}
      ${x.minerales.length ? `<h3>Minerales que nacieron entonces</h3><div class="capas">${x.minerales.map((m) => porId[m]).filter(Boolean).map((m) => `<a class="chip enlace" style="--c:${m.color}" href="#mineral-${m.id}">${gema(m)} ${m.nombre}</a>`).join('')}</div>` : ''}
      <div class="capas navegar">
        <button class="boton peq" data-ir="${actual + 1}" ${actual === PERIODOS.length - 1 ? 'disabled' : ''}>⬇️ Más antiguo</button>
        <button class="boton peq" data-ir="${actual - 1}" ${actual === 0 ? 'disabled' : ''}>⬆️ Más moderno</button>
      </div>`;
    ficha.querySelectorAll('[data-ir]').forEach((b) => (b.onclick = () => elegir(+b.dataset.ir, true)));
  }

  function elegir(i, desdeFicha = false) {
    if (i < 0 || i >= PERIODOS.length) return;
    actual = i;
    sonar.toque();
    history.replaceState(null, '', '#tiempo-' + PERIODOS[i].id);
    columna.querySelectorAll('.capa').forEach((b) => b.classList.toggle('activa', +b.dataset.i === i));
    pintarFicha();
    pintarReloj();
    if (!desdeFicha && innerWidth < 900) ficha.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
  p.querySelector('[data-escala=dibujo]').classList.add('activo');
  pintarColumna();
  pintarFicha();
  pintarReloj();
  chispaLuego(500, 'Arriba están las rocas más jóvenes y abajo las más viejas. ¡Toca una capa!');
}
