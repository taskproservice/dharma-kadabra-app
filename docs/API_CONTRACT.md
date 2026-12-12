# Contrato de API · Dharma Kadabra

**Audiencia:** Claude (nuevo frontend) · Paola/Ingeniero (producto) · Arena (backend)
**Versión:** 1.0 · **Fecha:** 2026-12-12 · **Base commit auditado:** `e7aa41d` (producción: `8db0ca8`)

Este documento es la **fuente de verdad** de la interfaz HTTP entre el nuevo frontend y el backend.
Todo lo descrito aquí está tomado del código real y verificado con `tsc` + `next build` en verde.

- **Host de producción:** `https://dharma-kadabra.vercel.app`
- **Host local:** `http://localhost:3000`
- **Todas las rutas son relativas al origen.** Usa rutas relativas (`/api/...`); no hay que configurar CORS.
- **Formato:** JSON (`Content-Type: application/json`) salvo las subidas (`multipart/form-data`) y el CSV de Meta.

---

## 0. Reglas del juego (léelas antes de escribir código)

| Regla | Detalle |
|---|---|
| **No hay CORS** | La API no emite cabeceras `Access-Control-Allow-*`. El frontend **debe** servirse desde el **mismo origen** que la API (mismo dominio en Vercel, o el proxy de `next dev` en local). Un frontend en otro dominio (ej. `claude-front.vercel.app`) **no funcionará** sin añadir CORS al backend. |
| **Auth por cookies, no por tokens** | Dos sesiones independientes: **staff** (NextAuth, cookie `next-auth.session-token`) y **cliente** (cookie firmada `dk_customer_session`). Ambas son `HttpOnly`; el JS **no** puede leerlas. No diseñes un `Authorization: Bearer` para el frontend público. |
| **Errores uniformes** | Forma: `{ "error": "mensaje listo para mostrar", "code": "CODIGO_OPCIONAL" }`. Códigos HTTP: `400` datos inválidos · `401` sin sesión · `403` sin permiso · `404` no existe · `405` método no permitido · `409` conflicto/choque de horario · `413` archivo grande · `415` formato no soportado · `500` error del servidor · `503` servicio/DB no disponible. |
| **Fechas** | Envío: **ISO 8601 UTC** (`2027-01-15T18:00:00.000Z`). Recepción: ISO UTC. La casa opera en **`America/Tijuana`**; convierte a hora local solo para pintar. |
| **Zona horaria de la agenda** | Los "slots" son horas locales del navegador. Plantilla de trabajo: **09:00–18:00**, bloques de 1 h. |
| **Caché** | Los endpoints de catálogo envían `Cache-Control: no-store`. Revalida siempre; no cachees catálogo en el cliente por más de la sesión. |
| **Enums fijos** | Ver §7. Están validados con Zod en el servidor: un valor fuera de la lista = `400`. |

---

## 1. Endpoints públicos (sin sesión)

### 1.1 Catálogo de la tienda

```
GET /api/store/products?category=Pulseras&limit=35
```

| Query | Tipo | Obligatorio | Notas |
|---|---|---|---|
| `category` | enum | **Sí** | `Pulseras` \| `Cadenas` \| `Runas` \| `Piedras` (con mayúscula y acentos exactos) |
| `limit` | int | No | 1–35. Por defecto 35 (`MAX_PRODUCTS_PER_CATEGORY`) |

**200**
```json
{
  "products": [
    {
      "id": "pulsera-ojo-de-tigre",
      "sku": "PUL-001",
      "name": "Pulsera de Ojo de Tigre",
      "description": "Piedra volcánica dorada con destellos ámbar. Protección, valor y claridad.",
      "price": 450,
      "currency": "MXN",
      "imageUrl": "/images/products/pulsera-1.jpg",
      "category": "Pulseras",
      "availability": "available"
    }
  ],
  "total": 1
}
```
`total` = total publicado de la categoría (puede ser > `products.length` por el `limit`).
**Nunca** se exponen `cost`, `profitMargin` ni `stock`.

**Errores:** `400 INVALID_CATEGORY` · `503 MAINTENANCE` · `503 DB_*`.

---

### 1.2 Plantillas visuales por categoría

```
GET /api/store/templates
```
**200** → `{ "styles": { "Pulseras": "oro", "Cadenas": "papiro" } }`
Las categorías sin preferencia guardada **no aparecen** en el mapa: aplica el default por categoría (ver §7).

---

### 1.3 Registrar vista de producto (analítica)

```
POST /api/store/track
Content-Type: application/json

{ "productId": "pulsera-ojo-de-tigre" }
```
**200** `{ "ok": true }` · `400`/`404`/`500` → `{ "ok": false }` (nunca lanza error visible al visitante).
Llama a esto cuando la tarjeta sea visible (IntersectionObserver) o al abrir el detalle.

---

### 1.4 Equipo agendable (selector de terapeuta)

