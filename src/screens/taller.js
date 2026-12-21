// Pestañas nuevas del taller: formas y caras, simetría, cristalizador libre y experimentos en casa.
import * as THREE from 'three';
import { HABITOS, FORMAS_SIMETRIA, COLOR_ORDEN, SUSTANCIAS, COLORANTES, VELOCIDADES, CONCENTRACIONES, EXPERIMENTOS } from '../data/taller.js';
import { FAMILIAS, familiasDe, planosHabito, contarCaras, geometriaHabito, ejesDe, espejosDe, vidrio, cristalDe } from '../three/cristal3d.js';
import { formaDe, cubo, prisma } from '../three/formas.js';
import { porId } from '../data/minerales.js';
import { gema } from '../three/formas.js';
import { selector } from '../ui/piezas.js';
import { h, sonar, chispa, confeti, logro, estado, ajustar, plural } from '../ui/ayudantes.js';

const enlaceMineral = (id) => {
  const m = porId[id];
  return m ? `<a class="chip enlace" style="--c:${m.color}" href="#mineral-${m.id}">${gema(m)} ${m.nombre}</a>` : '';
};

// ======================================================================
// Formas y caras
// ======================================================================
export function verFormas(visor, mandos, info, cual) {
  let sistema = 'cubico', valores = {}, inclinacion = 52, habito = null;
  const g = new THREE.Group();
  const mat = vidrio('#ffffff', { vertexColors: true, paso: 0.15, brillo: 0.1 });
  const malla = new THREE.Mesh(new THREE.BufferGeometry(), mat);
  const aristas = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.6 }));
  g.add(malla, aristas);

  const deslizadores = h('<div class="familias"></div>');
  const inclinar = h('<label class="deslizador">📐 Inclinación de la punta <input type="range" min="20" max="80" step="1"></label>');
  const cuenta = h('<div class="cuenta-caras"></div>');

  function dibujar() {
    if (!Object.values(valores).some((x) => x > 0)) valores[familiasDe(sistema)[0]] = 1;
    const planos = planosHabito(sistema, valores, inclinacion);
    const geo = geometriaHabito(planos);
    malla.geometry.dispose(); aristas.geometry.dispose();
    malla.geometry = geo;
    aristas.geometry = new THREE.EdgesGeometry(geo, 4);
    const n = contarCaras(planos);
    const vistas = Object.entries(n).filter(([f]) => f !== 'abierta');
    const total = vistas.reduce((s, [, k]) => s + k, 0);
    const nombre = vistas.length === 1 ? FAMILIAS[vistas[0][0]].nombre
      : vistas.length === 2 && n.cubo && n.octaedro ? 'Cubooctaedro'
      : `Mezcla de ${vistas.length} formas`;
    cuenta.innerHTML = `<h3>${nombre}: ${total} caras</h3>
      <div class="capas">${vistas.map(([f, k]) => `<span class="chip" style="--c:${FAMILIAS[f].color}"><i class="punto-color" style="background:${FAMILIAS[f].color}"></i>${k} de ${FAMILIAS[f].nombre.toLowerCase()}</span>`).join('')}</div>
      ${n.abierta ? '<p class="nota">⚠️ Con estas caras la forma queda abierta por arriba y abajo. Las caras grises son de mentira: ¡añade tapas o un romboedro!</p>' : ''}`;
    inclinar.hidden = !(valores.romboedro > 0 || valores.romboedroZ > 0);
  }

  function ponerSistema(s) {
    sistema = s;
    deslizadores.innerHTML = '';
    for (const id of familiasDe(s)) {
      const f = FAMILIAS[id];
      const d = h(`<label class="deslizador familia" style="--c:${f.color}"><span><i class="punto-color" style="background:${f.color}"></i>${f.nombre} <small>${f.miller}</small></span>
        <input type="range" min="0" max="1" step="0.02" value="${valores[id] || 0}" data-f="${id}"></label>`);
      d.querySelector('input').oninput = (e) => { valores[id] = +e.target.value; habito = null; marcarHabito(); dibujar(); };
      deslizadores.append(d);
    }
  }
  const marcarHabito = () => filaHabitos.querySelectorAll('.chip').forEach((b) => b.classList.toggle('activo', b.dataset.id === habito));

  function elegirHabito(id) {
    const x = HABITOS.find((y) => y.id === id);
    habito = id;
    valores = { ...x.valores };
    inclinacion = x.inclinacion || 52;
    inclinar.querySelector('input').value = inclinacion;
    if (x.sistema !== sistema) { ponerSistema(x.sistema); sistemas.empezarCon(x.sistema); }
    deslizadores.querySelectorAll('input').forEach((i) => (i.value = valores[i.dataset.f] || 0));
    marcarHabito();
    dibujar();
    info.innerHTML = `<h2>${x.nombre}</h2><p>${x.texto}</p><div class="capas">${enlaceMineral(x.mineral)}</div>
      <h3>¿Cómo funciona?</h3>
      <p>Cada barra es un tipo de cara. Cuanto más la subes, más se acerca esa cara al centro y más grande se ve. Las caras que se quedan lejos ¡desaparecen!</p>
      <p class="curiosidad">💡 Un mismo mineral puede tener formas distintas según cómo crece. Lo que no cambia es el ángulo entre sus caras: eso lo descubrió Nicolás Steno en 1669.</p>
      <p class="nota">🎓 Para mayores: los números entre llaves son los índices de Miller de cada forma.</p>`;
  }
  inclinar.querySelector('input').oninput = (e) => { inclinacion = +e.target.value; dibujar(); };

  const sistemas = selector([{ id: 'cubico', texto: '🎲 Cúbico', color: '#54c1d7' }, { id: 'hexagonal', texto: '⬡ Hexagonal y trigonal', color: '#e1ce81' }], 'cubico', (s) => {
    if (s === sistema && deslizadores.childElementCount) return;
    valores = {};
    habito = null;
    ponerSistema(s);
    marcarHabito();
    dibujar();
  });
  sistemas.empezarCon = (s) => sistemas.querySelectorAll('.chip').forEach((b, i) => b.classList.toggle('activo', ['cubico', 'hexagonal'][i] === s));
  const filaHabitos = h('<div class="fila-opciones habitos"><span class="rotulo">Minerales de verdad:</span></div>');
  for (const x of HABITOS) {
    const b = h(`<button class="chip" data-id="${x.id}" style="--c:${porId[x.mineral]?.color || '#a9b8e8'}">${x.nombre}</button>`);
    b.onclick = () => { sonar.toque(); elegirHabito(x.id); };
    filaHabitos.append(b);
  }
  visor.limpiar();
  visor.grupo.add(g);
  visor.camara.position.set(2.2, 1.6, 4.2);
  visor.encuadrar(1.55);
  mandos.append(sistemas, deslizadores, inclinar, cuenta, filaHabitos);
  ponerSistema('cubico');
  sistemas.empezarCon('cubico');
  elegirHabito(HABITOS.some((x) => x.id === cual) ? cual : 'galena');
}

