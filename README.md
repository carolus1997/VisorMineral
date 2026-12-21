# 💎 VisorMineral

Visor educativo con estética neón para niños: creación de elementos en las estrellas, tabla periódica, átomos en 3D (modelo de Bohr) y redes cristalinas de minerales.

## Arrancar

```powershell
npm install
npm run dev      # http://localhost:5173 en este ordenador
npm run tablet   # https para la tablet/móvil en la misma wifi
```

Con `npm run tablet`, abre en la tablet la dirección `https://192.168.x.x:5173` que aparece en la consola y acepta el aviso del certificado (es local y autofirmado).

## Zonas

| Zona | Qué hace |
|---|---|
| ⭐ Creación de elementos | Fábricas de estrellas (Big Bang, enana marrón, enana roja, estrella como el Sol, estrella gigante y supernova, enana blanca que explota, choque de estrellas de neutrones y rayos cósmicos), etapa a etapa con los elementos que salen; de dónde viene cada elemento; tabla periódica; y el laboratorio del núcleo, donde se ve por qué hacen falta neutrones |
| 💎 Minerales 3D | 49 minerales: viaje de la piedra a su red de átomos, girar, separar átomos, ver la celda y tocar átomos |
| 🔷 Taller de cristales | 7 experimentos de crecimiento (incluye copos de Reiter y carrera de caras); cristalizador libre (sustancia, velocidad, concentración, semilla, colorante y días) con vitrina; formas y caras con índices de Miller y 17 hábitos reales; juego de ejes de simetría y espejos, calculados por la propia forma; los 7 sistemas; 13 maclas; y 5 experimentos para hacer en casa con diario de días |
| 🌋 ¿Cómo nacen? | Petrogénesis: corte de la Tierra, cámara de magma (serie de Bowen), diagrama de presión y temperatura con 9 facies, y ciclo de las rocas |
| 🕰️ Línea del tiempo | Columna de capas de 4.567 millones de años, a escala para leer o real, con un reloj de 24 horas y la historia geológica de España; seres vivos de cada época (34, con su tamaño comparado con un niño y dónde se han encontrado en España) y los grandes momentos de la vida con las cinco extinciones; juegos de ordenar: apilar la historia, adivinar la época y detective de rocas (superposición y corte) |
| ⛏️ Yacimientos | 12 tipos de yacimiento en bloques 3D que se cortan, en tres momentos (antes, con la mina y restaurada), con lo que hace cada mina para cuidar el entorno y casos reales (Río Tinto, Aznalcóllar, Almadén, Las Médulas); juego de exploración con 3 niveles, 6 tipos de yacimiento, 4 herramientas (suelo, magnetómetro, gravímetro y mapa), presupuesto y la decisión de abrir o no la mina; y usos de cada metal |
| 🗺️ Excursiones | Mapa de España con inferencia geológica: qué minerales encajan en cada zona y por qué |
| 🎮 Juegos | La piedra misteriosa · Construye el átomo · Súper quiz · Caza de elementos |
| 🏆 Mi colección | Vitrina de minerales ganados en los retos + pegatinas de elementos |

## Estructura

```
src/
  data/elementos.js     118 elementos, capas de Bohr, curiosidades
  data/minerales.js     minerales: receta, textos, reto, colores
  data/geologia.js      sistemas, maclas, carnés, ambientes y ciclo de las rocas
  data/petrologia.js    magmas, facies metamórficas y viajes de una roca
  data/tiempo.js        periodos geológicos, hitos y rocas de España
  data/yacimientos.js   tipos de yacimiento, objetos y leyes
  data/fotos.js         autor y licencia de cada foto
  data/imagenesVida.js  autor y licencia de cada reconstrucción de seres vivos
  three/nucleo.js       empaquetado de protones y neutrones
  three/escenas.js      crecimiento por bloques y sistemas
  three/crecimiento.js  espiral, copo de nieve y carrera de caras
  three/maclas.js       maclas según su ley cristalográfica
  three/poliedro.js     cristales a partir de índices de Miller
  three/visor.js        motor 3D (Three.js + bloom): átomos y cristales
  three/cristales.js    generadores de redes cristalinas
  three/formas.js       forma exterior de cada mineral (piedra 3D e iconos)
  ui/ayudantes.js       progreso (localStorage), sonidos y mascota Chispa
  ui/fichaElemento.js   ventana de un elemento
  screens/              una pantalla por zona
  styles/neon.css       estilo neón
```

