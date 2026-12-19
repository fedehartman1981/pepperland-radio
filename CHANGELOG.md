# Changelog

## [Unreleased]

### Added
- Estructura inicial del repo (`docs/`, `mods/`, `shared/`, `scripts/`, `tests/`).
- `CLAUDE.md` con contexto del proyecto.
- `docs/architecture.md`: diagnóstico técnico de AzuraCast (frontend Vue,
  opciones de personalización, API REST).
- `docs/infrastructure.md`: estado conocido de la infraestructura y límites
  de acceso de este entorno.
- `mods/00-test-badge`: userscript de prueba para validar el flujo
  push → autoupdate de Tampermonkey → cambio visible en el panel real.
- `mods/01-sort-media-by-title`: ordena el Media Manager por el texto
  visible (Artista - Título) en vez de por nombre de archivo, reescribiendo
  el parámetro `sort` del pedido a la API de archivos.
- `mods/02-bulk-art-upload`: botón "Aplicar portada a selección" que
  automatiza Editar → Portada del álbum → Guardar para cada archivo
  tildado, evitando subir la misma portada uno por uno.
- `mods/03-bulk-set-album`: botón "Aplicar álbum a selección" que
  automatiza Editar → campo Álbum → Guardar para cada archivo tildado.
