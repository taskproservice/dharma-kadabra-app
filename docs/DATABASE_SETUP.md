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

Pide nombre, correo y contraseña (mínimo 8 caracteres), y crea un usuario
**ADMIN** activo. Si el correo ya existe, avisa y no cambia nada.

> Escribe en la base a la que apunte `DATABASE_URL`: revísala antes de correrlo.
> Las demás cuentas se crean, activan o desactivan desde **`/dashboard/admin`**.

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

### 5.1 Las variables y sus entornos

Vercel → proyecto **`dharma-kadabra`** → **Settings → Environment Variables**.
Cada variable debe estar marcada en **Production _y_ Preview** (hoy todo está
solo en Production, así que un preview de una PR arranca sin base y sin
`AUTH_SECRET`).

| Variable | Entornos | Valor |
|---|---|---|
| `DATABASE_URL` | Production + Preview | Pooler · puerto **6543** · `?pgbouncer=true&connection_limit=1` |
| `DATABASE_URL_UNPOOLED` | Production + Preview | Directa o *session pooler* · puerto **5432** |
| `AUTH_SECRET` | Production + Preview | `openssl rand -base64 32` |
| `NEXTAUTH_URL` | Production + Preview | `https://dharma-kadabra.vercel.app` |
| `NEXT_PUBLIC_APP_URL` | Production + Preview | Igual que `NEXTAUTH_URL` |

> **Las variables sensibles no se pueden leer de vuelta** en el panel: solo
> reemplazar. «Edit» → sobrescribe el valor → **Save**. Si dudas de la cadena,
> cópiala de nuevo desde Supabase; no intentes «verla».

### 5.2 Las tres trampas de Supabase en Vercel

1. **Host directo = solo IPv6.** `db.<ref>.supabase.co:5432` (pestaña *Direct
   connection*) resuelve a IPv6 y las funciones de Vercel no tienen salida
   IPv6: la conexión se queda esperando y Prisma devuelve **P1001**. Usa el
   **pooler**: `aws-0-<región>.pooler.supabase.com:6543` con
   `?pgbouncer=true&connection_limit=1`.
2. **Proyecto pausado.** El plan gratuito de Supabase pausa proyectos
   inactivos: la cadena sigue siendo válida pero nadie responde. Se reanuda en
   el panel de Supabase; después hay que **redeployar** para que las funciones
   tomen la conexión.
3. **Contraseña rotada.** Si se cambió en *Project Settings → Database*, la
   cadena guardada queda inservible (`Authentication failed`). Reemplázala en
   Vercel y en tu `.env`.

> La integración oficial Supabase ↔ Vercel crea `POSTGRES_PRISMA_URL` y
> `POSTGRES_URL`, **no** `DATABASE_URL`. Si activas la integración, copia los
> valores a mano: este proyecto lee `DATABASE_URL`.

### 5.3 Aplicar el esquema (una vez, a mano)

`npm run build` **solo genera el cliente**: nunca toca la base. Aplica el
esquema desde tu máquina, con las dos cadenas:

```bash
npm run db:push   # aplica el esquema (Prisma usa DATABASE_URL_UNPOOLED)
npm run seed      # carga las 20 piezas reales
```

Si la base es nueva y no tienes `DATABASE_URL_UNPOOLED`, el `db push` falla
aunque con `DATABASE_URL` la app casi funcione: el esquema declara `directUrl`.

### 5.4 Despliegue automático desde GitHub

Hoy el proyecto **no tiene repositorio conectado** (`link` vacío,
`gitProviderOptions.createDeployments: disabled`), por eso cada `merge` hay que
publicarlo a mano. Para dejarlo automático:

1. Da acceso al repositorio: **GitHub → Settings → Applications → Vercel →
   Configure → Repository access** → incluye `taskproservice/dharma-kadabra-app`.
2. Vercel → `dharma-kadabra` → **Settings → Git → Connect Git Repository** →
   GitHub → `taskproservice/dharma-kadabra-app`.
