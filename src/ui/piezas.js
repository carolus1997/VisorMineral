import { h, sonar, hablar } from './ayudantes.js';

/** Fila de botones de los que solo hay uno activo. */
export function selector(lista, inicial, alElegir) {
  const fila = h('<div class="fila-opciones"></div>');
  let grupo = null;
  const botones = lista.map((x) => {
    if (x.grupo && x.grupo !== grupo) fila.append(h(`<span class="rotulo">${(grupo = x.grupo)}</span>`));
    const b = h(`<button class="chip" style="--c:${x.color || '#54cfd7'}">${x.texto}</button>`);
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

/** Botón del altavoz que lee un texto. */
export const conVoz = (texto) => {
  const b = h('<button class="boton-voz" aria-label="Escuchar">🔊</button>');
  b.onclick = () => hablar(texto, { forzar: true });
  return b;
};

/** Fila de pestañas enlazadas: cada una tiene su dirección. */
export const pestanas = (lista, actual, ruta) =>
  `<div class="pestanas">${lista.map((x) => `<a class="chip ${x.id === actual ? 'activo' : ''}" ${x.id === actual ? 'aria-current="page"' : ''} href="#${ruta}${x.id ? '-' + x.id : ''}" style="--c:#a9b8e8">${x.texto}</a>`).join('')}</div>`;
