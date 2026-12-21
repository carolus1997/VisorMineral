// Creación de elementos: estrellas que los fabrican, de dónde viene cada uno,
// la tabla periódica y el laboratorio del núcleo (por qué hacen falta neutrones).
import { ELEMENTOS, porZ, CATEGORIAS } from '../data/elementos.js';
import { ESTRELLAS, estrellaPorId, FUENTES, origenDe } from '../data/estrellas.js';
import { NUCLEIDOS } from '../data/nucleidos.js';
import { codigo, describir, fuerzas, estables } from '../logica/nucleos.js';
import { crearTabla } from './tabla.js';
import { abrirElemento, EXPLICA } from '../ui/fichaElemento.js';
import { pestanas, selector } from '../ui/piezas.js';
import { Visor, COLOR_PROTON, COLOR_NEUTRON } from '../three/visor.js';
import { mostrarEtapa, nombreCapa } from '../three/estrellas.js';
import * as THREE from 'three';
import { h, sonar, chispa, chispaLuego, logro, plural } from '../ui/ayudantes.js';

const PESTANAS = [
  { id: '', texto: '⭐ Fábricas de estrellas' },
  { id: 'origen', texto: '🧭 ¿De dónde viene cada uno?' },
  { id: 'tabla', texto: '🧩 Tabla periódica' },
  { id: 'nucleo', texto: '🧲 El pegamento del núcleo' },
];

export default function pantallaElementos(raiz, param = '') {
  const [pestana, ...resto] = param.split('-');
  const estrella = estrellaPorId[param] ? param : null;
  const actual = estrella ? '' : PESTANAS.some((x) => x.id && x.id === pestana) ? pestana : '';
  const p = h(`
    <section class="pantalla elementos">
      <h1 class="titulo-neon">Creación de elementos</h1>
      <p class="subtitulo">Todos los átomos se fabricaron en algún sitio: en el Big Bang o dentro de las estrellas.</p>
      ${pestanas(PESTANAS, actual, 'elementos')}
      <div class="contenido"></div>
    </section>`);
  raiz.append(p);
  const zona = p.querySelector('.contenido');
  return { '': () => verEstrellas(zona, estrella || 'sol'), origen: () => verOrigen(zona), tabla: () => verTabla(zona), nucleo: () => verNucleo(zona, resto) }[actual]();
}

// Fichita de una partícula o de un elemento en una reacción.
const ficha = (s) => {
  if (s === 'p') return `<span class="part" style="--c:${COLOR_PROTON}" title="protón">p</span>`;
  if (s === 'n') return `<span class="part" style="--c:${COLOR_NEUTRON}" title="neutrón">n</span>`;
  const sim = s.replace('²', '');
  const e = ELEMENTOS.find((x) => x.simbolo === sim);
  return `<span class="mini-baldosa" style="--c:${e.color}">${s}</span>`;
};

