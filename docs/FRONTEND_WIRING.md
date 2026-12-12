# Guía de cableado · Frontend (Claude) ↔ API (Arena)

**Para:** Claude (UI/UX) · **De:** Arena (backend y datos)
**Estado:** capa de datos lista y compilando. Solo falta conectar los componentes.

Este documento responde a una sola pregunta: *para cada sección del prototipo, ¿de dónde salen los datos y cómo se envían?*

---

## 0. Lo que ya está construido (no hay que reinventarlo)

| Archivo | Qué hace | Cómo se usa |
|---|---|---|
| `types/api.ts` | Tipos de **todos** los endpoints del contrato | `import type { StoreProduct } from "@/types/api"` |
| `lib/api-client.ts` | Cliente HTTP único: errores normalizados, cookies, timeout | `import { catalogApi, agendaApi } from "@/lib/api-client"` |
| `lib/api-hooks.ts` | Hooks de datos con `loading` / `error` / `refetch` | `const { data, error, loading } = useStoreProducts("Pulseras")` |
| `lib/use-agenda.ts` | Convierte "ocupado" en "libre" + arma el ISO del slot | `const { slotsByDate } = useAgenda("2027-01", assigneeId)` |
| `components/dk/states.tsx` | `Skeleton`, `ErrorState`, `EmptyState`, `AsyncBoundary` | Ya usan los tokens `dk-*` |
| `app/globals.css` | Tokens del prototipo (`--color-dk-*`) | `bg-dk-crema`, `text-dk-oro`, `border-dk-linea` |

**Regla de oro:** Claude **no** hace `fetch` directo. Siempre `api-client` o un hook. Si falta un endpoint, lo pido yo; no se inventa una URL.

---

## 1. Mapa: sección del prototipo → API

### 1.1 Landing (`#inicio`, `#pilares`, `#beneficios`, `#colaboradores`)

| Elemento del prototipo | Dato | Fuente | Estado |
|---|---|---|---|
| Carrusel de equipo (`data-img="paola"`, `"lucia"`, `"isabel"`, `"mateo"`) | nombre, rol, avatar | `GET /api/collaborators` → `useCollaborators()` | ✅ listo |
| Sección "colaboradores" | idem | el mismo hook | ✅ listo |
| CTA "Reserva tu sesión" | navegación a `#agenda` | — | ✅ estático |
| "Ver calendario" | idem | — | ✅ estático |
| Textos de pilares/beneficios/manifiesto | contenido editorial | **Aún no hay API** (hoy en componentes) | ⚠️ estático por ahora |
| Tour "Conoce nuestra historia" | video + capítulos | `GET /api/tour` → `useTour()` (puede ser `null`) | ✅ listo |
| Newsletter (`#news`) | — | **Sin backend** (no persiste) | ⛔ dejar como "Próximamente" |
| Todos los `data-demo` | — | reemplazar por `href` reales | ⛔ tarea de Claude |

**Ejemplo mínimo:**
```tsx
"use client";
import { useCollaborators } from "@/lib/api-hooks";
import { AsyncBoundary } from "@/components/dk/states";

export function Equipo() {
  const { collaborators, loading, error, refetch } = useCollaborators();
  return (
    <AsyncBoundary loading={loading} error={error} onRetry={refetch} isEmpty={!collaborators.length}
      empty={<p className="text-dk-humo">El equipo se está presentando.</p>}>
      <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {collaborators.map((p) => (
          <li key={p.id}>
            {p.avatarUrl ? <img src={p.avatarUrl} alt={p.name} className="aspect-square rounded-full object-cover" />
                         : <span aria-hidden>{p.name.slice(0, 1)}</span>}
            <p className="mt-3 font-serif text-lg text-dk-cafe">{p.name}</p>
            <p className="text-xs uppercase tracking-[.22em] text-dk-oro-tinta">
              {p.role === "ADMIN" ? "Fundadora · Guía principal" : "Terapeuta"}
            </p>
          </li>
        ))}
      </ul>
    </AsyncBoundary>
  );
}
```

---

### 1.2 Tienda (catálogo)

