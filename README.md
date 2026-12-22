# dharma-kadabra-app

Plataforma digital diseñada para acercar la sabiduría espiritual ancestral al mundo moderno.

## Documentación

El índice vive en [`docs/README.md`](./docs/README.md): operación (base de datos, variables de entorno), sistema visual, rediseño de la tienda 2027 y qué quedó conectado a datos en el panel. Los prototipos y auditorías que ya cumplieron su ciclo se retiraron del árbol y siguen en el historial de Git.

## Limpieza de almacenamiento del navegador

`components/cleanup-provider.tsx` (montado en `app/layout.tsx`) borra al cargar las claves de prototipos antiguos que quedaron en `localStorage`/`sessionStorage` y caduca las cookies de prueba no httpOnly. La lista es cerrada: **nunca** toca el carrito vigente (`dk-holistic-cart-v1`), las cookies de sesión (`next-auth.*`, `dk_customer_session`) ni la previsualización de rol (`dk_role_preview`). La lógica y sus pruebas están en `lib/limpieza-almacenamiento.ts` y `tests/limpieza-almacenamiento.test.mjs`.

## Integración del sistema

Esta versión reúne los cambios de ambas ramas, conservando sus commits en el historial:

- `arena/09a74da0-dharma-kadabra-app` (`9db4ca0`): navegación por roles, módulo de redes sociales y animación Cozy Fire.
- `arena/edb80ff0-dharma-kadabra-app` (`5c464ee`): reservas, calendario de eventos y Mi Cuenta.

Los contratos de Prisma se regeneran desde el esquema combinado con `npx prisma contract emit`. `npm run generate:client` genera el cliente real de Prisma 6 en `node_modules`, compatible con el import de `@prisma/client`; no se versionan clientes simulados ni archivos de compilación.

## Seguridad y control de acceso (RBAC)

- **Equipo (dashboard):** inicia sesión en `/login` con NextAuth (Credentials + JWT cifrado, 8 h). El rol (`ADMIN`, `ENGINEER`, `SOCIAL_MEDIA`, `COLLABORATOR`) se guarda en el modelo `User` y viaja dentro del token; ya no se acepta desde query params, cabeceras ni cookies.
- **Clientes:** usan su cuenta de `/mi-cuenta` (cookie firmada `HttpOnly`) y se tratan como rol `CLIENT`.
- **API:** cada handler de `app/api/` llama a `authorize(recurso, método)` de `lib/rbac.ts`. Sin sesión → `401`; rol sin permiso → `403`. La matriz de permisos está en `API_PERMISSIONS` (`lib/rbac-config.ts`) y deniega por defecto. En cada petición, el rol del equipo se vuelve a validar contra la base de datos, de modo que desactivar una cuenta tiene efecto inmediato.
- Excepciones deliberadas: `/api/auth/*` (NextAuth) y `/api/customer-auth`, porque son los endpoints que emiten la sesión. `GET /api/cron/notifications` acepta `Authorization: Bearer $CRON_SECRET` (Vercel Cron) o una sesión ADMIN.
- **Selector de roles:** solo aparece si la sesión es `ADMIN` y sirve únicamente para previsualizar la navegación de otro rol (cookie `dk_role_preview`). La API siempre autoriza con el rol real.

Crear o actualizar una cuenta del equipo:

```bash
STAFF_PASSWORD='contraseña-larga-y-única' node scripts/create-staff-user.mjs --email paola@dharmakadabra.com --name "Paola Hernández" --role ADMIN
# Desactivar: node scripts/create-staff-user.mjs --email persona@dominio.com --deactivate
```

En desarrollo sin `DATABASE_URL` puedes definir `DEV_ADMIN_EMAIL` y `DEV_ADMIN_PASSWORD` para tener una administradora en memoria (se ignora en producción). Consulta `.env.example`.

## Reservas, eventos y cuentas de cliente

- Reservar requiere sesión (cuenta de cliente o equipo autorizado). Para clientes, el correo y la cuenta de la cita salen de la sesión, no del formulario.
- Toda cita nueva se crea con `status: PENDING` y `depositPaid: false`. Solo el webhook del procesador de pagos (Stripe u otro, pendiente de integrar) debe marcar el anticipo como pagado y confirmar la cita. **Todavía no se procesan cargos reales.**
- La verificación de disponibilidad y la creación/reagenda de la cita se ejecutan en una transacción de Prisma con aislamiento `Serializable` (`lib/booking.ts`). Si dos personas reservan el mismo horario a la vez, una transacción se aborta y la segunda reserva recibe `409`.
- El calendario mensual de `/dashboard/eventos` administra los rituales especiales y los productos asociados.
- Las cuentas de clientes se sirven en `/mi-cuenta`; las contraseñas se derivan con scrypt y la cookie de sesión está firmada, es `HttpOnly` y `SameSite=Lax`.
- Los productos y audios comprados se consultan desde `Purchase` y `AudioPurchase`. La integración de checkout deberá crear esos registros cuando se habilite la compra en línea.

