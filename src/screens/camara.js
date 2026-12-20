import { h, sonar, chispa } from '../ui/ayudantes.js';
import { MINERALES, porId } from '../data/minerales.js';
import { porSimbolo } from '../data/elementos.js';
import { gema } from '../three/formas.js';
import { Visor } from '../three/visor.js';

const ATOMOS = ['H', 'C', 'O', 'Na', 'Fe', 'Au'];

export default function pantallaCamara(raiz, idInicial) {
  const p = h(`
    <section class="pantalla camara">
      <video playsinline muted autoplay></video>
      <div class="camara-capa" id="escena-camara"></div>
      <div class="camara-aviso" hidden></div>
      <div class="camara-barra">
        <div class="selector">
          ${MINERALES.map((m) => `<button class="chip" data-m="${m.id}" style="--c:${m.color}">${gema(m)} ${m.nombre}</button>`).join('')}
          ${ATOMOS.map((s) => `<button class="chip" data-a="${s}" style="--c:${porSimbolo[s].color}">⚛️ ${porSimbolo[s].nombre}</button>`).join('')}
        </div>
        <button class="boton peq" data-accion="voltear">🔄 Cambiar cámara</button>
      </div>
    </section>`);
  raiz.appendChild(p);
  document.body.classList.add('modo-camara');

  const video = p.querySelector('video');
  const visor = new Visor(p.querySelector('#escena-camara'), { transparente: true });
  let flujo = null, frontal = false;

  async function encender() {
    flujo?.getTracks().forEach((t) => t.stop());
    const aviso = p.querySelector('.camara-aviso');
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('sin-api');
      flujo = await navigator.mediaDevices.getUserMedia({ video: { facingMode: frontal ? 'user' : 'environment' }, audio: false });
      video.srcObject = flujo;
      video.classList.toggle('espejo', frontal);
      aviso.hidden = true;
      p.classList.remove('sin-camara');
    } catch (e) {
      // Sin cámara (permiso denegado o página incrustada): el cristal flota en un fondo espacial.
      p.classList.add('sin-camara');
      aviso.hidden = false;
      aviso.innerHTML = '📷 Aquí no puedo encender la cámara... ¡pero el cristal flota en el espacio!';
      setTimeout(() => (aviso.hidden = true), 5000);
    }
  }

  function elegir(b) {
    p.querySelectorAll('.selector .chip').forEach((x) => x.classList.toggle('activo', x === b));
    sonar.abrir();
    if (b.dataset.m) {
      const m = porId[b.dataset.m];
      visor.mostrarCristal(m);
      chispa(`¡Un cristal de ${m.nombre} flotando en tu mesa! Muévelo con el dedo.`, { duracion: 3500 });
    } else {
      const e = porSimbolo[b.dataset.a];
      visor.mostrarAtomo(e);
      chispa(`¡Un átomo de ${e.nombre} gigante!`, { duracion: 3000 });
    }
  }
  p.querySelectorAll('.selector .chip').forEach((b) => (b.onclick = () => elegir(b)));
  p.querySelector('[data-accion=voltear]').onclick = () => { sonar.toque(); frontal = !frontal; encender(); };

  const inicial = p.querySelector(`[data-m="${idInicial}"]`) || p.querySelector('[data-m]');
  elegir(inicial);
  encender();

  return () => {
    flujo?.getTracks().forEach((t) => t.stop());
    document.body.classList.remove('modo-camara');
    visor.destruir();
  };
}
