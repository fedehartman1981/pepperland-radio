# 03 — Aplicar álbum en lote

**Problema que resuelve**: como con la portada, no hay acción masiva nativa
para poner el mismo nombre de álbum a varios archivos (por ejemplo, todas
las canciones de un recopilatorio o una sesión que deberían compartir el
mismo "Álbum de la canción").

**Cómo lo resuelve**: mismo patrón que
[02-bulk-art-upload](../02-bulk-art-upload/README.md), pero más simple
porque es un campo de texto normal (no hay subida de archivo de por
medio). Para cada archivo tildado: abre "Editar", busca el campo **"Álbum
de la canción"** por su label (no por un id fijo, para no depender de
nombres internos que puedan cambiar), le pone el valor que pediste, y
guarda.

- Identificador: `03-bulk-set-album`
- Versión: 1.0.0
- Estado: activo
- Compatibilidad: Media Manager de AzuraCast v0.24.x
- **Importante**: escribe en tu biblioteca real. Probalo primero con 2-3
  archivos de poca importancia.
- Alcance: solo los archivos tildados visibles en la página actual de la
  tabla (no recorre subcarpetas ni otras páginas).

## Instalación

1. Tampermonkey ya instalado.
2. Abrir en Chrome:
   `https://raw.githubusercontent.com/fedehartman1981/pepperland-radio/main/mods/03-bulk-set-album/pepperland-bulk-set-album.user.js`
3. Confirmar instalación.

## Procedimiento de prueba

1. Tildar 2-3 archivos de prueba.
2. Click en **"Aplicar álbum a selección"**.
3. Escribir el nombre de álbum en el cuadro de diálogo que aparece.
4. Confirmar el diálogo de "¿Continuar?".
5. Mirar el cartelito de progreso y, al terminar, confirmar en la tabla
   que el álbum quedó actualizado (columna "Álbum").

## Desactivación / reversión

Desactivar o eliminar el script desde Tampermonkey. Los cambios ya
aplicados quedan (como si los hubieras hecho a mano); para revertirlos hay
que volver a editar esos archivos.
