// Motor 3D neón: dibuja átomos (modelo de Bohr) y cristales con efecto "bloom".
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { generarCristal } from './cristales.js';
import { formaExterior, piedra } from './formas.js';
import { empaquetarNucleo } from './nucleo.js';

const ESFERA = new THREE.SphereGeometry(1, 28, 20);
const ESFERA_NUCLEO = new THREE.SphereGeometry(1, 20, 14);
const CILINDRO = new THREE.CylinderGeometry(1, 1, 1, 10, 1, true);
const COLORES_CAPA = ['#54cfd7', '#d754c9', '#b9d754', '#d7b054', '#9276df', '#dd6e89', '#76df99'];
export const COLOR_PROTON = '#dc6a87';
export const COLOR_NEUTRON = '#838ee2';
export const COLOR_ELECTRON = '#54cfd7';

export function brillo(color, intensidad = 0.9) {
  const m = new THREE.MeshStandardMaterial({
    color, emissive: color, emissiveIntensity: intensidad, roughness: 0.3, metalness: 0.1,
  });
  // Borde luminoso (fresnel): da el aspecto de bola de neón.
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      totalEmissiveRadiance += diffuseColor.rgb * 0.75 * pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 2.6);`);
  };
  return m;
}

export class Visor {
  constructor(contenedor, { transparente = false, autoGiro = true, alTocar = null } = {}) {
    this.contenedor = contenedor;
    this.alTocar = alTocar;
    this.actualizadores = [];
    this.transparente = transparente;

    const r = (this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: transparente }));
    r.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    r.toneMapping = THREE.ACESFilmicToneMapping;
    if (transparente) r.setClearColor(0x000000, 0);
    contenedor.appendChild(r.domElement);
    r.domElement.classList.add('lienzo3d');

    this.escena = new THREE.Scene();
    this.camara = new THREE.PerspectiveCamera(45, 1, 0.1, 400);
    this.camara.position.set(0, 2, 14);

    this.escena.add(new THREE.AmbientLight(0xffffff, 0.25));
    const l1 = new THREE.PointLight(0xffd9c0, 12, 0, 1.2); l1.position.set(8, 8, 8);
    const l2 = new THREE.PointLight(0xbcd8ff, 12, 0, 1.2); l2.position.set(-8, -4, 6);
    const l3 = new THREE.DirectionalLight(0xffffff, 0.9); l3.position.set(3, 10, 10);
    this.escena.add(l1, l2, l3);

    if (!transparente) {
      this.escena.background = crearNebulosa();
      this.escena.add(crearEstrellas());
    }

    this.controles = new OrbitControls(this.camara, r.domElement);
    this.controles.enableDamping = true;
    this.controles.autoRotate = autoGiro;
    this.controles.autoRotateSpeed = 1.2;
    this.controles.enablePan = false;

    this.grupo = new THREE.Group();
    this.escena.add(this.grupo);

    if (!transparente) {
      this.composer = new EffectComposer(r);
      this.composer.addPass(new RenderPass(this.escena, this.camara));
      this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.14, 0.2, 0.9);
      this.composer.addPass(this.bloom);
      this.composer.addPass(new OutputPass());
    }

    this.ro = new ResizeObserver(() => this.redimensionar());
    this.ro.observe(contenedor);
    this.redimensionar();

    this._prepararToques();
    this.reloj = new THREE.Timer();
    r.setAnimationLoop(() => this._tick());
  }

  redimensionar() {
    const w = this.contenedor.clientWidth || 1, h = this.contenedor.clientHeight || 1;
    this.renderer.setSize(w, h, false);
    this.camara.aspect = w / h;
    this.camara.updateProjectionMatrix();
    this.composer?.setSize(w, h);
  }

  _tick() {
    this.reloj.update();
    const dt = Math.min(this.reloj.getDelta(), 0.05);
    const t = this.reloj.getElapsed();
    for (const f of [...this.actualizadores]) f(dt, t);
    this.controles.update();
    if (this.composer) this.composer.render();
    else this.renderer.render(this.escena, this.camara);
  }

  _prepararToques() {
    const ray = new THREE.Raycaster();
    let inicio = null;
    const el = this.renderer.domElement;
    el.addEventListener('pointerdown', (e) => (inicio = [e.clientX, e.clientY]));
    el.addEventListener('pointerup', (e) => {
      if (!inicio || Math.hypot(e.clientX - inicio[0], e.clientY - inicio[1]) > 8) return;
      const rect = el.getBoundingClientRect();
      const p = new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      ray.setFromCamera(p, this.camara);
      const hit = ray.intersectObjects(this.grupo.children, true).find((h) => h.object.userData.tocable);
      if (hit) {
        this._latido(hit.object, hit.instanceId);
        this.alTocar?.(hit.object.userData, hit);
      }
    });
  }

  _latido(obj, i) {
    if (obj.isInstancedMesh) {
      const base = new THREE.Matrix4(), m = new THREE.Matrix4();
      const vivo = (obj.userData.latiendo ??= new Set());
      if (vivo.has(i)) return;
      vivo.add(i);
      obj.getMatrixAt(i, base);
      let t = 0;
      const f = (dt) => {
        t = Math.min(t + dt / 0.4, 1);
        const s = 1 + 0.5 * Math.sin(t * Math.PI);
        obj.setMatrixAt(i, m.copy(base).scale(new THREE.Vector3(s, s, s)));
        obj.instanceMatrix.needsUpdate = true;
        if (t === 1) { vivo.delete(i); this.actualizadores.splice(this.actualizadores.indexOf(f), 1); }
      };
      this.actualizadores.push(f);
      return;
    }
    const base = obj.userData.escalaBase ?? obj.scale.x;
    obj.userData.escalaBase = base;
    let t = 0;
    const f = (dt) => {
      t += dt;
      const s = base * (1 + 0.5 * Math.sin(Math.min(t / 0.4, 1) * Math.PI));
      obj.scale.setScalar(s);
      if (t > 0.4) { obj.scale.setScalar(base); this.actualizadores.splice(this.actualizadores.indexOf(f), 1); }
    };
    this.actualizadores.push(f);
  }

  limpiar() {
    this.actualizadores.length = 0;
    this.grupo.traverse((o) => {
      if (o.isInstancedMesh) o.dispose();
      if (o.material && o.material.dispose) o.material.dispose();
      if (o.geometry && o.geometry !== ESFERA && o.geometry !== ESFERA_NUCLEO && o.geometry !== CILINDRO) o.geometry.dispose();
    });
    this.grupo.clear();
    this.grupo.rotation.set(0, 0, 0);
  }

  encuadrar(radio, suave = false) {
    // En pantallas estrechas manda el ancho, no el alto.
    const medio = Math.atan(Math.tan((this.camara.fov * Math.PI) / 360) * Math.min(1, this.camara.aspect));
    const d = radio / Math.sin(medio);
    const dir = this.camara.position.clone().normalize();
    if (suave) {
      let t = 0;
      const desde = this.camara.position.length();
      const f = (dt) => {
        t = Math.min(t + dt / 0.7, 1);
        this.camara.position.setLength(desde + (d - desde) * (1 - (1 - t) ** 3));
        if (t === 1) this.actualizadores.splice(this.actualizadores.indexOf(f), 1);
      };
      this.actualizadores.push(f);
    } else this.camara.position.copy(dir.multiplyScalar(d));
    this.controles.target.set(0, 0, 0);
    this.controles.minDistance = radio * 0.6;
    this.controles.maxDistance = d * 3;
  }

  // ---------- ÁTOMO (modelo de Bohr) ----------
  // temblor (0…1): un núcleo inestable tiembla, como si estuviera a punto de romperse.
  mostrarAtomo({ protones, neutrones, capas, temblor = 0 }) {
    this.limpiar();
    const total = protones + neutrones;
    const nucleo = new THREE.Group();
    const r0 = 0.26;
    const { puntos, radio: rEmpaque } = empaquetarNucleo(protones, neutrones);
    const rN = r0 * rEmpaque;
    // Dos "enjambres" (protones y neutrones): se dibujan todos, aunque sean 294.
    for (const [esProton, color, luz] of [[true, COLOR_PROTON, 0.5], [false, COLOR_NEUTRON, 0.4]]) {
      const mios = puntos.filter((p) => p[3] === esProton);
      if (!mios.length) continue;
      const m = new THREE.InstancedMesh(ESFERA_NUCLEO, brillo(color, luz), mios.length);
      const mat = new THREE.Matrix4();
      mios.forEach((p, i) => m.setMatrixAt(i, mat.makeScale(r0, r0, r0).setPosition(p[0] * r0, p[1] * r0, p[2] * r0)));
      m.userData = { tocable: true, tipo: esProton ? 'proton' : 'neutron' };
      nucleo.add(m);
    }
    this.grupo.add(nucleo);
    if (!total) {
      // Átomo vacío: una burbuja que espera sus primeras bolitas.
      const hueco = new THREE.Mesh(new THREE.IcosahedronGeometry(0.7, 1), new THREE.MeshBasicMaterial({ color: '#9276df', wireframe: true, transparent: true, opacity: 0.55 }));
      nucleo.add(hueco);
    }
    this.actualizadores.push((dt, t) => {
      nucleo.rotation.y += dt * 0.4;
      nucleo.scale.setScalar(1 + Math.sin(t * 3) * 0.02);
      if (temblor) nucleo.position.set(...[0, 1, 2].map(() => (Math.random() - 0.5) * temblor * rN * 0.12));
    });

    const matE = brillo(COLOR_ELECTRON, 0.9);
    let radioMax = rN + 1;
    capas.forEach((n, k) => {
      if (!n) return;
      const radio = rN + 1.3 + k * 1.0;
      radioMax = radio;
      const color = COLORES_CAPA[k % COLORES_CAPA.length];
      const capa = new THREE.Group();
      capa.rotation.x = Math.PI / 2 + (k % 2 ? 0.35 : -0.25) * (k ? 1 : 0.4);
      capa.rotation.y = k * 0.5;
      const anillo = new THREE.Mesh(
        new THREE.TorusGeometry(radio, 0.022, 8, 160),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.75 }),
      );
      capa.add(anillo);
      const giro = new THREE.Group();
      const estela = crearEstela(radio, Math.min(0.75, (Math.PI * 1.4) / n));
      const matEstela = new THREE.MeshBasicMaterial({ color, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
      for (let i = 0; i < n; i++) {
        const e = new THREE.Mesh(ESFERA, matE);
        const a = (i / n) * Math.PI * 2;
        e.position.set(Math.cos(a) * radio, Math.sin(a) * radio, 0);
        e.scale.setScalar(0.16);
        e.userData = { tocable: true, tipo: 'electron', capa: k + 1 };
        giro.add(e);
        const cola = new THREE.Mesh(estela, matEstela);
        cola.rotation.z = a;
        giro.add(cola);
      }
      capa.add(giro);
      this.grupo.add(capa);
      const vel = 1.6 / Math.pow(k + 1, 0.8);
      this.actualizadores.push((dt) => (giro.rotation.z += dt * vel));
    });
    this.encuadrar(radioMax + 0.6);
    // Acercarse al núcleo: las capas se esconden y la cámara viaja al centro.
    this.verNucleo = (si) => {
      this.grupo.children.forEach((g) => g !== nucleo && (g.visible = !si));
      this.encuadrar(si ? rN + 0.15 : radioMax + 0.6, true);
    };
    return { total };
  }

  // ---------- CRISTAL ----------
  mostrarCristal(mineral, { viaje = false } = {}) {
    this.limpiar();
    const red = new THREE.Group();
    this.grupo.add(red);
    const c = generarCristal(mineral.estructura);
    const s = c.escala;
    // Centro de la estructura
    const centro = [0, 0, 0];
    c.atomos.forEach((a) => a.p.forEach((v, i) => (centro[i] += v / c.atomos.length)));
    const pos = c.atomos.map((a) => new THREE.Vector3((a.p[0] - centro[0]) * s, (a.p[1] - centro[1]) * s, (a.p[2] - centro[2]) * s));

    const mats = {};
    const mallas = c.atomos.map((a, i) => {
      const est = mineral.estilo[a.el] || { color: '#ffffff', r: 0.3 };
      mats[a.el] ??= brillo(est.color, 0.28);
      const m = new THREE.Mesh(ESFERA, mats[a.el]);
      m.position.copy(pos[i]);
      m.scale.setScalar(est.r);
      m.userData = { tocable: true, tipo: 'atomo', el: a.el, escalaBase: est.r };
      red.add(m);
      return m;
    });

    const matEnlace = new THREE.MeshStandardMaterial({ color: '#94a3e6', emissive: '#94a5e6', emissiveIntensity: 0.25, transparent: true, opacity: 0.85 });
    const matPuente = new THREE.MeshBasicMaterial({ color: '#77bbdf', transparent: true, opacity: 0.35 });
    const palos = [
      ...c.enlaces.map(([i, j]) => ({ i, j, m: new THREE.Mesh(CILINDRO, matEnlace), r: 0.06 })),
      ...c.puentes.map(([i, j]) => ({ i, j, m: new THREE.Mesh(CILINDRO, matPuente), r: 0.025 })),
    ];
    palos.forEach((p) => red.add(p.m));

    let caja = null;
    if (c.celda || c.vectores) {
      const dim = Array.isArray(c.celda) ? c.celda : [c.celda, c.celda, c.celda];
      const ejes = c.vectores || [[dim[0], 0, 0], [0, dim[1], 0], [0, 0, dim[2]]];
      caja = cajaCelda(ejes, s, '#d754c9');
      caja.position.set(...centro.map((v) => -v * s));
      caja.visible = false;
      red.add(caja);
    }

    const arriba = new THREE.Vector3(0, 1, 0);
    const colocar = (explosion) => {
      const f = 1 + explosion * 1.4;
      mallas.forEach((m, i) => m.position.copy(pos[i]).multiplyScalar(f));
      for (const p of palos) {
        const a = mallas[p.i].position, b = mallas[p.j].position;
        const d = b.clone().sub(a);
        const largo = d.length();
        p.m.position.copy(a).add(b).multiplyScalar(0.5);
        p.m.quaternion.setFromUnitVectors(arriba, d.normalize());
        p.m.scale.set(p.r, largo, p.r);
        p.m.visible = explosion < 0.35;
        p.m.material.opacity = (p.r > 0.03 ? 0.85 : 0.35) * (1 - explosion / 0.35);
      }
      caja?.scale.setScalar(f);
      caja?.position.set(...centro.map((v) => -v * s * f));
    };
    colocar(0);

    let radio = 0;
    pos.forEach((p) => (radio = Math.max(radio, p.length())));
    this.encuadrar(radio + 0.8);

    // La piedra por fuera: cristal translúcido que se abre para dejar ver los átomos.
    const geo = formaExterior(mineral.id);
    const exterior = piedra(geo, mineral.color);
    const { cara: matPiedra, arista: matArista } = exterior.userData;
    this.grupo.add(exterior);

    let fuera = viaje ? 1 : 0, destino = fuera;
    const transicion = () => {
      exterior.visible = fuera > 0.01;
      exterior.scale.setScalar((radio + 0.3) * (1 + (1 - fuera) * 1.1));
      matPiedra.opacity = 0.62 * fuera;
      matArista.opacity = fuera;
      red.scale.setScalar(1 - 0.72 * fuera);
    };
    transicion();
    this.actualizadores.push((dt) => {
      if (fuera === destino) return;
      fuera = THREE.MathUtils.damp(fuera, destino, 3.2, dt);
      if (Math.abs(fuera - destino) < 0.005) fuera = destino;
      transicion();
    });

    this.cristal = {
      verPiedra: (si) => (destino = si ? 1 : 0),
      explotar: colocar,
      verCelda: (v) => caja && (caja.visible = v),
      tieneCelda: !!caja,
      numAtomos: mallas.length,
    };
    return this.cristal;
  }

  set autoGiro(v) { this.controles.autoRotate = v; }
  get autoGiro() { return this.controles.autoRotate; }

  destruir() {
    this.renderer.setAnimationLoop(null);
    this.ro.disconnect();
    this.limpiar();
    this.controles.dispose();
    this.composer?.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.renderer.domElement.remove();
  }
}

/** Aristas de una celda dada por sus 3 vectores. */
export function cajaCelda(ejes, s, color) {
  const punto = (i, j, k) => new THREE.Vector3(...[0, 1, 2].map((e) => (i * ejes[0][e] + j * ejes[1][e] + k * ejes[2][e]) * s));
  const p = [];
  for (const a of [0, 1]) for (const b of [0, 1])
    p.push(punto(0, a, b), punto(1, a, b), punto(a, 0, b), punto(a, 1, b), punto(a, b, 0), punto(a, b, 1));
  return new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(p), new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.95 }));
}

// Cola de cometa detrás de cada electrón: se apaga hacia el final.
function crearEstela(radio, arco) {
  const g = new THREE.TorusGeometry(radio, 0.055, 6, 20, arco);
  g.rotateZ(-arco);
  const p = g.attributes.position, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const f = 1 + Math.atan2(p.getY(i), p.getX(i)) / arco;
    c.fill(Math.max(0, Math.min(1, f)) ** 2, i * 3, i * 3 + 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  return g;
}

let nebulosa = null;
function crearNebulosa() {
  if (nebulosa) return nebulosa;
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const x = c.getContext('2d');
  x.fillStyle = '#0c1120';
  x.fillRect(0, 0, 512, 512);
  for (const [cx, cy, r, color] of [[256, 256, 320, '#1d2743'], [90, 110, 220, '#152a3a'], [440, 430, 230, '#2a2340']]) {
    const g = x.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, color);
    g.addColorStop(1, color + '00');
    x.fillStyle = g;
    x.fillRect(0, 0, 512, 512);
  }
  nebulosa = new THREE.CanvasTexture(c);
  nebulosa.colorSpace = THREE.SRGBColorSpace;
  return nebulosa;
}

function crearEstrellas() {
  const n = 700;
  const g = new THREE.BufferGeometry();
  const p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const r = 60 + Math.random() * 80;
    const t = Math.random() * Math.PI * 2, f = Math.acos(2 * Math.random() - 1);
    p.set([r * Math.sin(f) * Math.cos(t), r * Math.cos(f), r * Math.sin(f) * Math.sin(t)], i * 3);
  }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  return new THREE.Points(g, new THREE.PointsMaterial({ color: 0xbfd8ff, size: 0.35, sizeAttenuation: true }));
}
