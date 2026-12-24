# Variables de entorno — Vercel

Guía para el Ingeniero: qué configurar en **Vercel → Project → Settings → Environment Variables** para que Dharma Kadabra opere en producción.

> Todas las variables se definen en los tres entornos (Production, Preview, Development) salvo indicación contraria. Después de cambiarlas, haz **Redeploy** para que el build las tome.

## Obligatorias (sin ellas la app no opera)

| Variable | Para qué | Cómo obtenerla |
|---|---|---|
| `DATABASE_URL` | Conexión a PostgreSQL (pooler). Sin ella no hay datos persistentes. | Tu proveedor de Postgres (Supabase/Neon). Formato `postgresql://usuario:contraseña@host:5432/dharma_kadabra`. |
| `DATABASE_URL_UNPOOLED` | Conexión directa para migraciones (`db push`). Debe apuntar a la misma base. | La URL directa de tu proveedor (sin pooler). |
| `AUTH_SECRET` | Firma sesiones del equipo (NextAuth) y de clientes. **Obligatorio en producción.** | Genera uno con: `openssl rand -base64 32`. Nunca lo compartas ni lo subas al repo. |
| `CRON_SECRET` | Secreto que Vercel Cron envía como `Authorization: Bearer …` para el cron de notificaciones. | Genera uno con: `openssl rand -base64 32`. |
| `REVALIDATE_SECRET` | Secreto de `POST /api/revalidate`, que regenera a demanda Home, `/registros-akashicos` y `/lecturas/akashicos`. Sin él el endpoint responde 503. | Genera uno con: `openssl rand -base64 32`. Invocación: `curl -X POST https://tu-dominio.com/api/revalidate -H "Authorization: Bearer $REVALIDATE_SECRET"`. |
| `NEXTAUTH_URL` | URL pública del sitio (NextAuth). | `https://tu-dominio.com` (o `https://tu-proyecto.vercel.app`). |

## Nuevas en esta integración