```
GET /api/collaborators
```
**200**
```json
{
  "collaborators": [
    { "id": "clx...", "name": "Paola Hernández", "role": "ADMIN", "avatarUrl": "/images/equipo/paola-hernandez.jpg" },
    { "id": "cly...", "name": "María López", "role": "COLLABORATOR", "avatarUrl": null }
  ]
}
```
- Orden ya resuelto: primero `ADMIN`, luego por nombre.
- `avatarUrl` puede ser `null` → usa iniciales.
- `role` es `ADMIN` (Fundadora · Guía principal) o `COLLABORATOR` (Terapeuta). **Nunca** devuelve email.
- **503** si la DB no responde.

---

### 1.5 Disponibilidad de la agenda

```
GET /api/availability?month=2027-01&assigneeId=clx...
```
| Query | Tipo | Obligatorio | Notas |
|---|---|---|---|
| `month` | `YYYY-MM` | **Sí** | Debe casar `^\d{4}-(0[1-9]\|1[0-2])$` |
| `assigneeId` | string | No | Id de §1.4. Ausente o `all` = toda la casa |

**200** → `{ "month": "2027-01", "assigneeId": "clx...", "blocked": ["2027-01-15T18:00:00.000Z"] }`

> **Importante:** `blocked` son los horarios **ocupados** (citas `PENDING` o `CONFIRMED`), **no** los libres.
> El frontend calcula los libres = plantilla 09:00–18:00 **menos** `blocked`. Ya existe la lógica pura
> reutilizable en `lib/agenda-availability.ts` (`getAvailableSlotsForDate`).

**Errores:** `400` mes/`assigneeId` inválido · `503` disponibilidad no disponible.

---

### 1.6 Tour de marca (video de la landing)

```
GET /api/tour
```
**200**
```json
{
  "config": {
    "title": "Nuestra Historia",
    "videoUrl": "https://...blob.vercel-storage.com/tour/tour-...mp4",
    "chapters": [{ "time": 5, "label": "Nuestra Historia", "text": "…" }],
    "ctaText": "Explorar la Colección",
    "ctaLink": "#coleccion"
  }
}
```
`config` es **`null`** si nunca se ha configurado el tour → tu UI debe soportarlo. `time` en **segundos**.
Este endpoint **nunca** devuelve error: si la DB falla responde `{ "config": null }`.

---

### 1.7 Cozy (agente de ventas por chat)

```
POST /api/cozy
Content-Type: application/json

{
  "messages": [
    { "role": "user", "content": "¿La pulsera de ojo de tigre está disponible?" }
  ],
  "productContext": {
    "id": "pulsera-ojo-de-tigre",
    "name": "Pulsera de Ojo de Tigre",
    "category": "Pulseras",
    "price": 450,
    "currency": "MXN",
    "availability": "available",
    "description": "…",
    "imageUrl": "/images/products/pulsera-1.jpg"
  }
}
```
- `messages`: máx. **24** últimos mensajes; cada `content` máx. **2000** caracteres.
- `productContext`: **opcional** (pero mejora la respuesta). `id`, `name`, `category` y `price` son obligatorios si lo envías.

**200** → `{ "reply": "Texto de Cozy…", "handoff": false }`
`handoff: true` ⇒ muestra el botón **WhatsApp con Paola** (usa `NEXT_PUBLIC_STORE_WHATSAPP`).
**Errores:** `400 INVALID_JSON` / `INVALID_MESSAGES`.

---

### 1.8 Acceso de clientes (registro / login / recuperación)

```
POST /api/customer-auth
Content-Type: application/json
```
Un solo endpoint, discriminado por `mode`:

| `mode` | Body requerido | 200 | Errores típicos |
|---|---|---|---|
| `register` | `name`, `email`, `password` (mín. 10), `phone?` | `{ "customer": { "name", "email" } }` + set-cookie | `409` correo ya existe · `400` datos |
| `login` | `email`, `password` | `{ "customer": { "name", "email" } }` + set-cookie | `401` credenciales |
| `recover` | `email` | `{ "ok": true }` (siempre, no revela si el correo existe) | `400` correo inválido |
| `reset` | `token`, `password` | `{ "ok": true }` | `400` token inválido/expirado |

`password`: **mínimo 10 caracteres**, máx. 128. `token` de recuperación: válido **1 hora**.
La sesión de cliente dura **30 días** (cookie `dk_customer_session`, HttpOnly).

```
DELETE /api/customer-auth      → 200 { "success": true }  (logout, borra la cookie)
```

> **Atajo equivalente:** `POST /api/auth/forgot-password` con `{ "email" }` hace exactamente lo mismo que `mode:"recover"`.

---

### 1.9 Reservar una cita (cliente con sesión)

```
POST /api/appointments
Content-Type: application/json
```
**Requiere sesión de cliente** (401 con `loginUrl: "/mi-cuenta"` si no la hay).