### Agenda Digital por terapeuta

- `GET /api/collaborators` es **público** y devuelve el equipo agendable: cuentas activas con rol `ADMIN` (Paola) o `COLLABORATOR` (terapeutas). Solo expone `{ id, name, role, avatarUrl }`; el correo y el hash nunca salen del servidor. El retrato se resuelve por nombre desde `lib/data/collaborators.ts` (`lib/therapists.ts`).
- `GET /api/availability?month=YYYY-MM&assigneeId=<id>` resta **solo** las citas (`PENDING`/`CONFIRMED`) de esa persona. Sin `assigneeId` (o con `assigneeId=all`) se usa la disponibilidad de toda la casa. Un `assigneeId` con formato inválido responde `400`.
- `POST /api/appointments` acepta `assigneeId` tanto para clientes como para el equipo; se valida que sea una cuenta activa con rol agendable. `PATCH /api/appointments/:id` reevalúa el choque de horario dentro de la agenda del terapeuta original.
- El conflicto de horario (`lib/booking.ts`) se evalúa por agenda: dos terapeutas pueden tener sesión a la misma hora, una misma persona no. La transacción `Serializable` toma además un advisory lock de PostgreSQL por `assigneeId`, de modo que dos reservas simultáneas del mismo terapeuta se serializan aunque la tabla todavía no tenga un índice único.
- En la UI (`components/landing/digital-agenda.tsx` + `components/agenda/therapist-selector.tsx`), el paso «¿Con quién deseas tu sesión?» muestra radios con avatar arriba del calendario; el panel de reserva y el `BookingDialog` propagan el terapeuta elegido.

### Configuración de producción

Configura `DATABASE_URL`, `NEXTAUTH_URL` (fuera de Vercel), `CRON_SECRET` y un secreto aleatorio largo en `AUTH_SECRET` (por ejemplo, genera uno con `openssl rand -base64 32`). Aplica el esquema con:

```bash
npm ci
npx --yes prisma@6.19.3 --config prisma.client.config.ts migrate deploy --schema prisma/schema.prisma
npm run build
```

La migración amplía una base existente que ya contiene la tabla `Appointment`; para una base vacía se necesita primero una migración inicial o establecer la línea base correspondiente. El despliegue necesita acceso al servidor oficial de motores de Prisma para generar el cliente.

La migración de reservas, clientes, productos y eventos está en `prisma/migrations/20261119000000_booking_customers_rituals/`. Sin `DATABASE_URL`, el proyecto usa un almacén en memoria para la previsualización local; esos registros no son persistentes entre reinicios.

### Inventario con SKU (Meta Commerce)

La tabla `Product` requiere `sku` (único). Si tu base **ya tiene productos** y `npx prisma db push` responde *«Added the required column `sku` … it is not possible to execute this step»*, aplica la columna **sin perder datos**:

```bash
# Opción A · terminal (usa DATABASE_URL del entorno)
node scripts/apply-sku.mjs

# Opción B · sin terminal: pega scripts/sql/add-product-sku.sql en Supabase → SQL Editor → Run
```

El script es idempotente y transaccional: crea la columna si falta, rellena los productos existentes con un SKU derivado de su `id` (ej. `pulsera-ojo-de-tigre` → `PULSERA-OJO-DE-TIGRE`), aborta con rollback si quedara alguna fila sin SKU y aplica `NOT NULL` + el índice único `Product_sku_key`. **No borra ni modifica ninguna fila.** Después:

```bash
npm run seed     # opcional: asigna SKUs legibles PUL-001…010 / CAD-001…010
npm run db:push  # ahora sí termina y regenera el cliente Prisma
```

### Página de Lectura de Runas

`app/servicios/runas` usa `Cormorant Garamond` de `next/font/google` únicamente en sus títulos; el cuerpo hereda `Inter` del layout. Para que el build funcione también sin acceso a `fonts.googleapis.com`, `next.config.js` activa un mock local con la misma fuente (SIL OFL 1.1) incluida en `config/fonts/`. Los glifos del Elder Futhark se sirven desde `public/fonts/` con Noto Sans Runic (SIL OFL 1.1).

## Limpiar caché local y desplegar limpio en Vercel

Para eliminar los artefactos locales de Next.js, Vercel, TypeScript y salida estática:

```bash
npm run clean
```

Para purgar la caché CDN y desplegar una compilación de producción limpia (ejecuta `vercel link` solo si el proyecto aún no está vinculado):

```bash
vercel cache purge --type=cdn
vercel link  # solo si no está linkeado
vercel --prod
```

`.next`, `.vercel`, `tsconfig.tsbuildinfo`, `node_modules` y `out` son artefactos locales/de compilación y no deben incluirse en pull requests.