// ------------------------------------------------------------------
// Fábricas de estrellas
// ------------------------------------------------------------------
function verEstrellas(zona, inicial) {
  const p = h(`<div class="fabricas">
      <div class="elige-estrella"></div>
      <div class="fabrica">
        <div class="fabrica-dibujo">
          <div class="escenario escena-estrella" id="escena-estrella"><div class="pista">🤏 Gira y acerca · 👆 Toca las capas</div></div>
          <div class="pasos-etapa"></div>
        </div>
        <div class="fabrica-texto"></div>
      </div>
      <h3 class="titulo-mini">Elementos que salen de esta fábrica</h3>
      <p class="nota">Brillan los nuevos de esta etapa. Toca cualquiera para ver su átomo.</p>
      <div class="tabla-marco"></div>
      <p class="curiosidad resumen-estrella"></p>
    </div>`);
  zona.append(p);
  const tabla = crearTabla((z) => abrirElemento(z));
  tabla.classList.add('mini');
  p.querySelector('.tabla-marco').append(tabla);
  const baldosas = [...tabla.querySelectorAll('.baldosa')];
  const visor = new Visor(p.querySelector('#escena-estrella'), {
    alTocar: (d) => { if (d.tipo === 'capa') { sonar.pop(); chispa(`Esta capa es de ${nombreCapa(d.capa)}. ${d.capa === 'H' ? 'Es la de fuera: el combustible que aún no se ha quemado.' : d.capa === 'Fe' ? 'El hierro es el final: juntarlo ya no da energía.' : 'Aquí se fabrican elementos nuevos.'}`); } },
  });
  visor.escena.background = new THREE.Color('#03040b');
  visor.bloom.strength = 0.6; visor.bloom.radius = 0.5; visor.bloom.threshold = 0.72;

  let est = null, etapa = 0;
  function pintar() {
    const e = est.etapas[etapa];
    mostrarEtapa(visor, e, est.id);
    p.querySelector('.pasos-etapa').innerHTML = `
      <button class="boton redondo" data-d="-1" aria-label="Etapa anterior" ${etapa ? '' : 'disabled'}>◀</button>
      <div class="puntos-etapa">${est.etapas.map((x, i) => `<button class="${i === etapa ? 'activo' : ''} ${i < etapa ? 'pasado' : ''}" data-i="${i}" aria-label="${x.nombre}"></button>`).join('')}</div>
      <button class="boton redondo" data-d="1" aria-label="Etapa siguiente" ${etapa < est.etapas.length - 1 ? '' : 'disabled'}>▶</button>`;
    const nuevos = e.nuevos;
    p.querySelector('.fabrica-texto').innerHTML = `
      <h2 style="color:${est.c}">${est.nombre}</h2>
      <p class="apodo">${est.apodo}</p>
      <div class="capas">${est.masa ? `<span class="chip" style="--c:#8ba1e4">⚖️ ${est.masa}</span>` : ''}<span class="chip" style="--c:#daa660">⏳ ${est.vida}</span></div>
      <h3>Etapa ${etapa + 1} de ${est.etapas.length}: ${e.nombre}</h3>
      <p>${e.texto}</p>
      ${e.capas ? `<div class="capas leyenda-cebolla"><span class="rotulo">Capas, de fuera a dentro:</span>${e.capas.map(([sim, col]) => `<span class="chip" style="--c:${col}"><i style="background:${col}"></i>${nombreCapa(sim)}</span>`).join('')}</div>` : ''}
      ${e.reaccion ? `<div class="reaccion" aria-label="Reacción">${e.reaccion[0].map(ficha).join('<i>+</i>')}<i>→</i>${e.reaccion[1].map(ficha).join('<i>+</i>')}</div>` : ''}
      ${nuevos.length ? `<p class="nuevos-texto">✨ ${nuevos.length === 1 ? 'Sale un elemento nuevo' : `Salen ${nuevos.length} elementos`}: ${nuevos.slice(0, 8).map((z) => porZ(z).nombre).join(', ')}${nuevos.length > 8 ? '…' : '.'}</p>` : '<p class="nuevos-texto">En esta etapa no sale ningún elemento nuevo.</p>'}`;
    const antes = new Set(est.etapas.slice(0, etapa).flatMap((x) => x.nuevos));
    baldosas.forEach((b) => {
      const z = +b.dataset.z;
      b.classList.toggle('brilla', nuevos.includes(z));
      b.classList.toggle('apagado', !nuevos.includes(z) && !antes.has(z));
    });
    p.querySelector('.resumen-estrella').innerHTML = `💡 ${est.resumen}`;
    p.querySelectorAll('.pasos-etapa [data-d]').forEach((b) => (b.onclick = () => ir(etapa + +b.dataset.d)));
    p.querySelectorAll('.puntos-etapa [data-i]').forEach((b) => (b.onclick = () => ir(+b.dataset.i)));
  }
  function ir(i) {
    if (i < 0 || i >= est.etapas.length) return;
    sonar.toque();
    etapa = i;
    pintar();
    if (etapa === est.etapas.length - 1) logro('estrella-' + est.id);
  }
  const sel = selector(ESTRELLAS.map((x) => ({ id: x.id, texto: x.nombre, color: x.c })), inicial, (id) => {
    est = estrellaPorId[id];
    etapa = 0;
    pintar();
    history.replaceState(null, '', '#elementos-' + id);
  });
  p.querySelector('.elige-estrella').append(sel);
  sel.empezar();
  chispaLuego(500, 'Elige una estrella y pulsa ▶ para ver su vida. ¡Mira qué elementos se encienden en la tabla!');
  return () => visor.destruir();
}

