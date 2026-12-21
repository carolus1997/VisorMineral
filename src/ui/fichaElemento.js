import { porZ, CATEGORIAS } from '../data/elementos.js';
import { MINERALES } from '../data/minerales.js';
import { Visor, COLOR_PROTON, COLOR_NEUTRON, COLOR_ELECTRON } from '../three/visor.js';
import { gema } from '../three/formas.js';
import { FUENTES, origenDe } from '../data/estrellas.js';
import { estables } from '../logica/nucleos.js';
import { h, plural, esconderChispa, sonar, chispa, verElemento, sumarGemas } from './ayudantes.js';

const COLORES_CAPA = ['#54cfd7', '#d754c9', '#b9d754', '#d7b054', '#9276df', '#dd6e89', '#76df99'];

export const EXPLICA = {
  proton: '¡Eso es un protón! Tiene carga positiva y vive en el núcleo. El número de protones dice qué elemento es.',
  neutron: '¡Eso es un neutrón! No tiene carga. Pega el núcleo igual que un protón, pero sin empujar a nadie: por eso evita que los protones se separen.',
  electron: '¡Un electrón! Es diminuto, tiene carga negativa y da vueltas muy rápido alrededor del núcleo.',
};

/** Por qué este átomo lleva los neutrones que lleva. */
function notaNeutrones(e) {
  if (e.z === 1) return 'El hidrógeno normal no necesita neutrones: con un solo protón no hay nadie a quien empujar.';
  const r = e.neutrones / e.protones;
  if (!estables(e.z).length) return `Tiene ${e.neutrones} neutrones para ${e.protones} protones, pero ni así aguanta: ningún núcleo de ${e.nombre} es estable para siempre.`;
  if (r < 1.15) return `Tiene ${e.neutrones} ${plural(e.neutrones, 'neutrones')} para ${e.protones} protones, casi uno por cada uno. En los átomos pequeños eso basta para pegar el núcleo.`;
  return `Tiene ${e.neutrones} neutrones para ${e.protones} protones: ¡${r.toFixed(1).replace('.', ',')} por cada protón! Los átomos grandes necesitan muchos neutrones de más para que el pegamento gane al empuje.`;
}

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
            <p class="neutrones-nota">⚖️ ${notaNeutrones(e)} <a class="enlace" href="#elementos-nucleo-${e.z}-${e.neutrones}">Pruébalo en el laboratorio →</a></p>
            <h3>Se fabricó en…</h3>
            <div class="capas">${origenDe(e.z).map((f) => FUENTES[f]).map((f) => f.estrella ? `<a class="chip enlace" style="--c:${f.c}" href="#elementos-${f.estrella}">${f.icono} ${f.nombre}</a>` : `<span class="chip" style="--c:${f.c}">${f.icono} ${f.nombre}</span>`).join('')}</div>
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


  if (verElemento(z)) setTimeout(() => sumarGemas(1), 600);

  const cerrar = () => {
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
