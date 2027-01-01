# Brumafjord

Juego de supervivencia vikinga para teléfono, con el mundo en 3D y los personajes en pixel art. Funciona sin internet.

Tiene diez biomas de la mitología nórdica: cinco en Midgard y cinco reinos a los que lleva la Raíz de Yggdrasil (Alfheim, Nidavellir, Niflheim, Helheim y Muspelheim). Cada uno tiene sus enemigos, un minijefe, un jefe y cinco misiones, y se abre al vencer al jefe anterior.

El combate es exigente, al estilo de los juegos souls: esquivas, paradas, críticos, frascos que se rellenan al descansar y jefes con dos fases. Los números de dificultad están en `src/06c-dureza.js`.

Todo el arte se dibuja por código, sin imágenes externas. Las criaturas y el vikingo están en `src/02c` a `src/02h` (`02i-taller.js` los dibuja en otro hilo para no frenar el juego). El mundo 3D (relieve, árboles, casas, agua, luces y sombras) usa WebGL2 sin librerías: `src/08c-gl.js` es el motor, `src/08d-modelos.js` los modelos y `src/08e-escena.js` arma cada cuadro. En Ajustes se elige la vista (3D o clásica 2D), la calidad y la fluidez (hasta 120 Hz); en automático ajusta la resolución sola para no perder cuadros, y con Ver rendimiento se muestran los cuadros por segundo.

## Jugar con amigos por wifi

Hasta cuatro jugadores, sin internet y sin servidor: los teléfonos se conectan directamente entre ellos.

1. Todos en el mismo wifi, o conectados a la zona wifi de uno de los teléfonos.
2. Quien pone el mundo entra en **Jugar con amigos → Abrir mi mundo**, o lo abre desde la pausa.
3. Los demás entran en **Jugar con amigos → Unirse** y tocan la partida. Si no aparece, escriben la dirección que sale en la pausa del anfitrión.

Cada quien usa su propio vikingo y se queda con lo que consiga. El mundo se guarda en el teléfono del anfitrión. Todos necesitan la misma versión del juego.

El anfitrión simula los enemigos; cada teléfono decide los golpes que recibe su jugador. El código está en `src/01b-red.js`, `src/09b-partida.js` y `android/.../Red.java`.

## Control de PS5 y otros

Se empareja por Bluetooth en los ajustes del teléfono. Funciona en el juego y en todos los menús. Los botones se cambian en **Pausa → Control**; si Android los nombra mal, esa pantalla también permite enseñárselos uno por uno. El código está en `src/09c-mando.js` y `android/.../Mando.java`.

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
