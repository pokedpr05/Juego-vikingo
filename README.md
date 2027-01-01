# Brumafjord

Juego de supervivencia vikinga para teléfono, visto desde arriba y en pixel art. Funciona sin internet.

Tiene diez biomas de la mitología nórdica: cinco en Midgard y cinco reinos a los que lleva la Raíz de Yggdrasil (Alfheim, Nidavellir, Niflheim, Helheim y Muspelheim). Cada uno tiene sus enemigos, un minijefe, un jefe y cinco misiones, y se abre al vencer al jefe anterior.

El combate es exigente, al estilo de los juegos souls: esquivas, paradas, críticos, frascos que se rellenan al descansar y jefes con dos fases. Los números de dificultad están en `src/06c-dureza.js`.

Todo el arte se dibuja por código, sin imágenes externas. En Ajustes se elige la calidad gráfica; en automático baja sola si el teléfono no alcanza fluidez.

## Instalar en Android

1. Desde el teléfono, abre **Releases** en este repositorio.
2. Descarga `Brumafjord.apk` y ábrelo.
3. Android pedirá permiso para instalar apps de fuera de Play Store: acéptalo.

Las versiones nuevas se instalan encima y conservan las partidas.

## Qué hay en cada carpeta

| Carpeta | Contenido |
| --- | --- |
| `src/` | El juego: arte, datos, mundo, combate, construcción e interfaz |
| `tools/construir.js` | Une `src/` en un solo HTML |
| `web/` | El juego listo para abrir en un navegador |
| `android/` | La app de Android que lo contiene |
| `.github/workflows/apk.yml` | Genera el APK con cada cambio en `main` |

Para cambiar armas, criaturas, recetas o jefes, edita `src/03-datos.js` (Midgard) o `src/03b-reinos-datos.js` (reinos, minijefes y misiones) y ejecuta `node tools/construir.js`.

## Sobre la clave de firma

`android/clave-pruebas.jks` es pública a propósito: permite instalar cada versión sobre la anterior. Solo sirve para repartir el APK entre conocidos. Para publicar en Play Store crea una clave nueva y no la subas al repositorio.

Las fuentes Bitter y Fira Sans se usan bajo la licencia SIL OFL (`fuentes/`).
