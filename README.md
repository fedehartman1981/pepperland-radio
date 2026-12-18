# Pepperland Mods

Personalizaciones modulares para el panel de [AzuraCast](https://www.azuracast.com/)
que alimenta Pepperland Radio. Ver [CLAUDE.md](CLAUDE.md) para el contexto
completo del proyecto y [docs/architecture.md](docs/architecture.md) para el
diagnóstico técnico.

## Estructura

- `mods/` — personalizaciones individuales (userscripts, CSS/JS), cada una
  autocontenida.
- `shared/` — utilidades comunes entre mods.
- `scripts/` — herramientas de línea de comando que usan la API de AzuraCast.
- `docs/` — documentación técnica del proyecto.
- `tests/` — pruebas, cuando aplique.