```json
{
  "clientName": "Ana Ruiz",
  "clientEmail": "ana@correo.com",
  "clientPhone": "+52 664 123 4567",
  "modality": "IN_PERSON",
  "dateTime": "2027-01-15T18:00:00.000Z",
  "serviceId": "registros-akashicos",
  "assigneeId": "clx..."
}
```
| Campo | Notas |
|---|---|
| `serviceId` | `registros-akashicos` (Lectura de Registros Akáshicos · 60 min · $1,600 MXN) o `lectura-de-runas` (Lectura de Runas · 60 min · $1,200 MXN) |
| `modality` | `IN_PERSON` (default) \| `VIDEO_CALL` |
| `assigneeId` | Opcional. Debe ser de §1.4 y estar activo, si no `400` |
| `dateTime` | Debe ser **futuro** |

**201**
```json
{
  "appointment": { "id": "clx...", "date": "2027-01-15T18:00:00.000Z", "modality": "IN_PERSON", "status": "PENDING", "depositPaid": false, "assigneeId": "clx..." },
  "payment": { "required": true, "amount": 320, "currency": "MXN" }
}
```
- Se crea en **`PENDING`**. El anticipo (`payment.amount`, 20 %) se **calcula pero NO se cobra** todavía: `depositPaid` queda `false`. La pasarela es el siguiente hito (ver diagnóstico).
- `409 SLOT_TAKEN` si ese horario ya se ocupó para ese terapeuta.
- Se envía correo de confirmación si el envío está configurado (nunca bloquea la reserva).

---

### 1.10 Listar citas (cliente o staff)

```
GET /api/appointments?month=2027-01&status=PENDING&assigneeId=clx...
```
**Requiere sesión** (cliente o staff). El alcance lo decide el servidor:

| Quién | Qué ve |
|---|---|
| Cliente (`CLIENT`) | **Solo sus citas** (por `customerId` o por el correo de su sesión) |
| Colaboradora (`COLLABORATOR`) | **Solo las citas asignadas a ella** |
| `ADMIN` / `ENGINEER` | Todas; `assigneeId` filtra por terapeuta |

**200**
```json
{
  "appointments": [
    {
      "id": "clx...", "clientName": "Ana Ruiz", "clientEmail": "ana@correo.com",
      "clientPhone": "+52 664 123 4567", "date": "2027-01-15T18:00:00.000Z",
      "service": "Lectura de Runas", "modality": "IN_PERSON", "status": "PENDING",
      "depositPaid": false, "assigneeId": "clx...", "assigneeName": "Paola Hernández"
    }
  ],
  "total": 1
}
```
`month` es opcional (sin él devuelve todo el historial). Ordenado por fecha ascendente.
**Errores:** `400` mes/estado inválido · `401` sin sesión · `503 DB_ERROR`.

```
GET /api/appointments/:id
```
**200** → `{ "appointment": { … } }` · **404** si no existe **o es de otra persona** (a propósito).

---

### 1.11 Cancelar una cita (cliente o ADMIN)

```
DELETE /api/appointments/:id
```
**200** → `{ "appointment": { "id", "status": "COMPLETED", "date" }, "canceled": true }`
- Un cliente solo puede cancelar **sus** citas; si no, `404` (no revela existencia).
- Cancelar = marcar `COMPLETED` (libera el horario) **sin borrar el historial**. `canceled: true` permite a la UI distinguir "cancelada" de "sesión cumplida".
- Cita ya cerrada → `409`. **Solo ADMIN** puede cancelar la de cualquier persona.

---

### 1.12 Reagendar una cita (cliente o staff)

```
PATCH /api/appointments/:id
Content-Type: application/json

{ "dateTime": "2027-01-20T19:00:00.000Z" }
```
**200** → `{ "appointment": { "id", "date", "status": "PENDING" } }`
- Un cliente solo puede reagendar **sus** citas (por `customerId` o email). Cita ajena → **404** (a propósito, para no revelar existencia).
- Cita `COMPLETED` → `409`. Horario ocupado → `409 SLOT_TAKEN`.
- Al reagendar, el estado **vuelve a `PENDING`**.

---

## 2. Endpoints de staff (sesión NextAuth)

> El login de staff es **NextAuth Credentials**, provider `staff`, en `/api/auth/*`.
> Página de login: `/login` (NextAuth redirige ahí sin sesión). No diseñes una pantalla de login propia contra `/api/*`:
> usa el flujo de NextAuth (`signIn("staff", { email, password })` desde `next-auth/react`, o el formulario de `/login`).
> Sesión: **8 horas**. El rol viaja en el JWT.

### 2.1 Matriz de permisos por rol

