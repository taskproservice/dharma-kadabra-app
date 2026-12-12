# Conectar la base de datos (Supabase) · Dharma Kadabra

Guía de puesta en marcha del catálogo real. Sigue el orden: cada paso se verifica
antes de pasar al siguiente.

> **Atajo de diagnóstico.** En cualquier momento abre
> **`/api/store/health`** en el navegador. Es la respuesta oficial a
> «¿ya se apagó el modo muestra?».

---

## 0. Antes de empezar: las DOS variables

El esquema de Prisma declara `directUrl`, así que no basta una cadena:

| Variable | Qué es | Para qué sirve |
|---|---|---|
| `DATABASE_URL` | **Pooler** de Supabase · puerto **6543** · termina en `?pgbouncer=true&connection_limit=1` | La usa la **app** en cada consulta |
| `DATABASE_URL_UNPOOLED` | **Conexión directa** · puerto **5432** | Solo la usa el **CLI** de Prisma (`db push`) |

En Supabase: **Project Settings → Database → Connection string**.

- Pestaña **Transaction pooler** → ese es `DATABASE_URL` (puerto 6543).
- Pestaña **Session pooler** (o *Direct connection*) → ese es `DATABASE_URL_UNPOOLED` (puerto 5432).

> Sin `DATABASE_URL_UNPOOLED`, `npm run db:push` puede fallar al preparar la
> conexión. No la omitas la primera vez.

Crea tu `.env` local:

