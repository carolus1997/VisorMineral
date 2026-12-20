import './styles/neon.css';
import { icono } from './ui/iconos.js';
import { estado, ajustar, sonar, callar, chispa, esconderChispa } from './ui/ayudantes.js';
import pantallaInicio from './screens/inicio.js';
import pantallaTabla from './screens/tabla.js';
import { pantallaMinerales, pantallaMineral } from './screens/minerales.js';
import { pantallaJuegos, pantallaJuego } from './screens/juegos.js';
import pantallaColeccion from './screens/coleccion.js';
import pantallaCamara from './screens/camara.js';
import pantallaCristales from './screens/cristales.js';
import pantallaYacimientos from './screens/yacimientos.js';
import pantallaExcursiones from './screens/excursiones.js';
import pantallaOrigen from './screens/origen.js';
import { abrirAjustesVoz } from './ui/ajustesVoz.js';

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
  callar();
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
const bVoz = document.querySelector('#b-voz');
const pintarBotones = () => {
  bSonido.innerHTML = icono(estado.sonido ? 'sonido' : 'silencio');
  bVoz.innerHTML = icono(estado.voz ? 'voz' : 'mudo');
  bSonido.setAttribute('aria-pressed', estado.sonido);
  bVoz.setAttribute('aria-pressed', estado.voz);
  bSonido.title = estado.sonido ? 'Sonidos activados' : 'Sonidos apagados';
  bVoz.title = estado.voz ? 'Voz encendida: toca para elegirla' : 'Voz apagada';
};
bSonido.onclick = () => { ajustar('sonido', !estado.sonido); pintarBotones(); sonar.toque(); };
bVoz.onclick = () => { sonar.toque(); abrirAjustesVoz(pintarBotones); };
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
