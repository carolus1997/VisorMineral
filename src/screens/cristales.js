// Taller de cristales: crecimiento, sistemas cristalinos y maclas.
import { MACLAS, TIPOS_MACLA, SISTEMAS } from '../data/geologia.js';
import { porId } from '../data/minerales.js';
import { Visor } from '../three/visor.js';
import { crecer, mostrarSistema } from '../three/escenas.js';
import { mostrarMacla } from '../three/maclas.js';
import { crecerEspiral, crecerCopo, carreraCaras, COPOS, COLOR_CUBO, COLOR_OCTA } from '../three/crecimiento.js';
import { gema } from '../three/formas.js';
import { foto } from '../ui/fotos.js';
import { h, sonar, chispa, hablar, confeti, logro, estado } from '../ui/ayudantes.js';

const PESTANAS = [
  { id: 'crecer', texto: '🌱 Haz crecer un cristal' },
  { id: 'sistemas', texto: '📦 Las 7 cajas' },
  { id: 'maclas', texto: '👯 Maclas: cristales gemelos' },
];

const MODOS = {
  despacio: {
    boton: '🐢 Con paciencia',
    titulo: 'Con paciencia: caras perfectas',
    desc: 'Cada bloquecito tiene tiempo de buscar el mejor rincón, donde toca a más vecinos. Así se completa una capa antes de empezar otra, y salen caras planas.',
    real: 'Así crecen los cubos de pirita de Navajún o los de sal. Los colores marcan capas de distintos momentos, como los anillos de un árbol.',
    fin: '¡Un cubo perfecto! Despacito y con sitio, salen los cristales más bonitos.',
  },
  deprisa: {
    boton: '🐇 A toda prisa',
    titulo: 'A toda prisa: ramas',
    desc: 'Llegan tantos bloques que se pegan en lo primero que encuentran: ¡las puntas! Y las puntas crecen cada vez más.',
    real: 'Estas ramas se llaman dendritas. Las tienen los copos de nieve y el cobre nativo.',
    fin: '¡Una dendrita! Con prisas no hay tiempo de rellenar los huecos.',
  },
  juntos: {
    boton: '👯 Muchos a la vez',
    titulo: 'Muchos a la vez: una roca',
    desc: 'Nacen varios cristales cerca. Crecen hasta que se chocan, y entonces ya no pueden seguir.',
    real: 'Así se forma el granito: granos de cuarzo, feldespato y mica encajados como un puzle. ¡Cada color es un cristal!',
    fin: '¡Has fabricado una roca! Los cristales se han quedado sin sitio y encajan unos con otros.',
  },
  tolva: {
    boton: '🏛️ En tolva',
    titulo: 'En tolva: escaleras hacia dentro',
    desc: 'Con algo de prisa, las aristas reciben más material que el centro de las caras. Los bordes crecen y el centro se queda hundido, con escalones.',
    real: 'Mira los cristales de bismuto, con sus escaleras de colores, o la sal que se forma deprisa: ¡parecen pirámides mayas al revés!',
    fin: '¡Un cristal en tolva! Los bordes ganaron al centro.',
  },
  espiral: {
    boton: '🐚 En espiral',
    titulo: 'En espiral: la escalera sin fin',
    desc: 'Empezar una capa nueva cuesta mucho. Pero si el cristal tiene un pequeño defecto, aparece un escalón que gira y gira, ¡y nunca hace falta empezar otra capa!',
    real: 'Un fallito ayuda a crecer. Con microscopios muy potentes se ven estas espirales en cristales de verdad. Se llaman dislocaciones helicoidales.',
    fin: '¡La espiral sigue subiendo! Gracias a un defecto, el cristal crece sin parar.',
  },
  copo: {
    boton: '❄️ Copo de nieve',
    titulo: 'Copo de nieve: nunca dos iguales',
    desc: 'El vapor de agua viaja por la nube y se congela al tocar el hielo. Las puntas lo atrapan antes, y por eso salen brazos. Siempre son 6, porque las moléculas de agua forman hexágonos.',
    real: 'Según la humedad y la temperatura de la nube sale una placa, una estrella o un helecho. Pulsa «Otra vez»: ¡saldrá un poco distinto!',
    fin: '¡Copo terminado! Cuenta sus brazos: son 6.',
  },
  carrera: {
    boton: '🏁 Carrera de caras',
    titulo: 'Carrera de caras: ¿cubo u octaedro?',
    desc: 'Cada cara avanza a su velocidad. Y aquí viene la sorpresa: la cara que más corre… ¡desaparece! Se hace pequeña hasta que las lentas la tapan.',
    real: 'Por eso un mismo mineral puede tener formas distintas. La fluorita suele ser un cubo, pero si cambia el agua donde crece, sale un octaedro.',
    fin: '¡Meta! Las caras lentas son las que se quedan.',
  },
};
const COPO_NOMBRES = { placa: '🔷 Placa', estrella: '⭐ Estrella', helecho: '🌿 Helecho' };