// ======================================================================
// Simetría
// ======================================================================
// Tres pentágonos alrededor de un punto: 3 × 108° = 324°, y quedan 36° de hueco.
const pentagono = (a0, lado) => {
  const p = [[0, 0]];
  for (let k = 0; k < 4; k++) {
    const a = ((a0 + k * 72) * Math.PI) / 180, [x, y] = p[p.length - 1];
    p.push([x + lado * Math.cos(a), y + lado * Math.sin(a)]);
  }
  return p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
};
const hexagono = (x, y, r) => Array.from({ length: 6 }, (_, k) => `${(x + r * Math.cos((k * Math.PI) / 3)).toFixed(1)},${(y + r * Math.sin((k * Math.PI) / 3)).toFixed(1)}`).join(' ');
const SVG_CINCO = `<svg viewBox="0 0 320 140" class="svg-cinco" role="img" aria-label="Hexágonos que encajan y pentágonos que dejan un hueco">
  <g fill="#e1ce8133" stroke="#e1ce81" stroke-width="2">${[[60, 60], [90, 77.3], [60, 94.6], [30, 77.3], [90, 42.7], [30, 42.7], [60, 25.4]].map(([x, y]) => `<polygon points="${hexagono(x, y, 20)}"/>`).join('')}</g>
  <text x="60" y="134" fill="#a9b3d6" font-size="12" text-anchor="middle">Hexágonos: encajan ✔</text>
  <g transform="translate(232 66)">
    <path d="M0 0 L${(44 * Math.cos((324 * Math.PI) / 180)).toFixed(1)} ${(44 * Math.sin((324 * Math.PI) / 180)).toFixed(1)} A44 44 0 0 1 44 0 Z" fill="#e0607a99"/>
    <g fill="#df77bb33" stroke="#df77bb" stroke-width="2">${[0, 108, 216].map((a) => `<polygon points="${pentagono(a, 34)}"/>`).join('')}</g>
  </g>
  <text x="232" y="134" fill="#a9b3d6" font-size="12" text-anchor="middle">Pentágonos: queda un hueco ✘</text>
</svg>`;