// ------------------------------------------------------------------
// ¿De dónde viene cada elemento?
// ------------------------------------------------------------------
const CUERPO = [
  [8, 65, 'oxígeno'], [6, 18, 'carbono'], [1, 10, 'hidrógeno'], [7, 3, 'nitrógeno'], [20, 1.5, 'calcio'], [15, 1, 'fósforo'],
];

function verOrigen(zona) {
  const p = h(`<div class="origenes">
      <div class="leyenda"></div>
      <div class="tabla-marco"></div>
      <div class="origen-ficha"><p class="nota">Toca un elemento para saber dónde se fabricó.</p></div>
      <div class="cuerpo-estrellas">
        <h3>🧒 Tú estás hecho de estrellas</h3>
        <div class="barra-cuerpo">${CUERPO.map(([z, pc]) => {
          const f = FUENTES[origenDe(z)[0]];
          return `<span style="--c:${f.c};flex:${pc}" title="${porZ(z).nombre} ${pc}%"><b>${porZ(z).simbolo}</b></span>`;
        }).join('')}<span style="--c:#56607a;flex:1.5" title="otros"><b>…</b></span></div>
        <p>De cada 100 kilos de una persona, 65 son de <b>oxígeno</b> (de estrellas gigantes que explotaron), 18 de <b>carbono</b> (sobre todo de estrellas como el Sol al morir) y 10 de <b>hidrógeno</b>, que viene directamente del Big Bang. ¡Eres polvo de estrellas!</p>
      </div>
    </div>`);
  zona.append(p);
  const tabla = crearTabla((z) => elegir(z));
  p.querySelector('.tabla-marco').append(tabla);
  tabla.querySelectorAll('.baldosa').forEach((b) => {
    const fs = origenDe(+b.dataset.z).map((f) => FUENTES[f].c);
    b.style.setProperty('--c', fs[0]);
    b.style.background = fs.length > 1
      ? `linear-gradient(135deg, color-mix(in srgb, ${fs[0]} 34%, #141a2b) 50%, color-mix(in srgb, ${fs[1]} 34%, #141a2b) 50%)`
      : `color-mix(in srgb, ${fs[0]} 34%, #141a2b)`;
  });
  let activa = null;
  const leyenda = p.querySelector('.leyenda');
  for (const [id, f] of Object.entries(FUENTES)) {
    const b = h(`<button class="chip" style="--c:${f.c}">${f.icono} ${f.nombre}</button>`);
    b.onclick = () => {
      sonar.toque();
      activa = activa === id ? null : id;
      leyenda.querySelectorAll('.chip').forEach((x) => x.classList.toggle('apagado', !!activa && x !== b));
      tabla.querySelectorAll('.baldosa').forEach((x) => x.classList.toggle('apagado', !!activa && !origenDe(+x.dataset.z).includes(activa)));
    };
    leyenda.append(b);
  }
  const caja = p.querySelector('.origen-ficha');
  function elegir(z) {
    sonar.pop();
    const e = porZ(z);
    tabla.querySelectorAll('.baldosa').forEach((x) => x.classList.toggle('elegida', +x.dataset.z === z));
    const fs = origenDe(z);
    caja.style.setProperty('--c', FUENTES[fs[0]].c);
    caja.innerHTML = `
      <div class="ficha-cabeza"><div class="baldosa grande" style="--c:${e.color}"><small>${e.z}</small><b>${e.simbolo}</b></div>
        <div><h2>${e.nombre}</h2><p class="nota">${fs.length > 1 ? 'Se fabrica en varios sitios. El primero es el que más aporta:' : 'Se fabrica en…'}</p></div></div>
      <div class="capas">${fs.map((f) => FUENTES[f].estrella
        ? `<a class="chip enlace" style="--c:${FUENTES[f].c}" href="#elementos-${FUENTES[f].estrella}">${FUENTES[f].icono} ${FUENTES[f].nombre} →</a>`
        : `<span class="chip" style="--c:${FUENTES[f].c}">${FUENTES[f].icono} ${FUENTES[f].nombre}</span>`).join('')}</div>
      <button class="boton peq">⚛️ Ver su átomo</button>`;
    caja.querySelector('button').onclick = () => abrirElemento(z);
    caja.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  chispaLuego(500, 'Cada color es un sitio donde se fabrican átomos. Si una baldosa tiene dos colores, ese elemento sale de dos fábricas.');
}

// ------------------------------------------------------------------
// Tabla periódica
// ------------------------------------------------------------------
function verTabla(zona) {
  const p = h(`<div>
      <p class="nota">Todo lo que existe está hecho de estos 118 "ladrillos". ¡Toca uno para ver su átomo!</p>
      <div class="leyenda"></div>
      <div class="tabla-marco"></div>
    </div>`);
  const tabla = crearTabla((z) => abrirElemento(z));
  p.querySelector('.tabla-marco').append(tabla);
  const leyenda = p.querySelector('.leyenda');
  let activa = null;
  for (const [id, c] of Object.entries(CATEGORIAS)) {
    const b = h(`<button class="chip" style="--c:${c.color}">${c.nombre}</button>`);
    b.onclick = () => {
      sonar.toque();
      activa = activa === id ? null : id;
      leyenda.querySelectorAll('.chip').forEach((x) => x.classList.toggle('apagado', !!activa && x !== b));
      tabla.querySelectorAll('.baldosa').forEach((x) => x.classList.toggle('apagado', !!activa && x.dataset.cat !== activa));
      if (activa) chispa(`${c.nombre}: ${c.desc}`);
    };
    leyenda.append(b);
  }
  zona.append(p);
  chispaLuego(400, 'Cada color es una familia de elementos. ¡Toca los colores de arriba para descubrirlas!');
}

// ------------------------------------------------------------------
// El pegamento del núcleo: protones que se empujan y neutrones que pegan
// ------------------------------------------------------------------
const EJEMPLOS = [[2, 2], [6, 6], [8, 8], [26, 30], [79, 118], [92, 146]];
const COLOR_MAPA = { E: '#ffffff', P: '#ffffff', b: '#5f8fe0', c: '#e0607a', a: '#e8c75a', f: '#6fd08c', p: '#f09050', n: '#f09050', x: '#6b7390' };
const NMAX = 180;

function verNucleo(zona, resto) {
  let z = +resto[0] || 6, n = resto[1] !== undefined ? +resto[1] : 6;
  const p = h(`<div class="laboratorio-nucleo">
      <div class="nucleo-cuerpo">
        <div class="escenario" id="escena-nucleo"><div class="pista">👆 Toca una bolita · 🤏 Gira y acerca</div></div>
        <div class="nucleo-panel">
          <h2 class="nombre-isotopo"></h2>
          ${['proton', 'neutron'].map((t) => `
            <div class="fila-particula ${t}">
              <span class="bola"></span><span class="nombre">${t === 'proton' ? 'Protones' : 'Neutrones'}</span>
              <button class="boton redondo" data-t="${t}" data-d="-1" aria-label="Quitar">−</button>
              <b class="cuenta" data-c="${t}"></b>
              <button class="boton redondo" data-t="${t}" data-d="1" aria-label="Añadir">+</button>
            </div>`).join('')}
          <div class="veredicto"></div>
          <div class="fuerzas">
            <div><span>🔵 Pegamento (todas las bolitas)</span><i class="barra-f pegamento"><b></b></i></div>
            <div><span>🔴 Empuje (solo entre protones)</span><i class="barra-f empuje"><b></b></i></div>
          </div>
          <button class="boton peq arreglar">🩹 Ponle los neutrones justos</button>
        </div>
      </div>
      <div class="explica-nucleo">
        <div><b>🔴 Los protones se empujan.</b> Todos tienen carga positiva, y las cargas iguales se repelen. Cuantos más protones, más fuerte es el empuje.</div>
        <div><b>🔵 La fuerza fuerte los pega.</b> Funciona solo entre bolitas que se tocan, y pega igual a protones y a neutrones.</div>
        <div><b>⚖️ Los neutrones son el truco.</b> Añaden pegamento sin añadir empuje, porque no tienen carga. Por eso los átomos grandes necesitan muchos más neutrones que protones.</div>
      </div>
      <h3>El mapa de todos los núcleos</h3>
      <p class="nota">Cada puntito es un núcleo que alguien ha visto. Los blancos son estables: forman un camino llamado <b>valle de la estabilidad</b>. Toca el mapa para probar uno.</p>
      <div class="mapa-nucleos-marco"><canvas class="mapa-nucleos" width="${(NMAX + 2) * 4}" height="${120 * 4}"></canvas></div>
      <div class="leyenda leyenda-mapa">
        <span class="chip" style="--c:#fff">⚪ Estable</span>
        <span class="chip" style="--c:${COLOR_MAPA.b}">Le sobran neutrones</span>
        <span class="chip" style="--c:${COLOR_MAPA.c}">Le faltan neutrones</span>
        <span class="chip" style="--c:${COLOR_MAPA.a}">Escupe helio</span>
        <span class="chip" style="--c:${COLOR_MAPA.f}">Se parte en dos</span>
        <span class="chip" style="--c:#8a93ad">- - Igual número de protones y neutrones</span>
      </div>
      <div class="ejemplos-nucleo"><span class="rotulo">Prueba con:</span></div>
    </div>`);
  zona.append(p);
  const visor = new Visor(p.querySelector('#escena-nucleo'), { alTocar: (d) => { sonar.pop(); chispa(EXPLICA[d.tipo]); } });

  // Mapa: neutrones hacia la derecha, protones hacia arriba.
  const lienzo = p.querySelector('.mapa-nucleos'), ctx = lienzo.getContext('2d'), K = 4, H = 120 * K;
  const fondo = document.createElement('canvas');
  fondo.width = lienzo.width; fondo.height = lienzo.height;
  const f = fondo.getContext('2d');
  f.fillStyle = '#0a0e1c'; f.fillRect(0, 0, fondo.width, fondo.height);
  f.strokeStyle = '#8a93ad'; f.setLineDash([6, 6]); f.lineWidth = 1.5;
  f.beginPath(); f.moveTo(K, H - K); f.lineTo(K * 119, H - K * 119); f.stroke(); f.setLineDash([]);
  NUCLEIDOS.forEach(([n0, cod], i) => {
    for (let k = 0; k < cod.length / 2; k++) {
      const c = cod[2 * k];
      if (c === '.') continue;
      f.fillStyle = COLOR_MAPA[c];
      f.globalAlpha = 'EP'.includes(c) ? 1 : 0.85 - 0.15 * +cod[2 * k + 1];
      f.fillRect((n0 + k) * K + K, H - (i + 1) * K - K, K, K);
    }
  });
  f.globalAlpha = 1;
  f.fillStyle = '#a9b3d6'; f.font = '22px Fredoka, sans-serif';
  f.fillText('neutrones →', fondo.width - 150, H - 12);
  f.save(); f.translate(24, 150); f.rotate(-Math.PI / 2); f.fillText('protones →', 0, 0); f.restore();
  for (const [zz, nom] of [[20, 'Ca'], [26, 'Fe'], [50, 'Sn'], [79, 'Au'], [82, 'Pb'], [92, 'U']]) {
    const lista = estables(zz), nn = lista.length ? lista.at(-1) : 146;
    f.fillText(nom, (nn + 4) * K, H - (zz + 1) * K + 8);
  }
  function mapa() {
    ctx.drawImage(fondo, 0, 0);
    const x = n * K + K + K / 2, y = H - z * K - K / 2;
    ctx.strokeStyle = '#54cfd7'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, 12, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 20, y); ctx.lineTo(x - 13, y); ctx.moveTo(x + 13, y); ctx.lineTo(x + 20, y); ctx.moveTo(x, y - 20); ctx.lineTo(x, y - 13); ctx.moveTo(x, y + 13); ctx.lineTo(x, y + 20); ctx.stroke();
  }
  lienzo.onclick = (ev) => {
    const r = lienzo.getBoundingClientRect();
    const nx = Math.round(((ev.clientX - r.left) / r.width) * lienzo.width / K - 1.5);
    const zy = Math.round((H - ((ev.clientY - r.top) / r.height) * lienzo.height) / K - 0.5);
    if (zy < 1 || zy > 118 || nx < 0 || nx > NMAX) return;
    // Si se toca cerca de un núcleo conocido, se elige el más cercano.
    let mejor = null;
    for (let dz = -2; dz <= 2; dz++) for (let dn = -2; dn <= 2; dn++) {
      const zz = zy + dz, nn = nx + dn;
      if (zz >= 1 && zz <= 118 && nn >= 0 && codigo(zz, nn) && (!mejor || dz * dz + dn * dn < mejor[2])) mejor = [zz, nn, dz * dz + dn * dn];
    }
    if (!mejor) return;
    sonar.pop();
    poner(mejor[0], mejor[1]);
  };

  let ultimo = '';
  function poner(zz, nn, hablar = true) {
    z = Math.max(1, Math.min(118, zz));
    n = Math.max(0, Math.min(NMAX, nn));
    const e = porZ(z), d = describir(z, n);
    p.querySelector('.nombre-isotopo').innerHTML = `<span style="color:${e.color}">${e.nombre}-${z + n}</span> <small>(${e.simbolo})</small>`;
    p.querySelector('[data-c=proton]').textContent = z;
    p.querySelector('[data-c=neutron]').textContent = n;
    const v = p.querySelector('.veredicto');
    v.className = 'veredicto ' + d.estado;
    v.innerHTML = `<b>${{ estable: '✅', inestable: '⏳', imposible: '💥' }[d.estado] || ''} ${d.titulo}</b><br>${d.texto}`;
    const { pegamento, empuje } = fuerzas(z, n), tope = Math.max(pegamento, empuje, 1);
    p.querySelector('.pegamento b').style.width = (100 * pegamento) / tope + '%';
    p.querySelector('.empuje b').style.width = (100 * empuje) / tope + '%';
    const temblor = d.estado === 'estable' ? 0 : d.estado === 'imposible' ? 1 : [0.15, 0.3, 0.5, 0.8][d.dura];
    visor.mostrarAtomo({ protones: z, neutrones: n, capas: [], temblor });
    mapa();
    history.replaceState(null, '', `#elementos-nucleo-${z}-${n}`);
    if (hablar && d.estado !== ultimo) {
      if (d.estado === 'estable') { sonar.bien(); logro('nucleo-estable'); }
      else sonar.mal();
    }
    ultimo = d.estado;
  }
  p.querySelectorAll('.nucleo-panel .redondo').forEach((b) => (b.onclick = () => {
    const d = +b.dataset.d;
    if (b.dataset.t === 'proton') poner(z + d, n); else poner(z, n + d);
    d > 0 ? sonar.pop() : sonar.quitar();
  }));
  p.querySelector('.arreglar').onclick = () => {
    const lista = estables(z);
    sonar.toque();
    if (!lista.length) {
      // Sin ninguno estable (tecnecio, prometio, los muy pesados): el que más dura.
      let mejor = n, nota = 99;
      const [n0, cod] = NUCLEIDOS[z - 1];
      for (let k = 0; k < cod.length / 2; k++) {
        const val = 'EP'.includes(cod[2 * k]) ? -1 : +cod[2 * k + 1];
        if (cod[2 * k] !== '.' && val < nota) { nota = val; mejor = n0 + k; }
      }
      poner(z, mejor);
      chispa(`¡${porZ(z).nombre} no tiene ningún núcleo estable! Este es el que más dura.`);
      return;
    }
    const nn = lista.reduce((a, b) => (Math.abs(b - n) < Math.abs(a - n) ? b : a));
    poner(z, nn);
    const y = lista.length > 1 ? `${lista.slice(0, -1).join(', ')} o ${lista.at(-1)}` : lista[0];
    chispa(`${porZ(z).nombre} es estable con ${y} ${plural(lista.at(-1), 'neutrones')}. ${z > 20 ? `¡Fíjate: necesita más neutrones (${nn}) que protones (${z})!` : ''}`);
  };
  const ej = p.querySelector('.ejemplos-nucleo');
  for (const [zz, nn] of EJEMPLOS) {
    const b = h(`<button class="chip" style="--c:${porZ(zz).color}">${porZ(zz).nombre}</button>`);
    b.onclick = () => { sonar.toque(); poner(zz, nn); };
    ej.append(b);
  }
  const sinNeutrones = h(`<button class="chip" style="--c:${COLOR_PROTON}">Oxígeno sin neutrones</button>`);
  sinNeutrones.onclick = () => { sonar.toque(); poner(8, 0); chispa('¡8 protones solos se empujan tanto que el núcleo ni siquiera llega a formarse!'); };
  ej.append(sinNeutrones);
  poner(z, n, false);
  chispaLuego(500, 'Quita neutrones y mira cómo tiembla el núcleo. ¡Sin ellos, los protones se empujan y se rompe!');
  return () => visor.destruir();
}