export default function pantallaCristales(raiz, parametro = 'crecer') {
  const [pest, cual] = parametro.split('-');
  const actual = PESTANAS.some((x) => x.id === pest) ? pest : 'crecer';
  const p = h(`
    <section class="pantalla">
      <h1 class="titulo-neon">Taller de cristales</h1>
      <div class="pestanas">${PESTANAS.map((x) => `<a class="chip ${x.id === actual ? 'activo' : ''}" href="#cristales-${x.id}" style="--c:#b388ff">${x.texto}</a>`).join('')}</div>
      <div class="taller">
        <div class="taller-escena">
          <div class="escenario"><div class="pista">🤏 Gira y acerca</div></div>
          <div class="mandos"></div>
        </div>
        <div class="taller-info"></div>
      </div>
    </section>`);
  raiz.appendChild(p);
  const visor = new Visor(p.querySelector('.escenario'));
  const mandos = p.querySelector('.mandos'), info = p.querySelector('.taller-info');
  ({ crecer: verCrecer, sistemas: verSistemas, maclas: verMaclas })[actual](visor, mandos, info, cual);
  return () => visor.destruir();
}

/** Fila de botones de los que solo hay uno activo. */
function selector(lista, inicial, alElegir) {
  const fila = h('<div class="fila-opciones"></div>');
  let grupo = null;
  const botones = lista.map((x) => {
    if (x.grupo && x.grupo !== grupo) fila.append(h(`<span class="rotulo">${(grupo = x.grupo)}</span>`));
    const b = h(`<button class="chip" style="--c:${x.color || '#00f0ff'}">${x.texto}</button>`);
    b.onclick = () => { sonar.toque(); elegir(x.id); };
    fila.append(b);
    return [x.id, b];
  });
  function elegir(id) {
    botones.forEach(([i, b]) => { b.classList.toggle('activo', i === id); b.setAttribute('aria-pressed', i === id); });
    alElegir(id);
  }
  fila.empezar = () => elegir(lista.some((x) => x.id === inicial) ? inicial : lista[0].id);
  return fila;
}

const conVoz = (texto) => {
  const b = h('<button class="boton-voz" aria-label="Escuchar">🔊</button>');
  b.onclick = () => hablar(texto, { forzar: true });
  return b;
};

