# Arquitectura de AzuraCast — diagnóstico técnico

> Estado: investigación inicial (2026-12-18). Basado en documentación pública
> y código fuente de AzuraCast. **No verificado todavía contra la instalación
> real de Pepperland** (no tengo acceso al servidor ni al panel). Antes de
> implementar cualquier cosa, los selectores y comportamientos deben
> confirmarse con capturas/HTML reales del panel.

## 1. Frontend administrativo

- AzuraCast reescribió su panel admin usando **Vue.js 3 (Composition API)**,
  compilado con **Vite**. El código fuente vive en `/frontend` dentro del
  repo oficial y se compila a assets estáticos en el build de Docker — no es
  accesible ni editable en runtime desde un contenedor en producción sin
  reconstruir la imagen.
- El **Media Manager** fue reescrito por completo en Vue (no hace mucho,
  dentro de las versiones recientes del canal Stable). Incluye: edición
  inline, administrador de portadas, botón de cola de reproducción,
  renombrado inline de carpetas. Es un componente Vue montado sobre una API
  REST propia, no una tabla HTML server-rendered clásica.
  Fuente: [AzuraCast docs / changelog](https://www.azuracast.com/docs/developers/getting-started/), [DeepWiki — Frontend](https://deepwiki.com/AzuraCast/AzuraCast/5-frontend)

## 2. Personalización oficial

- **Custom CSS / JS para páginas públicas**: existe en
  `/admin/branding` ("Custom Branding"), pero **solo aplica a las páginas
  públicas del stream** (la página de "now playing" pública), **no al panel
  administrativo**. Esto es clave: no hay un lugar oficial soportado para
  inyectar CSS/JS propio dentro del admin.
  Fuente: [AzuraCast Customization docs](https://www.azuracast.com/docs/administration/customization/)
- **Custom config fields** (Liquidsoap, Shoutcast/Icecast) existen pero son
  para configuración de streaming, no de interfaz, y además tienen
  vulnerabilidades conocidas de inyección si se exponen mal (CVE-2026-76836,
  CVE-2026-121427) — no es un vector que nos interese tocar.
- **No hay sistema de plugins** en AzuraCast tal cual lo tienen WordPress o
  phpMyAdmin. No existe un directorio de "plugins" cargable en runtime para
  el panel admin.

## 3. API pública

- AzuraCast expone una API REST documentada (OpenAPI) bajo `/api/`.
- Relevante para archivos: `GET /api/station/{station_id}/files` (listado),
  `addFile`, `editFile`, `deleteFile`, `getFile`.
- Relevante para now playing: `GET /api/nowplaying/{station_id}` (sin auth).
- Esta API es la base más sólida para herramientas externas (dashboards,
  scripts, extensiones de navegador) porque sobrevive a actualizaciones del
  panel y no depende de tocar el DOM.
- Falta verificar: si los endpoints de listado de archivos soportan
  `sort`/`order` como query params nativamente, y si la paginación es
  server-side (probablemente sí, al ser una API REST paginada estándar de
  Fractal/Symfony).

## 4. Qué se puede hacer y desde dónde

| Capa | Posibilidad | Sobrevive updates | Riesgo |
|---|---|---|---|
| Navegador (userscript) | Sí, vía Tampermonkey apuntando a `radio.hartman.works` | Alto (si no cambian clases/IDs) | Bajo — nada se toca en el servidor |
| API REST | Sí, para herramientas externas o scripts propios | Muy alto | Bajo si se usa una API key de permisos mínimos |
| Custom Branding (admin/branding) | Solo para página pública, no admin | Alto | Bajo |
| Rebuild de imagen Docker con frontend modificado | Técnicamente posible (fork) | Bajo — se rompe en cada update oficial | Alto |
| Editar archivos dentro del contenedor en runtime | Posible pero efímero, se pierde en cada redeploy/update | Nulo | Alto si se hace mal |

## 5. Conclusión preliminar para "ordenar alfabéticamente en el Media Manager"

El Media Manager es un componente Vue montado sobre la API de archivos. Para
ordenamiento alfabético hay dos frentes distintos que **no son lo mismo**:

1. **Orden de la tabla de archivos/carpetas en el Media Manager** — esto es
   estado de un componente Vue en el navegador. Si el componente no expone
   un control de orden nativo, un userscript podría interceptar la data ya
   renderizada o las llamadas a la API y re-ordenar el DOM/estado — pero esto
   requiere ver el HTML/comportamiento real primero.
2. **Orden de playlists dentro de selectores (dropdowns)** — son `<select>`
   u opciones Vue en formularios; reordenar esas opciones es más simple vía
   userscript (recorrer el DOM del `<select>` y reordenar `<option>`).

Ninguna de estas dos cosas toca el orden real de reproducción ni los pesos
de rotación — son puramente visuales/de navegación en el navegador del
usuario.

**Siguiente paso necesario**: necesito ver el Media Manager real (captura de
pantalla o HTML) para confirmar selectores, si ya existe un control de orden
nativo que no estoy viendo documentado, y si la tabla pagina server-side o
carga todo el directorio de una.
