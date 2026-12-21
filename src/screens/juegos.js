import { icono } from '../ui/iconos.js';
import { h, plural, el, del, sonar, chispa, sumarGemas, confeti, barajar, azar } from '../ui/ayudantes.js';
import { ELEMENTOS, porZ, capas, CATEGORIAS } from '../data/elementos.js';
import { MINERALES } from '../data/minerales.js';
import { Visor } from '../three/visor.js';
import { juegoMisterio } from './misterio.js';
import { crearTabla } from './tabla.js';
import { EXPLICA } from '../ui/fichaElemento.js';
import { describir } from '../logica/nucleos.js';

const JUEGOS = [
  { id: 'misterio', icono: 'gema', titulo: 'La piedra misteriosa', texto: 'Haz pruebas y descubre cuál es', c: '#e0a96a' },
  { id: 'atomo', icono: 'atomo', titulo: 'Construye el átomo', texto: 'Pon protones, neutrones y electrones', c: '#54cfd7' },
  { id: 'quiz', icono: 'pregunta', titulo: 'Súper quiz', texto: '6 preguntas, ¿cuántas aciertas?', c: '#d754c9' },
  { id: 'caza', icono: 'lupa', titulo: 'Caza de elementos', texto: 'Encuéntralos en la tabla', c: '#b9d754' },
];

export function pantallaJuegos(raiz) {
  raiz.appendChild(h(`
    <section class="pantalla">
      <h1 class="titulo-neon">Juegos</h1>
      <p class="subtitulo">¡Juega, aprende y gana gemas!</p>
      <nav class="zonas">
        ${JUEGOS.map((j) => `<a class="zona" href="#juego-${j.id}" style="--c:${j.c}"><span class="icono">${icono(j.icono)}</span><b>${j.titulo}</b><small>${j.texto}</small></a>`).join('')}
      </nav>
    </section>`));
}

export function pantallaJuego(raiz, id) {
  if (id === 'atomo') return juegoAtomo(raiz);
  if (id === 'misterio') return juegoMisterio(raiz);
  if (id === 'quiz') return juegoQuiz(raiz);
  if (id === 'caza') return juegoCaza(raiz);
  location.hash = '#juegos';
}