// ---------- Crecimiento ----------
function verCrecer(visor, mandos, info, cual) {
  let modo = null;
  const barra = h('<div class="avance"><div></div></div>');
  const cuenta = h('<p class="nota cuenta-bloques"></p>');
  const otra = h('<button class="boton peq destacado">🔁 Otra vez</button>');
  const extra = h('<div class="extra"></div>');
  let tipoCopo = 'estrella', ventaja = -0.6, turno = 0;

  const correr = () => {
    const id = modo, mio = ++turno;
    const aviso = ({ avance, texto, fin }) => {
      if (mio !== turno) return;
      barra.firstChild.style.width = Math.min(100, (fin ? 1 : avance) * 100) + '%';
      cuenta.textContent = texto;
      if (!fin) return;
      sonar.bien();
      const nuevo = logro('crecer-' + id);
      chispa(MODOS[id].fin + (nuevo ? ' ¡Una gema para ti!' : ''));
    };
    if (id === 'espiral') crecerEspiral(visor, aviso);
    else if (id === 'copo') crecerCopo(visor, tipoCopo, aviso);
    else if (id === 'carrera') carreraCaras(visor, ventaja, aviso);
    else crecer(visor, id, aviso);
  };

  // Mandos propios de algunos experimentos.
  const ponerExtra = (id) => {
    extra.innerHTML = '';
    if (id === 'copo') {
      const f = selector(Object.keys(COPOS).map((t) => ({ id: t, texto: COPO_NOMBRES[t], color: '#8fd8ff' })), tipoCopo, (t) => { tipoCopo = t; correr(); });
      extra.append(f);
      f.empezar();
      return true;
    }
    if (id === 'carrera') {
      const d = h(`<label class="deslizador carrera"><span style="color:${COLOR_CUBO}">🔵 Corren las azules</span><input type="range" min="-1" max="1" step="0.1" value="${ventaja}" aria-label="Qué caras crecen más deprisa"><span style="color:${COLOR_OCTA}">Corren las rosas 🩷</span></label>`);
      d.querySelector('input').oninput = (e) => { ventaja = +e.target.value; correr(); };
      extra.append(d);
    }
    return false;
  };

  const empezar = (id) => {
    modo = id;
    const m = MODOS[id];
    info.innerHTML = `<h2>${m.titulo}</h2><p>${m.desc}</p><p class="curiosidad">🌍 ${m.real}</p>
      <h3>La regla de oro</h3><p><b>${id === 'carrera' ? 'Las caras rápidas desaparecen y las lentas mandan.' : 'Más tiempo y más sitio = cristales más grandes y perfectos.'}</b></p>
      <p class="nota">${{ copo: 'Simulación con el modelo de Reiter: vapor que se difunde y se congela en una red de hexágonos.', carrera: 'Azules: caras del cubo {1 0 0}. Rosas: caras del octaedro {1 1 1}.' }[id] || 'En un cristal de verdad, cada bloque sería una celda de átomos, ¡y habría millones de millones de millones! Es un modelo sencillo.'}</p>`;
    info.querySelector('h2').append(conVoz(`${m.titulo}. ${m.desc} ${m.real}`));
    if (!ponerExtra(id)) correr();
  };
  const fila = selector(Object.entries(MODOS).map(([id, m]) => ({ id, texto: m.boton, color: '#c6ff00' })), cual || 'despacio', empezar);
  otra.onclick = () => { sonar.toque(); correr(); };
  mandos.append(fila, extra, barra, cuenta, otra);
  fila.empezar();
}

// ---------- Sistemas ----------
function verSistemas(visor, mandos, info, cual) {
  const fila = selector(SISTEMAS.map((s) => ({ id: s.id, texto: s.nombre })), cual, (id) => {
    const s = SISTEMAS.find((x) => x.id === id);
    mostrarSistema(visor, s);
    const rectos = s.angulos.filter((a) => a === 90).length;
    const distintos = new Set(s.lados).size;
    info.innerHTML = `
      <h2>${s.nombre}: «${s.mote}»</h2><p>${s.desc}</p>
      <div class="contadores">
        <div style="--c:#00f0ff">📏 <span>${['Los 3 lados miden igual', '2 lados iguales y 1 distinto', 'Los 3 lados son distintos'][distintos - 1]}</span></div>
        <div style="--c:#ffe066">📐 <span>${rectos === 3 ? 'Todas las esquinas son rectas' : rectos ? `${3 - rectos} ángulo no es recto: ${s.angulos.find((a) => a !== 90)}°` : 'Ningún ángulo es recto'}</span></div>
      </div>
      <p class="nota">Los palitos del mismo color miden lo mismo.</p>
      <h3>¿Quién usa esta caja?</h3>
      <div class="capas">${s.minerales.map((m) => porId[m]).map((m) => `<a class="chip enlace" style="--c:${m.color}" href="#mineral-${m.id}">${gema(m)} ${m.nombre}</a>`).join('')}${s.otros ? `<span class="chip" style="--c:#9db4ff">${s.otros}</span>` : ''}</div>
      <p class="curiosidad">💡 Todos los minerales del mundo usan una de estas 7 cajas. Repite la caja millones de veces y tendrás un cristal.</p>`;
    info.querySelector('h2').append(conVoz(`${s.nombre}, ${s.mote}. ${s.desc}`));
  });
  mandos.append(fila);
  fila.empezar();
}

