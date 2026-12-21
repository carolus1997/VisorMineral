import { ELEMENTOS, CATEGORIAS } from '../data/elementos.js';
import { h, estado } from '../ui/ayudantes.js';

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
