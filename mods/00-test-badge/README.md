# 00 — Test Badge

**Propósito**: validar el flujo de trabajo completo (push a GitHub →
autoupdate de Tampermonkey → se ve en el panel real), sin tocar ni leer
nada del panel. No interactúa con el DOM de AzuraCast, solo agrega un
cartelito flotante en la esquina inferior derecha.

- Identificador: `00-test-badge`
- Versión: 1.0.0
- Estado: activo (de prueba)
- Compatibilidad: cualquier página bajo `radio.hartman.works`

## Instalación (una sola vez)

1. Instalar la extensión [Tampermonkey](https://www.tampermonkey.net/) en
   Chrome.
2. Abrir este link en Chrome (una vez que esté pusheado):
   `https://raw.githubusercontent.com/fedehartman1981/pepperland-radio/main/mods/00-test-badge/pepperland-test-badge.user.js`
3. Tampermonkey va a detectar el userscript y mostrar un diálogo de
   instalación. Confirmar.
4. Entrar a `https://radio.hartman.works/` — debería verse un cartelito
   negro abajo a la derecha: "Pepperland Mods ✓ v1.0.0".

## Actualización

Tampermonkey revisa el `@updateURL` periódicamente (por defecto, cada
algunas horas) y también se puede forzar manualmente desde
`chrome://extensions` → Tampermonkey → Dashboard → ícono de actualizar,
o desde el propio panel de Tampermonkey (ícono de la extensión → "Check
for userscript updates").

Cuando cambiemos la versión de este archivo y hagamos push, Tampermonkey
va a detectar el cambio en el `@version` y ofrecer actualizar.

## Desactivación

Desde el ícono de Tampermonkey en Chrome → listado de scripts → desactivar
o eliminar "Pepperland Mods — Test Badge". No requiere ningún cambio en el
servidor.

## Procedimiento de prueba

1. Instalar como se indica arriba.
2. Confirmar que aparece el cartelito en `radio.hartman.works`.
3. Cambiar el texto o color en este archivo, subir versión a 1.0.1, pedir
   push.
4. Forzar "Check for userscript updates" en Tampermonkey y confirmar que
   el cambio se refleja sin reinstalar nada manualmente.

## Reversión

Desinstalar el userscript desde Tampermonkey. Cero huella en el servidor
o en AzuraCast.
