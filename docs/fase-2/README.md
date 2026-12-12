# Fase 2 · paquete de referencia

Origen: paquete entregado por el dueño del proyecto (20-12-2026). **No integrado al
sitio todavía**: está aquí como fuente de verdad mientras se resuelven las
decisiones abiertas de `LEEME.md` §6.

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
