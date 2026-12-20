import { ELEMENTOS, CATEGORIAS } from '../data/elementos.js';
import { h, sonar, chispa, chispaLuego, estado } from '../ui/ayudantes.js';
import { abrirElemento } from '../ui/fichaElemento.js';

/** Construye la cuadrícula de la tabla periódica. alElegir(z, baldosa) se llama al tocar. */
export function crearTabla(alElegir) {
  const tabla = h('<div class="tabla"></div>');
  for (const e of ELEMENTOS) {
    const b = h(`<button class="baldosa" style="--c:${e.color};grid-row:${e.fila};grid-column:${e.col}" data-z="${e.z}" data-cat="${e.categoria}" aria-label="${e.nombre}">
      <small>${e.z}</small><b>${e.simbolo}</b><span>${e.nombre}</span></button>`);
    if (estado.elementosVistos.includes(e.z)) b.classList.add('visto');
    b.onclick = () => alElegir(e.z, b);
    tabla.appendChild(b);
  }
  // Huecos que indican dónde van lantánidos y actínidos
  tabla.appendChild(h(`<div class="hueco" style="--c:${CATEGORIAS.lantanido.color};grid-row:6;grid-column:3">57-71</div>`));
  tabla.appendChild(h(`<div class="hueco" style="--c:${CATEGORIAS.actinido.color};grid-row:7;grid-column:3">89-103</div>`));
  tabla.appendChild(h('<div class="separador" style="grid-row:8;grid-column:1/-1"></div>'));
  return tabla;
}

export default function pantallaTabla(raiz) {
  const pantalla = h(`
    <section class="pantalla">
      <h1 class="titulo-neon">Tabla periódica</h1>
      <p class="subtitulo">Todo lo que existe está hecho de estos 118 "ladrillos". ¡Toca uno para ver su átomo!</p>
      <div class="leyenda"></div>
      <div class="tabla-marco"></div>
    </section>`);
  const tabla = crearTabla((z) => abrirElemento(z));
  pantalla.querySelector('.tabla-marco').appendChild(tabla);

  const leyenda = pantalla.querySelector('.leyenda');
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
    leyenda.appendChild(b);
  }
  raiz.appendChild(pantalla);
  chispaLuego(400, 'Cada color es una familia de elementos. ¡Toca los colores de arriba para descubrirlas!', { voz: false });
}