| Recurso | GET | POST | PUT | PATCH | DELETE |
|---|---|---|---|---|---|
| `products` | ADMIN, ENGINEER, MARKETING | ADMIN, MARKETING | ADMIN, MARKETING | ADMIN, MARKETING | **ADMIN** |
| `store` (plantillas) | ADMIN, ENGINEER, MARKETING | — | **ADMIN** | ADMIN | — |
| `users` | ADMIN, ENGINEER | ADMIN, ENGINEER | … | ADMIN, ENGINEER | — |
| `system` | ADMIN, ENGINEER | — | — | ADMIN, ENGINEER | — |
| `pos` | — | ADMIN, ENGINEER | — | — | — |
| `analytics` | ADMIN, MARKETING | — | — | — | — |
| `tour` | todos incl. CLIENT | — | ADMIN, ENGINEER | ADMIN, ENGINEER | — |
| `availability` | ADMIN, ENGINEER, COLLABORATOR | — | ADMIN, COLLABORATOR | — | — |
| `appointments` | ADMIN, ENGINEER, COLLABORATOR, **CLIENT** | ADMIN, COLLABORATOR, CLIENT | ADMIN, COLLABORATOR, CLIENT | ADMIN, COLLABORATOR, CLIENT | ADMIN, **CLIENT** |
| `events` | ADMIN, ENGINEER, MARKETING, COLLABORATOR, **público** | ADMIN, ENGINEER | — | — | — |
| `notifications` | ADMIN (o `CRON_SECRET`) | ADMIN, ENGINEER | — | — | — |

`401` sin sesión · `403` rol sin permiso. Ambos con `{ "error": "…" }`.

### 2.2 Inventario / catálogo interno

```
GET /api/products
```
**200** → `{ "products": [ { id, sku, name, description, price, cost, profitMargin, currency, availability, published, isVisible, stock, imageUrl, category, createdAt, updatedAt } ] }`
Orden: categoría asc, nombre asc. **Aquí sí** viene `cost`, `profitMargin` y `stock`.

```
POST /api/products
```
```json
{
  "id": "opcional-slug", "sku": "PUL-011", "name": "Pulsera de Cuarzo Rosa",
  "description": "…", "price": 490, "cost": 210, "currency": "MXN",
  "availability": "available", "published": true, "isVisible": true,
  "stock": 3, "imageUrl": "https://…", "category": "Pulseras"
}
```
- `sku`: **obligatorio, único**. Se normaliza a MAYÚSCULAS. Si ya existe → `400 "Este SKU ya está en uso…"`.
- `id`: opcional al crear (se genera del nombre si falta).
- `profitMargin` y `availability` los **calcula el servidor** (margen desde costo/precio; `out_of_stock` si `stock === 0`). No los mandes.
- **201** → `{ "product": { … } }`. `409` si el `id` ya existe.

```
PUT /api/products
```
Mismo body **con `id` obligatorio**. Reemplazo completo. `404` si no existe, `400` si el SKU pertenece a otra pieza.

```
DELETE /api/products?id=PUL-011
```
**200** `{ "ok": true }` · `404` si ya no existe. **Solo ADMIN.**

### 2.3 Subida de imagen de producto

```
POST /api/products/upload
Content-Type: multipart/form-data
campo: file
```
JPEG/PNG/WebP, **máx. 5 MB**. **200** → `{ "url": "https://…blob.vercel-storage.com/productos/…" }`
Guarda esa `url` en `imageUrl` con `POST/PUT /api/products`.
`415` formato · `413` >5 MB · `400` archivo vacío · `500` fallo de almacenamiento.

### 2.4 Plantillas visuales (asignar)

```
PUT /api/store/templates
```
```json
{ "styles": [ { "category": "Pulseras", "template": "oro" }, { "category": "Cadenas", "template": "papiro" } ] }
```
`template`: `oro` \| `papiro` \| `fuego`. **Solo ADMIN.** **200** `{ "ok": true }`.

### 2.5 Usuarios del equipo

```
GET /api/users
```
**200** → `{ "users": [ { id, name, email, role, active, createdAt } ] }` (sin contraseñas).

```
POST /api/users
{ "name": "…", "email": "…", "password": "mín. 8", "role": "COLLABORATOR" }
```
`role`: `ADMIN` \| `ENGINEER` \| `COLLABORATOR` \| `MARKETING` (`CLIENT` no es rol de staff).
**201** `{ "user": {…} }` · `409` correo ya existe.

```
PATCH /api/users/:id
{ "name"?: "…", "role"?: "COLLABORATOR", "active"?: false }
```
No puedes cambiar tu propio rol ni desactivar tu cuenta (`400`). `404` si no existe.

### 2.6 Disponibilidad semanal propia (colaboradora)

```
GET /api/availability/me[?userId=<id>]
```
**200**
```json
{ "user": { "id": "clx...", "name": "María López", "role": "COLLABORATOR" },
  "availability": [ { "weekday": 0, "hour": 9 }, { "weekday": 0, "hour": 10 } ] }
```
`weekday` 0 = **lunes** … 6 = domingo. `hour` 9–17. Solo ADMIN puede editar a otra persona (`403` si no).

