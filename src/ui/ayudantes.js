// Utilidades compartidas: progreso guardado, sonidos sintetizados, voz y la mascota "Chispa".

// ---------------- Progreso ----------------
const CLAVE = 'visormineral-v1';
const inicial = { gemas: 0, coleccion: [], elementosVistos: [], logros: [], sonido: true, voz: true, vozElegida: null, vozLenta: false };
function cargar() {
  try { return JSON.parse(localStorage.getItem(CLAVE) || '{}'); } catch { return {}; }
}
export const estado = { ...inicial, ...cargar() };
const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(estado)); } catch { /* sin almacenamiento: seguimos igual */ } };

export function sumarGemas(n) {
  estado.gemas += n;
  guardar();
  document.dispatchEvent(new CustomEvent('gemas', { detail: { n } }));
}
export function coleccionar(id) {
  if (estado.coleccion.includes(id)) return false;
  estado.coleccion.push(id);
  guardar();
  return true;
}
export function verElemento(z) {
  if (estado.elementosVistos.includes(z)) return false;
  estado.elementosVistos.push(z);
  guardar();
  return true;
}
/** Premio que solo se gana una vez. */
export function logro(clave, gemas = 1) {
  if (estado.logros.includes(clave)) return false;
  estado.logros.push(clave);
  sumarGemas(gemas);
  return true;
}
export function ajustar(clave, valor) {
  estado[clave] = valor;
  guardar();
}