export function verSimetria(visor, mandos, info, cual) {
  let forma, ejes, encontrados, girando = false, verEspejos = false;
  const pieza = new THREE.Group(), varillas = new THREE.Group(), espejos = new THREE.Group();
  const marcador = h('<p class="nota cuenta-bloques"></p>');
  const bEspejos = h('<button class="boton peq">🪞 Ver los espejos</button>');
  const pregunta = h('<div class="pregunta-eje"></div>');

  function construir(id) {
    forma = FORMAS_SIMETRIA.find((x) => x.id === id);
    visor.limpiar();
    pieza.clear(); varillas.clear(); espejos.clear();
    const geo = geometriaHabito(planosHabito(forma.sistema, forma.valores, forma.inclinacion || 52));
    pieza.add(cristalDe(geo, vidrio('#7f9cf0', { paso: 0.2, brillo: 0.06, opacity: 0.88, transparent: true })));
    ejes = ejesDe(geo);
    encontrados = new Set((estado.ejesVistos?.[id]) || []);
    ejes.forEach((e, i) => {
      const v = new THREE.Group();
      const varilla = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.9, 10), new THREE.MeshBasicMaterial({ color: '#8a93ad' }));
      const toque = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 2.9, 8), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
      toque.userData = { tocable: true, tipo: 'eje', i };
      v.add(varilla, toque);
      for (const s of [1, -1]) {
        const marca = e.n === 2
          ? new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8).scale(1.6, 0.5, 0.7), new THREE.MeshBasicMaterial({ color: '#8a93ad' }))
          : new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.05, e.n), new THREE.MeshBasicMaterial({ color: '#8a93ad' }));
        marca.position.y = s * 1.45;
        v.add(marca);
      }
      v.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), e.dir);
      v.userData.i = i;
      varillas.add(v);
    });
    espejosDe(geo).forEach((n) => {
      const p = new THREE.Mesh(new THREE.CircleGeometry(1.25, 48), new THREE.MeshBasicMaterial({ color: '#93c9e6', transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false }));
      p.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
      espejos.add(p);
    });
    espejos.visible = verEspejos;
    visor.grupo.add(pieza, varillas, espejos);
    visor.camara.position.set(2.6, 1.8, 4);
    visor.encuadrar(1.7);
    visor.autoGiro = true;
    pintarVarillas();
    pregunta.innerHTML = '<p>👆 Toca una de las varillas grises: es un eje. ¿Cuántas veces vuelve el cristal a quedar igual si lo giras una vuelta entera alrededor de él?</p>';
    const resumen = {};
    ejes.forEach((e) => (resumen[e.n] = (resumen[e.n] || 0) + 1));
    info.innerHTML = `<h2>Simetría: ${forma.nombre}</h2>
      <p>Algo tiene simetría si al girarlo o mirarlo en un espejo se queda igual. Los cristales son muy simétricos porque sus átomos están ordenados.</p>
      <div class="capas"><span class="chip" style="--c:#a9b8e8">💎 ${forma.mineral}</span></div>
      <h3>Leyenda de los ejes</h3>
      <div class="capas">${[2, 3, 4, 6].map((n) => `<span class="chip" style="--c:${COLOR_ORDEN[n]}">Eje de ${n}: se repite ${n} veces</span>`).join('')}</div>
      <p class="nota">Los ejes de ${forma.nombre.toLowerCase()} son: ${Object.entries(resumen).sort((a, b) => b[0] - a[0]).map(([n, k]) => `${k} de orden ${n}`).join(', ')}. ¡Encuéntralos!</p>
      <h3>¿Por qué nunca hay ejes de 5?</h3>
      <p>Un cristal es una caja que se repite sin dejar huecos. Los hexágonos, los cuadrados y los triángulos encajan. Los pentágonos no: siempre queda un hueco. Por eso ningún cristal tiene un eje de 5.</p>
      ${SVG_CINCO}`;
  }

  function pintarVarillas(elegido = -1) {
    varillas.children.forEach((v) => {
      const i = v.userData.i, color = encontrados.has(i) ? COLOR_ORDEN[ejes[i].n] : i === elegido ? '#ffffff' : '#8a93ad';
      v.children.forEach((c, k) => k !== 1 && c.material.color.set(color));
    });
    marcador.textContent = `🔎 Ejes encontrados: ${encontrados.size} de ${ejes.length}`;
  }

  function girar(i) {
    const e = ejes[i], pasos = e.n;
    girando = true;
    visor.autoGiro = false;
    let paso = 0, t = 0;
    const desde = new THREE.Quaternion();
    const f = (dt) => {
      t += dt;
      if (t < 0.6) {
        const q = new THREE.Quaternion().setFromAxisAngle(e.dir, ((2 * Math.PI) / pasos) * (1 - (1 - t / 0.6) ** 3));
        pieza.quaternion.copy(desde).premultiply(q);
      } else if (t > 0.95) {
        paso++;
        t = 0;
        desde.copy(pieza.quaternion);
        pregunta.querySelector('.contador-giro').textContent = `${paso} de ${pasos}`;
        if (paso >= pasos) {
          visor.actualizadores.splice(visor.actualizadores.indexOf(f), 1);
          pieza.quaternion.identity();
          girando = false;
          visor.autoGiro = true;
        } else sonar.pop();
      }
    };
    visor.actualizadores.push(f);
  }

  visor.alTocar = (d) => {
    if (d.tipo !== 'eje' || girando) return;
    const i = d.i;
    sonar.pop();
    pintarVarillas(i);
    pregunta.innerHTML = `<p><b>¿Cuántas veces queda igual en una vuelta?</b></p>
      <div class="capas">${[2, 3, 4, 6].map((n) => `<button class="boton peq" data-n="${n}" style="--c:${COLOR_ORDEN[n]}">${n}</button>`).join('')}</div>
      <p class="nota contador-giro"></p>`;
    pregunta.querySelectorAll('[data-n]').forEach((b) => (b.onclick = () => {
      if (girando) return;
      const bien = +b.dataset.n === ejes[i].n;
      if (bien) {
        sonar.bien();
        const nuevo = !encontrados.has(i);
        encontrados.add(i);
        ajustar('ejesVistos', { ...(estado.ejesVistos || {}), [forma.id]: [...encontrados] });
        pintarVarillas();
        if (nuevo && encontrados.size === ejes.length) {
          confeti();
          const premio = logro('simetria-' + forma.id, 2);
          chispa(`¡Has encontrado todos los ejes del ${forma.nombre.toLowerCase()}!${premio ? ' ¡2 gemas!' : ''}`);
        } else chispa(`¡Sí! Es un eje de ${ejes[i].n}. Mira cómo se repite.`);
      } else {
        sonar.mal();
        chispa(`Mmm, no. Mira el giro y cuenta cuántas veces queda igual.`);
      }
      girar(i);
    }));
  };

  bEspejos.onclick = () => {
    verEspejos = !verEspejos;
    espejos.visible = verEspejos;
    bEspejos.textContent = verEspejos ? '🪞 Ocultar los espejos' : '🪞 Ver los espejos';
    sonar.toque();
    if (verEspejos) chispa(`Tiene ${espejos.children.length} ${espejos.children.length === 1 ? 'espejo' : 'espejos'}: si cortas el cristal por uno, una mitad es el reflejo de la otra.`);
  };
  if (import.meta.env.DEV) window.__simetria = { tocar: (i) => visor.alTocar({ tipo: 'eje', i }) };
  const fila = selector(FORMAS_SIMETRIA.map((x) => ({ id: x.id, texto: x.nombre, color: '#93c9e6' })), cual, construir);
  mandos.append(fila, pregunta, marcador, bEspejos);
  fila.empezar();
}

