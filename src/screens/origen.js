// Petrogénesis: dónde y cómo nacen los minerales y las rocas.
import { ZONAS, zonaPorId, ROCAS, ACCIONES } from '../data/geologia.js';
import { porId } from '../data/minerales.js';
import { gema } from '../three/formas.js';
import { foto } from '../ui/fotos.js';
import { pestanas } from '../ui/piezas.js';
import { verMagma, verMetamorfismo } from './petro.js';
import { YACIMIENTOS } from '../data/yacimientos.js';
import { h, sonar, chispa, chispaLuego, hablar, logro } from '../ui/ayudantes.js';

// Corte de la Tierra, dibujado en SVG.
const DIBUJO = `
<svg viewBox="0 0 1200 700" preserveAspectRatio="none" aria-hidden="true">
  <defs>
    <linearGradient id="cielo" x2="0" y2="1"><stop stop-color="#0a0526"/><stop offset="1" stop-color="#3a1466"/></linearGradient>
    <linearGradient id="corteza" x2="0" y2="1"><stop stop-color="#3b2a5c"/><stop offset="1" stop-color="#1d1238"/></linearGradient>
    <linearGradient id="manto" x2="0" y2="1"><stop stop-color="#5a1230"/><stop offset="1" stop-color="#a32a1c"/></linearGradient>
    <radialGradient id="lava"><stop stop-color="#e1ce81"/><stop offset=".5" stop-color="#da925f"/><stop offset="1" stop-color="#c2200f"/></radialGradient>
    <linearGradient id="mar" x2="0" y2="1"><stop stop-color="#54bad7" stop-opacity=".75"/><stop offset="1" stop-color="#0b3a78"/></linearGradient>
    <filter id="brillo"><feGaussianBlur stdDeviation="7" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>
  <rect width="1200" height="700" fill="url(#cielo)"/>
  <g fill="#dbe8ff">${Array.from({ length: 40 }, (_, i) => `<circle cx="${(i * 197) % 1200}" cy="${(i * 53) % 150}" r="${1 + (i % 3) * 0.5}" opacity=".${4 + (i % 5)}"/>`).join('')}</g>
  <!-- nube de nieve -->
  <g fill="#93c9e6" opacity=".5"><ellipse cx="720" cy="58" rx="95" ry="26"/><ellipse cx="680" cy="44" rx="45" ry="26"/><ellipse cx="750" cy="38" rx="52" ry="30"/></g>
  <g class="copos" fill="#fff">${[660, 695, 730, 765, 790].map((x, i) => `<circle cx="${x}" cy="90" r="3" style="animation-delay:${-i * 0.7}s"/>`).join('')}</g>
  <!-- corteza con volcán y montañas -->
  <path d="M0 215 L110 200 L200 160 L275 92 L325 92 L400 165 L480 200 L560 195 L640 178 L720 118 L760 150 L815 135 L900 205 L980 222 L1200 222 L1200 700 L0 700Z" fill="url(#corteza)" stroke="#af90e5" stroke-width="3"/>
  <path d="M690 141 L720 118 L760 150 L815 135 L850 163 L815 158 L790 170 L760 164 L735 152 L712 160Z" fill="#e6f7ff" filter="url(#brillo)"/>
  <!-- mar que se seca, con su costra de sal -->
  <path d="M985 224 Q1000 258 1060 262 L1200 262 L1200 222Z" fill="url(#mar)"/>
  <path class="ola" d="M985 224 q18 -8 36 0 t36 0 t36 0 t36 0 t36 0 t36 0" fill="none" stroke="#8be0e4" stroke-width="3"/>
  <path d="M1000 250 Q1020 274 1070 276 L1200 276 L1200 262 L1060 262 Q1012 258 1000 250Z" fill="#f4fbff" opacity=".9"/>
  <!-- cueva con estalactitas -->
  <path d="M770 262 Q790 220 860 222 Q925 226 915 266 Q905 300 840 300 Q780 298 770 262Z" fill="#0b0324" stroke="#fff" stroke-opacity=".6" stroke-width="2"/>
  <g fill="#fff4dc">${[800, 822, 846, 870, 890].map((x, i) => `<path d="M${x - 6} ${226 + (i % 2) * 2} l12 0 l-6 ${18 + ((i * 7) % 16)}z"/><path d="M${x - 5} 298 l10 0 l-5 -${8 + ((i * 5) % 12)}z"/>`).join('')}</g>
  <!-- capas plegadas -->
  <g fill="none" stroke-width="9" opacity=".75">
    ${['#b9d754', '#7a8f3a', '#76df99', '#5a5f86', '#b9d754'].map((c, i) => `<path d="M650 ${410 + i * 22} q45 -50 90 0 t90 0 t90 0 t90 0" stroke="${c}" stroke-opacity="${i % 2 ? 0.5 : 0.8}"/>`).join('')}
  </g>
  <!-- manto -->
  <path d="M0 560 Q300 535 600 560 T1200 555 L1200 700 L0 700Z" fill="url(#manto)"/>
  <path d="M0 560 Q300 535 600 560 T1200 555" fill="none" stroke="#dd7f6e" stroke-width="3" stroke-dasharray="12 8"/>
  <!-- chimenea de kimberlita -->
  <path d="M590 640 L610 220 L622 220 L606 640Z" fill="#7588df" opacity=".45"/>
  <g fill="#94dbe6" filter="url(#brillo)">${[[540, 650], [585, 668], [500, 672], [603, 500], [612, 360]].map(([x, y]) => `<path d="M${x} ${y - 10} l8 10 l-8 10 l-8 -10z"/>`).join('')}</g>
  <!-- cámara de magma y chimenea -->
  <g filter="url(#brillo)">
    <path d="M286 470 L292 98 L308 98 L316 470Z" fill="#da925f"/>
    <ellipse class="magma" cx="300" cy="468" rx="150" ry="62" fill="url(#lava)"/>
    <path d="M278 94 q22 14 44 0 l26 46 q-10 6 -16 -8 q-10 -14 -18 6 q-12 26 -20 -4 q-8 -20 -14 4 q-8 14 -18 2z" fill="#da815f"/>
  </g>
  <g class="humo" fill="#c9b8e8">${[0, 1, 2].map((i) => `<circle cx="300" cy="80" r="16" style="animation-delay:${-i * 1.3}s"/>`).join('')}</g>
  <!-- vetas de agua caliente -->
  <g fill="none" stroke="#54cfd7" stroke-width="5" filter="url(#brillo)" class="vetas">
    <path d="M430 440 L470 360 L455 300 L505 225"/><path d="M470 360 L535 320 L560 250"/><path d="M455 300 L420 250"/>
  </g>
  <g fill="#dd6e89">${[[500, 214], [520, 222], [486, 226], [552, 226], [536, 212]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5"/>`).join('')}</g>
