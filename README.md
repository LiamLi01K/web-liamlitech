# LiamLiTech

Página de servicios y descargas de LiamLiTech, hecha con HTML, CSS y JavaScript, sin nada que instalar.

## Publicar una aplicación en "Descargas"

La sección se llena sola con las versiones publicadas en GitHub. No hay que tocar el código.

1. Entra a [Releases → Draft a new release](https://github.com/LiamLi01K/web-liamlitech/releases/new).
2. En **Choose a tag** escribe una etiqueta nueva y única, por ejemplo `mi-app-1.0`, y créala.
3. En **Release title** pon el nombre de la app, y en la descripción cuenta qué hace (se muestra como texto simple).
4. Arrastra el archivo (`.apk`, `.exe`, `.zip`…) a la zona de archivos. Cada uno debe pesar menos de 2 GB. Si el nombre incluye `64bits` o `32bits`, el botón lo indica y el de 64 sale primero.
5. Pulsa **Publish release**. Al recargar la página, la app aparece con su botón de descarga.

Para que salga su icono, sube un PNG cuadrado a `iconos/` con el nombre de la etiqueta sin la versión: para `mi-app-1.0`, `iconos/mi-app.png`. Sirve también para las versiones siguientes.

El número de descargas suma todas las versiones de la app. Para que no se reinicie, usa siempre la misma etiqueta cambiando solo la versión (`mi-app-1.0`, `mi-app-1.1`) y no borres las releases anteriores ni sus archivos: sus descargas se perderían.

Para quitar una app, borra su release. Las versiones sin archivos no se muestran.

## Cambiar la página

- **Textos y enlaces:** `index.html`
- **Colores y tamaños:** `styles.css`
- **Animación:** `piezas.js`. Las cinco piezas del logo se transforman en cada sección; cada función de `escenas` describe una.
- **Patito:** `pato.js`. El dibujo está hecho con letras: cada letra es un píxel de un color.
- **Logo:** `logo.svg` y `favicon.svg`

Si cambias un archivo `.css` o `.js`, cambia también el código que va después de `?v=` en `index.html`. Así todos los dispositivos cargan la versión nueva y no la que tenían guardada.

Para verla en tu computadora, abre `index.html` en el navegador.
