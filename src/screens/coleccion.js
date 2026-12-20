import { gema } from '../three/formas.js';
import { h, estado, chispaLuego } from '../ui/ayudantes.js';
import { MINERALES } from '../data/minerales.js';
import { ELEMENTOS } from '../data/elementos.js';
import { abrirElemento } from '../ui/fichaElemento.js';

export default function pantallaColeccion(raiz) {
  const n = estado.coleccion.length;
  const p = h(`
    <section class="pantalla">
      <h1 class="titulo-neon">Mi colección</h1>
      <p class="subtitulo">💎 ${estado.gemas} gemas · ⭐ ${n} de ${MINERALES.length} minerales</p>
      <h2>Vitrina de minerales</h2>
      <div class="vitrina">
        ${MINERALES.map((m) => estado.coleccion.includes(m.id)
          ? `<a class="hueco-vitrina lleno" href="#mineral-${m.id}" style="--c:${m.color}">${gema(m)}<b>${m.nombre}</b></a>`
          : `<a class="hueco-vitrina" href="#mineral-${m.id}"><span>❔</span><b>¿?</b></a>`).join('')}
      </div>
      <h2>Pegatinas de elementos (${estado.elementosVistos.length}/118)</h2>
      <p class="nota">Cada elemento que abras en la tabla te da una pegatina y una gema.</p>
      <div class="pegatinas"></div>
    </section>`);
  const peg = p.querySelector('.pegatinas');
  for (const e of ELEMENTOS) {
    const visto = estado.elementosVistos.includes(e.z);
    const b = h(`<button class="pegatina ${visto ? 'si' : ''}" style="--c:${e.color}" aria-label="${visto ? e.nombre : 'Sin descubrir'}">${visto ? e.simbolo : '·'}</button>`);
    if (visto) b.onclick = () => abrirElemento(e.z);
    peg.appendChild(b);
  }
  raiz.appendChild(p);
  chispaLuego(400, n === MINERALES.length
    ? '¡Increíble! ¡Tienes todos los minerales! Eres un auténtico geólogo.'
    : 'Para ganar un mineral, entra en él y supera su reto. ¡Tú puedes!');
}