// ======================================================================
// Cristalizador libre
// ======================================================================
const azar = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);

/** Geometría de un cristal de cada sustancia (radio 1). */
export function geoSustancia(forma) {
  if (forma === 'cubo') return geometriaHabito(planosHabito('cubico', { cubo: 1 }));
  if (forma === 'octaedro') return geometriaHabito(planosHabito('cubico', { octaedro: 1, cubo: 0.15 }));
  if (forma === 'cuarzo') { const g = geometriaHabito(planosHabito('hexagonal', { prisma: 1, romboedro: 1, romboedroZ: 0.9 }, 51.8)); g.scale(1, 1.5, 1); return g; }
  if (forma === 'aguja') return formaDe(prisma(4, 0.1, 1.4, 0.16));
  if (forma === 'azucar') return formaDe([...cubo((p) => new THREE.Vector3(p.x * 0.85 + p.y * 0.3, p.y * 0.5, p.z * 0.55)), new THREE.Vector3(1.25, 0.1, 0), new THREE.Vector3(-1.25, -0.1, 0)]);
  if (forma === 'estalactita') { const g = new THREE.ConeGeometry(0.35, 2, 16); g.rotateX(Math.PI); return g; }
  return geometriaHabito(planosHabito('cubico', { cubo: 1 }));
}

/** Cubo en tolva: caras hundidas con escalones. */
function tolva(material) {
  const g = new THREE.Group();
  const ejes = [[0, 1, 2], [1, 2, 0], [2, 0, 1]];
  for (const [a, b, c] of ejes) for (const s of [1, -1]) for (let k = 0; k < 4; k++) {
    const lado = 1 - k * 0.22, hondo = 1 - k * 0.2, grosor = 0.11;
    for (const [u, w] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const tam = [0, 0, 0], pos = [0, 0, 0];
      tam[a] = grosor; pos[a] = s * (hondo - grosor / 2);
      tam[b] = u ? grosor : lado * 2; pos[b] = u * (lado - grosor / 2);
      tam[c] = w ? grosor : lado * 2; pos[c] = w * (lado - grosor / 2);
      const m = new THREE.Mesh(new THREE.BoxGeometry(...tam), material);
      m.position.set(...pos);
      g.add(m);
    }
  }
  g.scale.setScalar(0.58); // mismo tamaño que un cubo de radio 1
  const fuera = new THREE.Group();
  fuera.add(g);
  return fuera;
}