```
PUT /api/availability/me[?userId=<id>]
{ "availability": [ { "weekday": 0, "hour": 9 } ] }
```
Reemplaza la parrilla completa. `400` si algún bloque está fuera de rango.

### 2.7 Citas del equipo (backoffice)

```
POST /api/appointments
```
Con sesión de **staff** el body es **otro** (no lleva `serviceId`, lleva `service` libre):
```json
{
  "clientName": "Ana Ruiz", "clientPhone": "+52 664 123 4567",
  "modality": "IN_PERSON", "dateTime": "2027-01-15T18:00:00.000Z",
  "service": "Lectura Akáshica", "status": "PENDING",
  "clientEmail": "ana@correo.com", "assigneeId": "clx..."
}
```
`status`: `PENDING` \| `CONFIRMED`. Sin anticipo ni `payment` en la respuesta.
⚠️ **Mismo URL que §1.9**: el servidor decide el esquema por el tipo de sesión. No mezcles los bodies.

```
PATCH /api/appointments/:id   → reagendar (staff puede con cualquier cita)
```

### 2.8 Punto de venta (cobro de mostrador)

```
POST /api/pos/checkout
{ "items": [ { "productId": "pulsera-ojo-de-tigre", "title": "Pulsera de Ojo de Tigre", "quantity": 2 } ] }
```
**201** → `{ "ok": true, "purchases": 2, "saleId": "clx..." }`
Registra `Purchase` ligada al cliente "Mostrador" y **descuenta stock** (sin dejarlo negativo; marca `out_of_stock` al llegar a 0).
`400` carrito vacío/ inválido.

### 2.9 Analítica de Marketing

```
GET /api/analytics
```
**200**
```json
{
  "totalVisits": 1240,
  "visitsLast7Days": 87,
  "topProducts": [ { "id": "pulsera-ojo-de-tigre", "name": "Pulsera de Ojo de Tigre", "views": 310 } ]
}
```
Siempre **200**: si la DB falla devuelve ceros (nunca cifras inventadas).

### 2.10 Exportar catálogo para Meta

```
GET /api/products/export/meta
```
**200** → `text/csv` (descarga). Cabeceras útiles: `X-Meta-Rows`, `X-Meta-Skipped`.
Columnas: `id (sku), title, description, availability, condition, price, link, image_link, brand`.
Solo piezas `published` + `isVisible` + con imagen.

### 2.11 Salud del sistema y modo mantenimiento

```
GET /api/system/settings
```
**200**
```json
{
  "status": "healthy",
  "timestamp": "2026-12-12T…", "uptimeSeconds": 3120, "nodeEnv": "production",
  "database": { "ok": true, "latencyMs": 42, "detail": "ok" },
  "maintenance": false,
  "env": { "DATABASE_URL": true, "AUTH_SECRET": true, "RESEND_API_KEY": false, "BLOB_READ_WRITE_TOKEN": false, "…": true }
}
```
`env` devuelve **booleanos** (si está configurada), nunca valores. `status`: `"healthy"` \| `"degraded"`.
Ideal para tu tarjeta de "estado del sistema".

```
PATCH /api/system/settings
{ "maintenance": true }
```
**200** `{ "maintenance": true }`. Con esto en `true`, §1.1 responde `503 MAINTENANCE` y `/tienda` muestra aviso.

### 2.12 Tour (editar)

```
PUT /api/tour        (PATCH es alias)
```
```json
{ "title": "…", "videoUrl": "https://…", "chapters": [ { "time": 5, "label": "…", "text": "…" } ], "ctaText": "…", "ctaLink": "…" }
```
`chapters` máx. 24. **200** `{ "config": {…} }` (mismo shape que §1.6).

```
POST /api/tour/upload   multipart/form-data, campo file
```
MP4/WebM/OGG/MOV, **máx. 200 MB**. **200** `{ "url": "https://…" }`.

### 2.13 Eventos

```
GET /api/events?upcoming=true
```
**Público** (sin sesión). **200** → `{ "events": [ { id, title, description, date, products: [ …solo campos públicos… ], createdAt, updatedAt } ], "total": n }`
`upcoming=true` limita a hoy en adelante. Nunca lanza error: si la DB falla devuelve `{ "events": [], "total": 0 }`.

```
POST /api/events
{ "title": "…", "description": "…", "date": "2027-02-14T…", "productIds": ["pulsera-ojo-de-tigre"] }
```
**201** → `{ "event": { id, title, description, date, products: [...], createdAt, updatedAt } }`
`productIds` máx. 30, tomados del catálogo semilla.

### 2.14 Cron de recordatorios (manual)

```
POST /api/cron/notifications       (staff: ADMIN/ENGINEER — disparo manual)
GET  /api/cron/notifications       (solo Cron de Vercel con Authorization: Bearer $CRON_SECRET)
```

---

## 3. Modelo de datos (Prisma / PostgreSQL)

Solo para que Claude entienda qué existe y qué no. **El frontend no habla con la DB**, pero sí debe saber que…

