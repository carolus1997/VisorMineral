import { h, chispaLuego, estado } from '../ui/ayudantes.js';
import { icono } from '../ui/iconos.js';
import { MINERALES } from '../data/minerales.js';

const ZONAS = [
  { href: '#tabla', icono: 'tabla', titulo: 'Tabla periódica', texto: 'Los 118 ladrillos del universo', c: '#54cfd7' },
  { href: '#minerales', icono: 'gema', titulo: 'Minerales 3D', texto: 'Mira por dentro de las piedras', c: '#d754c9' },
  { href: '#cristales', icono: 'cristales', titulo: 'Taller de cristales', texto: 'Hazlos crecer y descubre maclas', c: '#af90e5' },
  { href: '#origen', icono: 'volcan', titulo: '¿Cómo nacen?', texto: 'Magma, montañas y cuevas', c: '#dd7f6e' },
  { href: '#tiempo', icono: 'reloj', titulo: 'Línea del tiempo', texto: '4.567 millones de años en capas', c: '#c9a8d8' },
  { href: '#yacimientos', icono: 'pico', titulo: 'Yacimientos', texto: 'Busca minas y sus tesoros', c: '#d9b36a' },
  { href: '#excursiones', icono: 'mapa', titulo: 'Excursiones', texto: 'Qué minerales hay cerca de ti', c: '#7fc98f' },
  { href: '#juegos', icono: 'mando', titulo: 'Juegos', texto: 'Construye átomos y gana gemas', c: '#b9d754' },
  { href: '#coleccion', icono: 'trofeo', titulo: 'Mi colección', texto: 'Tus minerales y pegatinas', c: '#d7b054' },
  { href: '#camara', icono: 'camara', titulo: 'Modo cámara', texto: '¡Cristales flotando en tu mesa!', c: '#9276df' },
];

export default function pantallaInicio(raiz) {
  const p = h(`
    <section class="pantalla inicio">
      <div class="portada">
        <div class="atomo-css" aria-hidden="true"><i></i><i></i><i></i><b></b></div>
        <h1 class="logo">Visor<span>Mineral</span></h1>
        <p class="subtitulo">Viaja al interior de las cosas: átomos, elementos y cristales.</p>
      </div>
      <nav class="zonas">
        ${ZONAS.map((z) => `<a class="zona" href="${z.href}" style="--c:${z.c}"><span class="icono">${icono(z.icono)}</span><b>${z.titulo}</b><small>${z.texto}</small></a>`).join('')}
      </nav>
      <p class="progreso">⭐ ${estado.coleccion.length}/${MINERALES.length} minerales · 🔬 ${estado.elementosVistos.length}/118 elementos descubiertos</p>
    </section>`);
  raiz.appendChild(p);
  chispaLuego(500, '¡Hola! Soy Chispa, tu cristal guía. ¿A dónde viajamos hoy?');
}
