# 💎 VisorMineral

Visor educativo con estética neón para niños: tabla periódica, átomos en 3D (modelo de Bohr) y redes cristalinas de minerales.

## Arrancar

```powershell
npm install
npm run dev      # http://localhost:5173 en este ordenador
npm run tablet   # https para la tablet/móvil en la misma wifi (necesario para la cámara)
```

Con `npm run tablet`, abre en la tablet la dirección `https://192.168.x.x:5173` que aparece en la consola y acepta el aviso del certificado (es local y autofirmado).

## Zonas

| Zona | Qué hace |
|---|---|
| 🧪 Tabla periódica | 118 elementos por familias de colores; al tocar uno se abre su átomo 3D, sus capas y una curiosidad (con voz) |
| 💎 Minerales 3D | 15 minerales: viaje de la piedra a su red de átomos, girar, separar átomos, ver la celda y tocar átomos |
| 🎮 Juegos | Construye el átomo · Súper quiz · Caza de elementos |
| 🏆 Mi colección | Vitrina de minerales ganados en los retos + pegatinas de elementos |
| 📷 Modo cámara | El cristal o átomo flota sobre la imagen de la cámara |

## Estructura

```
src/
  data/elementos.js     118 elementos, capas de Bohr, curiosidades
  data/minerales.js     minerales: receta, textos, reto, colores
  three/visor.js        motor 3D (Three.js + bloom): átomos y cristales
  three/cristales.js    generadores de redes cristalinas
  three/formas.js       forma exterior de cada mineral (piedra 3D e iconos)
  ui/ayudantes.js       progreso (localStorage), sonidos, voz, mascota Chispa
  ui/fichaElemento.js   ventana de un elemento
  screens/              una pantalla por zona
  styles/neon.css       estilo neón
```

Para añadir un mineral: nueva entrada en `minerales.js` y, si su estructura es nueva, un generador en `cristales.js`. Su forma exterior va en `formas.js`.

## Publicación

Cada `push` a `main` compila y publica en GitHub Pages (ver `.github/workflows/pages.yml`).
