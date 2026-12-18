# PEPPERLAND MODS — contexto del proyecto

Radio online dedicada a The Beatles, corriendo en producción sobre
AzuraCast (Docker) en un VPS Hetzner. Dueño/desarrollador: Fede (diseñador
gráfico, buen criterio visual, no programador — Claude se encarga de la
implementación y explica decisiones clave).

Idioma de trabajo: español rioplatense.

Objetivo de este repo: desarrollar personalizaciones modulares para el panel
de AzuraCast (tipo plugins independientes), sin tocar producción sin
autorización explícita.

## Reglas duras (ver prompt de proyecto completo para el detalle)

- La radio está en producción 24/7. Nunca reiniciar servidor/contenedores,
  actualizar AzuraCast, tocar Liquidsoap/Icecast/Master_me/DB/playlists sin
  autorización explícita previa.
- No hay acceso SSH ni credenciales de producción en este entorno. No asumir
  conectividad al servidor solo por tener su IP o URL.
- No loguearse en `radio.hartman.works` (panel real) con credenciales reales.
- Nunca guardar secretos en este repo.

## Hallazgos del diagnóstico inicial (ver [docs/architecture.md](docs/architecture.md))

- Panel admin de AzuraCast = Vue 3 + Vite, compilado en build time. No hay
  sistema de plugins para el admin.
- "Custom Branding" (CSS/JS oficial de AzuraCast) solo aplica a páginas
  públicas, no al panel admin.
- Mejor vía para personalizar el panel admin: **userscript (Tampermonkey)**
  corriendo en el navegador de Fede. Sobrevive updates razonablemente bien,
  no toca el servidor, reversible al 100%.
- Para herramientas externas/dashboards: la API REST de AzuraCast
  (`/api/station/{id}/files`, `/api/nowplaying/{id}`, etc.) es la base más
  sólida.

## Arquitectura recomendada para Pepperland Mods

1. **Userscripts** (carpeta `mods/`) para modificar comportamiento del panel
   admin en el navegador — ordenamiento, columnas, atajos, indicadores
   visuales. Cada uno independiente, activable/desactivable.
2. **Shared** (`shared/`) para utilidades JS/CSS comunes entre userscripts
   (ej: detección de versión de AzuraCast, helpers de DOM, estilos base).
3. **Scripts** (`scripts/`) para herramientas de línea de comando que hablen
   con la API REST (auditoría de metadatos, detección de duplicados, etc.)
   — corren en la máquina de Fede, no en el servidor.
4. **Docs** (`docs/`) con lo verificado del entorno real, para no repetir
   investigación en cada sesión.

## Estado actual (2026-12-18)

- Fase: investigación y preparación. Sin intervención en producción.
- Primera funcionalidad en estudio: ordenar alfabéticamente en el Media
  Manager (archivos/carpetas) y en selectores de playlists. Pendiente:
  captura de pantalla / HTML real del Media Manager para confirmar
  selectores antes de escribir código.