| Variable | Para qué | Cómo obtenerla |
|---|---|---|
| `RESEND_API_KEY` | Correos transaccionales (recuperación de contraseña, confirmación de cita). Sin ella los correos solo se registran en consola. | [resend.com](https://resend.com) → API Keys. |
| `RESEND_FROM_EMAIL` | Remitente de los correos. El dominio debe estar **verificado** en Resend (registros DNS). | `Dharma Kadabra <hola@dharmakadabra.mx>` (ajusta al dominio verificado). |
| `BLOB_READ_WRITE_TOKEN` | Almacenamiento durable de imágenes de producto y video del Tour. | Vercel → Storage → **Blob** → Create Store → conectar al proyecto. Vercel lo inyecta automáticamente; si lo defines a mano, pega el token del store. |
| `NEXT_PUBLIC_APP_URL` | URL pública para construir enlaces en los correos (recuperación, confirmación). | `https://tu-dominio.com`. |

## Cobros con Stripe (membresía y lecturas)

Hacen falta **las dos**. Sin ellas la web funciona, pero las membresías y los pagos de lecturas se guardan sin cobrar. Las lecturas ofrecen anticipo del 30% o pago total por adelantado con 15% de descuento; el cargo pactado se guarda en pesos enteros.

| Variable | Para qué | Cómo obtenerla |
|---|---|---|
| `STRIPE_SECRET_KEY` | Abre los pagos en Stripe Checkout. | Stripe → Developers → API keys → Secret key (`sk_live_…`; para probar, `sk_test_…`). |
| `STRIPE_WEBHOOK_SECRET` | Verifica la firma de los avisos: es lo único que marca un pago como recibido. | Stripe → Developers → Webhooks → Add endpoint `https://<dominio>/api/stripe/webhook`, eventos `checkout.session.completed` y `checkout.session.async_payment_succeeded` → Signing secret (`whsec_…`). |

El dominio del webhook debe ser el definitivo o el de Vercel que responda sin redirigir: Stripe no sigue redirecciones.

**Antes de desplegar esta versión**, aplica el esquema desde la raíz del repo, en la rama que lo contiene:

```bash
npx prisma db push
```

El esquema incluye la tabla `Membership` y las columnas de pago en `Appointment`: `20261224000000_membresias_anticipo` añade el monto y la sesión de Stripe; `20261224010000_lectura_pago` añade `paymentOption` y `remainingAmount` como columnas opcionales, sin modificar citas históricas. Debe terminar con «Your database is now in sync». Si avisa de pérdida de datos, no aceptes y revisa. Si se despliega antes de aplicar el esquema, la agenda y las citas fallan con `P2022`.

No uses aquí `npm run db:push` salvo que `DATABASE_URL` esté definida en la terminal: ese script no lee el `.env`, omite la base («se omite `prisma db push`») y termina sin error.

### De prueba (TEST) a real (LIVE)

El modo lo deciden las dos claves; no hay que tocar código. Vercel aplica las variables solo a despliegues nuevos, así que **cada cambio exige redeploy**.

1. En Stripe, modo LIVE: crea otro webhook con la misma URL y los mismos dos eventos. Su `whsec_…` es distinto del de prueba.
2. En Vercel (Production) cambia **las dos** claves a la vez: `sk_live_…` y ese `whsec_…`. Si se mezclan modos, se cobra pero el pago no se registra. Deja las de prueba en Preview.
3. Borra los datos de prueba (abajo) y redespliega.

Lo pagado con una tarjeta de prueba queda como pagado en la base. Localízalo y borra **solo las filas de tus pruebas, por `id`**:

```sql
SELECT id, "clientName", "clientEmail", date FROM "Appointment" WHERE "stripeSessionId" LIKE 'cs_test_%' AND "depositPaid";
SELECT id, "customerId", "paidAt" FROM "Membership" WHERE "stripeSessionId" LIKE 'cs_test_%' AND status = 'ACTIVE';

DELETE FROM "Appointment" WHERE id IN ('…');
DELETE FROM "Membership" WHERE id IN ('…');
```

No borres por `cs_test_%` a secas: una clienta real que abrió el pago sin completarlo también lo tiene. Esas filas se conservan; al pagar en LIVE se les abre un cobro nuevo.

> `npx vercel --prod` sube también el `.env` de tu máquina, y Next lo usa para todo lo que no esté definido en Vercel. No dejes ahí valores de ejemplo como `https://tu-dominio.com`: defínelos en Vercel, que tiene prioridad.

## Recomendadas (experiencia completa)

| Variable | Para qué | Cómo obtenerla |
|---|---|---|
| `NEXT_PUBLIC_STORE_WHATSAPP` | Número comercial (solo dígitos con código de país) para el checkout por WhatsApp y la transferencia de Cozy. | El número real, p. ej. `5216641234567`. |
| `OPENAI_API_KEY` | Cozy con LLM (Asesora de Ventas). Sin ella usa el respondedor local. | [platform.openai.com](https://platform.openai.com) → API keys. |
| `OPENAI_MODEL` | Modelo de Cozy (opcional). | Por defecto `gpt-4o-mini`. |
| `NEXT_PUBLIC_INSTAGRAM_URL` | Enlace de Instagram en el footer (sin él se muestra "Próximamente"). | La URL oficial del perfil. |
| `NEXT_PUBLIC_FACEBOOK_URL` | Enlace de Facebook en el footer. | La URL oficial de la página. |
| `NEXT_PUBLIC_HOME_HERO_VIDEO` | MP4 ambiental opcional como fondo bajo el canvas Génesis. Se solicita tras un periodo de inactividad y el canvas sigue siendo el fallback. | Ruta pública, por ejemplo `/media/home-genesis.mp4`. |
| `NEXT_PUBLIC_HOME_HERO_POSTER` | Imagen fija del MP4 mientras carga y para usuarios con movimiento reducido. | Ruta pública, por ejemplo `/images/home-genesis-poster.webp`. |

## Solo desarrollo local (no configurar en Vercel)

| Variable | Para qué |
|---|---|
| `DEV_ADMIN_EMAIL` / `DEV_ADMIN_PASSWORD` | Crea una administradora en memoria cuando no hay `DATABASE_URL`. Se ignoran en producción. |

## Checklist de despliegue

1. Conectar **Blob Store** (Storage → Blob) y verificar `BLOB_READ_WRITE_TOKEN`.
2. Verificar el **dominio remitente en Resend** (DNS) y definir `RESEND_FROM_EMAIL`.
3. Definir `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `AUTH_SECRET`, `CRON_SECRET`, `REVALIDATE_SECRET`, `NEXTAUTH_URL`, `NEXT_PUBLIC_APP_URL`.
4. Aplicar migraciones fuera del build: `npm run db:push` (incluye `20261124000000_customer_password_reset`).
5. Crear cuentas staff: `npm run staff:create` para Paola (ADMIN); Ingeniería, CM y colaboradoras desde `/dashboard/admin`.
6. **Redeploy** y probar: subir una imagen en Marketing (debe devolver URL `https://…blob.vercel-storage.com`), solicitar recuperación de contraseña y reservar una cita (ambos deben llegar por correo).

## Caché de HTML · «versión anterior» en Registros Akáshicos

Síntoma: al entrar desde Home a Registros Akáshicos se veía el contenido del
despliegue anterior, incluso en incógnito, y purgar el CDN no lo arreglaba.

Qué se corrigió en el código (y cómo comprobarlo con `curl -sI`):

| Ruta | Antes | Ahora |
|---|---|---|
| `/registros-akashicos` | `Cache-Control: private, no-cache, no-store…` (ya correcta) | igual |
| `/lecturas/akashicos` | `x-nextjs-cache: HIT`, `s-maxage=31536000` (SSG) | `Cache-Control: private, no-cache, no-store…` |
| Enlaces a ambas rutas | prefetch del router en algunas páginas | `prefetch={false}` en todos |
| Router del cliente | `staleTimes: { dynamic: 0, static: 30 }` | `{ dynamic: 0, static: 0 }` |

Home (`/`) se mantiene **prerenderizada a propósito**: su HTML solo depende del
despliegue (Vercel invalida el prerender por deploy) y servirla desde el CDN es
lo que sostiene su LCP; los datos cambiantes de Home se piden en el cliente.

### Pasos manuales en Vercel (solo si el síntoma reaparece)

1. **Redeploy** del commit de la rama en Production (Deployments → ⋯ → Redeploy,
   con *Use existing Build Cache* desmarcado). El prerender de Home se
   reconstruye con el nuevo HTML.
2. **Settings → Environment Variables**: definir `REVALIDATE_SECRET`
   (`openssl rand -base64 32`) en Production y Preview, y redeploy para que se
   inyecte.
3. Forzar la regeneración de las rutas críticas:
   ```bash
   curl -X POST https://dharma-kadabra.vercel.app/api/revalidate \
     -H "Authorization: Bearer $REVALIDATE_SECRET"
   ```
   Respuesta esperada: `{"revalidated":true,"paths":["/","/registros-akashicos","/lecturas/akashicos"],…}`.
4. **Settings → Skew Protection** (si está activado): desactivarlo y redeploy.
   Mantiene clientes en el despliegue anterior hasta 12 h y puede servir RSC de
   un build viejo aunque el HTML ya sea nuevo.
5. Comprobar que el despliegue activo es el correcto:
   ```bash
   curl -s https://dharma-kadabra.vercel.app/api/store/health | grep -o '"commit":"[^"]*"'
   ```
6. Si aún se ve contenido viejo en un navegador concreto, es su propia caché:
   recarga forzada (`Ctrl/Cmd + Shift + R`) o ventana de incógnito nueva.
