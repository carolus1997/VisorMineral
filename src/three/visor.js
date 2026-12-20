// Motor 3D neón: dibuja átomos (modelo de Bohr) y cristales con efecto "bloom".
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { generarCristal } from './cristales.js';
import { formaExterior } from './formas.js';

const ESFERA = new THREE.SphereGeometry(1, 28, 20);
const CILINDRO = new THREE.CylinderGeometry(1, 1, 1, 10, 1, true);
const COLORES_CAPA = ['#00f0ff', '#ff00e5', '#c6ff00', '#ffb300', '#7c4dff', '#ff3b6b', '#4dff88'];
export const COLOR_PROTON = '#ff3366';
export const COLOR_NEUTRON = '#6b7cff';
export const COLOR_ELECTRON = '#00f0ff';

function brillo(color, intensidad = 0.9) {
  const m = new THREE.MeshStandardMaterial({
    color, emissive: color, emissiveIntensity: intensidad, roughness: 0.3, metalness: 0.1,
  });
  // Borde luminoso (fresnel): da el aspecto de bola de neón.
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      totalEmissiveRadiance += diffuseColor.rgb * 2.2 * pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 2.6);`);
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
    const l1 = new THREE.PointLight(0xff00e5, 18, 0, 1.2); l1.position.set(8, 8, 8);
    const l2 = new THREE.PointLight(0x00e5ff, 18, 0, 1.2); l2.position.set(-8, -4, 6);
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
      this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.4, 0.25, 0.7);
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
        this._latido(hit.object);
        this.alTocar?.(hit.object.userData);
      }
    });
  }

  _latido(obj) {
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
      if (o.material && o.material.dispose) o.material.dispose();
      if (o.geometry && o.geometry !== ESFERA && o.geometry !== CILINDRO) o.geometry.dispose();
    });
    this.grupo.clear();
    this.grupo.rotation.set(0, 0, 0);
  }

  encuadrar(radio) {
    // En pantallas estrechas manda el ancho, no el alto.
    const medio = Math.atan(Math.tan((this.camara.fov * Math.PI) / 360) * Math.min(1, this.camara.aspect));
    const d = radio / Math.sin(medio);
    const dir = this.camara.position.clone().normalize();
    this.camara.position.copy(dir.multiplyScalar(d));
    this.controles.target.set(0, 0, 0);
    this.controles.minDistance = radio * 0.6;
    this.controles.maxDistance = d * 3;
  }

  // ---------- ÁTOMO (modelo de Bohr) ----------
  mostrarAtomo({ protones, neutrones, capas }, { maxNucleones = 90 } = {}) {
    this.limpiar();
    const total = protones + neutrones;
    const visibles = Math.min(total, maxNucleones);
    const nucleo = new THREE.Group();
    const rN = 0.32 * Math.cbrt(Math.max(visibles, 1)) + 0.05;
    const matP = brillo(COLOR_PROTON, 0.5), matN = brillo(COLOR_NEUTRON, 0.4);
    // Repartimos protones y neutrones mezclados de forma proporcional.
    const pv = total ? Math.round((visibles * protones) / total) : 0;
    for (let i = 0; i < visibles; i++) {
      const esProton = Math.floor(((i + 1) * pv) / visibles) > Math.floor((i * pv) / visibles);
      const m = new THREE.Mesh(ESFERA, esProton ? matP : matN);
      const r = visibles === 1 ? 0 : rN * Math.cbrt((i + 0.5) / visibles);
      const phi = Math.acos(1 - (2 * (i + 0.5)) / visibles);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      m.position.set(r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta));
      m.scale.setScalar(0.26);
      m.userData = { tocable: true, tipo: esProton ? 'proton' : 'neutron' };
      nucleo.add(m);
    }
    this.grupo.add(nucleo);
    if (!total) {
      // Átomo vacío: una burbuja que espera sus primeras bolitas.
      const hueco = new THREE.Mesh(new THREE.IcosahedronGeometry(0.7, 1), new THREE.MeshBasicMaterial({ color: '#7c4dff', wireframe: true, transparent: true, opacity: 0.55 }));
      nucleo.add(hueco);
    }
    this.actualizadores.push((dt, t) => {
      nucleo.rotation.y += dt * 0.4;
      nucleo.scale.setScalar(1 + Math.sin(t * 3) * 0.02);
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
    return { nucleonesVisibles: visibles, total };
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

    const matEnlace = new THREE.MeshStandardMaterial({ color: '#c8d2ff', emissive: '#a0b4ff', emissiveIntensity: 0.25, transparent: true, opacity: 0.85 });
    const matPuente = new THREE.MeshBasicMaterial({ color: '#4fc3ff', transparent: true, opacity: 0.35 });
    const palos = [
      ...c.enlaces.map(([i, j]) => ({ i, j, m: new THREE.Mesh(CILINDRO, matEnlace), r: 0.06 })),
      ...c.puentes.map(([i, j]) => ({ i, j, m: new THREE.Mesh(CILINDRO, matPuente), r: 0.025 })),
    ];
    palos.forEach((p) => red.add(p.m));

    let caja = null;
    if (c.celda) {
      const dim = Array.isArray(c.celda) ? c.celda : [c.celda, c.celda, c.celda];
      caja = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(dim[0] * s, dim[1] * s, dim[2] * s)),
        new THREE.LineBasicMaterial({ color: '#ff00e5', transparent: true, opacity: 0.9 }),
      );
      // La celda de la esquina recolocada respecto al centro
      caja.position.set((dim[0] / 2 - centro[0]) * s, (dim[1] / 2 - centro[1]) * s, (dim[2] / 2 - centro[2]) * s);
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
      if (caja) caja.scale.setScalar(f);
    };
    colocar(0);

    let radio = 0;
    pos.forEach((p) => (radio = Math.max(radio, p.length())));
    this.encuadrar(radio + 0.8);

    // La piedra por fuera: cristal translúcido que se abre para dejar ver los átomos.
    const geo = formaExterior(mineral.id);
    const matPiedra = new THREE.MeshPhysicalMaterial({
      color: mineral.color, emissive: mineral.color, emissiveIntensity: 0.12, roughness: 0.12, metalness: 0.15,
      clearcoat: 1, flatShading: true, transparent: true, side: THREE.DoubleSide, depthWrite: false,
    });
    const matArista = new THREE.LineBasicMaterial({ color: new THREE.Color(mineral.color).lerp(new THREE.Color('#fff'), 0.35), transparent: true });
    const piedra = new THREE.Group();
    piedra.add(new THREE.Mesh(geo, matPiedra), new THREE.LineSegments(new THREE.EdgesGeometry(geo, 4), matArista));
    this.grupo.add(piedra);

    let fuera = viaje ? 1 : 0, destino = fuera;
    const transicion = () => {
      piedra.visible = fuera > 0.01;
      piedra.scale.setScalar((radio + 0.3) * (1 + (1 - fuera) * 1.1));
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
  x.fillStyle = '#070214';
  x.fillRect(0, 0, 512, 512);
  for (const [cx, cy, r, color] of [[256, 256, 300, '#2a0f5c'], [90, 110, 220, '#0a2f55'], [440, 430, 230, '#45104f']]) {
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
