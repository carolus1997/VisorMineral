import { MINERALES, porId } from '../data/minerales.js';
import { porSimbolo } from '../data/elementos.js';
import { gema } from '../three/formas.js';
import { Visor } from '../three/visor.js';
import { h, sonar, chispa, hablar, estado, coleccionar, sumarGemas, confeti, barajar } from '../ui/ayudantes.js';
import { abrirElemento } from '../ui/fichaElemento.js';

export function pantallaMinerales(raiz) {
  const p = h(`
    <section class="pantalla">
      <h1 class="titulo-neon">Minerales</h1>
      <p class="subtitulo">Los minerales son átomos ordenados en filas perfectas. ¡Elige uno y mira dentro!</p>
      <div class="rejilla-minerales"></div>
    </section>`);
  const rejilla = p.querySelector('.rejilla-minerales');
  for (const m of MINERALES) {
    const tengo = estado.coleccion.includes(m.id);
    rejilla.appendChild(h(`
      <a class="tarjeta-mineral ${tengo ? 'coleccionado' : ''}" href="#mineral-${m.id}" style="--c:${m.color}">
        <div class="gema-icono">${gema(m)}</div>
        <h3>${m.nombre}</h3>
        <p>${m.apodo}</p>
        <span class="formula">${m.formula}</span>
        ${tengo ? '<span class="sello">⭐ En tu colección</span>' : ''}
      </a>`));
  }
  raiz.appendChild(p);
}