// ---------------- Construye el átomo ----------------
function juegoAtomo(raiz) {
  const p = h(`
    <section class="pantalla juego-atomo">
      <a href="#juegos" class="volver">← Juegos</a>
      <div class="mision"></div>
      <div class="juego-cuerpo">
        <div class="escenario" id="escena-juego"><div class="pista">👆 Toca las bolitas</div></div>
        <div class="panel-particulas">
          <div class="ahora"></div>
          ${['proton', 'neutron', 'electron'].map((t) => `
            <div class="fila-particula ${t}">
              <span class="bola"></span>
              <span class="nombre">${{ proton: 'Protones', neutron: 'Neutrones', electron: 'Electrones' }[t]}</span>
              <button class="boton redondo" data-t="${t}" data-d="-1" aria-label="Quitar">−</button>
              <b class="cuenta" data-c="${t}">0</b>
              <button class="boton redondo" data-t="${t}" data-d="1" aria-label="Añadir">+</button>
              <span class="objetivo" data-o="${t}"></span>
            </div>`).join('')}
          <button class="boton siguiente" hidden>¡Otro átomo! ➜</button>
        </div>
      </div>
    </section>`);
  raiz.appendChild(p);
  const visor = new Visor(p.querySelector('#escena-juego'), { alTocar: (d) => { sonar.pop(); chispa(EXPLICA[d.tipo]); } });
  const cuenta = { proton: 0, neutron: 0, electron: 0 };
  let meta = null, ultimo = 0;

  function nuevo() {
    let z;
    do z = 1 + Math.floor(Math.random() * 12); while (z === ultimo);
    ultimo = z;
    meta = porZ(z);
    cuenta.proton = cuenta.neutron = cuenta.electron = 0;
    p.querySelector('.mision').innerHTML = `<h2>Misión: construye un átomo de <span style="color:${meta.color}">${meta.nombre}</span></h2>`;
    p.querySelector('[data-o=proton]').textContent = `meta: ${meta.protones}`;
    p.querySelector('[data-o=neutron]').textContent = `meta: ${meta.neutrones}`;
    p.querySelector('[data-o=electron]').textContent = `meta: ${meta.electrones}`;
    p.querySelector('.siguiente').hidden = true;
    p.querySelectorAll('.redondo').forEach((b) => (b.disabled = false));
    chispa(`¡Misión! Construye un átomo de ${meta.nombre}. Necesitas ${meta.protones} ${plural(meta.protones, 'protones')}, ${meta.neutrones} ${plural(meta.neutrones, 'neutrones')} y ${meta.electrones} ${plural(meta.electrones, 'electrones')}.`);
    pintar();
  }

  function pintar() {
    for (const t in cuenta) {
      p.querySelector(`[data-c=${t}]`).textContent = cuenta[t];
      const objetivo = { proton: meta.protones, neutron: meta.neutrones, electron: meta.electrones }[t];
      p.querySelector(`.fila-particula.${t}`).classList.toggle('listo', cuenta[t] === objetivo);
    }
    const e = cuenta.proton ? porZ(cuenta.proton) : null;
    const carga = cuenta.proton - cuenta.electron;
    const nucleo = e ? describir(cuenta.proton, cuenta.neutron) : null;
    const temblor = !nucleo || nucleo.estado === 'estable' ? 0 : nucleo.estado === 'imposible' ? 1 : 0.4;
    p.querySelector('.ahora').innerHTML = e
      ? `Ahora es: <b style="color:${e.color}">${e.nombre} (${e.simbolo})</b>${carga ? `<br><small>⚡ Carga ${carga > 0 ? '+' : ''}${carga}: ${carga > 0 ? 'faltan' : 'sobran'} electrones</small>` : '<br><small>⚖️ ¡Carga equilibrada!</small>'}<br><small class="nucleo-${nucleo.estado}">${nucleo.estado === 'estable' ? '🧲 Núcleo bien pegado' : nucleo.estado === 'imposible' ? `💥 El núcleo se rompe: ${cuenta.neutron < cuenta.proton ? 'faltan neutrones para pegar los protones' : 'sobran neutrones'}` : `⏳ Núcleo inestable: ${cuenta.neutron < meta.neutrones ? 'le faltan neutrones' : 'le sobran neutrones'}`}</small>`
      : 'Ahora es: <b>nada todavía</b><br><small>Pon protones para crear un elemento</small>';
    visor.mostrarAtomo({ protones: cuenta.proton, neutrones: cuenta.neutron, capas: capas(cuenta.electron), temblor });
  }

  p.querySelectorAll('.redondo').forEach((b) => (b.onclick = () => {
    const t = b.dataset.t, d = +b.dataset.d;
    const nuevoValor = cuenta[t] + d;
    if (nuevoValor < 0 || nuevoValor > 20) return;
    cuenta[t] = nuevoValor;
    d > 0 ? sonar.pop() : sonar.quitar();
    if (t === 'proton' && d > 0 && nuevoValor > 1 && cuenta.neutron === 0) {
      chispa('¡Cuidado! Dos protones solos se empujan y se separan. Pon neutrones: son el pegamento del núcleo.', { duracion: 4500 });
    } else if (t === 'proton' && d > 0 && nuevoValor !== meta.protones) {
      const e = porZ(nuevoValor);
      if (e) chispa(`¡Mira! Con ${nuevoValor} ${nuevoValor > 1 ? 'protones' : 'protón'} el átomo se convierte en ${e.nombre}.`, { duracion: 3500 });
    }
    pintar();
    if (cuenta.proton === meta.protones && cuenta.neutron === meta.neutrones && cuenta.electron === meta.electrones) {
      sonar.bien();
      confeti();
      sumarGemas(2);
      chispa(`¡Lo has conseguido! Has construido un átomo de ${meta.nombre}. ¡2 gemas para ti!`);
      p.querySelectorAll('.redondo').forEach((x) => (x.disabled = true));
      p.querySelector('.siguiente').hidden = false;
    }
  }));
  p.querySelector('.siguiente').onclick = () => { sonar.toque(); nuevo(); };
  nuevo();
  return () => visor.destruir();
}