Para añadir un mineral: nueva entrada en `minerales.js` y, si su estructura es nueva, un generador en `cristales.js`. Su forma exterior va en `formas.js`.

## Publicación

Cada `push` a `main` compila y publica en GitHub Pages (ver `.github/workflows/pages.yml`).

## Rigor

- Núcleos: isótopo más abundante de cada elemento (o el más estable conocido), con todas sus partículas.
- Mapa de núcleos y estabilidad: 3.386 núcleos de la Live Chart of Nuclides del OIEA (nds.iaea.org), con su vida media y su forma principal de romperse. Las barras de pegamento y empuje usan la fórmula de Weizsäcker (términos de volumen, superficie y Coulomb).
- Origen de los elementos: tabla de J. A. Johnson (Science, 2019) y Johnson, Fields y Thompson (2020), simplificada a las fuentes que más aportan. Las etapas de las estrellas son un resumen didáctico.
- Cuarzo, calcita, hielo Ih y pirita usan posiciones atómicas reales. El azufre está simplificado.
- Los 34 minerales de `src/data/redes.js` (yeso, aragonito, barita, magnetita, hematites, corindón, olivino, cinabrio, berilo, granate, plata, casiterita, calcopirita, malaquita, azurita, celestina, dolomita, ortosa, moscovita, turmalina, topacio, circón, andalucita, uraninita, platino, silvina, scheelita, estibina, molibdenita, apatito, espodumena, cianita, espinela y cromita) se generan por simetría desde estructuras publicadas (Crystallography Open Database y bibliografía) y se comprobaron midiendo sus distancias de enlace. En la ortosa, el aluminio y el silicio comparten huecos y se dibujan todos como silicio.
- Las maclas de contacto salen de la celda real y su plano de macla (Japón 84,5°, rutilo 114,4°). La inclinación de la albita está exagerada y las estaurolitas usan ángulos redondos.
- El copo usa el autómata de Reiter; los demás crecimientos son modelos didácticos. El cristalizador sigue las reglas cualitativas reales (más prisa y más sobresaturación = más cristales y más pequeños; la semilla concentra el crecimiento), no cantidades medidas.
- Las facies metamórficas, las temperaturas de cristalización y las leyes de mina son valores típicos redondeados.

## Buscador de excursiones

Junta tres pruebas para cada zona y las explica:

1. **Rocas**: descripciones del MAGNA 1:50.000 y del Litoestratigráfico 1:200.000 (IGME), consultadas en directo a 4 km a la redonda. Las reglas están en `src/logica/inferir.js`.
2. **Inventario minero**: BDMIN del IGME, resumido por municipio en `public/datos/municipios.json` con `herramientas/preparar_datos.py`.
3. **Museos**: 109 hallazgos de los catálogos del Museo Geominero (Madrid, Castilla-La Mancha, Asturias, Aragón, Comunidad Valenciana, Extremadura y La Rioja), en `src/data/lugares.js`.

Contraste en 220 municipios al azar: donde la regla de yeso dice que sí hay canteras de yeso en el 18 % y donde dice que no, en el 1 %. En sal, 41 % frente a 5 %; en serpentina, 36 % frente a 0 %. La pirita no se distingue del azar y se queda en «puede que sí».

Los sitios se muestran por municipio a propósito: no se publican posiciones de minas abandonadas.
Fuentes: © IGME-CSIC, © Instituto Geográfico Nacional (CC BY 4.0) y Agencia Europea de Medio Ambiente.

## Fotos

Proceden de Wikimedia Commons y se han reducido de tamaño. Cada una conserva su propia licencia; autor y enlace en `src/data/fotos.js` y bajo cada foto en la web.

Las reconstrucciones de los seres vivos de la línea del tiempo (`public/vida/`) también son de Wikimedia Commons, con licencias libres (CC BY, CC BY-SA, CC0 o dominio público). Autor y enlace en `src/data/imagenesVida.js` y bajo cada imagen en la web. Los graptolitos y Montsechia se muestran como fósil real porque no hay reconstrucciones libres.
