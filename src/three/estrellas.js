// Estrellas en 3D para la sección "Creación de elementos".
// Cada etapa (forma) se construye con superficies animadas, capas cortadas como una cebolla y partículas.
import * as THREE from 'three';
import { empaquetarNucleo } from './nucleo.js';
import { COLOR_PROTON, COLOR_NEUTRON, COLOR_ELECTRON } from './visor.js';

// ---------- Ruido 3D (simplex de Ashima Arts, licencia MIT) ----------
const RUIDO = `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+10.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
float fbm(vec3 p){ float s=0.0, a=0.5; for(int i=0;i<4;i++){ s+=a*snoise(p); p*=2.03; a*=0.5; } return s; }
`;

const VERTICE = `varying vec3 vP; varying vec3 vN; varying vec3 vV;
void main(){ vP=position; vN=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.0); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`;

/**
 * Superficie de estrella: gránulos que hierven y bordes más oscuros, como el Sol de verdad.
 * tipo: 'granos' (estrella), 'bandas' (enana marrón) o 'liso' (capas interiores).
 */
function superficie(color, { escala = 3, tipo = 'granos', luz = 1, lados = THREE.FrontSide } = {}) {
  const cuerpo = {
    granos: `float n=0.5+0.5*fbm(p+vec3(0.0,uT*0.07,uT*0.05)); float m=0.5+0.5*snoise(p*3.2-vec3(uT*0.25));
             n=n*0.75+m*0.35; vec3 col=mix(uC*0.5, mix(uC,vec3(1.0),0.5), smoothstep(0.3,0.95,n));`,
    bandas: `float n=0.5+0.5*sin(p.y*5.0+fbm(p*0.7+vec3(uT*0.04,0.0,0.0))*3.0); vec3 col=mix(uC*0.4,uC*1.2,n);`,
    liso: `float n=0.5+0.5*fbm(p*0.8+vec3(uT*0.12)); vec3 col=mix(uC*0.6,mix(uC,vec3(1.0),0.12),n);`,
  }[tipo];
  return new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uC: { value: new THREE.Color(color) }, uE: { value: escala }, uB: { value: luz } },
    vertexShader: VERTICE,
    fragmentShader: `${RUIDO} uniform float uT,uE,uB; uniform vec3 uC; varying vec3 vP; varying vec3 vN; varying vec3 vV;
      void main(){ vec3 p=normalize(vP)*uE; ${cuerpo}
        float mu=abs(dot(normalize(vN),normalize(vV)));
        col*=0.4+0.6*pow(mu,0.5);
        gl_FragColor=vec4(col*uB,1.0); }`,
    side: lados,
  });
}

// ---------- Texturas pequeñas hechas a mano ----------
function textura(dibujar, n = 128) {
  const c = document.createElement('canvas');
  c.width = c.height = n;
  dibujar(c.getContext('2d'), n);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
let TEX = null;
const texturas = () => (TEX ??= {
  halo: textura((x, n) => {
    const g = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.2, 'rgba(255,255,255,0.55)');
    g.addColorStop(0.5, 'rgba(255,255,255,0.12)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, n, n);
  }),
  punto: textura((x, n) => {
    const g = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.4, 'rgba(255,255,255,0.6)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, n, n);
  }, 64),
  anillo: textura((x, n) => {
    const g = x.createRadialGradient(n / 2, n / 2, n * 0.36, n / 2, n / 2, n / 2);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.55, 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, n, n);
  }),
});

function halo(color, tam, opacidad = 1, mapa = 'halo') {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({
    map: texturas()[mapa], color, transparent: true, opacity: opacidad, blending: THREE.AdditiveBlending, depthWrite: false,
  }));
  s.scale.setScalar(tam);
  return s;
}

function rotulo(texto) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 128;
  const x = c.getContext('2d');
  x.fillStyle = 'rgba(10,12,26,0.82)';
  x.beginPath(); x.roundRect(28, 14, 200, 100, 48); x.fill();
  x.font = 'bold 66px Fredoka, sans-serif';
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.lineWidth = 12; x.strokeStyle = 'rgba(8,10,20,0.9)'; x.strokeText(texto, 128, 66);
  x.fillStyle = '#fff'; x.fillText(texto, 128, 66);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false }));
  s.renderOrder = 10;
  return s;
}

