// Utilidades compartidas: progreso guardado, sonidos sintetizados, voz y la mascota "Chispa".

// ---------------- Progreso ----------------
const CLAVE = 'visormineral-v1';
const inicial = { gemas: 0, coleccion: [], elementosVistos: [], sonido: true, voz: true };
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
let vozEs = null;
function elegirVoz() {
  const voces = speechSynthesis.getVoices();
  vozEs = voces.find((v) => v.lang === 'es-ES') || voces.find((v) => v.lang?.startsWith('es')) || null;
}
if ('speechSynthesis' in window) {
  elegirVoz();
  speechSynthesis.onvoiceschanged = elegirVoz;
}
export function hablar(texto, { forzar = false } = {}) {
  if (!('speechSynthesis' in window) || (!estado.voz && !forzar)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(texto.replace(/[₂₃]/g, (c) => ({ '₂': '2', '₃': '3' })[c]));
  u.lang = 'es-ES';
  if (vozEs) u.voice = vozEs;
  u.rate = 0.95;
  u.pitch = 1.15;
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
  const colores = ['#00f0ff', '#ff00e5', '#c6ff00', '#ffee00', '#ff3b6b'];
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