function resultadoDe(p) {
  const sus = SUSTANCIAS.find((x) => x.id === p.sustancia), vel = VELOCIDADES.find((x) => x.id === p.velocidad), con = CONCENTRACIONES.find((x) => x.id === p.concentracion);
  const tau = vel.tau * (sus.lento ? 3 : 1);
  let factor = con.factor;
  let porque = [];
  if (!factor) {
    if (p.velocidad === 'lento' && p.dias >= 7) { factor = 0.25; porque.push('Había poca sustancia, pero el agua se fue evaporando poco a poco y al final salieron unos pocos cristales pequeños.'); }
    else return { nada: true, sus, porque: ['No ha salido nada: el agua todavía podía disolver más. Hace falta que esté saturada, o esperar a que se evapore despacito muchos días.'] };
  }
  const masa = factor * (1 - Math.exp(-p.dias / tau));
  let n = Math.round(vel.nucleos * Math.max(1, factor) * (p.semilla ? 0.35 : 1));
  if (!p.semilla) n = Math.max(1, n);
  const parteSemilla = p.semilla ? 0.75 / (1 + n / 8) : 0;
  const r = azar(p.dias * 31 + n * 7 + p.sustancia.length);
  const cristales = [];
  if (p.semilla) cristales.push({ semilla: true, tam: 1.25 * Math.cbrt(masa * parteSemilla), nace: 0 });
  for (let i = 0; i < n; i++) cristales.push({ tam: 1.25 * Math.cbrt((masa * (1 - parteSemilla)) / n) * (0.7 + 0.6 * r()), nace: p.velocidad === 'rapido' ? r() * 0.15 : r() * 0.5, x: r(), z: r(), giro: [r() * 6, r() * 6, r() * 6] });
  const prisa = p.velocidad === 'rapido' || (p.concentracion === 'mucha' && p.velocidad === 'normal' && !p.semilla);
  const mayor = Math.max(...cristales.map((c) => c.tam));
  let estrellas = 1;
  if (p.semilla && p.velocidad === 'lento' && p.concentracion === 'justa' && p.dias >= 7) estrellas = 3;
  else if (!prisa && mayor > 0.7) estrellas = 2;
  if (p.velocidad === 'lento') porque.push('Al ir despacio, cada bloque tuvo tiempo de encontrar su sitio: caras planas y brillantes.');
  if (p.velocidad === 'rapido') porque.push('Con tanta prisa nacieron muchísimos cristales a la vez, y ninguno pudo hacerse grande.');
  if (prisa && sus.prisa === 'tolva') porque.push('La sal creció tan deprisa que los bordes ganaron al centro: salieron cubos huecos con escalones (tolvas).');
  if (prisa && sus.prisa === 'agujas') porque.push('Al enfriarse deprisa, la sal de Epsom forma agujas largas y finas.');
  if (p.concentracion === 'mucha') porque.push('Con tantísima sustancia disuelta aparecen cristales nuevos por todas partes.');
  if (p.semilla) porque.push('La semilla del hilo le dio ventaja a un cristal: casi todo el material fue a parar a él.');
  else porque.push('Sin semilla, los cristales nacen donde pueden: en el fondo y en las paredes.');
  if (p.dias < 3 && p.velocidad !== 'rapido') porque.push('Con más días, los cristales serían más grandes.');
  return { sus, cristales, prisa, estrellas, mayorCm: Math.max(0.1, mayor * 1.6), porque, n: cristales.length };
}