| Model | Campos clave | Nota para el front |
|---|---|---|
| `User` | id, name, email, passwordHash, role, active, weeklyAvailability(Json) | Cuentas de **staff** |
| `Customer` | id, name, email, phone, passwordHash, resetToken* | Cuentas de **tienda** (separadas) |
| `Appointment` | id, clientName, clientEmail, clientPhone, date, service, modality, status, depositPaid, assigneeId, customerId | status: `PENDING`/`CONFIRMED`/`COMPLETED` |
| `Product` | id, **sku(unique)**, name, description, price, cost, profitMargin, currency, availability, published, isVisible, stock, imageUrl, category | 4 categorías cerradas |
| `SpecialEvent` | id, title, description, date, products[] | M2M con Product |
| `Purchase` | id, customerId, productId, title, purchasedAt | Ventas POS y tienda |
| `AudioPurchase` | id, customerId, title, audioUrl, purchasedAt | Audios de cliente |
| `StoreCategoryStyle` | category(PK), template | `oro`/`papiro`/`fuego` |
| `TourVideo` | id, title, videoUrl, chapters(Json), ctaText, ctaLink | Uno activo (el más reciente) |
| `SystemSetting` | key(PK), value | `maintenance_mode` = `"true"`/`"false"` |
| `StoreVisit` / `ProductView` | path / productId, visitedAt | Analítica |

---

## 4. Enums y catálogos que el frontend debe replicar

```ts
// Categorías de tienda (con acentos y mayúsculas EXACTAS)
export const STORE_CATEGORIES = ["Pulseras", "Cadenas", "Runas", "Piedras"] as const;

// Plantillas visuales por categoría + default si no hay preferencia
export const STORE_TEMPLATES = ["oro", "papiro", "fuego"] as const;
export const DEFAULT_CATEGORY_TEMPLATES = { Pulseras: "oro", Cadenas: "papiro", Runas: "fuego", Piedras: "oro" };

// Disponibilidad
export type StoreAvailability = "available" | "out_of_stock";

// Modalidad de cita
export type Modality = "IN_PERSON" | "VIDEO_CALL";

// Estado de cita
export type AppointmentStatus = "PENDING" | "CONFIRMED" | "COMPLETED";

// Roles de staff
export type Role = "ADMIN" | "ENGINEER" | "COLLABORATOR" | "MARKETING" | "CLIENT";

// Inicio del dashboard por rol (middleware redirige aquí)
export const DASHBOARD_HOME_BY_ROLE = {
  ADMIN: "/dashboard/admin", ENGINEER: "/dashboard/ingenieria", COLLABORATOR: "/dashboard/agenda",
  MARKETING: "/dashboard/marketing", CLIENT: "/dashboard/perfil",
};
```

**Servicios agendables** (hoy en código, no en DB):

| `serviceId` | Nombre | Duración | Precio |
|---|---|---|---|
| `registros-akashicos` | Lectura de Registros Akáshicos | 60 min | $1,600 MXN |
| `lectura-de-runas` | Lectura de Runas | 60 min | $1,200 MXN |

**Paleta oficial — definida por el prototipo de Claude (2027)** · *fuente de verdad*

Extraída directamente de `/tmp/arena-coding-uploads/page.html` (`:root`). Claude ya la eligió; el repo se alinea a ella.

| Token Claude | CSS var | Hex | Uso |
|---|---|---|---|
| **Crema** | `--dk-crema` | `#F8F5F0` | Fondo base de la página |
| **Arena** | `--dk-arena` | `#EFE6D8` | Superficies alternas / secciones |
| **Oro** | `--dk-oro` | `#C59B5F` | Acento institucional, filetes, CTA |
| **Oro tinta** | `--dk-oro-t` | `#765421` | Texto dorado (contraste AA sobre crema) |
| **Café** | `--dk-cafe` | `#2C221E` | Texto principal / fondos oscuros |
| **Humo** | `--dk-humo` | `#5D4F45` | Texto secundario |
| **Línea** | `--dk-linea` | `rgba(197,155,95,.28)` | Bordes y separadores |

**Neutros de apoyo** (también del prototipo): `#FFFDF8`, `#FFFAF0`, `#F6EFE3`, `#F6EEE0`, `#F0D9A8` (oro claro), `#ECE0CC`, `#E9DED0`, `#E2C794`, `#DFCFB8`, `#B88F52`, `#7D5A24`, `#5D4F45`, `#35271F`, `#221915`.

**Tipografía del prototipo:** `Playfair Display` (serif, títulos) + `Inter` (sans, cuerpo). **Ambas ya están instaladas y mockeadas localmente** en `config/google-fonts-mock.js`, así que no hay dependencia de red en el build.

