import { porZ, CATEGORIAS } from '../data/elementos.js';
import { MINERALES } from '../data/minerales.js';
import { Visor, COLOR_PROTON, COLOR_NEUTRON, COLOR_ELECTRON } from '../three/visor.js';
import { gema } from '../three/formas.js';
import { h, plural, esconderChispa, hablar, callar, sonar, chispa, verElemento, sumarGemas } from './ayudantes.js';

const COLORES_CAPA = ['#54cfd7', '#d754c9', '#b9d754', '#d7b054', '#9276df', '#dd6e89', '#76df99'];

export const EXPLICA = {
  proton: '¡Eso es un protón! Tiene carga positiva y vive en el núcleo. El número de protones dice qué elemento es.',
  neutron: '¡Eso es un neutrón! No tiene carga. Ayuda a mantener unido el núcleo, como un pegamento.',
  electron: '¡Un electrón! Es diminuto, tiene carga negativa y da vueltas muy rápido alrededor del núcleo.',
};

export function abrirElemento(z) {
  const e = porZ(z);
  const cat = CATEGORIAS[e.categoria];
  const minerales = MINERALES.filter((m) => m.receta.some((r) => r.el === e.simbolo));
  sonar.abrir();
  esconderChispa();

  const modal = h(`
    <div class="modal" role="dialog" aria-label="${e.nombre}">
      <div class="modal-caja ficha" style="--c:${e.color}">
        <button class="cerrar" aria-label="Cerrar">✕</button>
        <div class="ficha-cabeza">
          <div class="baldosa grande" style="--c:${e.color}"><small>${e.z}</small><b>${e.simbolo}</b></div>
          <div>
            <h2>${e.nombre}</h2>
            <span class="chip" style="--c:${cat.color}">${cat.nombre}</span>
          </div>
          <button class="boton-voz" aria-label="Escuchar">🔊</button>
        </div>
        <div class="ficha-cuerpo">
          <div class="escenario" id="escena-atomo">
            <button class="boton peq ver-nucleo">🔍 Ver el núcleo</button>
            <div class="pista">👆 Toca una bolita · 🤏 Gira y acerca</div>
          </div>
          <div class="ficha-info">
            <div class="contadores">
              <div style="--c:${COLOR_PROTON}"><span class="bola"></span><b>${e.protones}</b> ${plural(e.protones, 'protones')}</div>
              <div style="--c:${COLOR_NEUTRON}"><span class="bola"></span><b>${e.neutrones}</b> ${plural(e.neutrones, 'neutrones')}</div>
              <div style="--c:${COLOR_ELECTRON}"><span class="bola"></span><b>${e.electrones}</b> ${plural(e.electrones, 'electrones')}</div>
            </div>
            <h3>Capas de electrones</h3>
            <div class="capas">${e.capas.map((n, i) => `<span class="chip" style="--c:${COLORES_CAPA[i % 7]}">Capa ${i + 1}: <b>${n}</b></span>`).join('')}</div>
            <p class="curiosidad">💡 ${e.curiosidad}</p>
            <p class="nota" id="nota-nucleo"></p>
            ${minerales.length ? `<h3>Lo encuentras en…</h3><div class="capas">${minerales.map((m) => `<a class="chip enlace" style="--c:${m.color}" href="#mineral-${m.id}">${gema(m)} ${m.nombre}</a>`).join('')}</div>` : ''}
          </div>
        </div>
      </div>
    </div>`);
  document.body.appendChild(modal);

  const visor = new Visor(modal.querySelector('#escena-atomo'), {
    alTocar: (d) => { sonar.pop(); chispa(EXPLICA[d.tipo] + (d.capa ? ` Está en la capa ${d.capa}.` : '')); },
  });
  visor.mostrarAtomo(e);
  const bNucleo = modal.querySelector('.ver-nucleo');
  let cerca = false;
  bNucleo.onclick = () => {
    cerca = !cerca;
    sonar.abrir();
    visor.verNucleo(cerca);
    bNucleo.textContent = cerca ? '⚛️ Ver todo el átomo' : '🔍 Ver el núcleo';
    if (cerca) chispa('¡Este es el núcleo! Protones y neutrones van mezclados y muy apretados. Los neutrones ayudan a que los protones no se empujen.');
  };
  modal.querySelector('#nota-nucleo').textContent = `${e.z < 83 && e.z !== 43 && e.z !== 61 ? 'Este es el tipo de átomo más común' : 'Este es uno de sus átomos más estables'} de ${e.nombre}: ${e.simbolo}-${e.masa}. El dibujo no está a escala: si el núcleo fuera una canica, ¡el átomo sería como un estadio!`;

  const texto = `${e.nombre}. Tiene ${e.protones} ${plural(e.protones, 'protones')}, ${e.neutrones} ${plural(e.neutrones, 'neutrones')} y ${e.electrones} ${plural(e.electrones, 'electrones')}. ${e.curiosidad}`;
  hablar(texto);
  modal.querySelector('.boton-voz').onclick = () => hablar(texto, { forzar: true });

  if (verElemento(z)) setTimeout(() => sumarGemas(1), 600);

  const cerrar = () => {
    callar();
    visor.destruir();
    modal.remove();
    removeEventListener('hashchange', cerrar);
    removeEventListener('keydown', esc);
  };
  const esc = (ev) => ev.key === 'Escape' && cerrar();
  modal.querySelector('.cerrar').onclick = () => { sonar.quitar(); cerrar(); };
  modal.addEventListener('click', (ev) => (ev.target === modal || ev.target.closest('a.enlace')) && cerrar());
  addEventListener('hashchange', cerrar);
  addEventListener('keydown', esc);
}
