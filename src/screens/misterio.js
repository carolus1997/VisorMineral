// Juego "La piedra misteriosa": identificar un mineral con las pruebas de los geólogos.
import { MINERALES } from '../data/minerales.js';
import { FICHAS } from '../data/geologia.js';
import { gema } from '../three/formas.js';
import { foto } from '../ui/fotos.js';
import { h, sonar, chispa, confeti, sumarGemas, azar } from '../ui/ayudantes.js';

const durezaGrupo = (d) => (d <= 2.5 ? 0 : d < 5.5 ? 1 : 2);
const pesoGrupo = (p) => (p < 1 ? 0 : p < 2.8 ? 1 : p < 4 ? 2 : p < 8 ? 3 : 4);
// Color con el que se suele ver cada mineral
const COLORES = {
  halita: 'Transparente', cuarzo: 'Transparente', diamante: 'Transparente', grafito: 'Gris oscuro', pirita: 'Dorado', fluorita: 'Morado, verde o azul',
  oro: 'Dorado', hielo: 'Transparente', calcita: 'Blanco o transparente', galena: 'Gris plateado', esfalerita: 'Marrón o color miel', cobre: 'Rojizo, como una moneda',
  cuprita: 'Rojo oscuro', rutilo: 'Rojizo o negro', azufre: 'Amarillo', yeso: 'Transparente o blanco', aragonito: 'Marrón rojizo', barita: 'Blanco o azulado',
  magnetita: 'Negro', hematites: 'Gris brillante o rojo', corindon: 'Rojo, azul o de colores', olivino: 'Verde', cinabrio: 'Rojo intenso', berilo: 'Verde o azul', granate: 'Rojo oscuro',
  plata: 'Gris plateado', casiterita: 'Marrón o negro', calcopirita: 'Dorado verdoso', malaquita: 'Verde con bandas', azurita: 'Azul intenso',
  celestina: 'Azul muy clarito', dolomita: 'Blanco o rosado', ortosa: 'Rosa o blanco', moscovita: 'Plateado y transparente', turmalina: 'Negro',
  topacio: 'Transparente o dorado', circon: 'Marrón rojizo', andalucita: 'Rosado o marrón',
  uraninita: 'Negro como la pez', platino: 'Gris blanquecino', silvina: 'Blanco, rosa o rojizo', scheelita: 'Blanco o color miel', estibina: 'Gris plomo',
  molibdenita: 'Gris azulado', apatito: 'Verde, azul o amarillo', espodumena: 'Rosa, verde o blanco', cianita: 'Azul', espinela: 'Rojo o rosa', cromita: 'Negro',
};
const ESPECIAL = {
  vinagre: { calcita: '¡Hace burbujas! 🫧', aragonito: '¡Hace burbujas! 🫧' },
  agua: { halita: '¡Se va deshaciendo poco a poco!', silvina: '¡Se va deshaciendo poco a poco!', hielo: '¡Flota y se derrite!' },
  luz: { fluorita: '¡Brilla en la oscuridad! 💜', scheelita: '¡Brilla azul celeste! 💙' },
  iman: { magnetita: '¡El imán se pega! 🧲' },
  dedos: { grafito: 'Los dedos se quedan negros ✏️', molibdenita: 'Los dedos se quedan grises y resbalan ✏️', azufre: 'Huele un poco a cerilla 🌋' },
};