| Elemento | Dato | Fuente |
|---|---|---|
| Grid de piezas | `id, sku, name, description, price, currency, imageUrl, category, availability` | `GET /api/store/products?category=Pulseras` → `useStoreProducts(category)` |
| Chips de categoría | 4 categorías fijas | `STORE_CATEGORIES` de `@/types/api` |
| Estilo de tarjeta por categoría | `oro` \| `papiro` \| `fuego` | `GET /api/store/templates` → `useStoreTemplates()` |
| Badge "Agotado" | `availability === "out_of_stock"` | del producto |
| Precio | `price` + `currency` (`MXN`) | del producto |
| Carrito | estado local (Zustand, `stores/cart.ts`) | **no** hay API de carrito |
| Vista de ficha | `POST /api/store/track` | `catalogApi.track(product.id)` con IntersectionObserver |

**Reglas:**
- La categoría va **con mayúscula y acentos exactos**: `Pulseras`, `Cadenas`, `Runas`, `Piedras`.
- Si `templates` no trae la categoría, usa `DEFAULT_CATEGORY_TEMPLATES` (ya exportado).
- `total` puede ser mayor que `products.length` (hay tope de 35). No hay paginación todavía.
- **Nunca** hay `cost`, `profitMargin` ni `stock` en el producto público.
- **Modo mantenimiento**: la API responde `503` con `code: "MAINTENANCE"` → muestra la pantalla de "Tienda en mantenimiento".

```tsx
const { products, error, loading, refetch } = useStoreProducts(category);
// error?.code === "MAINTENANCE"  →  pantalla de mantenimiento, no de error
```

---

### 1.3 Agenda (`#agenda`)

Es la sección con más lógica. El flujo tiene **4 pasos**:

```
1. Elegir terapeuta    → GET /api/collaborators
2. Elegir mes/día      → GET /api/availability?month=YYYY-MM&assigneeId=…
3. Calcular libres     → useAgenda()  (plantilla 09–18 − ocupados)
4. Reservar            → POST /api/appointments  (requiere sesión de cliente)
```

| Elemento | Dato | Fuente |
|---|---|---|
| Selector "¿Con quién deseas tu sesión?" | terapeutas | `useCollaborators()` |
| Calendario del mes | días + bloqueos | `useAgenda(month, assigneeId)` |
| Slots del día | `slotsByDate.get("2027-01-15")` → `["09:00", "11:00"]` | `useAgenda` |
| Confirmar reserva | `slotToISO(dateKey, "10:00")` | `lib/use-agenda.ts` |
| Precio del servicio | `AGENDABLE_SERVICES` | `@/types/api` |
| Anticipo 20 % | lo devuelve el POST | `payment.amount` |

> ⚠️ `blocked` son los **ocupados**, no los libres. No los pintes como disponibles: pasa siempre por `useAgenda`.

**Reserva (solo con sesión de cliente):**
```tsx
import { appointmentsApi } from "@/lib/api-client";
import { slotToISO } from "@/lib/use-agenda";

const result = await appointmentsApi.createAsCustomer({
  clientName, clientEmail, clientPhone,
  modality: "IN_PERSON",
  dateTime: slotToISO("2027-01-15", "10:00"),   // ISO UTC
  serviceId: "registros-akashicos",
  assigneeId,
});

if (result.ok) {
  // result.data.appointment.status === "PENDING"
  // result.data.payment = { required: true, amount: 320, currency: "MXN" }
  // → el COBRO aún no existe: muestra "Cita apartada · anticipo pendiente"
} else if (result.error.code === "SLOT_TAKEN") {
  // 409: ese horario se acaba de ocupar → refresca con refetch()
} else if (result.status === 401) {
  // sin sesión → manda a /mi-cuenta?callbackUrl=/agenda
}
```

**Estados que la UI debe cubrir:**

| Caso | Cómo se detecta | Qué mostrar |
|---|---|---|
| Sin sesión | `status === 401` | "Inicia sesión o crea tu cuenta para reservar" + CTA |
| Horario tomado | `error.code === "SLOT_TAKEN"` | "Ese horario acaba de reservarse" + refrescar |
| Sin terapeuta disponible | `collaborators.length === 0` | EmptyState |
| DB caída | `status === 503` | "La agenda no está disponible, intenta en unos minutos" |

---

### 1.4 Mi Cuenta (portal de cliente)

