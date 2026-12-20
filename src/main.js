import './styles/neon.css';
import { icono } from './ui/iconos.js';
import { estado, ajustar, sonar, chispa, esconderChispa } from './ui/ayudantes.js';
import pantallaInicio from './screens/inicio.js';
import pantallaTabla from './screens/tabla.js';
import { pantallaMinerales, pantallaMineral } from './screens/minerales.js';
import { pantallaJuegos, pantallaJuego } from './screens/juegos.js';
import pantallaColeccion from './screens/coleccion.js';
import pantallaCamara from './screens/camara.js';
import pantallaCristales from './screens/cristales.js';
import pantallaYacimientos from './screens/yacimientos.js';
import pantallaExcursiones from './screens/excursiones.js';
import pantallaTiempo from './screens/tiempo.js';
import pantallaOrigen from './screens/origen.js';

const RUTAS = {
  '': pantallaInicio,
  tabla: pantallaTabla,
  minerales: pantallaMinerales,
  mineral: pantallaMineral,
  juegos: pantallaJuegos,
  juego: pantallaJuego,
  coleccion: pantallaColeccion,
  camara: pantallaCamara,
  cristales: pantallaCristales,
  origen: pantallaOrigen,
  tiempo: pantallaTiempo,
  excursiones: pantallaExcursiones,
  yacimientos: pantallaYacimientos,
};

const app = document.querySelector('#app');
let limpiar = null;

function navegar() {
  // Rutas tipo #tabla, #mineral-halita, #juego-quiz (formato que acepta el visor de artefactos)
  const limpio = location.hash.replace(/^#\/?/, '');
  const corte = limpio.indexOf('-');
  const ruta = corte < 0 ? limpio : limpio.slice(0, corte);
  const param = corte < 0 ? undefined : limpio.slice(corte + 1);
  limpiar?.();
  limpiar = null;
  esconderChispa();
  app.innerHTML = '';
  window.scrollTo(0, 0);
  const pantalla = RUTAS[ruta] || pantallaInicio;
  limpiar = pantalla(app, param) || null;
  document.querySelector('.barra .casa').classList.toggle('oculto', !RUTAS[ruta] || ruta === '' || ruta === 'inicio');
}

// ---------- Barra superior ----------
const gemas = document.querySelector('#gemas b');
gemas.textContent = estado.gemas;
document.addEventListener('gemas', (e) => {
  gemas.textContent = estado.gemas;
  const g = document.querySelector('#gemas');
  g.classList.remove('premio'); void g.offsetWidth; g.classList.add('premio');
  if (e.detail.n > 0) sonar.gema();
});

const bSonido = document.querySelector('#b-sonido');
const pintarBotones = () => {
  bSonido.innerHTML = icono(estado.sonido ? 'sonido' : 'silencio');
  bSonido.setAttribute('aria-pressed', estado.sonido);
  bSonido.title = estado.sonido ? 'Sonidos activados' : 'Sonidos apagados';
};
bSonido.onclick = () => { ajustar('sonido', !estado.sonido); pintarBotones(); sonar.toque(); };
pintarBotones();
document.querySelector('.casa').innerHTML = icono('casa');
document.querySelector('#gemas').prepend(document.createRange().createContextualFragment(icono('gema')));

document.querySelector('#chispa').onclick = () => chispa('¡Pssst! Puedes tocar las bolitas de los átomos para saber qué son.');

// Sonido de "toque" en todos los enlaces y botones
document.addEventListener('pointerdown', (e) => {
  if (e.target.closest('a.zona, a.tarjeta-mineral, .baldosa')) sonar.toque();
});

addEventListener('hashchange', navegar);
navegar();