```bash
# .env  (NO se sube al repositorio)
DATABASE_URL="postgresql://postgres.xxxxx:TU_CLAVE@aws-0-us-west-1.pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1"
DATABASE_URL_UNPOOLED="postgresql://postgres.xxxxx:TU_CLAVE@aws-0-us-west-1.pooler.supabase.com:5432/postgres"
AUTH_SECRET="pega-aquí-el-resultado-de-openssl-rand-base64-32"
NEXTAUTH_URL="http://localhost:3000"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

Sobre `AUTH_SECRET`:

- **En tu máquina no es obligatorio**: en desarrollo se usa un secreto de
  respaldo interno, así que puedes arrancar solo con las dos `DATABASE_URL`.
- **En producción sí lo es**: sin él, el login del equipo y la sesión de
  clientes fallan. Genéralo con:

```bash
openssl rand -base64 32
```

---

## 1. Crear las tablas

```bash
npx prisma generate     # genera el cliente (esto no toca la base)
npm run db:push         # aplica el esquema a Supabase
```

`db:push` corre `prisma db push` y luego regenera el cliente. Deberías ver
algo como *«Your database is now in sync with your Prisma schema»*.

**Este proyecto NO usa `prisma migrate deploy`.** Aunque en `prisma/migrations/`
hay seis migraciones históricas, el flujo oficial es `db push` (así lo hace
`scripts/db-sync.mjs`). No corras `migrate deploy` ni `migrate reset`: el reset
**borra** los datos.

Si el push se queja de la columna `sku`:

```bash
node scripts/apply-sku.mjs   # aplica el SKU sin perder datos
npm run db:push              # reintenta
```

**Verifica:** abre `/api/store/health`. Debe responder
`code: "DB_SCHEMA_MISSING"` como mucho (ya hay conexión, faltan datos). Si
responde `DB_UNREACHABLE`, la URL o la contraseña están mal.

---

## 2. Cargar el catálogo de 20 piezas

```bash
npm run seed
```

Carga **10 pulseras + 10 cadenas** con SKU, precio, costo, margen y stock real.
Es idempotente (usa `upsert`) y **no borra**: despublica y oculta lo que no sea
del catálogo real, para no romper historiales de compra.

**Verifica:** `/api/store/health` debe responder ahora

```json
{
  "connected": true,
  "mode": "live",
  "products": { "total": 20, "published": 20 },
  "categories": { "Pulseras": 10, "Cadenas": 10 }
}
```

---

## 3. ¿Cómo sé que el Modo Muestra se apagó?

Dos comprobaciones, la rápida y la de verdad:

**a) La cabecera de la API (definitiva)**

```bash
curl -s localhost:3000/api/store/health
```

| Respuesta | Significado |
|---|---|
| `mode: "live"` | ✅ Conectada. La tienda enseña el catálogo real |
| `mode: "demo"` + `DB_UNCONFIGURED` | ⚠️ Falta `DATABASE_URL` → sigue en modo muestra |
| `mode: "error"` + `DB_UNREACHABLE` | ❌ Hay URL pero no conecta (contraseña, Supabase pausado) |
| `mode: "error"` + `DB_SCHEMA_MISSING` | ❌ Conecta, pero faltan tablas → corre `db:push` |

**b) La pantalla**

En `/tienda` el aviso amarillo **«Vista de muestra»** desaparece y las tarjetas
dicen **«Añadir»** en vez de **«Muestra»**. Los productos llevan SKU real
(`PUL-001`, `CAD-003`…) en lugar de las piezas de `lib/data/products.ts`.

> **Importante:** el modo muestra **solo** se activa cuando falta
> `DATABASE_URL`. Si la base está caída o la contraseña es incorrecta, la tienda
> muestra un error con la pista de qué revisar — **no** vuelve a las piezas de
> ejemplo. Así un fallo de configuración no se disfraza de «aún no conectado».

---

## 4. Entrar al panel y dar de alta productos

### 4.1 Crear tu usuario del equipo

```bash
npm run staff:create
```

Pide nombre, correo y contraseña, y crea (o actualiza) un usuario **ADMIN**.

> Este script estaba roto: importaba `@prisma/client`, que no está inicializado
> porque el proyecto genera el cliente en `src/generated/prisma`. Ya está
> corregido.

Después entra en **`/login`** → **`/dashboard`**.

### 4.2 Dónde se dan de alta las piezas

El inventario vive en **`/dashboard/marketing`** (no existe `/dashboard/inventario`
como ruta pública; es el *Panel de Marketing* el que lo incluye).

Quién puede hacer qué:

| Acción | Roles |
|---|---|
| Ver inventario | ADMIN, ENGINEER, MARKETING |
| Crear / editar / publicar | ADMIN, MARKETING |
| Eliminar | ADMIN |

El formulario **«Nuevo producto»** pide, entre otros: `SKU` (obligatorio y
único, formato `PUL-001`), nombre, descripción, categoría, precio, costo,
margen, stock, moneda, `published`, `isVisible` e `imageUrl`.

**Tres trampas que vale la pena conocer:**

1. **`published` e `isVisible` deben estar en `true`.** Si no, la pieza se
   guarda pero no aparece en la tienda.
2. **Categorías:** solo se ofrecen las cuatro reales
   (`Pulseras`, `Cadenas`, `Runas`, `Piedras`). Antes el panel permitía
   «Collares» y «Veladoras», que **nunca** se mostraban en la tienda. Ya está
   corregido.
3. **Imágenes:** el campo `imageUrl` recibe una **ruta o URL ya publicada**
   (`/images/products/pulsera-1.jpg`). El panel no sube archivos; para piezas
   nuevas hay que colocar el archivo en `public/images/products/` (o subirlo a
   Vercel Blob) y pegar la ruta.

> `Runas` y `Piedras` existen en la tienda pero el seed no trae piezas. Mientras
> estén vacías, esas pestañas muestran su estado vacío. Es correcto.

### 4.3 ¿Y si prefiero Supabase directo?

Se puede (Table Editor → `Product`), pero hay que respetar:

- `id` único (se usa como slug), `sku` único en MAYÚSCULAS,
- `published = true` **y** `isVisible = true`,
- `category` exactamente una de las cuatro,
- `currency` en `MXN` o `USD`, `availability` en `available` / `out_of_stock`.

El panel es más seguro porque valida todo eso.

---

## 5. Producción (Vercel)

Añade en **Vercel → Settings → Environment Variables** (Production):

```
DATABASE_URL · DATABASE_URL_UNPOOLED · AUTH_SECRET · NEXTAUTH_URL · NEXT_PUBLIC_APP_URL
```

- `NEXTAUTH_URL` y `NEXT_PUBLIC_APP_URL` con tu dominio real (`https://…`).
- **No** agregues `db push` al build: `npm run build` solo genera el cliente,
  nunca toca la base. Las migraciones se corren a mano una vez (`npm run db:push`).
- Tras cambiarlas hay que **redeployar**: las variables no se aplican en caliente.

**Verifica:** `https://tu-dominio/api/store/health` → `mode: "live"`.

---

## 6. Cuando algo falla

| Síntoma | Causa probable | Solución |
|---|---|---|
| `/api/store/health` → `DB_UNCONFIGURED` | Falta `DATABASE_URL` | Añádela a `.env` y reinicia `npm run dev` |
| → `DB_UNREACHABLE` | Contraseña mal, Supabase pausado, red | Revisa la cadena y el estado del proyecto |
| → `DB_SCHEMA_MISSING` | Faltan tablas | `npm run db:push` |
| La tienda dice `live` pero **0 piezas** | Nada publicado | `npm run seed` o publica desde el panel |
| La tienda funciona pero `/agenda` está vacía | Sin usuarios con rol `ADMIN`/`COLLABORATOR` activos | `npm run staff:create` |
| Cambié el `.env` y no pasa nada | Next lee el entorno al arrancar | Detén y vuelve a correr `npm run dev` |
| `Column "sku" does not exist` | Esquema desincronizado | `node scripts/apply-sku.mjs` y reintenta |

Para ver el error real, el detalle completo se imprime en la **terminal** donde
corre `npm run dev` (`[Holistic Store] …`). Al navegador solo le llega el
mensaje limpio.