| Elemento | Fuente |
|---|---|
| Login / registro | `customerApi.login()`, `customerApi.register()` |
| Recuperar contraseña | `customerApi.recover(email)` |
| Nueva contraseña (link del correo) | `customerApi.reset(token, password)` |
| Mis citas | `appointmentsApi.list()` → **solo las suyas** (lo garantiza el servidor) |
| Reagendar | `appointmentsApi.reschedule(id, { dateTime })` |
| Cancelar | `appointmentsApi.cancel(id)` → `canceled: true` |
| Salir | `customerApi.logout()` |

**Estados de cita en la UI:**

| `status` | Significado | Color sugerido |
|---|---|---|
| `PENDING` | Apartada, esperando confirmación | `dk-humo` |
| `CONFIRMED` | Confirmada por el equipo | `dk-oro-tinta` |
| `COMPLETED` + `canceled: true` | **Cancelada** | `dk-humo` tachado |
| `COMPLETED` | Sesión cumplida | `dk-cafe` |

> La cancelación reutiliza `COMPLETED` para liberar el horario sin borrar el historial. Distingue "cancelada" por el `canceled: true` que devuelve el `DELETE`, no por el status.

**Contraseña:** mínimo **10 caracteres** (validación del servidor). Valídalo en el input para no ir y volver.

---

### 1.5 Cozy (agente de ventas)

```tsx
import { cozyApi } from "@/lib/api-client";

const result = await cozyApi.chat({
  messages: [...historial, { role: "user", content: texto }],
  productContext: productoActual ? {
    id: productoActual.id, name: productoActual.name, category: productoActual.category,
    price: productoActual.price, currency: productoActual.currency,
    availability: productoActual.availability, imageUrl: productoActual.imageUrl,
    description: productoActual.description,
  } : undefined,
});

if (result.ok) {
  if (result.data.handoff) { /* mostrar botón WhatsApp con Paola */ }
}
```
- Máx. **24** mensajes por petición, **2000** caracteres por mensaje.
- Funciona **sin** `OPENAI_API_KEY`: cae a un respondedor local. Nunca falla.

---

### 1.6 Dashboard (staff)

| Panel | Lo que necesita | Fuente |
|---|---|---|
| Inventario / Marketing | productos completos | `productsApi.list()` |
| Alta/edición | `productsApi.create/update` (`profitMargin` y `availability` los pone el servidor) | ✅ |
| Imagen de producto | `productsApi.uploadImage(file)` → `{ url }` | ✅ |
| Plantillas por categoría | `productsApi.updateTemplates({ styles })` | ✅ |
| Agenda del equipo | `appointmentsApi.list({ month, assigneeId })` | ✅ |
| Disponibilidad semanal | `availabilityApi.mine()` / `.update()` | ✅ |
| Usuarios y roles | `usersApi.list/create/update` | ✅ |
| POS | `posApi.checkout({ items })` | ✅ |
| Analítica | `analyticsApi.summary()` | ✅ |
| Salud del sistema | `systemApi.settings()` | ✅ |
| Modo mantenimiento | `systemApi.setMaintenance(true)` | ✅ |
| Exportar Meta | `downloadMetaCatalog()` → `Blob` | ✅ |

**Login de staff:** es **NextAuth** (`/login`, provider `staff`), no un endpoint propio. Usa `signIn("staff", …)` de `next-auth/react` o el formulario de `/login`. La sesión dura **8 horas** y el rol viaja en el JWT.

**Permisos:** no los filtres en el cliente como única defensa. El servidor ya devuelve `403`; úsalo para *ocultar* botones, no para autorizar.

---

## 2. Lo que NO existe (no lo conectes)

| Falta | Alternativa por ahora |
|---|---|
| Listar productos por una API pública con paginación | Solo 35 por categoría |
| `GET /api/services` | Usa `AGENDABLE_SERVICES` de `@/types/api` |
| Carrito en servidor | Zustand + `localStorage` (ya existe) |
| Pasarela de pago | Todo CTA de cobro = "Próximamente" |
| Newsletter | No persiste |
| Subida de audio/video de cliente | — |
| `GET /api/purchases` (historial de ventas) | El panel lee en servidor |

Si tu diseño necesita alguno, **dímelo y lo construyo**. No improvises una URL.

---

## 3. Convenciones que necesito de ti (Claude)

