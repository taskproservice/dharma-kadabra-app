# /equipo · revisión visual y accesible

Referencia: `DK_EQUIPO_PREVIO.html` y `DK_EQUIPO_ARENA.md` adjuntos. Se conservaron las ocho secciones, los textos y los CTAs; la cabecera simulada del previo no se usa. La cabecera y el pie son los componentes reales del sitio. `--site-header-h` mide 76 px (84 px hasta 560 px, donde la cabecera real mide 71.5 px más su margen superior).

## Capturas

| Ancho | Página completa | Hero | Órbita (tercera frase) | Movimiento reducido |
| ---: | --- | --- | --- | --- |
| 360 | [equipo-360.webp](equipo-360.webp) | [Hero](equipo-360-hero.webp) | [Órbita](equipo-360-historia.webp) | [Estático](equipo-360-reducido.webp) |
| 768 | [equipo-768.webp](equipo-768.webp) | [Hero](equipo-768-hero.webp) | [Órbita](equipo-768-historia.webp) | — |
| 1440 | [equipo-1440.webp](equipo-1440.webp) | [Hero](equipo-1440-hero.webp) | [Órbita](equipo-1440-historia.webp) | [Estático](equipo-1440-reducido.webp) |
| 2560 | [equipo-2560.webp](equipo-2560.webp) | [Hero](equipo-2560-hero.webp) | [Órbita](equipo-2560-historia.webp) | — |

Chromium 158, producción local de Next, escala 1. Las completas conservan los 380/420vh de la órbita; las de movimiento reducido muestran la alternativa estática. [Resultados de navegador, enlaces y cabeceras](verificacion.json).

## Integración y enlaces

- El directorio usa exclusivamente `collaborators` de `lib/data/collaborators.ts`: Lucía Moreno, Mateo Sánchez e Isabel Vega, con sus nombres, roles y fotos originales (`photoUrl`). Los enlaces son `/equipo/lucia-moreno`, `/equipo/mateo-sanchez` e `/equipo/isabel-vega` (HTTP 200), no los slugs abreviados del previo.
- Paola Hernández y su rol proceden de `GUIDE_PORTRAITS`; se conserva su nota y el enlace original `/#paola` (ancla existente). No se duplicó como tarjeta del directorio.
- Los CTAs internos `#equipo` y `#postula`, el enlace `/lecturas` y los de cabecera/pie (`/agenda`, `/tienda`, `/planes`, entre otros) se verificaron: todos devolvieron 200. El formulario abre `mailto:hola@dharmakadabra.mx`; no hay backend de postulaciones en el repo y el estado no afirma que se haya recibido nada.
- Los ejemplos Elena Naranjo y Danilo del HTML tienen páginas reales `/colaboradores/elena-naranjo` y `/colaboradores/danilo-contreras`; no se eliminaron ni se añadieron al directorio estático. Las cuentas activas de Agenda se consultan por separado desde `User` y no se comprobó la base de producción. Confirmar con Paola/Ingeniería si deben integrarse al directorio y si tienen cuenta activa; también confirmar la continuidad de Mateo y su retrato, ya señalados en `lib/data/acompanantes-runas.ts`.
- Pendiente de aprobación editorial: textos nuevos, lista de especialidades y condiciones económicas (el previo no promete ninguna). El horario del pie y la Agenda es 09:00–18:00; el previo de Planes mencionaba 19:00 y `data/planes-content.ts` lo deja por confirmar. No se cambió ese dato compartido.

## Accesibilidad

- axe 4.14.1, reglas completas: **0 violaciones** a 360, 768, 1440 y 2560 px, en movimiento normal y reducido. Sin errores de consola ni scroll horizontal. FAQ con teclado (Enter/Espacio), foco visible y formulario `mailto` probados a 360 y 1440.
- axe dejó únicamente revisiones manuales de `color-contrast` por gradientes, pseudo-elementos y cabecera translúcida. Contrastes calculados: bronce/crema del hero 5.22:1; tinta/oro del CTA 6.07:1; bronce/tarjeta 5.92:1; rol/tarjeta 7.36:1; oro/tinta de la órbita 6.07:1; pista/tinta 8.05:1; cabecera al hacer scroll (peor caso sobre tinta) 5.11:1. El texto pequeño del CTA se cambió a tinta sólida para superar 4.5:1.