3. **Production Branch**: `main`.
4. **Ignored Build Step**: vacío (si hay un comando, Vercel puede saltarse el
   despliegue sin avisar).
5. Guarda y haz un `push` de prueba a `main`: debe aparecer un deployment con
   `source: git` y `target: production` en **Deployments**.

> Un proyecto, un repositorio. Mientras `dharma-kadabra-pao` también publique
> sobre `dharma-kadabra.vercel.app`, cada despliegue manual puede pisar al otro
> y el alias salta entre versiones.

### 5.5 Verificación

La cabecera `GET /api/store/health` es pública y es la respuesta oficial a
«¿ya se apagó el modo muestra?».

```bash
# 1. ¿Conectada?
curl -s https://dharma-kadabra.vercel.app/api/store/health | python3 -m json.tool

# 2. Solo el código HTTP (200 = live, 503 = aún no)
curl -s -o /dev/null -w '%{http_code}\n' https://dharma-kadabra.vercel.app/api/store/health

# 3. ¿Cuántas piezas reales hay por categoría?
curl -s 'https://dharma-kadabra.vercel.app/api/store/products?category=Pulseras' \
  | python3 -c 'import json,sys; d=json.load(sys.stdin); print(d.get("total"), d.get("code"))'
```

Respuesta esperada:

```json
{
  "connected": true,
  "mode": "live",
  "products": { "total": 20, "published": 20 },
  "categories": { "Pulseras": 10, "Cadenas": 10 },
  "build": { "commit": "075cac5", "ref": "main", "environment": "production" }
}
```

`build.commit` confirma además **qué código** está respondiendo: si no coincide
con el `HEAD` de `main`, el despliegue no es el que crees.

En el navegador: `https://dharma-kadabra.vercel.app/tienda` **sin** aviso en la
colección. Los dos avisos posibles no significan lo mismo:

| Aviso en `/tienda` | Qué pasó |
|---|---|
| *«Estamos actualizando el catálogo; algunas piezas pueden no estar disponibles.»* | La consulta **falló** (sin conexión, credenciales o tablas). Es el aviso de error. |
| *«Catálogo de muestra mientras conectamos el inventario.»* | La base respondió pero **no hay piezas publicadas**: corre `npm run seed` o publica desde el panel. |

---

## 6. Cuando algo falla

| Síntoma | Causa probable | Solución |
|---|---|---|
| `/api/store/health` → `DB_UNCONFIGURED` | Falta `DATABASE_URL` | Añádela a `.env` y reinicia `npm run dev` |
| → `DB_UNREACHABLE` con **P1001** / *Can't reach database server* | Host directo `db.<ref>.supabase.co:5432` (solo IPv6) o proyecto pausado | Usa el pooler `…pooler.supabase.com:6543` y reanuda el proyecto |
| → `DB_UNREACHABLE` con **P1000** / *Authentication failed* | Contraseña rotada o cadena vieja | Reemplaza `DATABASE_URL` y `DATABASE_URL_UNPOOLED` en Vercel y redeploya |
| → `DB_UNREACHABLE` solo en **Preview** | Variables marcadas únicamente en Production | Marca también Preview en cada variable |
| → `DB_SCHEMA_MISSING` | Faltan tablas | `npm run db:push` |
| La tienda dice `live` pero **0 piezas** | Nada publicado | `npm run seed` o publica desde el panel |
| La tienda funciona pero `/agenda` está vacía | Sin usuarios con rol `ADMIN`/`COLLABORATOR` activos | `npm run staff:create`; si la cuenta ya existe, actívala en `/dashboard/admin` |
| Cambié el `.env` y no pasa nada | Next lee el entorno al arrancar | Detén y vuelve a correr `npm run dev` |
| `Column "sku" does not exist` | Esquema desincronizado | `node scripts/apply-sku.mjs` y reintenta |

Para ver el error real, el detalle completo se imprime en la **terminal** donde
corre `npm run dev` (`[Holistic Store] …`). Al navegador solo le llega el
mensaje limpio.