// ---------------- Súper quiz ----------------
const POPULARES = [1, 2, 6, 7, 8, 10, 11, 13, 16, 17, 20, 26, 29, 47, 79, 80, 82];
const FIJAS = [
  { q: 'En una pila de capas de roca, ¿dónde están las más antiguas?', opciones: ['Abajo', 'Arriba', 'En medio'], ok: 0 },
  { q: 'Si la historia de la Tierra fuera un día, ¿cuándo llegaríamos los humanos?', opciones: ['En el último segundo', 'A mediodía', 'Por la mañana'], ok: 0 },
  { q: '¿Qué pasó en el Mediterráneo hace casi 6 millones de años?', opciones: ['Se secó casi entero', 'Se congeló', 'Se volvió rojo'], ok: 0 },
  { q: '¿Cómo se llama el mineral que contiene el metal que buscamos?', opciones: ['Mena', 'Ganga', 'Arena'], ok: 0 },
  { q: '¿Dónde se queda el oro en un río?', opciones: ['Donde el agua va despacio', 'Flotando arriba', 'En las nubes'], ok: 0 },
  { q: 'Si el barro se aprieta y se calienta un poco, ¿en qué se convierte?', opciones: ['En pizarra', 'En cristal', 'En hielo'], ok: 0 },
  { q: '¿De dónde sale el aluminio?', opciones: ['De la bauxita', 'De la sal', 'Del diamante'], ok: 0 },
  { q: '¿Qué roca nace si el magma granítico se enfría despacio?', opciones: ['Granito', 'Mármol', 'Arenisca'], ok: 0 },
  { q: 'En un cristal que crece, ¿qué caras desaparecen?', opciones: ['Las que corren más', 'Las más lentas', 'Las más bonitas'], ok: 0 },
  { q: '¿Cuántos brazos tiene un copo de nieve?', opciones: ['6', '5', '8'], ok: 0 },
  { q: '¿Qué mineral forma una macla en punta de flecha?', opciones: ['El yeso', 'El oro', 'El hielo'], ok: 0 },
  { q: '¿Cómo salen los cristales más grandes y perfectos?', opciones: ['Creciendo despacio', 'Creciendo con prisa', 'Pintándolos'], ok: 0 },
  { q: '¿Cómo se llaman dos cristales gemelos que crecen pegados con un giro exacto?', opciones: ['Macla', 'Mezcla', 'Mancha'], ok: 0 },
  { q: '¿Cuántas formas de caja usan todos los cristales?', opciones: ['7', '2', '500'], ok: 0 },
  { q: 'El granito tiene cristales grandes. ¿Cómo se enfrió?', opciones: ['Muy despacio', 'De golpe', 'En la nevera'], ok: 0 },
  { q: '¿Dónde nacen los diamantes?', opciones: ['Muy hondo, en el manto', 'En las nubes', 'En la playa'], ok: 0 },
  { q: '¿Qué forma tiene la macla de la estaurolita?', opciones: ['Una cruz', 'Una bola', 'Un anillo'], ok: 0 },
  { q: '¿Qué mineral es el más duro de todos?', opciones: ['Diamante', 'Grafito', 'Halita'], ok: 0 },
  { q: '¿Qué partícula da vueltas alrededor del núcleo?', opciones: ['El electrón', 'El protón', 'El neutrón'], ok: 0 },
  { q: '¿Qué gas hace que los globos vuelen?', opciones: ['Helio', 'Oxígeno', 'Cloro'], ok: 0 },
  { q: '¿Qué elemento hay en tu sangre y en los imanes?', opciones: ['Hierro', 'Oro', 'Neón'], ok: 0 },
  { q: 'El diamante y el grafito están hechos del mismo elemento. ¿Cuál?', opciones: ['Carbono', 'Sodio', 'Helio'], ok: 0 },
  { q: '¿Qué metal es líquido?', opciones: ['Mercurio', 'Hierro', 'Cobre'], ok: 0 },
  { q: '¿Cuántos elementos hay en la tabla periódica?', opciones: ['118', '10', '1000'], ok: 0 },
  { q: '¿Dónde viven los protones y los neutrones?', opciones: ['En el núcleo', 'En las capas', 'Fuera del átomo'], ok: 0 },
  { q: '¿Qué dice qué elemento es un átomo?', opciones: ['Su número de protones', 'Su color', 'Su tamaño'], ok: 0 },
];

function preguntas() {
  const pool = [...FIJAS, ...MINERALES.map((m) => m.reto)];
  for (const z of POPULARES) {
    const e = porZ(z);
    const otros = barajar(POPULARES.filter((x) => x !== z)).slice(0, 2).map((x) => porZ(x).simbolo);
    pool.push({ q: `¿Cuál es el símbolo ${del(e)}?`, opciones: [e.simbolo, ...otros], ok: 0 });
  }
  for (let z = 1; z <= 10; z++) {
    const e = porZ(z);
    pool.push({ q: `¿Cuántos protones tiene ${el(e)}?`, opciones: [String(z), String(z + 1), String(z > 1 ? z - 1 : z + 2)], ok: 0 });
  }
  return barajar(pool).slice(0, 6);
}

