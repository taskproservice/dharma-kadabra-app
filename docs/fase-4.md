# Fase 4 · Integración total (cableado de datos)

Objetivo: dejar de pintar datos de ejemplo y leer/escribir en la base real
(`prisma`) y en las API que ya existen. Nada de esquema nuevo.

## Lo que ya estaba cableado (verificado, no re-hecho)

| Flujo | Dónde | Estado |
|---|---|---|
| Tienda `/tienda` → catálogo real | `app/tienda/page.tsx` → `getStorefrontCatalog()` | Solo `published && isVisible`; carrito global (`stores/cart.ts`); pago por WhatsApp |
| Agenda `/agenda` → meses, horas y reserva | `useAgenda` + `POST /api/appointments` | Guarda la cita y envía correo con Resend (`lib/resend.ts`) |
| Mi Cuenta | `app/mi-cuenta/page.tsx` | Lee las citas del cliente con el mismo criterio que `GET /api/appointments` |
| Admin, Inventario, POS, Marketing, Ingeniería, Eventos, Tour | `app/dashboard/*` + `components/dashboard/*` | Consultas Prisma o API con `authorize()` |
| Cita nueva → aparece en dashboard / Venta en POS → baja el stock | `POST /api/appointments`, `POST /api/pos/checkout` | Verificado en el handler (decremento con guarda `stock >= cantidad`) |

## Lo que se cableó en esta fase

| Vista | Antes | Ahora |
|---|---|---|
| `/dashboard/ventas` | 5 transacciones inventadas | `prisma.purchase` + `prisma.audioPurchase`; filtros y CSV sobre datos reales |
| `/dashboard/pagos` | Actividad ficticia + datos bancarios falsos | Cobros reales; los métodos quedan como configuración pendiente |
| `/dashboard/runas` | 4 clientes con «runas» inventadas | `prisma.customer` con compras, gasto y citas; recompensas = Próximamente |
| `/dashboard/redes` | 48,620 seguidores y «Conectado» | `StoreVisit` + `ProductView` + piezas publicadas; seguidores/alcance = «— Próximamente» |
| `/dashboard/audio` | Biblioteca demo con MP3 de internet | `prisma.audioPurchase` (audios entregados de verdad) |
| `/dashboard/video` | Clips de ejemplo | `prisma.tourVideo` con sus capítulos |
| `/dashboard/agente-ventas` | 5 leads inventados | Leads derivados de `prisma.customer` (interés = última cita/compra) |
| `/dashboard/agente-marketing` | Alcance 4,586 / respuesta 10.2% | «—» + campañas como borrador local |
| `/dashboard/cozy` | Respuestas simuladas con `setTimeout` | `POST /api/cozy` real (modelo si hay `OPENAI_API_KEY`, si no el respondedor del servidor) |
| `/dashboard/perfil` | Guardaba solo en memoria | `PATCH /api/users/:id` (nombre persiste) |
| `/dashboard/info` | Guardaba solo en memoria | Server Action → `SystemSetting` (`business.*`) |
| `/dashboard/eventos` | Vinculaba piezas de un catálogo estático | `POST /api/events` valida contra `prisma.product` |
| `/dashboard/colaboradores` | — | Se aclara que la ficha es contenido del sitio y las cuentas se editan en Admin |

## Estados vacíos con llamada a la acción

Una vista conectada a la base arranca vacía, así que cada tabla tiene su
`EmptyState` (`components/dashboard/empty-state.tsx`) en vez de una fila en
blanco:

| Vista | Botón principal |
|---|---|
| Ventas | «Ir a Venta rápida» → `/dashboard/inventario?tab=venta` |
| Pagos | «Ir a Venta rápida» → `/dashboard/inventario?tab=venta` |
| Runas | «Ver la tienda» → `/tienda` |
| Agente de ventas | «Ver la tienda» → `/tienda` |
| Agente de marketing | «Ir a Redes Sociales» → `/dashboard/redes` |

La pestaña de Venta rápida se puede abrir por URL (`?tab=venta`), de ahí que el
catch-all del dashboard reciba `searchParams`.

## Limpieza

- Borrados `lib/data/products.ts` (catálogo estático), `components/media-library.tsx` (biblioteca demo) y el `lib/data/demo-store.ts` de la fase anterior.
- `lib/data/{collaborators,services,portraits}.ts` se quedan: son **contenido editorial** (equipo y servicios), no hay modelo para ellos.

## Decisiones y límites (a propósito)

1. **Precio de la cita**: `Appointment` no guarda importe. No se añade columna
   (orden del dueño): la agenda muestra «Valor de las citas · Próximamente».
2. **`CANCELLED`**: el enum solo tiene `PENDING | CONFIRMED | COMPLETED`; no se
   inventó un cuarto estado.
3. **Programa de runas / recompensas**: no existe en el esquema; se muestra
   «Próximamente» en lugar de simular puntos.
4. **Campañas y leads del agente**: hay CRM-borrador local; guardar seguimiento
   requiere un modelo nuevo.
5. **Meta (Instagram/Facebook)**: sin API; métricas de seguidores y alcance
   aparecen como «—».
6. **Stripe**: no hay pasarela; el cobro sigue siendo WhatsApp + conciliación
   manual (confirmado por el dueño).

## Cómo probar el flujo completo en Vercel

1. Entrar con la cuenta ADMIN → `/dashboard/inventario`: crear o editar una pieza con stock ≥ 1 y publicarla.
2. `/tienda`: la pieza aparece; «Agregar al carrito» y «Continuar» abre WhatsApp con el pedido.
3. `/dashboard/inventario` → pestaña **Venta rápida**: cobrar la pieza. Debe bajar el stock y aparecer en `/dashboard/ventas` y `/dashboard/pagos`.
4. `/agenda`: reservar una cita como cliente. Debe llegar el correo (Resend) y verse en `/dashboard/agenda`.
5. `/mi-cuenta`: la cita y las compras de esa persona aparecen en su historial.
