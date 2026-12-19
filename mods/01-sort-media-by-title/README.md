# 01 — Ordenar Media Manager por título

**Problema que resuelve**: en el Media Manager, al hacer click en la columna
"Nombre" para ordenar, AzuraCast ordena por el campo interno `path` (el
nombre real del archivo, ej. `01_-_the_beatles_-_theres_a_place...mp3`), no
por el texto que se ve en pantalla (`The Beatles - There's a Place...`).
Esto hace que el orden alfabético visual no tenga sentido.

**Cómo lo resuelve**: el Media Manager pide los datos a
`/api/station/{id}/files/list?...&sort=path&sortOrder=ASC`. El propio JSON
de respuesta de AzuraCast ya trae un campo `text` con el texto visible
("Artista - Título"), y el servidor acepta ordenar por ese campo
(confirmado probando `sort=text` manualmente). Este userscript intercepta
las llamadas de red del panel (`fetch` y `XMLHttpRequest`) y, únicamente
cuando detecta `sort=path`, lo reemplaza por `sort=text` antes de que salga
el pedido. Cualquier otro ordenamiento (tamaño, álbum, fecha, etc.) queda
intacto.

No modifica el DOM, no modifica archivos, no modifica el orden real de
reproducción ni las playlists — solo cambia qué campo usa el pedido GET que
ya hacía el propio panel.

- Identificador: `01-sort-media-by-title`
- Versión: 1.0.0
- Estado: activo
- Compatibilidad: Media Manager de AzuraCast v0.24.x (confirmado en
  Pepperland, `radio.hartman.works`)
- Depende de: que el endpoint `/files/list` siga aceptando `sort=text`. Si
  una futura versión de AzuraCast cambia el nombre de ese campo, el
  ordenamiento simplemente vuelve al comportamiento default (por archivo),
  sin romper nada.

## Instalación

1. Tampermonkey ya instalado (ver [mods/00-test-badge](../00-test-badge/README.md)
   si todavía no).
2. Abrir en Chrome:
   `https://raw.githubusercontent.com/fedehartman1981/pepperland-radio/main/mods/01-sort-media-by-title/pepperland-sort-media-by-title.user.js`
3. Confirmar instalación en el diálogo de Tampermonkey.

## Procedimiento de prueba

1. Entrar a Medios → Archivos de música.
2. Click en el encabezado "Nombre" para ordenar ascendente.
3. Confirmar que el primer resultado es alfabéticamente el primero por el
   texto visible (ej. una canción que empiece con "A..."), no por el
   nombre de archivo.
4. Cambiar de página (si hay más de 25 archivos) y confirmar que el orden
   se mantiene correcto entre páginas (es ordenamiento server-side, no
   solo de la página cargada).
5. Probar ordenar por otra columna (ej. "Tamaño") y confirmar que sigue
   funcionando normalmente, sin interferencia de este mod.

## Desactivación / reversión

Desactivar o eliminar el script desde Tampermonkey. El panel vuelve a
ordenar por `path` como antes, sin dejar ningún rastro.