export function verCristalizador(visor, mandos, info, cual) {
  const p = { sustancia: SUSTANCIAS.some((x) => x.id === cual) ? cual : 'sal', velocidad: 'lento', concentracion: 'justa', semilla: true, dias: 7, colorante: 'nada' };
  let ultimo = null;
  const fSus = selector(SUSTANCIAS.map((x) => ({ id: x.id, texto: `${x.icono} ${x.nombre}`, color: '#93c9e6' })), p.sustancia, (id) => { p.sustancia = id; colorantes.hidden = !SUSTANCIAS.find((x) => x.id === id).colorantes; if (colorantes.hidden) p.colorante = 'nada'; preparar(); });
  const fVel = selector(VELOCIDADES.map((x) => ({ id: x.id, texto: x.texto, color: '#b9d754', grupo: '⏱️ Velocidad' })), p.velocidad, (id) => { p.velocidad = id; preparar(); });
  const fCon = selector(CONCENTRACIONES.map((x) => ({ id: x.id, texto: x.texto, color: '#e1ce81', grupo: '🥄 Cuánto disuelves' })), p.concentracion, (id) => { p.concentracion = id; preparar(); });
  const fSem = selector([{ id: 'si', texto: '🧵 Con semilla en un hilo', color: '#df77bb', grupo: '🌱 Semilla' }, { id: 'no', texto: '🚫 Sin semilla', color: '#df77bb', grupo: '🌱 Semilla' }], 'si', (id) => { p.semilla = id === 'si'; preparar(); });
  const colorantes = selector(COLORANTES.map((x) => ({ id: x.id, texto: x.texto, color: x.color || '#c9d2e8', grupo: '🎨 Colorante' })), 'nada', (id) => { p.colorante = id; preparar(); });
  const dias = h('<label class="deslizador">📅 Días de espera: <b>7</b><input type="range" min="1" max="21" step="1" value="7"></label>');
  dias.querySelector('input').oninput = (e) => { p.dias = +e.target.value; dias.querySelector('b').textContent = p.dias; };
  const barra = h('<div class="avance"><div></div></div>');
  const dia = h('<p class="nota cuenta-bloques">Elige y pulsa «¡A cristalizar!»</p>');
  const empezar = h('<button class="boton destacado">✨ ¡A cristalizar!</button>');
  const guardar = h('<button class="boton peq" hidden>🏆 Guardar en mi vitrina</button>');
  const vitrina = h('<div class="vitrina-cristales"></div>');

  const matTarro = new THREE.MeshPhysicalMaterial({ color: '#dfeaff', roughness: 0.05, transmission: 0, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false, clearcoat: 1 });
  let liquido, cristales3d = [];

  function preparar() {
    visor.limpiar();
    guardar.hidden = true;
    barra.firstChild.style.width = '0';
    dia.textContent = 'Elige y pulsa «¡A cristalizar!»';
    const sus = SUSTANCIAS.find((x) => x.id === p.sustancia);
    const tinte = COLORANTES.find((x) => x.id === p.colorante).color;
    const tarro = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 3.6, 48, 1, true), matTarro);
    const fondo = new THREE.Mesh(new THREE.CircleGeometry(2.1, 48), matTarro);
    fondo.rotation.x = -Math.PI / 2; fondo.position.y = -1.8;
    liquido = new THREE.Mesh(new THREE.CylinderGeometry(2.04, 2.04, 3, 48), new THREE.MeshPhysicalMaterial({ color: tinte || '#9fd0ff', transparent: true, opacity: tinte ? 0.22 : 0.12, roughness: 0.1, depthWrite: false }));
    liquido.position.y = -0.3;
    const lapiz = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 5, 6), new THREE.MeshStandardMaterial({ color: '#e8b84a', roughness: 0.6 }));
    lapiz.rotation.z = Math.PI / 2; lapiz.position.y = 1.95;
    visor.grupo.add(tarro, fondo, liquido);
    if (p.semilla) {
      const hilo = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.95, 4), new THREE.MeshBasicMaterial({ color: '#ffffff' }));
      hilo.position.y = 0.97;
      visor.grupo.add(lapiz, hilo);
    }
    cristales3d = [];
    info.innerHTML = `<h2>${sus.icono} ${sus.nombre}</h2><p>${sus.texto}</p><div class="capas">${sus.mineral ? enlaceMineral(sus.mineral) : ''}</div>
      <h3>Tu receta</h3>
      <ul class="receta-cristal">
        <li>⏱️ ${VELOCIDADES.find((x) => x.id === p.velocidad).texto}: ${VELOCIDADES.find((x) => x.id === p.velocidad).nota}</li>
        <li>🥄 ${CONCENTRACIONES.find((x) => x.id === p.concentracion).texto}: ${CONCENTRACIONES.find((x) => x.id === p.concentracion).nota}</li>
        <li>🌱 ${p.semilla ? 'Con una semilla colgada de un hilo' : 'Sin semilla'}</li>
      </ul>
      <p class="curiosidad">💡 El secreto de los cristales grandes: poca prisa, el agua justo saturada y una semilla. ¡Prueba a cambiar una cosa cada vez!</p>`;
    visor.camara.position.set(0, 1.4, 9);
    visor.encuadrar(2.9);
  }

  function lanzar() {
    preparar();
    const res = resultadoDe(p);
    ultimo = res;
    const sus = res.sus;
    const tinte = COLORANTES.find((x) => x.id === p.colorante).color;
    const color = tinte || sus.color;
    const mat = vidrio(color, { paso: tinte ? 0.12 : 0.4, brillo: tinte ? 0.32 : 0.12, attenuationColor: color, attenuationDistance: 1.2 });
    if (!res.nada) {
      const formaBase = res.prisa && sus.prisa === 'agujas' ? 'aguja' : sus.forma;
      const geo = geoSustancia(formaBase);
      res.cristales.forEach((c, i) => {
        const obj = res.prisa && sus.prisa === 'tolva' && !c.semilla && i < 7 ? tolva(mat) : new THREE.Mesh(geo, mat);
        const tam = Math.max(0.05, Math.min(c.semilla ? 1.1 : 0.9, c.tam));
        if (c.semilla) obj.position.set(0, 0, 0);
        else {
          const a = c.x * Math.PI * 2, rr = Math.max(0, 1.95 - tam * 0.9) * Math.sqrt(c.z);
          obj.position.set(Math.cos(a) * rr, -1.8 + tam * (formaBase === 'aguja' ? 0.2 : 0.55), Math.sin(a) * rr);
          obj.rotation.set(...(formaBase === 'aguja' ? [c.giro[0] * 0.15 - 0.45, c.giro[1], c.giro[2] * 0.15 - 0.45] : c.giro));
        }
        obj.scale.setScalar(0.001);
        visor.grupo.add(obj);
        cristales3d.push({ obj, tam, nace: c.nace });
      });
    }
    sonar.abrir();
    let t = 0;
    const duracion = 5.5;
    const f = (dt) => {
      t = Math.min(duracion, t + dt);
      const d = (t / duracion) * p.dias;
      dia.textContent = `Día ${Math.max(1, Math.ceil(d))} de ${p.dias}`;
      barra.firstChild.style.width = (100 * t) / duracion + '%';
      for (const c of cristales3d) {
        const u = Math.max(0, t / duracion - c.nace) / (1 - c.nace);
        c.obj.scale.setScalar(Math.max(0.001, c.tam * Math.cbrt(u)));
      }
      liquido.scale.y = 1 - 0.18 * (t / duracion) * (p.velocidad === 'lento' ? 1 : 0.5);
      liquido.position.y = -1.8 + 1.5 * liquido.scale.y;
      if (t === duracion) {
        visor.actualizadores.splice(visor.actualizadores.indexOf(f), 1);
        terminar(res);
      }
    };
    visor.actualizadores.push(f);
  }

  function terminar(res) {
    if (res.nada) {
      sonar.mal();
      chispa(res.porque[0]);
      info.insertAdjacentHTML('afterbegin', `<div class="resultado-cristal"><h3>Resultado: no ha salido nada 😢</h3><p>${res.porque[0]}</p></div>`);
      return;
    }
    sonar.bien();
    if (res.estrellas === 3) confeti();
    guardar.hidden = false;
    const html = `<div class="resultado-cristal"><h3>Resultado: ${'⭐'.repeat(res.estrellas)}${'☆'.repeat(3 - res.estrellas)}</h3>
      <p><b>${res.n} ${res.n === 1 ? 'cristal' : 'cristales'}</b>. El mayor mide unos <b>${res.mayorCm.toFixed(1).replace('.', ',')} cm</b>.</p>
      <ul>${res.porque.map((x) => `<li>${x}</li>`).join('')}</ul></div>`;
    info.insertAdjacentHTML('afterbegin', html);
    if (res.estrellas === 3) {
      const nuevo = logro('cristalizador-perfecto', 3);
      chispa(`¡Un cristal perfecto!${nuevo ? ' ¡3 gemas!' : ''}`);
    } else chispa(res.estrellas === 2 ? '¡Buenos cristales! ¿Sabrás conseguir uno solo y enorme?' : 'Han salido muchos cristalitos. Lee por qué y prueba a cambiar algo.');
  }

  function pintarVitrina() {
    const lista = estado.vitrinaCristales || [];
    vitrina.innerHTML = lista.length
      ? `<h3>🏆 Mi vitrina (${lista.length})</h3><div class="capas">${lista.map((x) => `<span class="chip" style="--c:${x.color}">${x.icono} ${x.nombre} · ${x.cm} cm · ${'⭐'.repeat(x.estrellas)}</span>`).join('')}</div>`
      : '<p class="nota">🏆 Tu vitrina está vacía. ¡Guarda aquí tus mejores cristales!</p>';
  }
  guardar.onclick = () => {
    if (!ultimo || ultimo.nada) return;
    const tinte = COLORANTES.find((x) => x.id === p.colorante).color;
    const lista = [{ icono: ultimo.sus.icono, nombre: ultimo.sus.nombre + (tinte ? ` ${COLORANTES.find((x) => x.id === p.colorante).texto.split(' ')[1].toLowerCase()}` : ''), cm: ultimo.mayorCm.toFixed(1).replace('.', ','), estrellas: ultimo.estrellas, color: tinte || '#c9d2e8' }, ...(estado.vitrinaCristales || [])].slice(0, 12);
    ajustar('vitrinaCristales', lista);
    guardar.hidden = true;
    sonar.gema();
    pintarVitrina();
  };
  empezar.onclick = () => lanzar();
  mandos.append(fSus, fVel, fCon, fSem, colorantes, dias, empezar, barra, dia, guardar, vitrina);
  [fSus, fVel, fCon, fSem, colorantes].forEach((x) => x.empezar());
  colorantes.hidden = !SUSTANCIAS.find((x) => x.id === p.sustancia).colorantes;
  pintarVitrina();
  preparar();
}