function juegoQuiz(raiz) {
  const p = h(`<section class="pantalla quiz"><a href="#juegos" class="volver">← Juegos</a><div class="quiz-caja"></div></section>`);
  raiz.appendChild(p);
  const caja = p.querySelector('.quiz-caja');
  const lista = preguntas();
  let i = 0, aciertos = 0;

  function mostrar() {
    if (i >= lista.length) return final();
    const pr = lista[i];
    const ops = barajar(pr.opciones.map((t, k) => ({ t, ok: k === pr.ok })));
    caja.innerHTML = `
      <div class="puntos">${lista.map((_, k) => `<span class="${k < i ? 'hecho' : k === i ? 'actual' : ''}"></span>`).join('')}</div>
      <h2 class="pregunta">${pr.q}</h2>
      <div class="opciones grandes"></div>`;
    let fallado = false;
    const zona = caja.querySelector('.opciones');
    ops.forEach((o) => {
      const b = h(`<button class="boton opcion">${o.t}</button>`);
      b.onclick = (ev) => {
        if (o.ok) {
          b.classList.add('correcta');
          zona.querySelectorAll('button').forEach((x) => (x.disabled = true));
          sonar.bien();
          if (!fallado) { aciertos++; sumarGemas(1); confeti(ev.clientX, ev.clientY); }
          chispa(azar(['¡Correcto!', '¡Genial!', '¡Eres un crack!', '¡Exacto!']), { duracion: 1500 });
          setTimeout(() => { i++; mostrar(); }, 1300);
        } else {
          fallado = true;
          b.classList.add('incorrecta');
          b.disabled = true;
          sonar.mal();
          chispa('¡Uy! Prueba otra vez.', { duracion: 1500 });
        }
      };
      zona.appendChild(b);
    });
  }

  function final() {
    const estrellas = aciertos >= 6 ? 3 : aciertos >= 4 ? 2 : aciertos >= 2 ? 1 : 0;
    caja.innerHTML = `
      <h2 class="titulo-neon">¡Fin del quiz!</h2>
      <div class="estrellas">${'⭐'.repeat(estrellas)}${'☆'.repeat(3 - estrellas)}</div>
      <p class="pregunta">Has acertado ${aciertos} de ${lista.length} a la primera.</p>
      <button class="boton">🔁 Jugar otra vez</button>`;
    if (estrellas >= 2) confeti();
    chispa(estrellas === 3 ? '¡Perfecto! ¡Eres un genio de la ciencia!' : '¡Muy bien! Cada vez sabes más.');
    caja.querySelector('button').onclick = () => { lista.splice(0, lista.length, ...preguntas()); i = 0; aciertos = 0; mostrar(); };
  }
  mostrar();
}

// ---------------- Caza de elementos ----------------
function juegoCaza(raiz) {
  const p = h(`
    <section class="pantalla caza">
      <a href="#juegos" class="volver">← Juegos</a>
      <div class="mision"></div>
      <div class="tabla-marco"></div>
    </section>`);
  raiz.appendChild(p);
  const candidatos = ELEMENTOS.filter((e) => e.z <= 36 || [47, 53, 54, 79, 80, 82, 92].includes(e.z));
  let ronda = 0, objetivo = null, anterior = null, fallos = 0;
  const RONDAS = 5;

  const tabla = crearTabla((z, b) => {
    if (!objetivo) return;
    if (z === objetivo.z) {
      b.classList.add('encontrado');
      sonar.bien();
      const r = b.getBoundingClientRect();
      confeti(r.left + r.width / 2, r.top + r.height / 2);
      sumarGemas(1);
      setTimeout(() => b.classList.remove('encontrado'), 1200);
      ronda++;
      objetivo = null;
      setTimeout(siguiente, 1000);
    } else {
      fallos++;
      b.classList.add('temblor');
      setTimeout(() => b.classList.remove('temblor'), 500);
      sonar.mal();
      const pista = fallos >= 2
        ? `Pista: es de la familia "${CATEGORIAS[objetivo.categoria].nombre}" y está en la fila ${objetivo.periodo}.`
        : `Eso es ${porZ(z).nombre}. ¡Sigue buscando!`;
      chispa(pista, { duracion: 3500 });
      if (fallos >= 3) tabla.querySelector(`[data-z="${objetivo.z}"]`).classList.add('brilla');
    }
  });
  p.querySelector('.tabla-marco').appendChild(tabla);

  function siguiente() {
    tabla.querySelectorAll('.brilla').forEach((x) => x.classList.remove('brilla'));
    if (ronda >= RONDAS) {
      p.querySelector('.mision').innerHTML = `<h2>🏆 ¡Has encontrado ${RONDAS} elementos!</h2><button class="boton">🔁 Otra vez</button>`;
      p.querySelector('.mision button').onclick = () => { ronda = 0; siguiente(); };
      chispa('¡Eres un explorador de la tabla periódica!');
      confeti();
      return;
    }
    objetivo = azar(candidatos.filter((e) => e !== anterior));
    anterior = objetivo;
    fallos = 0;
    p.querySelector('.mision').innerHTML = `<h2>Ronda ${ronda + 1}/${RONDAS}: ¡Encuentra ${el(objetivo).split(' ')[0]} <span style="color:${objetivo.color}">${objetivo.nombre}</span>!</h2><p class="nota">Su símbolo es <b>${objetivo.simbolo}</b></p>`;
  }
  siguiente();
}
