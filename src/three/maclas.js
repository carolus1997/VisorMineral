// Maclas construidas con su ley real: las caras salen de la celda de cada mineral.
import * as THREE from 'three';
import { piedra, formaDe, prisma, piritoedro, cubo } from './formas.js';
import { V, poliedro, celda, normal, par } from './poliedro.js';

const rad = (g) => (g * Math.PI) / 180;
const girado = (n, eje, g) => n.clone().applyAxisAngle(eje, rad(g));
const Z = V(0, 0, 1);

/** Macla de contacto: un cristal cortado por el plano de macla y media parte girada 180° sobre su normal. */
function contacto(planos, n) {
  return {
    eje: n,
    piezas: [
      { g: poliedro([...planos, { n, d: 0 }]), giro: 0 },
      { g: poliedro([...planos, { n: n.clone().negate(), d: 0 }]), giro: 180 },
    ],
  };
}
/** Maclas en las que dos o más cristales enteros se atraviesan. */
const penetracion = (g, eje, giros) => ({ eje, piezas: [0, ...giros].map((giro) => ({ g: giro ? g.clone() : g, giro })) });

// Cada caso devuelve { eje, piezas:[{g, giro}], x?, y? } — x e y colocan el dibujo de pie.
const CASOS = {
  pirita: () => penetracion(formaDe(piritoedro()), V(0, 1, 0), [90]),
  fluorita: () => penetracion(formaDe(cubo()), V(1, 1, 1).normalize(), [60]),
  estaurolita: () => penetracion(formaDe(prisma(6, 0.42, 1.25, 0.001).map((p) => V(p.x, p.y, p.z * 0.8))), Z, [90]),
  aspa: () => penetracion(formaDe(prisma(6, 0.42, 1.25, 0.001).map((p) => V(p.x, p.y, p.z * 0.8))), Z, [60]),

  ortosa() {
    // Ley de Carlsbad: giro de 180° alrededor del eje c.
    const C = celda(8.56, 12.96, 7.2, 90, 116, 90);
    const planos = [...par(normal(C, 0, 1, 0), 0.42), ...par(normal(C, 1, 1, 0), 0.85), ...par(normal(C, 1, -1, 0), 0.85), ...par(normal(C, 0, 0, 1), 1.15), ...par(normal(C, -2, 0, 1), 1.15)];
    const m = penetracion(poliedro(planos), Z, [180]);
    m.piezas[0].lugar = V(0, -0.24, 0);
    m.piezas[1].lugar = V(0, 0.24, 0);
    return { ...m, y: Z, x: V(0.6, 0.8, 0) };
  },

  yeso: () => contacto([...par(V(1, 0, 0), 0.95), ...par(Z.clone(), 0.28), ...par(V(-1.1, 1, 0).normalize(), 2.1 / Math.hypot(1.1, 1))], V(1, 0, 0)),

  espinela() {
    const planos = [];
    for (const x of [1, -1]) for (const y of [1, -1]) for (const z of [1, -1]) planos.push({ n: V(x, y, z).normalize(), d: 1 });
    const n = V(1, 1, 1).normalize();
    return { ...contacto(planos, n), y: n, x: V(1, -1, 0).normalize() };
  },

  calcita() {
    // Escalenoedro {2 1 -3 4} (en la celda estructural), el "diente de perro", con macla en la base.
    const C = celda(4.99, 4.99, 17.06, 90, 90, 120), a1 = C.a.clone().normalize();
    const planos = [];
    for (const n0 of [normal(C, 2, 1, 4), normal(C, 2, 1, 4).applyAxisAngle(a1, Math.PI)])
      for (const g of [0, 120, 240]) planos.push(...par(girado(n0, Z, g), 1));
    return { ...contacto(planos, Z.clone()), y: Z };
  },

  cuarzo() {
    // Ley del Japón: plano (1 1 -2 2). Los ejes de los dos cristales forman 84° 33'.
    const C = celda(4.913, 4.913, 5.405, 90, 90, 120), planos = [];
    const punta = V(0, 0, 2.1), plana = girado(normal(C, 1, 1, 0), Z, 90);
    for (let g = 0; g < 360; g += 60) {
      const lado = girado(normal(C, 1, 0, 0), Z, g);
      planos.push({ n: lado, d: Math.abs(lado.dot(plana)) > 0.99 ? 0.34 : 0.62 });
      for (const l of [1, -1]) { const n = girado(normal(C, 1, 0, l), Z, g); planos.push({ n, d: Math.abs(n.dot(punta)) }); }
    }
    return codo(planos, normal(C, 1, 1, 2));
  },

  rutilo() {
    // Macla en codo: plano (0 1 1). Los ejes forman 114° 25'.
    const C = celda(4.594, 4.594, 2.958), planos = [], punta = V(0, 0, 1.9);
    for (const g of [0, 45, 90, 135]) planos.push(...par(girado(V(1, 0, 0), Z, g), g % 90 ? 0.46 : 0.43));
    for (const h of [1, -1]) for (const k of [1, -1]) { const n = normal(C, h, k, 1); planos.push(...par(n, n.dot(punta))); }
    return codo(planos, normal(C, 0, 1, 1));
  },

  aragonito() {
    // Tres prismas {1 1 0} girados 63,8°: casi (¡pero no del todo!) un hexágono.
    const C = celda(4.96, 7.97, 5.74);
    const g = poliedro([...par(normal(C, 1, 1, 0), 0.62), ...par(normal(C, 1, -1, 0), 0.62), ...par(Z.clone(), 1.05)]);
    return { ...penetracion(g, Z, [63.8, -63.8]), y: Z, vista: [2, 10, 7] };
  },

  crisoberilo() {
    // Tres tablillas cruzadas a casi 60°: una rueda de seis radios.
    const g = poliedro([...par(V(1, 0, 0), 1.7), ...par(V(0, 1, 0), 0.4), ...par(V(0.7, 1, 0).normalize(), 1.12), ...par(V(0.7, -1, 0).normalize(), 1.12), ...par(Z.clone(), 0.26)]);
    return penetracion(g, Z, [59.8, -59.8]);
  },

  albita() {
    // Macla polisintética: muchas láminas, una sí y una no giradas 180° sobre la normal a (0 1 0).
    // La inclinación de la celda se exagera (de 94° a 106°) para que se vea el zigzag.
    const C = celda(8.14, 12.79, 7.16, 106, 116.6, 87.7);
    const n = normal(C, 0, 1, 0), b = C.b.clone().normalize();
    const grueso = 0.34, N = 8;
    const planos = [...par(n, grueso / 2), ...par(normal(C, 0, 0, 1), 0.95), ...par(normal(C, 1, 0, 0), 1.0)];
    const g = poliedro(planos);
    const piezas = Array.from({ length: N }, (_, i) => {
      const k = (i - (N - 1) / 2) * grueso;
      return { g: i ? g.clone() : g, giro: i % 2 ? 180 : 0, lugar0: b.clone().multiplyScalar(k / b.dot(n)), lugar: n.clone().multiplyScalar(k) };
    });
    return { eje: n, piezas, x: n, y: Z };
  },
};