1. **Componentes con datos separados de la presentación.** Un `ProductCard` que recibe `product: StoreProduct` sirve; uno que hace `fetch` no.
2. **Usa `AsyncBoundary`** para los tres estados. No inventes spinners distintos por vista.
3. **Nombres de props = nombres de la API.** Si el endpoint dice `availability`, no lo renombres a `inStock`.
4. **Categorías con acentos**: `Runas`, no `runas`; `Piedras`, no `piedras`.
5. **No pongas lógica de fechas con `toISOString()`** para claves de día: usa `toLocalDateKey()` de `lib/use-agenda.ts`.
6. **Tokens `dk-*`**, no hex sueltos: `bg-dk-crema`, no `bg-[#F8F5F0]`.

---

## 4. Checklist para la primera entrega

- [ ] Landing: equipo desde `useCollaborators()`
- [ ] Tour: `useTour()` (soporta `null`)
- [ ] Tienda: grid + chips + plantillas por categoría
- [ ] Tienda: pantalla de mantenimiento (`503 MAINTENANCE`)
- [ ] Agenda: selector de terapeuta + calendario con `useAgenda`
- [ ] Agenda: reserva con los 4 estados de error
- [ ] Mi Cuenta: login/registro/recuperación
- [ ] Mi Cuenta: lista de citas + reagendar + cancelar
- [ ] Cozy: chat + botón WhatsApp en `handoff`

---

## 5. Cómo probar sin base de datos

En local, sin `DATABASE_URL`:
- `GET /api/events` → `200 { events: [], total: 0 }`
- `GET /api/collaborators` → `503` (la UI debe mostrar `ErrorState`)
- `GET /api/appointments` → `401` sin sesión

Eso es **intencional**: los estados de error se pueden desarrollar sin DB. Para datos reales hace falta `DATABASE_URL` (ver §7 del contrato).

---

## 6. Estado real tras el PR «Frontend Real»

El prototipo de Claude ya está portado a componentes de Next.js. Esta tabla es
la fuente de verdad de qué está conectado y qué falta.

| Pantalla | Archivo | Datos | Estado |
|---|---|---|---|
| Landing | `app/page.tsx` | equipo editorial, servicios, luna calculada en cliente | ✅ completa |
| Tienda | `app/tienda/page.tsx` + `components/dk/store/*` | `GET /api/store/products?category=…` | ✅ conectada |
| Carrito | `components/dk/store/cart-drawer.tsx` | `useCartStore` (persistido) | ✅ funciona · pago pendiente |
| Agenda | `app/agenda/page.tsx` + `components/dk/agenda/*` | `useCollaborators` + `useAgenda` + `POST /api/appointments` | ✅ conectada |
| Mi Cuenta | `app/mi-cuenta/page.tsx` + `components/dk/account/*` | sesión firmada + `GET/PATCH/DELETE /api/appointments` | ✅ conectada |
| Restablecer | `app/mi-cuenta/restablecer/page.tsx` | `POST /api/customer-auth` (mode `reset`) | ✅ conectada |

### 🟡 Modo demostración (sin base de datos)

Si `DATABASE_URL` no está configurada, las APIs responden
`503 { code: "DB_UNCONFIGURED" }`. En ese caso —y solo en ese— la tienda y la
agenda **enseñan datos de muestra** con un aviso visible:

- Tienda → piezas de `lib/data/products.ts` transformadas a `StoreProduct`.
  Los botones dicen «Muestra» y no agregan al carrito.
- Agenda → calendario con días pares libres y guías del set de retratos. El
  botón de reserva dice «Agenda en preparación».

En cuanto exista `DATABASE_URL`, el mismo código pinta los datos reales sin
cambios: el modo muestra se apaga solo.

### ⛔ Pendiente por decisión de negocio (no por código)

| Elemento | Por qué no está |
|---|---|
| Pago con tarjeta | No hay pasarela. El botón dice «Próximamente». |
| Anticipo de sesiones | Se informa el 20 % y se marca como pendiente; se cobra por fuera. |
| Checkout por WhatsApp | Funciona si `NEXT_PUBLIC_STORE_WHATSAPP` tiene un número real. |
| Newsletter | Sin backend; muestra el toast «Próximamente». |
| Carta natal / prueba gratis | Sin backend; toast «Próximamente». |
