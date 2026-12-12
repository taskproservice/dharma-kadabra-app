# Fase 2 · paquete de referencia

Origen: paquete entregado por el dueño del proyecto (20-12-2026). Está aquí como
fuente de verdad y como referencia de lo que falta integrar: la home, `/equipo` y
`/lecturas` ya se portaron (ver abajo).

| Archivo | Qué es |
|---|---|
| `LEEME.md` | Documento maestro de la fase 2 (orden de la home, rutas nuevas, reglas) |
| `BACKEND.md` | Agenda, colaboradores y tienda contra la base de datos existente |
| `prototipo-2.html` | Referencia visual completa (abrir en el navegador) |
| `componentes/` | Componentes y utilidades del paquete, tal cual se entregaron |

## Aviso

`LEEME.md` lo dice explícitamente: *«El código compiló en un proyecto limpio. No se
ha probado dentro del proyecto real.»* Antes de copiarlo sobre `app/` hay choques que
resolver (ver el PR de staging y las decisiones pendientes):

- `componentes/Menu.jsx` sustituiría al header actual, pero no trae carrito ni «Mi Cuenta».
- `componentes/page.jsx` es `/agenda`, ruta que **ya existe** y está conectada a Prisma y al envío de correos reales.
- `componentes/page-3.jsx` y `page-4.jsx` crean `/equipo/[slug]` y `/lecturas/[slug]`, que solapan con `/servicios/runas` y `/registros-akashicos`.
- `componentes/Agenda.jsx` está pensada para endpoints `/api/citas/*`; el proyecto ya tiene `/api/appointments`.
- Las imágenes se esperan en `/images/home/`; en este repo están en `/images/dk/` (`base` es parametrizable).

Las imágenes `.webp` del paquete son idénticas a las de `public/images/dk/`, así que
no se duplicaron.

## Estado de la integración

Portado, con el diseño del paquete pero los datos del sitio (`LEEME.md` §0: gana el
sitio):

| Del paquete | Dónde quedó |
|---|---|
| `Chakras.jsx` + `chakras3d.js` | `components/home/chakras-section.tsx` + `components/home/chakras-3d.js`, bloque 3 de la home (`#piedras`) |
| `Rituales.jsx` + `lunas.js` | `components/home/ciclo-lunar.tsx` + `lib/lunares.ts`, dentro de «Próximos Rituales» |
| `Colaborador.jsx` (`Equipo`) | `/equipo`, con `lib/data/collaborators.ts` y `lib/data/portraits.ts` |
| `Colaborador` (perfil) | `/equipo/[slug]` para los 3 colaboradores |
| `Lectura.jsx` + `page-4.jsx` | `/lecturas`, `/lecturas/akashicos`, `/lecturas/runas` |

No portado a propósito:

- `altar3d.js` — es la versión anterior a las correcciones del hero (canto con
  `renderOrder` alto, `pow(...,28.)`, sin `faceBack`): reintroduciría los bugs ya
  cerrados. El hero actual se queda.
- `Menu.jsx` — el header del sitio tiene carrito y «Mi Cuenta».
- `page.jsx` (`/agenda`) — la ruta existe, conectada a Prisma y a los correos reales.
- `datos.js` — sustituido por las fuentes del sitio.

## Pendiente (necesita datos del dueño · `LEEME.md` §6)

- Qué guía imparte cada lectura (por eso `/lecturas/*` no tiene sección «Sus sesiones»).
- Frase personal de cada colaborador (el bloque se oculta si no hay).
- Fechas de rituales: hasta entonces la home solo muestra fases lunares estimadas.
- `/dashboard` y el resto del panel: no se tocaron en esta ronda.