/** Nube de puntos que se mueven: lugar(i, t, pos) escribe la posición y devuelve el brillo (0…1). */
function particulas(n, tam, colores, lugar) {
  const g = new THREE.BufferGeometry();
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), base = new Float32Array(n * 3);
  const c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    c.set(colores[i % colores.length]);
    base.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const p = new THREE.Points(g, new THREE.PointsMaterial({
    size: tam, map: texturas().punto, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  const v = [0, 0, 0];
  p.userData.mover = (t) => {
    for (let i = 0; i < n; i++) {
      const b = lugar(i, t, v);
      pos[i * 3] = v[0]; pos[i * 3 + 1] = v[1]; pos[i * 3 + 2] = v[2];
      col[i * 3] = base[i * 3] * b; col[i * 3 + 1] = base[i * 3 + 1] * b; col[i * 3 + 2] = base[i * 3 + 2] * b;
    }
    g.attributes.position.needsUpdate = true;
    g.attributes.color.needsUpdate = true;
  };
  p.userData.mover(0);
  return p;
}

// Números aleatorios repetibles: la escena es siempre igual.
function azar(semilla) {
  let s = semilla;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}
const direccion = (r) => {
  const z = 2 * r() - 1, a = r() * Math.PI * 2, q = Math.sqrt(1 - z * z);
  return [q * Math.cos(a), z, q * Math.sin(a)];
};

const NOMBRES_CAPA = { H: 'hidrógeno', He: 'helio', 'C O': 'carbono y oxígeno', C: 'carbono', Ne: 'neón', O: 'oxígeno', Si: 'silicio', Fe: 'hierro' };

/**
 * Dibuja una etapa en el visor. idEstrella sirve para los detalles (la enana marrón tiene bandas).
 */
export function mostrarEtapa(visor, e, idEstrella) {
  visor.limpiar();
  const g = visor.grupo;
  const shaders = [], tics = [];
  const R = 0.6 + e.tam * 2.2;
  let marco = R * 1.45, giro = true;
  const pon = (o) => { g.add(o); o.traverse((x) => x.material?.uniforms?.uT && shaders.push(x.material)); return o; };
  const bola = (r, mat, seg = 64) => new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.75)), mat);
  const r = azar(7);

  switch (e.forma) {
    case 'estrella': {
      const marron = idEstrella === 'marron';
      pon(bola(R, superficie(e.color, { tipo: marron ? 'bandas' : 'granos', escala: marron ? 2 : 3.2 })));
      pon(halo(e.color, R * (marron ? 2.6 : 3.6), marron ? 0.45 : 0.9));
      break;
    }
    case 'enana': {
      if (idEstrella === 'marron') {
        pon(bola(R, superficie(e.color, { tipo: 'bandas', escala: 2, luz: 0.8 })));
        pon(halo('#a0402a', R * 2.4, 0.3));
        break;
      }
      const rr = R * 0.4;
      const m = superficie(e.color, { tipo: 'liso', escala: 2.5, luz: 1.5 });
      pon(bola(rr, m));
      const h = pon(halo(e.color, rr * 9, 0.9));
      if (e.brillo) tics.push((dt, t) => { const s = 1 + 0.35 * Math.sin(t * 7); h.scale.setScalar(rr * 9 * s); m.uniforms.uB.value = 1.5 + 0.6 * Math.sin(t * 7); });
      marco = rr * 5;
      break;
    }
    case 'nube': {
      const n = 2200;
      const d = Array.from({ length: n }, () => [...direccion(r), Math.pow(r(), 0.6), r()]);
      pon(particulas(n, 0.32, [e.color, '#7a4a3a', '#d9a080'], (i, t, v) => {
        const [x, y, z, k, f] = d[i], rr = R * 1.6 * k * (1 - 0.08 * Math.sin(t * 0.6));
        const a = t * 0.15 * (1.2 - k);
        v[0] = (x * Math.cos(a) - z * Math.sin(a)) * rr; v[1] = y * rr * 0.55; v[2] = (x * Math.sin(a) + z * Math.cos(a)) * rr;
        return 0.18 + 0.25 * f * (1 - k);
      }));
      pon(halo('#c07050', R * 2.2, 0.35));
      marco = R * 1.7;
      break;
    }
    case 'cebolla': {
      // Cortamos un cuarto para ver las capas por dentro.
      giro = false;
      const capas = e.capas, cebolla = new THREE.Group();
      capas.forEach(([s, color], i) => {
        const rr = R * (1 - i / capas.length * 0.86), interior = i === capas.length - 1;
        const mat = superficie(color, { tipo: i ? 'liso' : 'granos', escala: i ? 2 : 3.2, luz: i ? 0.62 : 0.95, lados: THREE.DoubleSide });
        const esfera = new THREE.Mesh(interior ? new THREE.SphereGeometry(rr, 48, 36) : new THREE.SphereGeometry(rr, 72, 54, 0, Math.PI * 1.5), mat);
        esfera.userData = { tocable: true, tipo: 'capa', capa: s };
        cebolla.add(esfera);
        if (!interior) {
          const dentro = R * (1 - (i + 1) / capas.length * 0.86);
          const caraMat = superficie(color, { tipo: 'liso', escala: 1.6, luz: 0.55, lados: THREE.DoubleSide });
          for (const giroCara of [0, -Math.PI / 2]) {
            const cara = new THREE.Mesh(new THREE.RingGeometry(dentro, rr, 64, 1, Math.PI / 2, Math.PI), caraMat);
            cara.rotation.y = giroCara;
            cara.userData = { tocable: true, tipo: 'capa', capa: s };
            cebolla.add(cara);
          }
        }
        const medio = interior ? 0 : (rr + R * (1 - (i + 1) / capas.length * 0.86)) / 2;
        if (capas.length > 3) return;
        const et = rotulo(s);
        const k = R * 0.2;
        et.scale.set(k * 2, k, 1);
        // Sobre la cara del corte, cada una a su altura para que no se tapen.
        if (interior) et.position.set(-rr * 0.6, 0, -rr * 0.6);
        else et.position.set(-medio * Math.cos(0.5), medio * Math.sin(0.5), -0.02);
        cebolla.add(et);
      });
      cebolla.rotation.set(0.32, (3 * Math.PI) / 4, 0);
      pon(cebolla);
      pon(halo(capas[0][1], R * 3.4, 0.7));
      tics.push((dt, t) => { cebolla.rotation.y = (3 * Math.PI) / 4 + 0.35 * Math.sin(t * 0.35); });
      if (e.humo) {
        const n = 900, d = Array.from({ length: n }, () => [...direccion(r), r()]);
        pon(particulas(n, 0.35, [e.color, '#e8a04a', '#9fd0ff'], (i, t, v) => {
          const [x, y, z, f] = d[i], u = (t * 0.1 + f) % 1, rr = R * (1 + u * 1.1);
          v[0] = x * rr; v[1] = y * rr; v[2] = z * rr;
          return 0.5 * (1 - u) ** 2;
        }));
        marco = R * 1.9;
      }
      if (e.colapso) {
        const nucleo = cebolla.children.find((x) => x.isMesh && x.geometry.parameters.phiLength === Math.PI * 2);
        const n = 700, d = Array.from({ length: n }, () => [...direccion(r), r()]);
        pon(particulas(n, 0.18, ['#ffffff', '#c0c6d6'], (i, t, v) => {
          const [x, y, z, f] = d[i], u = (t * 0.45 + f) % 1, rr = R * 0.55 * (1 - u) + R * 0.05;
          const p = new THREE.Vector3(x * rr, y * rr, z * rr).applyEuler(cebolla.rotation);
          v[0] = p.x; v[1] = p.y; v[2] = p.z;
          return u;
        }));
        tics.push((dt, t) => { const u = (t * 0.6) % 1; nucleo?.scale.setScalar(1 - 0.45 * u * u); });
      }
      break;
    }
    case 'estallido':
    case 'choque': {
      const choque = e.forma === 'choque';
      const n = 2600, periodo = choque ? 3.6 : 4.5;
      const d = Array.from({ length: n }, () => [...direccion(r), 0.35 + 0.65 * Math.pow(r(), 0.5), r()]);
      const colores = choque ? ['#d7b8ff', '#b48be6', '#ffd27f', COLOR_NEUTRON, '#ff9f7f'] : ['#fff2c0', '#ffd27f', '#ff9f5a', '#9fd0ff', '#ffffff'];
      const lejos = choque ? 5 : 5.5;
      pon(particulas(n, 0.22, colores, (i, t, v) => {
        const [x, y, z, s, f] = d[i], u = (t / periodo) % 1, k = 1 - (1 - u) ** 2.2;
        const rr = lejos * s * k * (choque ? 1 + 0.6 * (1 - Math.abs(y)) : 1);
        v[0] = x * rr; v[1] = y * rr * (choque ? 0.55 : 1); v[2] = z * rr;
        return Math.max(0, 1 - u * (0.6 + f * 0.6)) * 1.3;
      }));
      const fogon = pon(halo(choque ? '#e8d0ff' : '#fff2c0', 2, 1));
      const onda = pon(halo(choque ? '#b48be6' : '#9fd0ff', 2, 0.8, 'anillo'));
      const resto = pon(halo(choque ? '#d7b8ff' : '#b48be6', 0.8, 0.9));
      tics.push((dt, t) => {
        const u = (t / periodo) % 1;
        fogon.scale.setScalar(1.2 + 7 * Math.pow(u, 0.4));
        fogon.material.opacity = Math.max(0, 1 - u * 2.2);
        onda.scale.setScalar(1 + 13 * u);
        onda.material.opacity = 0.9 * (1 - u);
        resto.material.opacity = Math.min(1, u * 3);
      });
      if (choque) {
        // Las dos estrellas de neutrones justo antes de chocar
        const a = pon(halo('#ffffff', 0.7, 1)), b = pon(halo('#ffffff', 0.7, 1));
        tics.push((dt, t) => {
          const u = (t / periodo) % 1, w = Math.max(0, 0.12 - u) / 0.12, ang = t * 14;
          a.position.set(Math.cos(ang) * 0.6 * w, 0, Math.sin(ang) * 0.6 * w); b.position.copy(a.position).negate();
          a.material.opacity = b.material.opacity = w;
        });
      }
      marco = lejos * 0.95;
      break;
    }
    case 'nebulosa': {
      const n = 4200;
      const d = Array.from({ length: n }, (_, i) => {
        const anillo = i < n * 0.6;
        const a = r() * Math.PI * 2, gauss = (r() + r() + r() - 1.5) / 1.5;
        if (anillo) { const rr = 2.3 + gauss * 0.45; return [Math.cos(a) * rr, gauss * 0.5 * r(), Math.sin(a) * rr, rr]; }
        // Lóbulos arriba y abajo, más tenues
        const lado = r() < 0.5 ? 1 : -1, h = r() * 3.4, ancho = 1.1 + Math.sin((h / 3.4) * Math.PI) * 1.3;
        return [Math.cos(a) * ancho * (0.8 + 0.2 * r()), lado * h, Math.sin(a) * ancho * (0.8 + 0.2 * r()), -1];
      });
      const colores = d.map(([, , , rr]) => (rr < 0 ? '#5a6fd6' : rr < 2.15 ? '#5fe0c8' : rr < 2.55 ? e.color : '#e8604a'));
      const neb = new THREE.Group();
      neb.add(particulas(n, 0.3, colores, (i, t, v) => { v[0] = d[i][0]; v[1] = d[i][1]; v[2] = d[i][2]; return d[i][3] < 0 ? 0.22 : 0.55; }));
      neb.rotation.x = 0.55;
      pon(neb);
      pon(bola(0.14, superficie('#e8f0ff', { tipo: 'liso', luz: 1.6 }), 24));
      pon(halo('#e8f0ff', 1.4, 0.9));
      marco = 3.8;
      break;
    }
    case 'pareja': {
      const sistema = new THREE.Group();
      if (e.neutrones) {
        const estrellas = [0, 1].map(() => {
          const s = new THREE.Group();
          s.add(bola(0.16, superficie('#e8e0ff', { tipo: 'liso', luz: 1.8 }), 24), halo(e.color, 1.3, 1));
          sistema.add(s);
          return s;
        });
        const ondas = [0, 1, 2, 3].map(() => {
          const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.012, 6, 96), new THREE.MeshBasicMaterial({ color: e.color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
          m.rotation.x = Math.PI / 2;
          sistema.add(m);
          return m;
        });
        tics.push((dt, t) => {
          const u = (t / 7) % 1, a = 1.7 * (1 - 0.8 * u), ang = t * (1.2 / Math.pow(a / 1.7, 1.5));
          estrellas[0].position.set(Math.cos(ang) * a, 0, Math.sin(ang) * a);
          estrellas[1].position.copy(estrellas[0].position).negate();
          ondas.forEach((o, k) => { const w = ((t * 0.35 + k / 4) % 1); o.scale.setScalar(0.5 + w * 4.5); o.material.opacity = 0.7 * (1 - w); });
        });
        marco = 3.8;
      } else {
        const gigante = bola(1.45, superficie('#e8604a', { escala: 2.6 }));
        gigante.position.x = -1.5;
        const hg = halo('#e8604a', 4.6, 0.7); hg.position.x = -1.5;
        const enana = new THREE.Group();
        enana.position.x = 2.3;
        enana.add(bola(0.13, superficie('#ffffff', { tipo: 'liso', luz: 1.8 }), 24), halo('#e8f0ff', 1.6, 1));
        const disco = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.85, 64, 3), new THREE.ShaderMaterial({
          uniforms: { uT: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
          vertexShader: 'varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
          fragmentShader: `${RUIDO} uniform float uT; varying vec3 vP;
            void main(){ float r=length(vP.xy); float a=atan(vP.y,vP.x);
              float n=0.5+0.5*snoise(vec3(cos(a-uT*2.0/r)*r*3.0, sin(a-uT*2.0/r)*r*3.0, uT*0.2));
              float borde=smoothstep(0.85,0.55,r)*smoothstep(0.2,0.3,r);
              vec3 c=mix(vec3(1.0,0.55,0.25), vec3(1.0,0.95,0.85), smoothstep(0.7,0.25,r));
              gl_FragColor=vec4(c*(0.55+0.7*n)*borde, borde); }`,
        }));
        disco.rotation.x = -Math.PI / 2 + 0.25;
        enana.add(disco);
        const n = 500, f = Array.from({ length: n }, () => [r(), r() - 0.5, r() - 0.5]);
        const curva = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-0.1, 0, 0), new THREE.Vector3(1.4, 0.1, -1.1), new THREE.Vector3(2.3 + 0.7, 0, 0.2));
        const q = new THREE.Vector3();
        sistema.add(gigante, hg, enana, particulas(n, 0.16, ['#e8a04a', '#ffd27f', '#e8604a'], (i, t, v) => {
          const u = (t * 0.25 + f[i][0]) % 1;
          curva.getPoint(u, q);
          v[0] = q.x + f[i][1] * 0.15 * (1 - u); v[1] = q.y + f[i][2] * 0.15 * (1 - u); v[2] = q.z;
          return 0.4 + 0.5 * u;
        }));
        marco = 4.2;
      }
      if (e.neutrones) sistema.rotation.x = 0.45;
      pon(sistema);
      break;
    }
    case 'agujero': {
      pon(bola(0.55, new THREE.MeshBasicMaterial({ color: '#000000' }), 48));
      const disco = new THREE.Mesh(new THREE.RingGeometry(0.75, 3.2, 128, 4), new THREE.ShaderMaterial({
        uniforms: { uT: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
        vertexShader: 'varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
        fragmentShader: `${RUIDO} uniform float uT; varying vec3 vP;
          void main(){ float r=length(vP.xy); float a=atan(vP.y,vP.x)+uT*1.6/(r*r);
            float n=0.5+0.5*fbm(vec3(cos(a)*r*2.0, sin(a)*r*2.0, r*1.5));
            float k=(r-0.75)/2.45;
            vec3 c=mix(vec3(1.0,0.95,0.85), mix(vec3(1.0,0.55,0.25), vec3(0.55,0.3,0.9), smoothstep(0.3,0.9,k)), smoothstep(0.0,0.35,k));
            float borde=smoothstep(1.0,0.6,k)*smoothstep(0.0,0.05,k);
            gl_FragColor=vec4(c*(0.35+0.9*n)*borde*1.3, borde); }`,
      }));
      disco.rotation.x = -Math.PI / 2 + 0.38;
      pon(disco);
      for (const lado of [1, -1]) {
        const chorro = new THREE.Mesh(new THREE.ConeGeometry(0.28, 3.4, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#9fd0ff', transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
        chorro.position.y = lado * 1.9;
        chorro.rotation.z = lado > 0 ? Math.PI : 0;
        pon(chorro);
      }
      pon(halo('#b48be6', 2.2, 0.5, 'anillo'));
      marco = 3.4;
      break;
    }
    case 'bigbang': {
      const primero = e.tam > 0.9;
      const n = primero ? 1800 : 900;
      const d = Array.from({ length: n }, () => [...direccion(r), Math.pow(r(), 0.4), r() * 10]);
      const colores = [COLOR_PROTON, COLOR_NEUTRON, COLOR_ELECTRON];
      pon(particulas(n, 0.14, colores, (i, t, v) => {
        const [x, y, z, k, f] = d[i], rr = (primero ? 1.2 : 2.6) * k + 0.25 * Math.sin(t * 3 + f);
        v[0] = x * rr + 0.12 * Math.sin(t * 9 + f); v[1] = y * rr + 0.12 * Math.cos(t * 8 + f * 2); v[2] = z * rr + 0.12 * Math.sin(t * 7 + f * 3);
        return 0.9;
      }));
      pon(halo(e.color, primero ? 6 : 4, primero ? 0.9 : 0.4));
      if (!primero) {
        // Núcleos de helio: dos protones y dos neutrones pegados
        const geo = new THREE.SphereGeometry(0.07, 12, 9);
        const mP = new THREE.MeshBasicMaterial({ color: COLOR_PROTON }), mN = new THREE.MeshBasicMaterial({ color: COLOR_NEUTRON });
        const helios = Array.from({ length: 40 }, () => {
          const h = new THREE.Group();
          [[1, 1, 1], [-1, -1, 1], [-1, 1, -1], [1, -1, -1]].forEach(([a, b, c], k) => {
            const m = new THREE.Mesh(geo, k < 2 ? mP : mN);
            m.position.set(a * 0.05, b * 0.05, c * 0.05);
            h.add(m);
          });
          h.userData.d = [...direccion(r), 0.6 + r() * 2, r() * 6];
          g.add(h);
          return h;
        });
        tics.push((dt, t) => helios.forEach((h) => {
          const [x, y, z, k, f] = h.userData.d, rr = k + 0.15 * Math.sin(t + f);
          h.position.set(x * rr, y * rr, z * rr);
          h.rotation.set(t + f, t * 1.3, 0);
        }));
      }
      marco = primero ? 2 : 3;
      break;
    }
    case 'rayos': {
      giro = false;
      const { puntos } = empaquetarNucleo(8, 8);
      const geo = new THREE.SphereGeometry(0.2, 16, 12);
      const mP = new THREE.MeshStandardMaterial({ color: COLOR_PROTON, emissive: COLOR_PROTON, emissiveIntensity: 0.6 });
      const mN = new THREE.MeshStandardMaterial({ color: COLOR_NEUTRON, emissive: COLOR_NEUTRON, emissiveIntensity: 0.5 });
      const trozos = puntos.map(([x, y, z, p], i) => {
        const m = new THREE.Mesh(geo, p ? mP : mN);
        const grupoTrozo = i % 3;
        m.userData = { casa: new THREE.Vector3(x * 0.2, y * 0.2, z * 0.2), sale: new THREE.Vector3(...[[1.6, 1.1, 0.3], [1.4, -1.2, -0.4], [2, 0.1, 0.9]][grupoTrozo]) };
        g.add(m);
        return m;
      });
      const bala = pon(halo('#ffe9a0', 0.7, 1));
      const estela = pon(particulas(60, 0.18, ['#e6c47f'], (i, t, v) => { v[0] = -20; v[1] = 0; v[2] = 0; return 0; }));
      estela.userData.mover = null;
      const destello = pon(halo('#ffffff', 2, 0));
      const periodo = 3.6;
      tics.push((dt, t) => {
        const u = (t / periodo) % 1, llega = 0.35;
        const x = u < llega ? -7 + (u / llega) * 7 : 99;
        bala.position.set(x, 0, 0);
        bala.material.opacity = u < llega ? 1 : 0;
        const pos = estela.geometry.attributes.position.array, col = estela.geometry.attributes.color.array;
        for (let i = 0; i < 60; i++) {
          pos[i * 3] = u < llega ? x - i * 0.08 : 99; pos[i * 3 + 1] = 0; pos[i * 3 + 2] = 0;
          const b = (1 - i / 60) * (u < llega ? 1 : 0);
          col[i * 3] = 0.9 * b; col[i * 3 + 1] = 0.77 * b; col[i * 3 + 2] = 0.5 * b;
        }
        estela.geometry.attributes.position.needsUpdate = estela.geometry.attributes.color.needsUpdate = true;
        const s = u < llega ? 0 : Math.min(1, (u - llega) / 0.4);
        destello.material.opacity = u > llega && u < llega + 0.12 ? 1 - (u - llega) / 0.12 : 0;
        destello.scale.setScalar(1 + 6 * (u - llega));
        trozos.forEach((m) => m.position.copy(m.userData.casa).addScaledVector(m.userData.sale, s * 1.6));
      });
      marco = 3.6;
      break;
    }
  }

  visor.actualizadores.push((dt, t) => {
    for (const m of shaders) m.uniforms.uT.value = t;
    for (const f of tics) f(dt, t);
    for (const o of g.children) o.userData.mover?.(t);
    g.traverse((o) => o !== g && o.parent !== g && o.isPoints && o.userData.mover?.(t));
  });
  visor.autoGiro = giro;
  visor.camara.position.set(0, marco * 0.18, 10);
  visor.encuadrar(marco);
}

export const nombreCapa = (s) => NOMBRES_CAPA[s] || s;
