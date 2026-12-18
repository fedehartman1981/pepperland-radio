# Infraestructura — Pepperland Radio

> Fuente: documentación provista por el usuario. **No verificado todavía**
> contra el servidor real (este entorno no tiene acceso SSH ni credenciales
> al VPS). Confirmar antes de asumir que sigue vigente.

- Proveedor: Hetzner Cloud, plan CPX12, Helsinki (1 vCPU, 2 GB RAM, 40 GB
  disco, 2 GB swap), Ubuntu 24.04 LTS.
- Dominio: hartman.works / radio.hartman.works. DNS y hosting web general en
  Netlify (a confirmar).
- AzuraCast instalado vía Docker en `/var/azuracast`, canal Stable.
- Estación: Pepperland (shortcode `pepperland`), zona horaria
  America/Montevideo.
- Streaming: Icecast 2.4 + Liquidsoap AutoDJ, MP3 256 kbps,
  mount `/pepperland.mp3`.
- Sin acceso SSH, sin claves, sin tokens de API cargados en este entorno.
  Cualquier verificación en vivo requiere que el usuario comparta accesos
  puntuales (por ejemplo, una API key de solo lectura) o haga las
  comprobaciones él mismo y me pase resultados/capturas.

## Lo que este entorno de Claude Code puede y no puede hacer

- Puede: investigar documentación pública de AzuraCast, escribir y organizar
  código (userscripts, HTML, JS, CSS), usar Git localmente, navegar la web.
- No puede (sin que el usuario lo habilite explícitamente): conectarse por
  SSH al VPS, leer/escribir archivos del servidor de producción, reiniciar
  contenedores, loguearse en el panel admin de producción con credenciales
  reales.
- El panel de administración de producción (`radio.hartman.works`) **no**
  califica como entorno de desarrollo local, así que no voy a ingresar
  contraseñas ni crear sesiones ahí por mi cuenta — eso queda para Fede o
  para cuando trabajemos con un userscript que corre en su propio navegador
  ya logueado.
