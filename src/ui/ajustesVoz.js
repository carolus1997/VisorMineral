import { h, estado, ajustar, hablar, callar, vocesEspanol, esRobotica } from './ayudantes.js';

const limpio = (n) => n.replace(/^Microsoft |\(Natural\)|Online| - Spanish.*| - español.*/gi, '').trim();

/** Ventana para elegir la voz que lee los textos. */
export function abrirAjustesVoz(alCerrar) {
  const modal = h(`
    <div class="modal" role="dialog" aria-label="La voz de Chispa">
      <div class="modal-caja estrecha" style="--c:var(--cian)">
        <button class="cerrar" aria-label="Cerrar">✕</button>
        <h2>La voz de Chispa</h2>
        <label class="interruptor"><input type="checkbox" data-a="voz"> Leer en voz alta</label>
        <label class="interruptor"><input type="checkbox" data-a="vozLenta"> Hablar más despacio</label>
        <h3>Elige la voz que más te guste</h3>
        <div class="voces"></div>
      </div>
    </div>`);
  modal.querySelectorAll('[data-a]').forEach((i) => {
    i.checked = estado[i.dataset.a];
    i.onchange = () => { ajustar(i.dataset.a, i.checked); if (!i.checked && i.dataset.a === 'voz') callar(); };
  });
  const zona = modal.querySelector('.voces');
  function pintar() {
    const voces = vocesEspanol();
    const actual = estado.vozElegida && voces.some((v) => v.voiceURI === estado.vozElegida) ? estado.vozElegida : voces[0]?.voiceURI;
    zona.innerHTML = voces.length ? '' : '<p class="nota">Este dispositivo no tiene voces en español.</p>';
    for (const v of voces) {
      const b = h(`<button class="boton voz-opcion"></button>`);
      b.append(`▶ ${limpio(v.name)}`);
      b.append(h(`<small>${esRobotica(v) ? '🤖 algo robótica' : '😊 suave'}</small>`));
      b.setAttribute('aria-pressed', v.voiceURI === actual);
      b.onclick = () => {
        ajustar('vozElegida', v.voiceURI);
        pintar();
        hablar('¡Hola! Soy Chispa. ¿Te gusta mi voz?', { forzar: true });
      };
      zona.append(b);
    }
    if (voces.length && voces.every(esRobotica))
      zona.append(h('<p class="nota">Aquí solo hay voces antiguas, así que Chispa no habla sin que se lo pidas. Si abres la web con Microsoft Edge o en una tablet, tendrás voces mucho más naturales.</p>'));
  }
  pintar();
  const cerrar = () => { callar(); modal.remove(); window.speechSynthesis?.removeEventListener('voiceschanged', pintar); removeEventListener('keydown', esc); alCerrar?.(); };
  const esc = (e) => e.key === 'Escape' && cerrar();
  window.speechSynthesis?.addEventListener('voiceschanged', pintar);
  addEventListener('keydown', esc);
  modal.onclick = (e) => e.target === modal && cerrar();
  modal.querySelector('.cerrar').onclick = cerrar;
  document.body.append(modal);
}