</svg>`;

const PESTANAS = [
  { id: '', texto: '🗺️ El mapa' },
  { id: 'bowen', texto: '🌋 La cámara de magma' },
  { id: 'presion', texto: '⛰️ Presión y calor' },
  { id: 'ciclo', texto: '🔄 El viaje de una roca' },
];

export default function pantallaOrigen(raiz, inicial) {
  const actual = PESTANAS.some((x) => x.id && x.id === inicial) ? inicial : '';
  const p = h(`
    <section class="pantalla origen">
      <h1 class="titulo-neon">¿Cómo nacen las rocas?</h1>
      <p class="subtitulo">Los mayores lo llaman <b>petrogénesis</b>: el origen de las rocas y sus minerales.</p>
      ${pestanas(PESTANAS, actual, 'origen')}
      <div class="contenido"></div>
    </section>`);
  raiz.append(p);
  const zona = p.querySelector('.contenido');
  return { '': () => verMapa(zona, inicial), bowen: () => verMagma(zona), presion: () => verMetamorfismo(zona), ciclo: () => verCiclo(zona) }[actual]();
}

// Enlaces del mapa a los laboratorios y a los yacimientos.
const LABORATORIO = { volcan: 'bowen', magma: 'bowen', metamorfica: 'presion' };
const MINAS = { magma: ['pegmatita', 'cromita'], vetas: ['filon', 'porfido'], mar: ['evaporita'], metamorfica: ['skarn'], manto: ['kimberlita'], cueva: ['mvt'], oxido: ['laterita'] };

function verMapa(zona, inicial) {
  const p = h(`<div>
      <div class="mapa-marco"><div class="mapa">${DIBUJO}
        ${ZONAS.map((z) => `<button class="punto" data-z="${z.id}" style="--c:${z.c};left:${z.x}%;top:${z.y}%"><i></i><span>${z.nombre}</span></button>`).join('')}
      </div></div>
      <div class="zona-ficha"></div></div>`);
  zona.append(p);

  const ficha = p.querySelector('.zona-ficha');
  function abrir(id, tocado = true) {
    const z = zonaPorId[id];
    p.querySelectorAll('.punto').forEach((b) => b.classList.toggle('activo', b.dataset.z === id));
    ficha.style.setProperty('--c', z.c);
    ficha.innerHTML = `
      <h2>${z.nombre} <button class="boton-voz" aria-label="Escuchar">🔊</button></h2>
      <div class="capas"><span class="chip" style="--c:#daa660">🌡️ ${z.temp}</span><span class="chip" style="--c:#8ba1e4">⬇️ ${z.hondo}</span></div>
      <ol class="pasos">${z.pasos.map((t) => `<li>${t}</li>`).join('')}</ol>
      <p class="curiosidad">🪨 ${z.roca}</p>
      <h3>Aquí nacen…</h3>
      <div class="capas">
        ${z.minerales.map((m) => porId[m]).map((m) => `<a class="chip enlace" style="--c:${m.color}" href="#mineral-${m.id}">${gema(m)} ${m.nombre}</a>`).join('')}
        ${z.macla ? `<a class="chip enlace" style="--c:#af90e5" href="#cristales-maclas-${z.macla}">👯 ${z.macla[0].toUpperCase() + z.macla.slice(1)} (macla)</a>` : ''}
      </div>
      <div class="capas enlaces-zona">
        ${LABORATORIO[id] ? `<a class="boton peq" href="#origen-${LABORATORIO[id]}">🧪 Pruébalo en el laboratorio</a>` : ''}
        ${(MINAS[id] || []).map((y) => YACIMIENTOS.find((x) => x.id === y)).map((y) => `<a class="boton peq" style="--c:${y.c}" href="#yacimientos-tipos-${y.id}">⛏️ ${y.nombre}</a>`).join('')}
      </div>`;
    const texto = `${z.nombre}. ${z.pasos.join(' ')} ${z.roca}`;
    ficha.querySelector('.boton-voz').onclick = () => hablar(texto, { forzar: true });
    if (!tocado) return;
    sonar.abrir();
    hablar(texto);
    ficha.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    logro('zona-' + id);
  }
  p.querySelectorAll('.punto').forEach((b) => (b.onclick = () => abrir(b.dataset.z)));
  abrir(zonaPorId[inicial] ? inicial : 'volcan', false);
  chispaLuego(500, 'Esto es un corte de la Tierra, ¡como si fuera una tarta! Toca los puntos que brillan.');
}

// ---------- Ciclo de las rocas ----------
function verCiclo(zona) {
  const ciclo = h('<div class="ciclo"></div>');
  zona.append(h('<p>Ninguna roca es para siempre. ¡Transfórmala tú!</p>'), ciclo);
  const vistas = new Set();
  function poner(id) {
    const r = ROCAS[id];
    vistas.add(id);
    ciclo.style.setProperty('--c', r.c);
    ciclo.innerHTML = `
      <div class="roca-dibujo">${r.foto ? foto(r.foto, `${r.nombre} real`) : dibujoRoca(id)}</div>
      <div>
        <h2>${r.nombre}</h2>
        <span class="chip" style="--c:${r.c}">${r.familia}</span>
        <p>${r.desc}</p>
        <h3>¿Qué le hacemos?</h3>
        <div class="capas">${Object.entries(r.acciones).map(([a, sig]) => `<button class="boton peq" data-sig="${sig}">${ACCIONES[a]}</button>`).join('')}</div>
        <p class="nota">Has visto ${vistas.size} de ${Object.keys(ROCAS).length} etapas. En la Tierra, cada cambio puede tardar millones de años.</p>
      </div>`;
    ciclo.querySelectorAll('[data-sig]').forEach((b) => (b.onclick = () => {
      sonar.abrir();
      poner(b.dataset.sig);
      const s = ROCAS[b.dataset.sig];
      const completo = vistas.size === Object.keys(ROCAS).length && logro('ciclo-rocas', 3);
      chispa(completo ? '¡Has recorrido todo el ciclo de las rocas! ¡3 gemas para ti!' : `¡Ahora es ${s.nombre.toLowerCase()}! ${s.desc}`);
    }));
  }
  poner('magma');
}

/** Dibujo con granos para las rocas que no llevan foto. */
function dibujoRoca(id) {
  const estilos = {
    magma: { fondo: '#c2200f', granos: ['#da925f', '#e1ce81', '#dd7f6e'], n: 26, t: 15 },
    basalto: { fondo: '#23232e', granos: ['#3a3a4a', '#15151d', '#555a70'], n: 130, t: 3 },
    arena: { fondo: '#3a2a12', granos: ['#e5cf91', '#e0b050', '#fff3cf', '#c98a4a'], n: 120, t: 5 },
    anfibolita: { fondo: '#16301f', granos: ['#2f5a3c', '#0d1a12', '#4d8a60', '#d9e6d0'], n: 80, t: 7, plano: true },
    cuarcita: { fondo: '#8f7fb0', granos: ['#e6d4ff', '#cdbbe8', '#f6efff', '#b7a3d8'], n: 70, t: 11 },
  }[id];
  let g = '';
  for (let i = 0; i < estilos.n; i++) {
    const a = i * 2.39996, r = 82 * Math.sqrt((i + 0.5) / estilos.n);
    const t = estilos.t * (0.6 + ((i * 37) % 10) / 12);
    g += `<ellipse cx="${(100 + r * Math.cos(a) * 1.05).toFixed(1)}" cy="${(80 + r * Math.sin(a) * 0.72).toFixed(1)}" rx="${(estilos.plano ? t * 1.8 : t).toFixed(1)}" ry="${(estilos.plano ? t * 0.5 : t * 0.8).toFixed(1)}" fill="${estilos.granos[i % estilos.granos.length]}" transform="rotate(${estilos.plano ? -12 : (i * 53) % 180} ${(100 + r * Math.cos(a) * 1.05).toFixed(1)} ${(80 + r * Math.sin(a) * 0.72).toFixed(1)})"/>`;
  }
  return `<svg class="roca ${id}" viewBox="0 0 200 160" role="img" aria-label="Dibujo de ${ROCAS[id].nombre.toLowerCase()}"><defs><clipPath id="r-${id}"><path d="M22 96 L36 46 L82 18 L138 24 L178 62 L182 106 L146 142 L78 146Z"/></clipPath></defs><g clip-path="url(#r-${id})"><rect width="200" height="160" fill="${estilos.fondo}"/>${g}</g><path d="M22 96 L36 46 L82 18 L138 24 L178 62 L182 106 L146 142 L78 146Z" fill="none" stroke="${ROCAS[id].c}" stroke-width="3"/></svg>`;
}