> **Estado de la migración:** los tokens `dk-*` ya viven en `app/globals.css` (`@theme`), conviviendo con los tokens legacy (`gold`, `papyrus`, `obsidian`…) que usan los componentes actuales. La migración es incremental: componente nuevo → `dk-*`; componente viejo → sigue con legacy hasta que Claude lo reemplace. **No hay que renombrar nada de golpe.**
>
> Los enums de producto (`oro` | `papiro` | `fuego` en `StoreCategoryStyle`) son **identificadores de datos, no colores**: no se renombran. Solo cambia a qué hex apunta cada uno.

---

## 5. Lo que **NO** existe todavía (no lo diseñes contra ello)

Estos huecos son reales y están confirmados en el código. Si el diseño de Claude los necesita, **avísame y los construyo** (es mi siguiente tarea):

| # | Falta | Impacto en el front |
|---|---|---|
| ~~1~~ | ~~`GET /api/appointments`~~ | ✅ **RESUELTO** en esta sesión → §1.10 |
| ~~2~~ | ~~`DELETE /api/appointments/:id`~~ | ✅ **RESUELTO** en esta sesión → §1.11 |
| ~~3~~ | ~~`GET /api/events`~~ | ✅ **RESUELTO** en esta sesión → §2.13 |
| 4 | **`GET /api/services`** | El catálogo de servicios está hardcodeado en `lib/data/services.ts`. |
| 5 | **`GET /api/me`** (staff) y **`GET /api/customer-auth`** (perfil cliente) | Para saber "quién soy" y su rol sin leer el JWT. |
| 6 | **CORS** | Bloquea cualquier front en dominio distinto. **Decisión necesaria** (ver §6). |
| 7 | **Pasarela de pagos** | No hay cobro con tarjeta; el anticipo se calcula pero no se cobra. Todos los CTA de pago deben ser "Próximamente". |
| 8 | **Paginación/cursor** | `GET /api/store/products` topa en 35 por categoría y no hay `page`. |
| 9 | **`GET /api/purchases`** (historial de ventas) | No hay endpoint; el panel lee Prisma. |

---

## 6. Decisión pendiente: ¿dónde vive el front de Claude?

Esto define si hay que tocar CORS. Tres escenarios:

| Escenario | CORS | Veredicto |
|---|---|---|
| **A. Claude reemplaza componentes dentro de este mismo repo Next.js** | No se necesita | ✅ **Recomendado.** Cero fricción, mantiene `/mi-cuenta` SSR, cookies, `next/image`. |
| **B. Front separado en un dominio de Vercel** | **Se necesita** (origen explícito + `credentials: include`) | ⚠️ Requiere que yo añada CORS con allowlist + `SameSite=None` en cookies. Riesgo de regresión de seguridad. |
| **C. Front separado pero servido bajo el mismo dominio** (rewrite/proxy de Vercel) | No se necesita | ✅ Válido: misma cookie, mismo origen. |

**Mi recomendación firme: A.** Claude rediseña UI dentro del repo; yo mantengo la API en el mismo origen. Si el Ingeniero quiere B/C, dímelo y preparo la capa de CORS y las cookies cross-site con la allowlist de dominios.

---

## 7. Diagnóstico de estabilidad (estado real, verificado hoy)

### ✅ Lo que está en verde