// ---------- Maclas ----------
function verMaclas(visor, mandos, info, cual) {
  const desl = h('<label class="deslizador">🔄 Girar al gemelo <input type="range" min="0" max="1" step="0.01" value="0"></label>');
  const input = desl.querySelector('input');
  const grados = h('<p class="nota cuenta-bloques"></p>');
  const marcador = h(`<p class="nota">👯 ${MACLAS.filter((x) => estado.logros.includes('macla-' + x.id)).length} de ${MACLAS.length} maclas completadas</p>`);
  let girar, m, hecho;
  const poner = () => {
    const f = +input.value;
    girar(f);
    grados.textContent = f === 0 ? 'Un solo cristal. ¡Mueve la barra hasta el final!' : `Giro: ${Math.round(m.grados * f)}°`;
    if (f === 1 && !hecho) {
      hecho = true;
      sonar.bien();
      confeti();
      const nuevo = logro('macla-' + m.id);
      const van = MACLAS.filter((x) => estado.logros.includes('macla-' + x.id)).length;
      const todas = van === MACLAS.length && logro('maclas-todas', 5);
      marcador.textContent = `👯 ${van} de ${MACLAS.length} maclas completadas`;
      chispa(todas ? '¡Has completado todas las maclas! ¡5 gemas para el mejor cristalógrafo!' : `¡Macla completada: ${m.nombre}!` + (nuevo ? ' ¡Una gema para ti!' : ''));
    }
  };
  input.oninput = poner;
  const fila = selector(MACLAS.map((x) => ({ id: x.id, texto: x.mineral, color: x.color, grupo: `${TIPOS_MACLA[x.tipo].icono} ${TIPOS_MACLA[x.tipo].nombre}` })), cual, (id) => {
    m = MACLAS.find((x) => x.id === id);
    hecho = false;
    girar = mostrarMacla(visor, m);
    input.value = 0;
    poner();
    info.innerHTML = `
      <h2>${m.nombre}</h2>
      <p><span class="chip" style="--c:${m.color}">${m.mineral}</span> <span class="chip" style="--c:#b388ff">${TIPOS_MACLA[m.tipo].icono} ${TIPOS_MACLA[m.tipo].nombre}</span></p>
      <p>${m.desc}</p>
      ${foto('m_' + m.id, `Macla real: ${m.nombre}`)}
      <p class="curiosidad">🔍 ${m.truco}</p>
      <p>${TIPOS_MACLA[m.tipo].icono} <b>${TIPOS_MACLA[m.tipo].nombre}:</b> ${TIPOS_MACLA[m.tipo].desc}</p>
      <p class="nota">🎓 Para mayores: ${m.ley}</p>
      <h3>¿Qué es una macla?</h3>
      <p>Son dos o más cristales del mismo mineral que crecen pegados siguiendo una regla exacta: giran justo los grados necesarios, o se reflejan como en un espejo. Si se pegan de cualquier manera, ¡no es una macla, es un montón!</p>
      <p class="nota">La línea rosa es el eje de giro.</p>`;
    info.querySelector('h2').append(conVoz(`${m.nombre}. ${m.desc} ${m.truco}`));
  });
  mandos.append(desl, grados, fila, marcador);
  fila.empezar();
}