// Cada prueba: qué grupo le toca a un mineral (para comparar) y cómo se cuenta.
export const PRUEBAS = {
  color: { icono: '🎨', nombre: 'Color', ayuda: 'Mirarlo bien a la luz del día.', grupo: (m) => COLORES[m.id] || '?', texto: (m) => `Color: ${(COLORES[m.id] || '?').toLowerCase()}` },
  raya: { icono: '🖍️', nombre: 'Raya', ayuda: 'Frotar en porcelana: ¿de qué color es el polvo?', grupo: (m) => FICHAS[m.id].raya[0], texto: (m) => `Polvo: ${FICHAS[m.id].raya[0].toLowerCase()}`, color: (m) => FICHAS[m.id].raya[1] },
  dureza: { icono: '💅', nombre: 'Rayar', ayuda: '¿Lo raya la uña? ¿Y una navaja?', grupo: (m) => durezaGrupo(m.dureza), texto: (m) => ['Blando: lo raya la uña, o casi', 'Medio: lo raya una navaja', 'Duro: él raya el vidrio'][durezaGrupo(m.dureza)] },
  brillo: { icono: '✨', nombre: 'Brillo', ayuda: 'Ponerlo al sol y moverlo.', grupo: (m) => FICHAS[m.id].brillo, texto: (m) => `Brillo: ${FICHAS[m.id].brillo.toLowerCase()}` },
  peso: { icono: '⚖️', nombre: 'Peso', ayuda: 'Cogerlo con la mano y comparar.', grupo: (m) => pesoGrupo(FICHAS[m.id].peso), texto: (m) => ['Ligerísimo: ¡flota!', 'Normal, como una piedra', 'Un poco pesado', 'Pesado para su tamaño', '¡Pesadísimo!'][pesoGrupo(FICHAS[m.id].peso)] },
  vinagre: { icono: '🧪', nombre: 'Vinagre', ayuda: 'Una gota de vinagre fuerte.', nada: 'No pasa nada' },
  agua: { icono: '💧', nombre: 'Agua', ayuda: 'Un ratito en agua templada.', nada: 'Solo se moja' },
  luz: { icono: '🔦', nombre: 'Luz violeta', ayuda: 'A oscuras, con una linterna ultravioleta.', nada: 'Sigue oscuro' },
  iman: { icono: '🧲', nombre: 'Imán', ayuda: 'Acercarle un imán.', nada: 'No pasa nada' },
  dedos: { icono: '👆', nombre: 'Tocar', ayuda: 'Frotarlo con los dedos y olerlos.', nada: 'Los dedos quedan limpios' },
};
for (const [id, p] of Object.entries(PRUEBAS)) if (!p.grupo) {
  p.grupo = (m) => ESPECIAL[id][m.id] || p.nada;
  p.texto = p.grupo;
}

