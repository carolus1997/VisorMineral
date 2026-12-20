// Buscador de excursiones: qué minerales puede haber cerca de un punto de España.
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { BUSCABLES, MUSEO, VISITAS } from '../data/lugares.js';
import { porId } from '../data/minerales.js';
import { rocasCerca, espaciosProtegidos, terrenos, buscarPueblo, situarPueblo, CAPAS } from '../logica/igme.js';
import { inferirPorRocas, valorar, distanciaKm } from '../logica/inferir.js';
import { gema } from '../three/formas.js';
import { periodoDe } from '../data/tiempo.js';
import { h, sonar, chispa, chispaLuego, logro } from '../ui/ayudantes.js';

const RADIO_ROCA = 4, RADIO_MINAS = 12, RADIO_MUSEO = 15, RADIO_BUSCAR = 90;
const NIVELES = { 3: ['⭐⭐⭐', 'Muy buena pista'], 2: ['⭐⭐', 'Buena pista'], 1: ['⭐', 'Puede que sí'] };

// El inventario escribe "Molar, El": lo ponemos como se dice, "El Molar".
const nombrePueblo = (n) => n.replace(/^(.+), (El|La|Los|Las|Els|Les|Es|Sa|Ses|Son|O|A|Os|As|L')$/, (_, a, b) => (b.endsWith("'") ? b + a : b + ' ' + a));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const dibujo = (id) => {
  const b = BUSCABLES[id], m = porId[b.app];
  return m ? `<span style="--c:${b.c}">${gema(m)}</span>` : `<i class="gota" style="background:${b.c}"></i>`;
};

let datos = null;
/** Inventarios del IGME resumidos por municipio (se cargan una sola vez). */
const cargarDatos = () =>
  (datos ??= Promise.all(['municipios', 'lig'].map((n) => fetch(`${import.meta.env.BASE_URL}datos/${n}.json`).then((r) => { if (!r.ok) throw new Error(n); return r.json(); })))
    .then(([m, l]) => ({
      municipios: m.municipios.map(([nombre, p, x, y, min]) => ({ nombre: nombrePueblo(nombre), provincia: m.provincias[p], punto: [x, y], minerales: min })),
      lig: l.map(([codigo, nombre, x, y]) => ({ codigo, nombre, punto: [x, y] })),
    }))
    .catch((e) => { datos = null; throw e; }));

/** Capa de ArcGIS por teselas, para pintar mapas del IGME o de la AEMA. */
const CapaArcgis = L.TileLayer.extend({
  getTileUrl(c) {
    const n = this.getTileSize(), a = c.scaleBy(n), crs = this._map.options.crs;
    const p = crs.project(this._map.unproject(a, c.z)), q = crs.project(this._map.unproject(a.add(n), c.z));
    return `${this._url}/export?` + new URLSearchParams({ bbox: [p.x, q.y, q.x, p.y].join(), bboxSR: 3857, imageSR: 3857, size: '256,256', format: 'png32', transparent: true, layers: this.options.capas, f: 'image' });
  },
});

export default function pantallaExcursiones(raiz) {
  const opciones = Object.entries(BUSCABLES).sort((a, b) => a[1].nombre.localeCompare(b[1].nombre, 'es'));
  const p = h(`
    <section class="pantalla excursiones">
      <h1 class="titulo-neon">Excursiones de minerales</h1>
      <p class="subtitulo">Toca el mapa de España y descubre qué minerales puede haber por allí.</p>
      <div class="buscadores">
        <form class="busca-pueblo" role="search"><label>🏘️ Cerca de <input type="search" placeholder="Escribe un pueblo…" autocomplete="off" aria-label="Pueblo"></label><button class="boton peq">Buscar</button><div class="sugerencias"></div></form>
        <button class="boton peq" data-a="aqui">📍 Donde estoy</button>
        <label>💎 Quiero encontrar <select aria-label="Mineral que quiero encontrar"><option value="">cualquier mineral</option>${opciones.map(([id, b]) => `<option value="${id}">${b.nombre}</option>`).join('')}</select></label>
      </div>
      <div class="excursion-cuerpo">
        <div>
          <div class="mapa-es" aria-label="Mapa de España"></div>
          <div class="capas capas-mapa">
            <label><input type="checkbox" data-capa="geologia"> 🎨 Colores de las rocas</label>
            <label><input type="checkbox" data-capa="protegidos"> 🛡️ Zonas protegidas</label>
          </div>
          <p class="nota">⭐ Sitios con visita · 🟣 Hallazgos guardados en museos. Las marcas señalan el pueblo, no el punto exacto.</p>
        </div>
        <div class="panel-excursion" aria-live="polite"></div>
      </div>
      <details class="normas" open>
        <summary>🧭 Las reglas del buen buscador</summary>
        <ul>
          <li><b>Siempre con un adulto.</b> Agua, gorra, botas y gafas si usas martillo.</li>
          <li><b>Nunca entres en minas, pozos ni canteras,</b> aunque parezcan abandonadas. Se hunden y tienen gases.</li>
          <li><b>En los espacios naturales protegidos no se coge nada.</b> Lo prohíbe la ley (Ley 42/2007), salvo con permiso. Haz fotos.</li>
          <li><b>Fuera de ellos, pide permiso al dueño del terreno</b> y mira las normas de tu comunidad.</li>
          <li><b>Los fósiles no se cogen:</b> son patrimonio de todos. Si ves uno importante, avisa a un museo.</li>
          <li>Coge solo una o dos piedras sueltas, sin romper la roca, y apunta dónde estaban.</li>
        </ul>
      </details>
      <p class="curiosidad">🎒 <b>¿Primera vez?</b> Ve con expertos: el <a href="https://geolodia.es" target="_blank" rel="noopener">Geolodía</a> organiza cada primavera excursiones gratis con geólogos en todas las provincias.</p>
      <p class="nota">Datos: © Instituto Geológico y Minero de España (IGME-CSIC): MAGNA 50, Litoestratigráfico 200, BDMIN e IELIG. Mapa base: © Instituto Geográfico Nacional, CC BY 4.0. Espacios protegidos: Agencia Europea de Medio Ambiente. Las predicciones son de esta app, no del IGME. Tu posición no se guarda: solo se usa para preguntar qué rocas hay en esa zona.</p>
    </section>`);
  raiz.append(p);
  const panel = p.querySelector('.panel-excursion'), elegido = p.querySelector('select');

  // ---------- Mapa ----------
  const mapa = L.map(p.querySelector('.mapa-es'), { minZoom: 5, maxZoom: 15, maxBounds: [[25, -21], [46, 7]], zoomControl: true }).setView([40.1, -3.7], 6);
  mapa.attributionControl.setPrefix('');
  // Durante el vuelo Leaflet infla las marcas: las escondemos hasta llegar.
  const volando = (si) => () => mapa.getContainer().classList.toggle('volando', si);
  mapa.on('zoomstart', volando(true)).on('zoomend', volando(false));
  L.tileLayer(CAPAS.base, { attribution: '© IGN · © IGME-CSIC', maxZoom: 15 }).addTo(mapa);
  const extra = {
    geologia: new CapaArcgis(CAPAS.geologia.url, { capas: CAPAS.geologia.capas, opacity: 0.55 }),
    protegidos: new CapaArcgis(CAPAS.protegidos.url, { capas: CAPAS.protegidos.capas, opacity: 0.6 }),
  };
  p.querySelectorAll('[data-capa]').forEach((c) => (c.onchange = () => { sonar.toque(); c.checked ? extra[c.dataset.capa].addTo(mapa) : extra[c.dataset.capa].remove(); }));
  const icono = (html, clase) => L.divIcon({ html, className: 'marca ' + clase, iconSize: [30, 30] });
  for (const v of VISITAS) L.marker([v.punto[1], v.punto[0]], { icon: icono('⭐', 'visita'), title: v.nombre, zIndexOffset: 500 }).addTo(mapa).on('click', () => verVisita(v));
  const pueblos = new Map();
  for (const m of MUSEO) (pueblos.get(m.municipio) || pueblos.set(m.municipio, { punto: m.punto, lista: [] }).get(m.municipio)).lista.push(m);
  for (const [nombre, { punto }] of pueblos) L.circleMarker([punto[1], punto[0]], { radius: 6, color: '#fff', weight: 1.5, fillColor: '#a05fc9', fillOpacity: 0.95 }).bindTooltip(nombre).addTo(mapa).on('click', (e) => { L.DomEvent.stopPropagation(e); analizar(punto, nombre); });
  const dibujos = L.layerGroup().addTo(mapa);
  mapa.on('click', (e) => analizar([e.latlng.lng, e.latlng.lat]));

  let turno = 0, centro = null;
  const ocupado = (texto) => (panel.innerHTML = `<div class="cargando"><span class="pico">⛏️</span><p>${texto}</p></div>`);
  const bienvenida = () => (panel.innerHTML = `
    <h2>¿Por dónde empezamos?</h2>
    <p>Busca tu pueblo o toca el mapa. Miraré el mapa geológico y te diré qué minerales encajan y <b>por qué</b>.</p>
    <p class="curiosidad">💡 Por ejemplo: al sureste de Madrid hubo lagos salados hace 15 millones de años. Dejaron yesos… ¡y en Villalbilla han salido rosas de yeso!</p>
    <div class="capas">${[['Villalbilla (Madrid)', 'Villalbilla'], ['Molina de Aragón', 'Molina de Aragón'], ['El Berrueco', 'El Berrueco']].map(([t, n]) => `<button class="boton peq" data-ej="${n}">${t}</button>`).join('')}</div>`);
  panel.addEventListener('click', (e) => {
    const ej = e.target.closest('[data-ej]'), ir = e.target.closest('[data-ir]');
    if (ej) analizar(pueblos.get(ej.dataset.ej).punto, ej.dataset.ej);
    if (ir) { const [x, y, ...n] = ir.dataset.ir.split('|'); elegido.value = ''; analizar([+x, +y], n.join('|')); }
  });

  // ---------- ¿Qué hay aquí? ----------
  async function analizar(punto, nombre = '') {
    const mio = ++turno;
    centro = punto;
    sonar.abrir();
    elegido.value = '';
    dibujos.clearLayers();
    L.circle([punto[1], punto[0]], { radius: RADIO_ROCA * 1000, color: '#d754c9', weight: 3, fillOpacity: 0.08 }).addTo(dibujos);
    mapa.flyTo([punto[1], punto[0]], Math.max(mapa.getZoom(), 11), { duration: 0.8 });
    ocupado('Preguntando al mapa geológico…');
    const [rocas, protegido, inv] = await Promise.allSettled([rocasCerca(punto, RADIO_ROCA), espaciosProtegidos(punto), cargarDatos()]);
    if (mio !== turno || !p.isConnected) return;
    const geo = rocas.status === 'fulfilled' ? rocas.value : null;
    const minas = {}, museo = {};
    const inventario = inv.status === 'fulfilled' ? inv.value : { municipios: [], lig: [] };
    for (const m of inventario.municipios) {
      const d = distanciaKm(punto, m.punto);
      if (d > RADIO_MINAS) continue;
      for (const [k, n] of Object.entries(m.minerales)) {
        if (!BUSCABLES[k]) continue;
        const x = (minas[k] ??= { n: 0, cerca: m.nombre, d });
        x.n += n;
        if (d < x.d) { x.d = d; x.cerca = m.nombre; }
      }
    }
    for (const m of MUSEO) {
      const d = distanciaKm(punto, m.punto);
      if (d <= RADIO_MUSEO && (!museo[m.mineral] || d < museo[m.mineral].d)) museo[m.mineral] = { ...m, d };
    }
    if (!geo && !inventario.municipios.length) {
      panel.innerHTML = '<h2>No hay conexión</h2><p>No he podido preguntar al mapa geológico. Comprueba internet y vuelve a tocar el mapa.</p>';
      return;
    }
    const lista = valorar({ rocas: geo ? inferirPorRocas(geo.unidades) : {}, minas, museo });
    const zonas = protegido.status === 'fulfilled' ? protegido.value : null;
    const ligs = inventario.lig.map((l) => ({ ...l, d: distanciaKm(punto, l.punto) })).filter((l) => l.d < 25).sort((a, b) => a.d - b.d).slice(0, 4);
    const visitas = VISITAS.map((v) => ({ ...v, d: distanciaKm(punto, v.punto) })).filter((v) => v.d < 60).sort((a, b) => a.d - b.d);
    panel.innerHTML = `
      <h2>${nombre ? `Cerca de ${esc(nombre)}` : 'En esta zona'}</h2>
      ${geo && !geo.unidades.length ? '' : avisoProtegido(zonas)}
      ${geo ? '' : '<p class="aviso">⚠️ El mapa geológico no responde ahora mismo. Esto sale solo de minas y museos.</p>'}
      ${geo && !geo.unidades.length ? '<p>Aquí no hay rocas en el mapa. ¿Has tocado el mar? 🌊</p>' : ''}
      ${geo?.edades.length ? `<p class="nota">🕰️ Edad de las rocas: ${[...new Map(geo.edades.map((e) => [periodoDe(e)?.id || e, periodoDe(e)])).entries()].map(([k, x]) => (x ? `<a class="chip enlace" style="--c:${x.c}" href="#tiempo-${x.id}">${x.nombre}</a>` : `<span class="chip">${esc(k)}</span>`)).join(' ')}</p>` : ''}
      <div class="hallazgos">${lista.map(ficha).join('') || (geo?.unidades.length ? '<p>No tengo pistas de minerales vistosos aquí. ¡Prueba un poco más lejos!</p>' : '')}</div>
      ${visitas.length ? `<h3>⭐ Sitios para visitar</h3>${visitas.map((v) => `<p><a href="${v.web}" target="_blank" rel="noopener"><b>${v.nombre}</b></a> (a ${Math.round(v.d)} km). ${v.texto}</p>`).join('')}` : ''}
      ${ligs.length ? `<h3>📸 Para mirar sin coger nada</h3><p class="nota">Lugares de interés geológico: son un tesoro de todos.</p><ul class="datos">${ligs.map((l) => `<li><a href="https://info.igme.es/ielig/LIGInfo.aspx?codigo=${encodeURIComponent(l.codigo)}" target="_blank" rel="noopener">${esc(l.nombre)}</a> (${Math.round(l.d)} km)</li>`).join('')}</ul>` : ''}
      <p class="nota">Que una pista sea buena no significa que lo encuentres a la primera. ¡Los geólogos también vuelven con los bolsillos vacíos!</p>`;
    if (lista.length) {
      const nuevo = logro('excursion-primera', 2);
      chispa(`Aquí la mejor pista es: ${BUSCABLES[lista[0].mineral].nombre.toLowerCase()}.` + (nuevo ? ' ¡2 gemas por tu primera exploración!' : ''), { duracion: 4500 });
    }
  }

  const avisoProtegido = (z) =>
    z === null ? '<p class="aviso">🛡️ No he podido comprobar si es zona protegida. Pregunta en el ayuntamiento antes de coger nada.</p>'
      : z.length ? `<p class="aviso rojo">🛡️ <b>Zona protegida: ${z.map(esc).join(' · ')}.</b> Aquí no se puede coger ninguna piedra. ¡Mira y haz fotos!</p>`
        : '<p class="aviso verde">🛡️ El punto que has tocado no aparece como espacio protegido, pero puede haber alguno muy cerca. Compruébalo siempre y pide permiso al dueño.</p>';

  function ficha({ mineral, nivel, roca, mina, museo: ej }) {
    const b = BUSCABLES[mineral], [estrellas, texto] = NIVELES[nivel];
    return `<details class="hallazgo" style="--c:${b.c}">
      <summary>${dibujo(mineral)}<b>${b.nombre}</b><span class="nivel" title="${texto}" aria-label="${texto}">${estrellas}</span></summary>
      ${ej ? `<p>🏛️ <b>Hallado en ${esc(ej.municipio)}</b> (a ${Math.round(ej.d)} km): ${esc(ej.detalle)}. ${ej.sitio === 'mina' ? 'Salió de una mina o cantera: <b>no se puede entrar</b>.' : ''} <small>Fuente: ${ej.fuente}</small></p>` : ''}
      ${mina ? `<p>⛏️ El IGME tiene apuntad${mina.n === 1 ? 'a 1 mina, cantera o indicio' : `as ${mina.n} minas, canteras o indicios`} cerca. La zona más próxima: ${esc(mina.cerca)}.</p>` : ''}
      ${roca ? `<p>🪨 ${roca.razon}<br><small>El mapa dice: «${esc(roca.roca.toLowerCase().slice(0, 130))}»</small></p>` : ''}
      <p>👀 <b>Cómo reconocerlo:</b> ${b.pista}</p>
      ${b.cuidado ? `<p class="aviso rojo">☠️ ${b.cuidado}</p>` : ''}
      ${porId[b.app] ? `<a class="boton peq" href="#mineral-${b.app}">Ver sus átomos</a>` : ''}
    </details>`;
  }

  function verVisita(v) {
    ++turno;
    panel.innerHTML = `<h2>⭐ ${v.nombre}</h2><p>${v.texto}</p><p class="nota">📍 ${v.lugar}. Mira horarios, precios y edades en su web antes de ir.</p>
      <div class="capas"><a class="boton peq" href="${v.web}" target="_blank" rel="noopener">🌐 Abrir su web</a><button class="boton peq" data-ir="${v.punto.join('|')}|${esc(v.lugar)}">🔍 ¿Qué rocas hay allí?</button></div>`;
    sonar.toque();
  }

  // ---------- Quiero encontrar… ----------
  elegido.onchange = async () => {
    const id = elegido.value;
    sonar.toque();
    dibujos.clearLayers();
    if (!id) { ++turno; bienvenida(); return; }
    const mio = ++turno, b = BUSCABLES[id];
    const desde = centro || [mapa.getCenter().lng, mapa.getCenter().lat], toda = !centro;
    ocupado(`Buscando ${b.nombre.toLowerCase()}…`);
    const inv = await cargarDatos().catch(() => ({ municipios: [], lig: [] }));
    if (mio !== turno || !p.isConnected) return;
    const sitios = new Map();
    for (const m of MUSEO) if (m.mineral === id) sitios.set(m.municipio, { nombre: m.municipio, provincia: m.provincia, punto: m.punto, museo: m, n: 0 });
    for (const m of inv.municipios) if (m.minerales[id]) {
      const s = sitios.get(m.nombre) || { nombre: m.nombre, provincia: m.provincia, punto: m.punto, n: 0 };
      s.n = m.minerales[id];
      sitios.set(m.nombre, s);
    }
    const todos = [...sitios.values()].map((s) => ({ ...s, d: distanciaKm(desde, s.punto) }));
    const orden = (x, y) => !!y.museo - !!x.museo || (toda ? y.n - x.n : x.d - y.d);
    let lista = todos.filter((s) => toda || s.d <= RADIO_BUSCAR).sort(orden).slice(0, 12);
    // Si hay pocos cerca, completamos con los más próximos aunque estén lejos.
    const pocos = !toda && lista.length < 5;
    if (pocos) lista = todos.sort((x, y) => x.d - y.d).slice(0, 6);
    for (const s of lista) L.circleMarker([s.punto[1], s.punto[0]], { radius: 10, color: '#fff', weight: 2, fillColor: b.c, fillOpacity: 0.95 }).bindTooltip(esc(s.nombre)).addTo(dibujos).on('click', (e) => { L.DomEvent.stopPropagation(e); analizar(s.punto, s.nombre); });
    if (lista.length) mapa.flyToBounds(L.latLngBounds(lista.map((s) => [s.punto[1], s.punto[0]])).pad(0.15), { maxZoom: 10, duration: 0.8 });
    panel.innerHTML = `
      <h2>${dibujo(id)} ${b.nombre}</h2>
      <p>👀 ${b.pista}</p>
      ${b.cuidado ? `<p class="aviso rojo">☠️ ${b.cuidado}</p>` : ''}
      <h3>${toda ? 'Los mejores sitios de España' : pocos ? 'Los sitios más cercanos' : `A menos de ${RADIO_BUSCAR} km`}</h3>
      ${lista.map((s) => `<button class="sitio" data-ir="${s.punto.join('|')}|${esc(s.nombre)}"><b>${esc(s.nombre)}</b> <small>${esc(s.provincia)}${toda ? '' : ` · ${Math.round(s.d)} km`}</small><span>${s.museo ? `🏛️ ${esc(s.museo.detalle)}` : `⛏️ ${s.n} ${s.n === 1 ? 'mina, cantera o indicio' : 'minas, canteras o indicios'}`}</span></button>`).join('') || `<p>No tengo sitios apuntados. ${b.terreno ? 'Pero mira el mapa: los terrenos coloreados son los que encajan.' : ''}</p>`}
      ${b.terreno ? '<p class="nota terreno">🎨 Coloreando los terrenos donde podría aparecer…</p>' : ''}`;
    if (!b.terreno) return;
    // Los terrenos que encajan, pintados desde el mapa litoestratigráfico del IGME.
    const c = centro || lista[0]?.punto || desde, dx = 0.75, dy = 0.55, nota = panel.querySelector('.terreno');
    try {
      const caja = (k) => [c[0] - dx * k, c[1] - dy * k, c[0] + dx * k, c[1] + dy * k];
      let g = await terrenos(b.terreno, caja(1));
      if (!g.features.length && mio === turno) g = await terrenos(b.terreno, caja(2.5));
      if (mio !== turno || !p.isConnected) return;
      const capa = L.geoJSON(g, { interactive: false, style: { color: b.c, weight: 1, fillColor: b.c, fillOpacity: 0.4 } }).addTo(dibujos).bringToBack();
      if (g.features.length) mapa.flyToBounds(capa.getBounds().pad(0.05), { duration: 0.8 });
      nota.textContent = g.features.length ? '🎨 En el mapa, coloreados, los terrenos donde podría aparecer alrededor de ' + (centro ? 'tu zona.' : 'el primer sitio de la lista.') : '🎨 El mapa no marca terrenos de ese tipo por aquí.';
    } catch {
      if (mio === turno) nota.textContent = '🎨 No he podido colorear los terrenos: el mapa del IGME no responde.';
    }
  };

  // ---------- Buscar un pueblo ----------
  const form = p.querySelector('form'), sugerencias = p.querySelector('.sugerencias');
  form.onsubmit = async (e) => {
    e.preventDefault();
    const texto = form.querySelector('input').value.trim();
    if (texto.length < 2) return;
    sugerencias.innerHTML = '<p class="nota">Buscando…</p>';
    try {
      const r = await buscarPueblo(texto);
      sugerencias.innerHTML = r.length ? '' : '<p class="nota">No encuentro ese pueblo. Prueba a tocar el mapa.</p>';
      for (const x of r) {
        const b = h('<button type="button" class="chip"></button>');
        b.textContent = x.address;
        b.onclick = async () => {
          try { const q = await situarPueblo(x); sugerencias.innerHTML = ''; analizar(q, x.address.split(',')[0]); } catch { sugerencias.innerHTML = '<p class="nota">No sé dónde está. Prueba a tocar el mapa.</p>'; }
        };
        sugerencias.append(b);
      }
    } catch {
      sugerencias.innerHTML = '<p class="nota">El buscador de pueblos no responde. Toca el mapa.</p>';
    }
  };
  p.querySelector('[data-a=aqui]').onclick = () => {
    sonar.toque();
    if (!navigator.geolocation) { chispa('Este aparato no sabe dónde está. ¡Toca el mapa!'); return; }
    navigator.geolocation.getCurrentPosition((q) => p.isConnected && analizar([q.coords.longitude, q.coords.latitude]), () => chispa('No tengo permiso para saber dónde estás. ¡Toca el mapa!'), { timeout: 10000, maximumAge: 600000 });
  };

  bienvenida();
  cargarDatos().catch(() => {});
  chispaLuego(500, '¡Nos vamos de excursión! Busca tu pueblo o toca el mapa. Y recuerda: siempre con un adulto.');
  return () => { ++turno; mapa.remove(); };
}
