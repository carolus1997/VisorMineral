import { h, chispaLuego, estado } from '../ui/ayudantes.js';
import { icono } from '../ui/iconos.js';
import { MINERALES } from '../data/minerales.js';

const ZONAS = [
  { href: '#tabla', icono: 'tabla', titulo: 'Tabla periódica', texto: 'Los 118 ladrillos del universo', c: '#00f0ff' },
  { href: '#minerales', icono: 'gema', titulo: 'Minerales 3D', texto: 'Mira por dentro de las piedras', c: '#ff00e5' },
  { href: '#cristales', icono: 'cristales', titulo: 'Taller de cristales', texto: 'Hazlos crecer y descubre maclas', c: '#b388ff' },
  { href: '#origen', icono: 'volcan', titulo: '¿Dónde nacen?', texto: 'Volcanes, cuevas y montañas', c: '#ff5a3c' },
  { href: '#juegos', icono: 'mando', titulo: 'Juegos', texto: 'Construye átomos y gana gemas', c: '#c6ff00' },
  { href: '#coleccion', icono: 'trofeo', titulo: 'Mi colección', texto: 'Tus minerales y pegatinas', c: '#ffb300' },
  { href: '#camara', icono: 'camara', titulo: 'Modo cámara', texto: '¡Cristales flotando en tu mesa!', c: '#7c4dff' },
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