// ---------------- Sonidos (sin archivos: los fabricamos con Web Audio) ----------------
let ctx = null;
function audio() {
  ctx ??= new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function nota(freq, inicio, dur, tipo = 'sine', vol = 0.15, hasta = null) {
  const a = audio();
  const o = a.createOscillator(), g = a.createGain();
  o.type = tipo;
  const t0 = a.currentTime + inicio;
  o.frequency.setValueAtTime(freq, t0);
  if (hasta) o.frequency.exponentialRampToValueAtTime(hasta, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(a.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
}
export const sonar = {
  toque() { if (estado.sonido) nota(880, 0, 0.08, 'triangle', 0.08, 1320); },
  abrir() { if (estado.sonido) nota(300, 0, 0.35, 'sine', 0.12, 1200); },
  bien() { if (estado.sonido) [523, 659, 784, 1046].forEach((f, i) => nota(f, i * 0.08, 0.25, 'triangle', 0.12)); },
  mal() { if (estado.sonido) { nota(220, 0, 0.18, 'square', 0.06); nota(180, 0.15, 0.25, 'square', 0.06); } },
  gema() { if (estado.sonido) [1318, 1760, 2093].forEach((f, i) => nota(f, i * 0.06, 0.18, 'sine', 0.1)); },
  pop() { if (estado.sonido) nota(500, 0, 0.12, 'sine', 0.12, 900); },
  quitar() { if (estado.sonido) nota(700, 0, 0.12, 'sine', 0.1, 350); },
};

// ---------------- Voz ----------------
// No todas las voces del dispositivo sirven: algunas son robóticas o de broma ("Abuela", "Rocko"…).
const RARAS = /eddy|flo\b|grandma|grandpa|abuel|reed|rocko|sandy|shelley|espeak|novelty/i;
const ROBOT = /helena|laura|pablo|sabina|raul|raúl|desktop/i;
const BONITAS = /natural|neural|online|google|siri|premium|enhanced|mejorad|elvira|ximena|dalia|mónica|monica|marisol|paulina/i;
const nota_ = (v) =>
  (RARAS.test(v.name) ? -100 : 0) + (BONITAS.test(v.name) ? 20 : 0) + (ROBOT.test(v.name) && !/natural/i.test(v.name) ? -20 : 0) +
  (/natural|neural|premium/i.test(v.name) ? 10 : 0) + (/es[-_]ES/i.test(v.lang) ? 5 : 0);
export const vocesEspanol = () =>
  'speechSynthesis' in window
    ? speechSynthesis.getVoices().filter((v) => /^es/i.test(v.lang) && !RARAS.test(v.name)).sort((x, y) => nota_(y) - nota_(x))
    : [];
export const esRobotica = (v) => ROBOT.test(v.name) && !/natural/i.test(v.name);
const vozActual = () => {
  const voces = vocesEspanol();
  return voces.find((v) => v.voiceURI === estado.vozElegida) || voces[0] || null;
};
if ('speechSynthesis' in window) speechSynthesis.getVoices(); // despierta la lista de voces

/** Lee en voz alta. "forzar" = lo ha pedido el niño con el botón del altavoz. */
export function hablar(texto, { forzar = false } = {}) {
  if (!('speechSynthesis' in window) || (!estado.voz && !forzar)) return;
  const v = vozActual();
  // Si solo hay voces robóticas y nadie ha elegido una, no hablamos sin que nos lo pidan.
  if (!forzar && v && esRobotica(v) && !estado.vozElegida) return;
  speechSynthesis.cancel();
  const limpio = texto
    .replace(/[₂₃₈]/g, (c) => ({ '₂': '2', '₃': '3', '₈': '8' })[c])
    .replace(/\p{Extended_Pictographic}|\uFE0F/gu, '')
    .replace(/°C/g, 'grados')
    .replace(/[→·]/g, ',');
  const u = new SpeechSynthesisUtterance(limpio);
  u.lang = v?.lang || 'es-ES';
  if (v) u.voice = v;
  u.rate = estado.vozLenta ? 0.85 : 1;
  u.pitch = 1; // tono natural: subirlo hacía que sonara raro
  u.volume = 0.9;
  speechSynthesis.speak(u);
}
export const callar = () => 'speechSynthesis' in window && speechSynthesis.cancel();

// ---------------- Mascota ----------------
let temporizador = null;
export function chispa(texto, { voz = true, duracion = 6000 } = {}) {
  const b = document.querySelector('#chispa-bocadillo');
  const m = document.querySelector('#chispa');
  if (!b) return;
  clearTimeout(pendiente);
  b.textContent = texto;
  b.classList.add('visible');
  m.classList.remove('salta');
  void m.offsetWidth;
  m.classList.add('salta');
  clearTimeout(temporizador);
  temporizador = setTimeout(() => b.classList.remove('visible'), duracion);
  if (voz) hablar(texto);
}

let pendiente = null;
/** Como chispa(), pero con espera; se cancela sola si se cambia de pantalla. */
export function chispaLuego(ms, ...args) {
  clearTimeout(pendiente);
  pendiente = setTimeout(() => chispa(...args), ms);
}
export function esconderChispa() {
  clearTimeout(pendiente);
  clearTimeout(temporizador);
  document.querySelector('#chispa-bocadillo')?.classList.remove('visible');
}

// ---------------- Pequeñas utilidades ----------------
const SINGULAR = { protones: 'protón', neutrones: 'neutrón', electrones: 'electrón', gemas: 'gema' };
export const plural = (n, palabra) => (n === 1 ? SINGULAR[palabra] : palabra);
/** "el Oro", "la Plata" / "del Oro", "de la Plata" */
export const el = (e) => `${e.simbolo === 'Ag' ? 'la' : 'el'} ${e.nombre}`;
export const del = (e) => `${e.simbolo === 'Ag' ? 'de la' : 'del'} ${e.nombre}`;
export function h(html) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}
export const azar = (arr) => arr[Math.floor(Math.random() * arr.length)];
export function barajar(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function confeti(x = innerWidth / 2, y = innerHeight / 2) {
  const colores = ['#54cfd7', '#d754c9', '#b9d754', '#d7ce54', '#dd6e89'];
  for (let i = 0; i < 40; i++) {
    const c = document.createElement('div');
    c.className = 'confeti';
    c.style.left = x + 'px';
    c.style.top = y + 'px';
    c.style.background = azar(colores);
    c.style.setProperty('--dx', (Math.random() - 0.5) * 500 + 'px');
    c.style.setProperty('--dy', (Math.random() - 0.8) * 500 + 'px');
    c.style.setProperty('--r', Math.random() * 720 + 'deg');
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 1300);
  }
}
