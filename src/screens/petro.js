// Laboratorio de petrogénesis: cámara de magma y diagrama de presión y temperatura.
import { MAGMAS, PROTOLITOS, FACIES, RESULTADOS, VIAJES, facies, T_MAX, Z_MAX } from '../data/petrologia.js';
import { selector, conVoz } from '../ui/piezas.js';
import { foto } from '../ui/fotos.js';
import { h, sonar, chispa, logro, estado } from '../ui/ayudantes.js';

/** Azar repetible, para que el dibujo no cambie en cada fotograma. */
function azarFijo(semilla) {
  let s = semilla;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}
const entre = (v, a, b) => Math.min(b, Math.max(a, v));
const mezcla = (a, b, t) => {
  const n = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const [x, y] = [n(a), n(b)];
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(',')})`;
};

const mezclaHex = (a, b, t) => '#' + mezcla(a, b, t).match(/\d+/g).map((v) => (+v).toString(16).padStart(2, '0')).join('');

// ---------- Cámara de magma ----------
const W = 640, H = 420;

/** Reparte los cristales de un magma; el tamaño final se ajusta para llenar la roca. */
function repartir(m) {
  const r = azarFijo(m.solido + 13), lista = [];
  const total = m.minerales.reduce((s, x) => s + x.n, 0);
  const lado = Math.sqrt((W * H * 1.5) / total);
  let k = 0;
  for (const mineral of m.minerales)
    for (let i = 0; i < mineral.n; i++, k++) {
      const u = (k * 0.754877 + 0.13) % 1, v = (k * 0.569840 + 0.37) % 1;
      const pesado = mineral.forma === 'grano' || mineral.forma === 'prisma';
      lista.push({ mineral, x: u * W, y: v * H, hunde: pesado ? 0.45 * (1 - v) : 0, giro: r() * Math.PI, tam: lado * (0.75 + r() * 0.5), retraso: r() * 0.35 });
    }
  return lista;
}

function dibujarCristal(c, { mineral, giro, tam }, x, y, g) {
  const t = tam * g;
  c.save();
  c.translate(x, y);
  c.rotate(giro);
  c.beginPath();
  const [a, b, lados] = { grano: [0.55, 0.5, 7], prisma: [0.75, 0.36, 8], tabla: [0.85, 0.34, 4], aguja: [1, 0.2, 6], hoja: [0.6, 0.48, 6], relleno: [0.6, 0.55, 9] }[mineral.forma];
  for (let i = 0; i < lados; i++) {
    const an = (i / lados) * 2 * Math.PI + (lados === 4 ? Math.PI / 4 : 0);
    const k = mineral.forma === 'relleno' ? 0.8 + 0.25 * Math.sin(i * 2.7 + giro * 5) : 1;
    c.lineTo(Math.cos(an) * a * t * k, Math.sin(an) * b * t * k);
  }
  c.closePath();
  c.fillStyle = mineral.color;
  c.fill();
  c.strokeStyle = 'rgba(15,18,30,.55)';
  c.lineWidth = 1.2;
  c.stroke();
  if (mineral.forma === 'tabla' && t > 14) {
    // Las plagioclasas enseñan sus rayitas de macla.
    c.beginPath();
    for (const s of [-0.1, 0.1]) { c.moveTo(-0.5 * t, s * t); c.lineTo(0.5 * t, s * t); }
    c.strokeStyle = 'rgba(15,18,30,.18)';
    c.stroke();
  }
  c.restore();
}

export function verMagma(zona) {
  let id = 'granitico', m, cristales, T, erupcion = null;
  const p = h(`
    <div class="taller">
      <div class="taller-escena">
        <canvas class="camara-magma" width="${W}" height="${H}" role="img" aria-label="Cristales creciendo dentro del magma"></canvas>
        <div class="mandos">
          <label class="deslizador">🌡️ <b class="grados"></b> <input type="range" step="5" aria-label="Temperatura del magma"></label>
          <div class="capas"><button class="boton peq" data-a="enfriar">🐢 Enfriar despacio</button><button class="boton peq destacado" data-a="erupcion">🌋 ¡Erupción!</button><button class="boton peq" data-a="nuevo">🔁 Calentar de nuevo</button></div>
        </div>
      </div>
      <div class="taller-info">
        <h2>La cámara de magma</h2>
        <p>Un magma no se congela de golpe como el agua. Al enfriarse, cada mineral aparece <b>en su turno</b>: primero los que aguantan más calor.</p>
        <div class="elige"></div>
        <p class="nota donde"></p>
        <div class="turnos"></div>
        <div class="resultado" aria-live="polite"></div>
        <p class="nota">🎓 Para mayores: es la serie de Bowen. Las temperaturas son aproximadas y cambian con el agua y la presión.</p>
      </div>
    </div>`);
  zona.append(p);
  const c = p.querySelector('canvas').getContext('2d');
  const barra = p.querySelector('input'), turnos = p.querySelector('.turnos'), resultado = p.querySelector('.resultado');
  p.querySelector('h2').append(conVoz('Un magma no se congela de golpe como el agua. Al enfriarse, cada mineral aparece en su turno: primero los que aguantan más calor.'));
  let cuadro = 0, anterior = '';

  const crecido = (x, temp) => entre((x.mineral.de - temp) / (x.mineral.de - x.mineral.a) * 1.35 - x.retraso, 0, 1);

  function pintar() {
    const ref = erupcion ?? T;
    // El último mineral rellena los huecos que dejan los demás.
    const ultimo = m.minerales.find((x) => x.forma === 'relleno') || m.minerales.find((x) => x.forma === 'tabla');
    const relleno = ultimo.color;
    const liquido = entre((ref - m.solido) / (m.caliente - m.solido), 0, 1);
    c.fillStyle = erupcion !== null ? mezcla(m.minerales[1].color, '#4a4a55', 0.55) : liquido < 0.22 ? mezcla(relleno, mezclaHex(m.color[1], m.color[0], 0.22), liquido / 0.22) : mezcla(m.color[1], m.color[0], liquido);
    c.fillRect(0, 0, W, H);
    if (erupcion !== null) {
      // Lo que quedaba líquido se congela de golpe: granitos diminutos.
      const r = azarFijo(77);
      for (let i = 0; i < 2600; i++) {
        c.fillStyle = m.minerales[Math.floor(r() * m.minerales.length)].color;
        c.globalAlpha = 0.5;
        c.fillRect(r() * W, r() * H, 1.5 + r() * 4, 1.2 + r() * 1.5);
      }
      c.globalAlpha = 1;
    }
    for (const x of [...cristales].sort((a, b) => (b.mineral.forma === 'relleno') - (a.mineral.forma === 'relleno'))) {
      const g = crecido(x, ref);
      if (g < 0.03) continue;
      // Los cristales pesados se hunden mientras quede líquido.
      dibujarCristal(c, x, x.x, x.y + x.hunde * H * Math.min(1, g * 1.4), 0.12 + 0.88 * g);
    }
    p.querySelector('.grados').textContent = `${erupcion !== null ? 'Fría' : T + ' °C'}`;

    turnos.innerHTML = m.minerales.map((x) => {
      const g = entre((x.de - ref) / (x.de - x.a), 0, 1);
      return `<div class="turno"><i style="background:${x.color}"></i><span>${x.nombre}</span><div class="mini-barra"><div style="width:${g * 100}%"></div></div><small>${g === 0 ? 'espera' : g < 1 ? (erupcion !== null ? 'se paró' : 'crece') : 'listo'}</small></div>`;
    }).join('');

    const fin = erupcion !== null ? 'fuera' : T <= m.solido ? 'dentro' : '';
    const clave = id + fin + (fin === 'fuera' ? (liquido > 0.85 ? 'a' : 'b') : '');
    if (clave === anterior) return;
    anterior = clave;
    if (!fin) { resultado.innerHTML = '<p class="curiosidad">🔥 Aún hay líquido. Baja la temperatura… ¡o hazlo explotar a mitad de camino!</p>'; return; }
    const roca = m[fin];
    const conGrandes = fin === 'fuera' && liquido <= 0.85;
    const texto = fin === 'dentro'
      ? `Se enfrió despacio bajo tierra: todos los cristales son grandes y encajan como un puzle.`
      : conGrandes ? 'Los cristales que ya habían crecido se quedaron grandes y el resto se congeló de golpe. Se llama textura porfídica.' : 'Salió casi todo líquido: los cristales son tan pequeños que apenas se ven.';
    resultado.innerHTML = `<h3>¡Has fabricado ${roca.nombre.toLowerCase()}!</h3><p>${texto}</p>${foto(roca.foto, `${roca.nombre} real`)}`;
    sonar.bien();
    const nuevo = logro('magma-' + id + '-' + fin);
    const van = estado.logros.filter((l) => l.startsWith('magma-')).length;
    chispa(`¡Has fabricado ${roca.nombre.toLowerCase()}!${nuevo ? ` Llevas ${van} de 6 rocas. ¡Una gema!` : ''}`, { duracion: 3500 });
  }

  const parar = () => { cancelAnimationFrame(cuadro); cuadro = 0; };
  const reiniciar = () => {
    parar();
    erupcion = null;
    T = m.caliente;
    barra.disabled = false;
    barra.value = T;
    pintar();
  };
  const fila = selector(Object.entries(MAGMAS).map(([k, x]) => ({ id: k, texto: `Magma ${x.nombre.toLowerCase()}`, color: x.color[0] })), id, (k) => {
    id = k;
    m = MAGMAS[k];
    cristales = repartir(m);
    barra.min = m.solido;
    barra.max = m.caliente;
    p.querySelector('.donde').textContent = `Es ${m.mote}. ${m.donde}`;
    reiniciar();
  });
  p.querySelector('.elige').append(fila);
  fila.empezar();

  barra.oninput = () => { parar(); T = +barra.value; pintar(); };
  p.querySelector('[data-a=enfriar]').onclick = () => {
    sonar.toque();
    if (erupcion !== null || T <= m.solido) reiniciar();
    parar();
    let antes = performance.now();
    const paso = (ahora) => {
      T = Math.max(m.solido, T - ((ahora - antes) / 7000) * (m.caliente - m.solido));
      antes = ahora;
      barra.value = T;
      const v = T;
      T = Math.round(T);
      pintar();
      T = v;
      cuadro = T > m.solido ? requestAnimationFrame(paso) : 0;
    };
    cuadro = requestAnimationFrame(paso);
  };
  p.querySelector('[data-a=erupcion]').onclick = () => {
    if (erupcion !== null) return;
    if (T <= m.solido) { chispa('¡Ya es roca sólida! Caliéntala de nuevo para que pueda salir por el volcán.'); return; }
    parar();
    erupcion = T;
    barra.disabled = true;
    sonar.abrir();
    pintar();
  };
  p.querySelector('[data-a=nuevo]').onclick = () => { sonar.toque(); reiniciar(); };
  return parar;
}

// ---------- Presión y calor ----------
const PW = 600, PH = 420;

export function verMetamorfismo(zona) {
  let roca = 'barro', T = 120, z = 4, cuadro = 0, ruta = null, ultima = '';
  const p = h(`
    <div class="taller">
      <div class="taller-escena">
        <div class="diagrama">
          <canvas width="${PW}" height="${PH}" role="img" aria-label="Diagrama de temperatura y profundidad"></canvas>
          <span class="eje x">Más calor →</span><span class="eje y">Más hondo →</span>
        </div>
        <div class="mandos">
          <label class="deslizador">🌡️ <b data-v="T"></b> <input type="range" data-m="T" min="0" max="${T_MAX}" step="5" aria-label="Temperatura"></label>
          <label class="deslizador">⬇️ <b data-v="z"></b> <input type="range" data-m="z" min="0" max="${Z_MAX}" step="0.5" aria-label="Profundidad"></label>
          <span class="rotulo">Viajes de verdad</span>
          <div class="capas">${VIAJES.map((v) => `<button class="boton peq" data-viaje="${v.id}">${v.texto}</button>`).join('')}</div>
        </div>
      </div>
      <div class="taller-info">
        <h2>La cocina de las rocas</h2>
        <p>Elige una roca y arrastra el punto: cambia <b>sin derretirse</b>, solo con calor y presión.</p>
        <div class="elige"></div>
        <div class="resultado"></div>
        <p class="nota">🎓 Para mayores: facies metamórficas con límites simplificados.</p>
      </div>
    </div>`);
  zona.append(p);
  p.querySelector('h2').append(conVoz('Elige una roca y arrastra el punto. Cambia sin derretirse, solo con calor y presión.'));
  const lienzo = p.querySelector('canvas'), c = lienzo.getContext('2d'), resultado = p.querySelector('.resultado');
  const aX = (t) => (t / T_MAX) * PW, aY = (k) => (k / Z_MAX) * PH;

  // Fondo: cada zona con su color, y su nombre en el centro.
  const fondo = document.createElement('canvas');
  fondo.width = PW;
  fondo.height = PH;
  const f = fondo.getContext('2d'), centros = {};
  for (let x = 0; x < PW; x += 4) for (let y = 0; y < PH; y += 4) {
    const k = facies(((x + 2) / PW) * T_MAX, ((y + 2) / PH) * Z_MAX);
    f.fillStyle = FACIES[k].c;
    f.fillRect(x, y, 4, 4);
    const q = (centros[k] ??= { x: 0, y: 0, n: 0 });
    q.x += x; q.y += y; q.n++;
  }
  f.font = '600 15px Fredoka, sans-serif';
  f.textAlign = 'center';
  const ROTULOS = { nada: 'Sin cambios', baja: 'Muy bajo', verde: 'Verdes', anfibolita: 'Anfibolitas', granulita: 'Granulitas', azul: 'Azules', eclogita: 'Eclogitas', corneana: 'Contacto', fusion: '¡Se derrite!' };
  for (const [k, q] of Object.entries(centros)) {
    f.fillStyle = 'rgba(13,18,32,.6)';
    const w = f.measureText(ROTULOS[k]).width + 12, x = entre(q.x / q.n, w / 2 + 2, PW - w / 2 - 2), y = q.y / q.n;
    f.fillRect(x - w / 2, y - 15, w, 21);
    f.fillStyle = '#fff';
    f.fillText(ROTULOS[k], x, y);
  }

  function pintar(hablarlo = false) {
    c.drawImage(fondo, 0, 0);
    if (ruta) {
      c.beginPath();
      ruta.forEach(([t, k]) => c.lineTo(aX(t), aY(k)));
      c.strokeStyle = 'rgba(255,255,255,.85)';
      c.lineWidth = 3;
      c.setLineDash([8, 7]);
      c.stroke();
      c.setLineDash([]);
    }
    c.beginPath();
    c.arc(entre(aX(T), 12, PW - 12), entre(aY(z), 12, PH - 12), 12, 0, 7);
    c.fillStyle = '#fff';
    c.fill();
    c.lineWidth = 4;
    c.strokeStyle = '#0d1220';
    c.stroke();
    for (const [k, v, t] of [['T', T, `${Math.round(T)} °C`], ['z', z, `${Math.round(z)} km`]]) {
      p.querySelector(`[data-v=${k}]`).textContent = t;
      p.querySelector(`[data-m=${k}]`).value = v;
    }
    mostrar(facies(T, z), hablarlo);
  }

  function mostrar(k, hablarlo, recuerdo = '') {
    const clave = roca + k + recuerdo;
    if (clave === ultima) return;
    ultima = clave;
    const r = RESULTADOS[roca][k], fa = FACIES[k];
    resultado.innerHTML = `
      <h3>${r.nombre}</h3>
      <p><span class="chip" style="--c:${fa.c}">${fa.nombre}</span></p>
      <p>${r.desc}</p>
      ${recuerdo ? `<p class="curiosidad">🧠 ${recuerdo}</p>` : `<p>${fa.desc}</p>`}
      <p class="nota">💎 Minerales pista en rocas de barro o basalto: ${fa.minerales}.</p>
      ${foto(r.foto, `${r.nombre} real`)}`;
    const nuevo = logro('facies-' + k);
    const van = estado.logros.filter((l) => l.startsWith('facies-')).length;
    if (nuevo && van === Object.keys(FACIES).length) chispa('¡Has visitado todas las zonas del metamorfismo! Eres petrólogo de honor.');
    else if (hablarlo) chispa(`${r.nombre}. ${r.desc}`, { duracion: 4000 });
  }

  const parar = () => { cancelAnimationFrame(cuadro); cuadro = 0; };
  const libre = () => { parar(); ruta = null; };
  const mover = (e) => {
    const q = lienzo.getBoundingClientRect();
    T = entre(((e.clientX - q.left) / q.width) * T_MAX, 0, T_MAX);
    z = entre(((e.clientY - q.top) / q.height) * Z_MAX, 0, Z_MAX);
    pintar();
  };
  lienzo.onpointerdown = (e) => { libre(); lienzo.setPointerCapture(e.pointerId); lienzo.onpointermove = mover; mover(e); };
  lienzo.onpointerup = lienzo.onpointercancel = () => { if (!lienzo.onpointermove) return; lienzo.onpointermove = null; sonar.pop(); };
  p.querySelectorAll('[data-m]').forEach((i) => (i.oninput = () => { libre(); if (i.dataset.m === 'T') T = +i.value; else z = +i.value; pintar(); }));
  p.querySelectorAll('[data-viaje]').forEach((b) => (b.onclick = () => {
    parar();
    sonar.abrir();
    const v = VIAJES.find((x) => x.id === b.dataset.viaje);
    ruta = v.ruta;
    chispa(v.cuento);
    const inicio = performance.now(), tramos = ruta.length - 1;
    const paso = (ahora) => {
      const k = entre(((ahora - inicio) / 9000) * tramos, 0, tramos), i = Math.min(Math.floor(k), tramos - 1), q = k - i;
      T = ruta[i][0] + (ruta[i + 1][0] - ruta[i][0]) * q;
      z = ruta[i][1] + (ruta[i + 1][1] - ruta[i][1]) * q;
      pintar();
      if (k < tramos) { cuadro = requestAnimationFrame(paso); return; }
      const [tp, zp] = ruta.reduce((a, x) => (x[0] > a[0] ? x : a));
      mostrar(facies(tp, zp), false, `Ha vuelto a la superficie, pero la roca recuerda su momento más caliente: ${tp} °C a ${zp} km. ¡Así los geólogos leen su historia!`);
    };
    cuadro = requestAnimationFrame(paso);
  }));
  const fila = selector(Object.entries(PROTOLITOS).map(([k, x]) => ({ id: k, texto: `${x.nombre} (${x.mote})`, color: '#c9b18f' })), roca, (k) => { roca = k; pintar(); });
  p.querySelector('.elige').append(fila);
  fila.empezar();
  return parar;
}
