# 18 de Tomas · sitio post-fiesta

Sitio estático (HTML/CSS/JS). Se publica en GitHub Pages, sin build.

## Páginas
- `index.html` inicio (video, alias de regalos, contadores)
- `fotos.html` galería: subir fotos/videos (cola con progreso), votar, descargar
- `collage.html` editor de collage completo (mover, rotar, inclinar, recortar, filtros, texto, stickers, fondos, deshacer)
- `libro.html` libro de firmas digital: público/privado × con nombre/anónimo
- `tarot.html` tarot: mezclar, 1 carta, 3 cartas, ver todas, guardar PNG
- `anfitrion.html` panel solo para vos (Google): mensajes privados, moderación, ZIP de fotos, lista de videos

Las páginas viejas (ruleta, karaoke, confesiones) ya no están enlazadas.

## Publicar
1. Subí **todo el contenido** de la carpeta al repo de GitHub Pages (incluidas `vendor/` y `tarot/`).
2. Si ya tenés tu propio `skull.png`, mantenelo (el hero usa un filtro CSS sobre ese archivo).

## Firebase (obligatorio)
1. Realtime Database → Reglas → pegá el contenido de `database.rules.json` → Publicar.
2. Authentication → Sign-in method: activá **Anónimo** y **Google**.
3. Authentication → Settings → Authorized domains: agregá `tommatez.github.io` (tu dominio de Pages).
4. Entrá a `anfitrion.html` con `tomasezequielcirulli@gmail.com`. Las reglas verifican ese mail del lado del servidor.

## config.js
- `video.youtube`: poné el ID de tu video de YouTube (o `video.file` con un link directo).
- `regalos.alias` / `regalos.link`: alias y link de Mercado Pago (si el alias queda vacío, la sección se oculta).
- `hostEmail`, `maxVideoMB` (100), `maxParalelo` (3).

## Peso (200+ fotos y videos)
- Las fotos se achican en el celu a 1600 px antes de subir.
- Videos: máximo 100 MB (plan gratis de Cloudinary). Si pesa más, se puede pegar un link de YouTube/Drive.
- Vigilá los créditos de Cloudinary gratis. La galería carga de a 48 con "Ver más" automático.
- Fotos de la fiesta viejas no tienen dueño: solo vos podés borrarlas.

## Probar sin Firebase
Abrí `index.html?demo=1` (datos solo en ese navegador). Con `?host=1` simulás ser anfitrión.

## Notas
- El PNG del tarot y la exportación de collages se prueban desde el sitio publicado (en file:// el canvas puede bloquearse).