// ======================================================================
// Experimentos en casa
// ======================================================================
const FORMA_EXP = { sal: 'cubo', alumbre: 'octaedro', azucar: 'azucar', epsom: 'aguja', estalactita: 'estalactita' };

export function verCasa(visor, mandos, info, cual) {
  const diario = h('<div class="diario"></div>');
  function mostrar(id) {
    const x = EXPERIMENTOS.find((y) => y.id === id);
    visor.limpiar();
    const geo = geoSustancia(FORMA_EXP[id]);
    const mat = vidrio(id === 'estalactita' ? '#f4efe6' : '#eef4ff', { paso: id === 'estalactita' ? 0 : 0.4, brillo: 0.16 });
    if (id === 'epsom') {
      for (let k = 0; k < 9; k++) {
        const m = new THREE.Mesh(geo, mat);
        m.rotation.set(0.5 * Math.cos(k * 2.4), k, 0.5 * Math.sin(k * 2.4));
        m.scale.setScalar(0.9 + 0.1 * (k % 3));
        visor.grupo.add(m);
      }
    } else visor.grupo.add(cristalDe(geo, mat, '#ffffff', 0.35));
    visor.camara.position.set(2, 1.4, 4.5);
    visor.encuadrar(1.4);
    const empezado = estado.experimentos?.[id];
    const hoy = empezado ? Math.floor((Date.now() - empezado) / 86400000) : null;
    info.innerHTML = `<h2>${x.icono} ${x.nombre}</h2>
      <div class="capas"><span class="chip" style="--c:#e1ce81">⏳ ${x.dias}</span><span class="chip" style="--c:#b9d754">${'🔧'.repeat(x.dificultad)} ${x.dificultad === 1 ? 'Fácil' : 'Con paciencia'}</span>${x.mineral ? enlaceMineral(x.mineral) : ''}</div>
      <p class="aviso-cuidado">⚠️ ${x.cuidado}</p>
      <h3>Necesitas</h3>
      <ul class="materiales">${x.materiales.map((m, i) => `<li><label><input type="checkbox" data-i="${i}"> ${m}</label></li>`).join('')}</ul>
      <h3>Pasos</h3>
      <ol class="pasos">${x.pasos.map((s) => `<li>${s}</li>`).join('')}</ol>
      ${x.cristalizador ? `<p><a class="boton peq" href="#cristales-cristalizador-${x.cristalizador}">🧪 Pruébalo antes en el cristalizador</a></p>` : ''}`;
    diario.innerHTML = `<h3>📔 Mi diario</h3>${empezado
      ? `<p>Lo empezaste hace <b>${hoy} ${hoy === 1 ? 'día' : 'días'}</b>.</p><ul class="lo-que-veras">${x.veras.map(([d, t]) => `<li class="${hoy >= d ? 'hecho' : ''}"><b>${d ? `Día ${d}` : 'Enseguida'}:</b> ${t}</li>`).join('')}</ul><button class="boton peq reiniciar">🔄 Empezar de nuevo</button>`
      : `<p>Cuando lo prepares, pulsa aquí y la app contará los días por ti.</p><ul class="lo-que-veras">${x.veras.map(([d, t]) => `<li><b>${d ? `Día ${d}` : 'Enseguida'}:</b> ${t}</li>`).join('')}</ul><button class="boton destacado empezar-exp">🚀 ¡Lo empiezo hoy!</button>`}`;
    diario.querySelector('.empezar-exp')?.addEventListener('click', () => { ajustar('experimentos', { ...(estado.experimentos || {}), [id]: Date.now() }); sonar.bien(); logro('experimento-' + id); mostrar(id); });
    diario.querySelector('.reiniciar')?.addEventListener('click', () => { const e = { ...(estado.experimentos || {}) }; delete e[id]; ajustar('experimentos', e); sonar.toque(); mostrar(id); });
  }
  const fila = selector(EXPERIMENTOS.map((x) => ({ id: x.id, texto: `${x.icono} ${x.nombre}`, color: '#e1ce81' })), cual, mostrar);
  mandos.append(fila, diario);
  fila.empezar();
}