/** Maclas en V: el plano de macla queda vertical y los brazos hacia arriba. */
function codo(planos, n) {
  const arriba = Z.clone().addScaledVector(n, -Z.dot(n)).negate().normalize();
  return { ...contacto(planos, n), x: n, y: arriba, baja: 0.5 };
}

export function construirMacla(id) {
  const m = CASOS[id]();
  // Orientación para la pantalla y tamaño uniforme.
  const marco = new THREE.Matrix4();
  if (m.y) {
    const y = m.y.clone().normalize();
    const x = (m.x || V(1, 0, 0)).clone();
    x.addScaledVector(y, -x.dot(y)).normalize();
    marco.makeBasis(x, y, V().crossVectors(x, y)).transpose();
  }
  let r = 0;
  const p = V();
  for (const { g, lugar } of m.piezas) {
    const a = g.attributes.position;
    for (let i = 0; i < a.count; i++) r = Math.max(r, p.fromBufferAttribute(a, i).add(lugar || V(0, 0, 0)).length());
  }
  return { ...m, marco, escala: 2.75 / r };
}

/** Devuelve girar(f): f = 0 es un solo cristal y f = 1 la macla completa. */
export function mostrarMacla(visor, { id, color, color2, color3 }) {
  visor.limpiar();
  const { eje, piezas, marco, escala, baja = 0, vista = [1.5, 2.5, 14] } = construirMacla(id);
  const g = new THREE.Group();
  g.applyMatrix4(marco);
  g.scale.setScalar(escala);
  const colores = [color, color2, color3 || color];
  const cuerpos = piezas.map(({ g: geo, giro, lugar, lugar0 }, i) => {
    const c = piedra(geo, colores[piezas.length > 3 ? i % 2 : i], 0.92);
    // Casi opacas, para ver bien por dónde se cortan.
    Object.assign(c.userData.cara, { depthWrite: true, side: THREE.FrontSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
    c.scale.setScalar(1 - 0.0015 * i); // evita parpadeos entre caras que coinciden
    g.add(c);
    return { c, giro: rad(giro), lugar, lugar0: lugar0 || lugar };
  });
  // El eje de giro, para que se vea alrededor de qué se gira.
  const largo = 3.6 / escala;
  const linea = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([eje.clone().multiplyScalar(-largo), eje.clone().multiplyScalar(largo)]),
    new THREE.LineDashedMaterial({ color: '#ff00e5', dashSize: 0.2 / escala, gapSize: 0.14 / escala }),
  );
  linea.computeLineDistances();
  g.add(linea);
  g.position.y = -baja * 2.4;
  visor.grupo.add(g);
  visor.camara.position.set(...vista);
  visor.encuadrar(3.1);
  return (f) => cuerpos.forEach(({ c, giro, lugar, lugar0 }) => {
    c.quaternion.setFromAxisAngle(eje, giro * f);
    if (lugar) c.position.lerpVectors(lugar0, lugar, f);
  });
}
