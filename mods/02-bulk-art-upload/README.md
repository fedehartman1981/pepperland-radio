# 02 — Aplicar portada en lote

**Problema que resuelve**: AzuraCast no tiene una acción masiva para aplicar
la misma portada a varios archivos a la vez (confirmado: el menú "Con la
selección" solo tiene Listas de reproducción, Mover, Cola/Reprocesar/
Eliminar metadatos, Eliminar). Subir portada archivo por archivo a mano es
tedioso cuando una carpeta entera (ej. todos los outtakes de un álbum)
comparte la misma tapa.

**Cómo lo resuelve**: en vez de reconstruir el pedido de red a mano (el
endpoint de subida de portada usa un token `X-Api-Csrf` que no es accesible
desde fuera de la app — no vive en cookies, localStorage ni en el HTML, así
que replicarlo a mano sería frágil), este mod **automatiza la interacción
real** que ya hace el panel:

1. Tildás los checkboxes de los archivos que querés actualizar.
2. Click en el botón nuevo **"Aplicar portada a selección"**.
3. Elegís el jpg una sola vez.
4. El script repite, archivo por archivo: click en "Editar" → pestaña
   "Portada del álbum" → carga la imagen en el campo de archivo → espera a
   que el panel la suba (mismo POST que harías vos a mano) → click en
   "Guardar cambios" → cierra el modal → sigue con el siguiente.
5. Al terminar, muestra un resumen (cuántos OK, cuáles fallaron si alguno).

- Identificador: `02-bulk-art-upload`
- Versión: 1.0.0
- Estado: activo
- Compatibilidad: Media Manager de AzuraCast v0.24.x (confirmado en
  Pepperland, `radio.hartman.works`)
- **Importante**: esto SÍ escribe en tu biblioteca real (reemplaza la
  portada de cada archivo seleccionado). No hay forma de "probarlo en
  seco" — primero probalo con 1-2 archivos de poca importancia antes de
  usarlo sobre una carpeta entera.
- Alcance: solo opera sobre los archivos **tildados con checkbox que estén
  visibles en la página actual** de la tabla (no recorre subcarpetas ni
  otras páginas de paginación automáticamente). Si tenés más de 25/50
  archivos en una carpeta, hacé varias tandas cambiando de página.

## Instalación

1. Tampermonkey ya instalado.
2. Abrir en Chrome:
   `https://raw.githubusercontent.com/fedehartman1981/pepperland-radio/main/mods/02-bulk-art-upload/pepperland-bulk-art-upload.user.js`
3. Confirmar instalación.

## Procedimiento de prueba

1. Entrar a una carpeta de prueba (o una con pocos archivos) en Medios.
2. Tildar 2 o 3 archivos.
3. Click en "Aplicar portada a selección", elegir un jpg, confirmar el
   diálogo de "¿Continuar?".
4. Mirar el cartelito de progreso abajo a la derecha mientras corre.
5. Al terminar, confirmar en la tabla que esos archivos ya muestran la
   nueva portada (puede tardar un segundo en refrescar las miniaturas).
6. Si algo falla, el mod avisa qué archivos no se pudieron procesar (queda
   también el detalle en la consola del navegador, F12 → Console).

## Desactivación / reversión

Desactivar o eliminar el script desde Tampermonkey — no hay nada que
revertir del lado del servidor por desinstalar el mod (las portadas que ya
se aplicaron quedan como están, como si las hubieras subido vos a mano).