export function pantallaMineral(raiz, id) {
  const m = porId[id];
  if (!m) { location.hash = '#minerales'; return; }
  const p = h(`
    <section class="pantalla mineral" style="--c:${m.color}">
      <div class="mineral-escena">
        <div class="escenario" id="escena-cristal"><div class="pista">👆 Toca un átomo · 🤏 Gira y acerca</div></div>
        <div class="controles-3d">
          <label class="deslizador">💥 Separar átomos <input type="range" min="0" max="1" step="0.01" value="0"></label>
          <button class="boton peq destacado" data-accion="piedra">🪨 Ver por fuera</button>
          <button class="boton peq" data-accion="girar">⏸️ Parar giro</button>
          <button class="boton peq" data-accion="celda">🧊 Ver celda</button>
          <a class="boton peq" href="#camara-${m.id}">📷 En mi mesa</a>
        </div>
      </div>
      <div class="mineral-info">
        <a href="#minerales" class="volver">← Minerales</a>
        <h1 class="titulo-neon con-gema">${gema(m)} ${m.nombre}</h1>
        <p class="apodo">${m.apodo} <button class="boton-voz" aria-label="Escuchar">🔊</button></p>
        <p>${m.intro}</p>
        <h3>🧪 Su receta</h3>
        <div class="receta"></div>
        <h3>💪 Dureza: ${m.dureza} de 10</h3>
        <div class="dureza"><div style="width:${m.dureza * 10}%"></div></div>
        <p class="nota">${m.dureza >= 7 ? '¡Puede rayar el cristal!' : m.dureza <= 2.5 ? '¡Lo puedes rayar con la uña!' : 'Una navaja lo puede rayar.'} · Forma: ${m.forma}</p>
        <h3>🔍 ¿Sabías que…?</h3>
        <ul class="datos">${m.datos.map((d) => `<li>${d}</li>`).join('')}</ul>
        <div class="reto"></div>
        <p class="nota">Modelo 3D simplificado para ver bien cómo se ordenan los átomos.</p>
      </div>
    </section>`);
  raiz.appendChild(p);

  // Receta con chips de elementos
  const receta = p.querySelector('.receta');
  m.receta.forEach((r, i) => {
    const e = porSimbolo[r.el];
    const est = m.estilo[r.el];
    if (i) receta.appendChild(h('<span class="mas">+</span>'));
    const b = h(`<button class="ingrediente" style="--c:${est.color}"><span class="bola"></span><b>${r.n}</b> ${e.nombre} <small>(${e.simbolo})</small></button>`);
    b.onclick = () => abrirElemento(e.z);
    receta.appendChild(b);
  });

  const visor = new Visor(p.querySelector('#escena-cristal'), {
    alTocar: (d) => {
      sonar.pop();
      const e = porSimbolo[d.el];
      chispa(`¡Eso es un átomo de ${e.nombre}! Su símbolo es ${e.simbolo}.`);
    },
  });
  const calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cristal = visor.mostrarCristal(m, { viaje: !calma });

  // Viaje de entrada: primero la piedra y luego sus átomos.
  const bPiedra = p.querySelector('[data-accion=piedra]');
  const deslizador = p.querySelector('input[type=range]');
  let porFuera = false;
  const ponerPiedra = (si) => {
    porFuera = si;
    cristal.verPiedra(si);
    bPiedra.textContent = si ? '🔬 Ver por dentro' : '🪨 Ver por fuera';
    if (si) { deslizador.value = 0; cristal.explotar(0); }
  };
  const viaje = calma ? null : setTimeout(() => !porFuera && ponerPiedra(false), 1300);
  bPiedra.onclick = () => {
    clearTimeout(viaje);
    sonar.abrir();
    ponerPiedra(!porFuera);
    chispa(porFuera ? `Así es por fuera. Forma: ${m.forma}. ¡Dentro hay millones y millones de átomos ordenados!` : '¡Nos hacemos pequeñitos, pequeñitos… y vemos sus átomos!', { duracion: 4500 });
  };

  deslizador.oninput = () => { clearTimeout(viaje); if (porFuera || viaje) ponerPiedra(false); cristal.explotar(+deslizador.value); };
  const bGiro = p.querySelector('[data-accion=girar]');
  bGiro.onclick = () => {
    sonar.toque();
    visor.autoGiro = !visor.autoGiro;
    bGiro.textContent = visor.autoGiro ? '⏸️ Parar giro' : '▶️ Girar';
  };
  const bCelda = p.querySelector('[data-accion=celda]');
  if (!cristal.tieneCelda) bCelda.remove();
  let celda = false;
  bCelda.onclick = () => {
    sonar.toque();
    celda = !celda;
    cristal.verCelda(celda);
    if (celda) chispa('Esa caja rosa es la "celda": el trocito que se repite una y otra vez, como una pieza de LEGO, para construir todo el cristal.');
  };

  const leer = `${m.nombre}, ${m.apodo}. ${m.intro}`;
  p.querySelector('.boton-voz').onclick = () => hablar(leer, { forzar: true });
  hablar(leer);

  // Reto para coleccionarlo
  const zonaReto = p.querySelector('.reto');
  if (estado.coleccion.includes(m.id)) {
    zonaReto.innerHTML = '<p class="sello grande">⭐ ¡Ya está en tu colección!</p>';
  } else {
    const opciones = barajar(m.reto.opciones.map((t, i) => ({ t, ok: i === m.reto.ok })));
    zonaReto.innerHTML = `<h3>🏆 Reto: ¡gánalo para tu colección!</h3><p class="pregunta">${m.reto.q}</p><div class="opciones"></div>`;
    const caja = zonaReto.querySelector('.opciones');
    opciones.forEach((o) => {
      const b = h(`<button class="boton opcion">${o.t}</button>`);
      b.onclick = (ev) => {
        if (o.ok) {
          b.classList.add('correcta');
          sonar.bien();
          confeti(ev.clientX, ev.clientY);
          coleccionar(m.id);
          sumarGemas(3);
          chispa(`¡Bravo! ${m.nombre} ya está en tu colección. ¡Has ganado 3 gemas!`);
          setTimeout(() => (zonaReto.innerHTML = '<p class="sello grande">⭐ ¡Ya está en tu colección!</p>'), 1500);
        } else {
          b.classList.add('incorrecta');
          b.disabled = true;
          sonar.mal();
          chispa('¡Casi! Prueba otra vez. Pista: lee el "¿Sabías que…?"');
        }
      };
      caja.appendChild(b);
    });
  }
  return () => { clearTimeout(viaje); visor.destruir(); };
}