export function juegoMisterio(raiz) {
  const p = h(`
    <section class="pantalla misterio">
      <a href="#juegos" class="volver">← Juegos</a>
      <div class="mision"><h2>La piedra misteriosa</h2><p>Haz pruebas como un geólogo, descarta minerales y adivina cuál es. ¡Cuantas menos pruebas, más estrellas!</p></div>
      <div class="mesa">
        <div class="piedra-oculta"></div>
        <div>
          <div class="pruebas">${Object.entries(PRUEBAS).map(([id, x]) => `<button class="prueba" data-p="${id}" title="${x.ayuda}"><span>${x.icono}</span><b>${x.nombre}</b><small>${x.ayuda}</small></button>`).join('')}</div>
          <div class="cuaderno" aria-live="polite"></div>
        </div>
      </div>
      <div class="modo-carta capas">
        <span class="rotulo">Al tocar una carta:</span>
        <button class="chip" data-modo="descartar" style="--c:#e88f8f">✖️ Descartar</button>
        <button class="chip" data-modo="elegir" style="--c:#b9d754">✅ ¡Es este!</button>
      </div>
      <div class="cartas"></div>
      <div class="final" aria-live="polite"></div>
    </section>`);
  raiz.append(p);
  const cuaderno = p.querySelector('.cuaderno'), cartas = p.querySelector('.cartas'), final = p.querySelector('.final'), oculta = p.querySelector('.piedra-oculta');
  let secreto = null, hechas, fallos, modo, fin;

  const datosCarta = (m) => [...hechas].map((id) => {
    const x = PRUEBAS[id];
    return `<small>${x.color ? `<i class="raya" style="background:${x.color(m)}"></i>` : x.icono} ${x.texto(m).replace(/^(Polvo|Brillo|Color): /, '')}</small>`;
  }).join('');
  const ponerModo = (x) => {
    modo = x;
    p.querySelectorAll('[data-modo]').forEach((b) => { b.classList.toggle('activo', b.dataset.modo === x); b.setAttribute('aria-pressed', b.dataset.modo === x); });
  };
  p.querySelectorAll('[data-modo]').forEach((b) => (b.onclick = () => { sonar.toque(); ponerModo(b.dataset.modo); }));

  function nueva() {
    secreto = azar(MINERALES.filter((m) => m !== secreto));
    hechas = new Set();
    fallos = 0;
    fin = false;
    final.innerHTML = '';
    cuaderno.innerHTML = '<p class="nota">📓 Tu cuaderno está vacío. Elige una prueba.</p>';
    oculta.innerHTML = '<span class="interrogacion">?</span>';
    p.querySelectorAll('.prueba').forEach((b) => (b.disabled = false));
    cartas.innerHTML = '';
    for (const m of MINERALES) {
      const c = h(`<button class="carta" data-id="${m.id}" style="--c:${m.color}" aria-pressed="false">${gema(m)}<b>${m.nombre}</b><span class="pistas"></span></button>`);
      c.onclick = () => tocar(m, c);
      cartas.append(c);
    }
    ponerModo('descartar');
  }

  p.querySelectorAll('.prueba').forEach((b) => (b.onclick = () => {
    const id = b.dataset.p, x = PRUEBAS[id];
    if (fin || hechas.has(id)) return;
    hechas.add(id);
    b.disabled = true;
    sonar.pop();
    if (hechas.size === 1) cuaderno.innerHTML = '';
    cuaderno.append(h(`<p>${x.icono} <b>${x.nombre}:</b> ${x.color ? `<i class="raya" style="background:${x.color(secreto)}"></i> ` : ''}${x.texto(secreto)}</p>`));
    // Cada carta enseña lo que daría ese mineral: comparar es cosa del jugador.
    for (const m of MINERALES) cartas.querySelector(`[data-id=${m.id}] .pistas`).innerHTML = datosCarta(m);
    chispa(`${x.texto(secreto)}. ¿Qué cartas no encajan? ¡Descártalas!`, { duracion: 3500 });
  }));

  function tocar(m, c) {
    if (fin) return;
    if (modo === 'descartar') {
      c.setAttribute('aria-pressed', c.classList.toggle('fuera'));
      sonar.toque();
      return;
    }
    if (!hechas.size) { chispa('¡Sin pruebas no vale! Haz al menos una.'); return; }
    if (m !== secreto) {
      fallos++;
      c.classList.add('fuera');
      c.setAttribute('aria-pressed', true);
      sonar.mal();
      const choca = [...hechas].find((id) => PRUEBAS[id].grupo(m) !== PRUEBAS[id].grupo(secreto));
      chispa(choca ? `No puede ser ${m.nombre}: mira la prueba "${PRUEBAS[choca].nombre}".` : `${m.nombre} encajaba, ¡pero no es! Haz otra prueba para distinguirlos.`);
      ponerModo('descartar');
      return;
    }
    fin = true;
    const estrellas = Math.max(1, (hechas.size <= 2 ? 3 : hechas.size <= 4 ? 2 : 1) - fallos);
    sonar.bien();
    confeti();
    sumarGemas(estrellas);
    oculta.innerHTML = foto(secreto.id, `${secreto.nombre} de verdad`) || gema(secreto);
    final.innerHTML = `<h3>${'⭐'.repeat(estrellas)}${'☆'.repeat(3 - estrellas)} ¡Era ${secreto.nombre}!</h3><p>Lo has descubierto con ${hechas.size} ${hechas.size === 1 ? 'prueba' : 'pruebas'}${fallos ? ` y ${fallos} ${fallos === 1 ? 'fallo' : 'fallos'}` : ''}. ${secreto.intro}</p><div class="capas"><button class="boton">🔁 Otra piedra</button><a class="boton" href="#mineral-${secreto.id}">Ver sus átomos</a></div>`;
    final.querySelector('button').onclick = () => { sonar.toque(); nueva(); p.scrollIntoView({ behavior: 'smooth' }); };
    chispa(`¡Correcto! Era ${secreto.nombre}.`);
  }
  nueva();
}