- **Build de producción:** `npm run build` → compila en **22.3 s**, 8/8 páginas, sin errores de tipo. `tsc --noEmit` limpio.
- **Tests:** **23/23** en verde (`tests/*.test.mjs`: agenda, lunas, catálogo Meta, correos Resend).
- **Deploy producción:** `READY` · alias `https://dharma-kadabra.vercel.app` · commit `8db0ca8` (PR #72) · target production.
- **Cron de notificaciones:** registrado en Vercel (`/api/cron/notifications`, `0 9 * * *`).
- **Prisma:** schema de **11 modelos** + 6 migraciones + `db push` fuera del build (resiliente). Cliente generado con `engine=none` (WASM), así que el build **no depende** de la red de Prisma.
- **RBAC:** matriz por recurso/método aplicada en cada handler (`authorize()`), con verificación **contra DB en cada request** (cambiar rol/desactivar cuenta surte efecto inmediato).

### 🔴 Riesgos que hay que cerrar (por prioridad)

| P0 | Hallazgo | Evidencia | Acción |
|---|---|---|---|
| **1** | **Solo 5 variables de entorno en producción**, todas únicamente en `production` (no `preview`/`development`): `DATABASE_URL`, `AUTH_SECRET`, `NEXTAUTH_URL`, `DEEPSEEK_API_KEY`, `DEEPSEEK_MODEL`. | `list_env_vars` de Vercel | **Faltan:** `DATABASE_URL_UNPOOLED`, `CRON_SECRET`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_STORE_WHATSAPP`, `BLOB_READ_WRITE_TOKEN`, `OPENAI_API_KEY`, `OPENAI_MODEL`. Sin `CRON_SECRET` el cron se niega (por diseño). Sin `RESEND_*` no salen correos. Sin `BLOB` las subidas caen a disco local (no persisten en serverless). |
| **2** | **Las variables no existen en Preview ni Development** | mismo resultado | Cualquier preview de Claude fallará al conectar a la DB. Hay que crearlas en los 3 entornos. |
| **3** | **`BLOB_READ_WRITE_TOKEN` ausente** | no está en la lista | **Bloquea la subida de imágenes de producto y video del tour** en producción (cae a `public/uploads`, que no persiste). |
| **4** | **Sin pasarela de pagos** | `depositPaid` siempre `false` | Todo CTA de pago debe ser "Próximamente" hasta que yo integre Stripe/webhook. |
| **P0** | **SSO Protection activa** (`deploymentType: "all_except_custom_domains"`) | `get_project` | Los `*.vercel.app` (incluido `dharma-kadabra.vercel.app`) **no son consumibles públicamente**: piden login de Vercel. Un front externo de Claude **no podrá llamar la API** hasta que (a) compremos dominio propio, o (b) yo ajuste esta protección. Un motivo más para el **escenario A** (mismo repo). |
| **P1** | **`gitProviderOptions.createDeployments: "disabled"`** en el proyecto Vercel | `get_project` | Los pushes a GitHub **no despliegan solos**. Cada entrega necesita `create_deployment` explícito. Confirmar si es intencional. |
| **P1** | **El cron apunta a un `host` fijo** (`dharma-kadabra-dhmtdlyj9-…vercel.app`) | `project.crons.definitions` | Al ser un deployment hostname, si se purga el deployment el cron se rompe. Re-alinear el cron a `dharma-kadabra.vercel.app`. |
| **P1** | **Dos PRs viejos abiertos** (#7, #1) | `gh pr list` | Limpieza: revisar y cerrar. |
| **P2** | **Doble paleta de colores** (constants vs AUDIT.md) | §4 | Decidir una. |
| **P2** | **Sin `noindex`/`robots` explícito para `/dashboard`** | — | Menor; el middleware ya bloquea. |

### Variables que deben quedar configuradas (checklist para el Ingeniero)

En **Vercel → Settings → Environment Variables**, en **Production + Preview + Development**:

```
DATABASE_URL              ✅ (solo production)  → extender a preview/development
DATABASE_URL_UNPOOLED    ❌ FALTA               (necesaria para db push / migraciones)
AUTH_SECRET               ✅ (solo production)  → extender
NEXTAUTH_URL              ✅ (solo production)  → extender
CRON_SECRET              ❌ FALTA               (sin ella, el cron diario no corre)
NEXT_PUBLIC_APP_URL      ❌ FALTA               (enlaces de los correos)
NEXT_PUBLIC_STORE_WHATSAPP ❌ FALTA             (checkout por WhatsApp / Cozy)
RESEND_API_KEY           ❌ FALTA               (correos reales)
RESEND_FROM_EMAIL        ❌ FALTA               (remitente verificado en Resend)
BLOB_READ_WRITE_TOKEN    ❌ FALTA               (imágenes de producto + video tour)
OPENAI_API_KEY           ⚠️ opcional            (Cozy con LLM; hoy cae al respondedor local)
```

> No puedo leer los valores de las variables `sensitive` de Vercel (por diseño). Lo que sí sé es **cuáles existen** y **en qué entornos**, que es lo que reporté arriba.

---

## 8. Cómo probar (para Claude, sin acceso al repo)

```bash
# Catálogo
curl "https://dharma-kadabra.vercel.app/api/store/products?category=Pulseras&limit=3"

# Plantillas
curl "https://dharma-kadabra.vercel.app/api/store/templates"

# Equipo agendable
curl "https://dharma-kadabra.vercel.app/api/collaborators"

# Disponibilidad de enero 2027
curl "https://dharma-kadabra.vercel.app/api/availability?month=2027-01"

# Tour (puede ser null)
curl "https://dharma-kadabra.vercel.app/api/tour"

# Cozy
curl -X POST "https://dharma-kadabra.vercel.app/api/cozy" \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role":"user","content":"Hola, busco una pulsera"}]}'
```

> El proyecto tiene **SSO Protection** (`deploymentType: all_except_custom_domains`): el `*.vercel.app` puede pedir login de Vercel.
> Si Claude no puede llamar la API, la alternativa es que trabaje **dentro del repo** (escenario A), donde todo es mismo origen.

---

## 9. Resumen de una línea para Claude

> **Consume `/api/store/products?category=X` para el catálogo, `/api/collaborators` + `/api/availability?month=YYYY-MM&assigneeId=` para la agenda, `/api/appointments` (GET/POST/PATCH/DELETE) para citas, `/api/events` para eventos, `/api/customer-auth` para cuenta de cliente, `/api/cozy` para el chat, `/api/tour` y `/api/store/templates` para la landing. Todo mismo origen, cookies HttpOnly, fechas ISO UTC. Lo único que todavía NO existe es `GET /api/services` (los 2 servicios están hardcodeados) y el pago con tarjeta.**
