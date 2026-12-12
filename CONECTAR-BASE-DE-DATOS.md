# Conectar la base de datos · paso a paso

> Guía práctica para Dharma Kadabra. Todo lo que sigue está verificado contra
> el código del repositorio (no es documentación genérica).
> La versión técnica vive en `docs/DATABASE_SETUP.md`.

---

## 1. Comando exacto para crear las tablas

### Antes: necesitas DOS cadenas, no una

Esto es lo primero que hace fallar a la gente. El esquema declara `directUrl`:

```prisma
datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DATABASE_URL_UNPOOLED")
}
```

| Variable | Supabase → Connection string | Puerto |
|---|---|---|
| `DATABASE_URL` | pestaña **Transaction pooler** | **6543** |
| `DATABASE_URL_UNPOOLED` | pestaña **Session pooler** o **Direct connection** | **5432** |

La app usa la primera; `prisma db push` usa la segunda.

### Los comandos

```bash
npx prisma generate     # regenera el cliente (no toca la base)
npm run db:push         # aplica el esquema a Supabase
```

**Esto es lo que hay que correr.** No uses `prisma migrate deploy` ni
`migrate reset`: el proyecto se administra con `db push` (así lo hace
`scripts/db-sync.mjs`), y `migrate reset` **borra** los datos.

Si aparece un error con la columna `sku`:

```bash
node scripts/apply-sku.mjs && npm run db:push
```

### Cómo saber que salió bien

```bash
curl -s http://localhost:3000/api/store/health
```

- `DB_UNREACHABLE` → la cadena o la contraseña están mal.
- `DB_SCHEMA_MISSING` → ya conecta, pero faltan tablas.
- `mode: "live"` → todo listo.

---

## 2. Cómo sabes que el Modo Muestra se apagó

### La comprobación de verdad (2 segundos)

Abre en el navegador:

```
http://localhost:3000/api/store/health
```

| Respuesta | Qué significa |
|---|---|
| `mode: "live"` | ✅ **Conectada.** La tienda sirve el catálogo real |
| `mode: "demo"` + `DB_UNCONFIGURED` | ⚠️ Falta `DATABASE_URL` → sigue la muestra |
| `mode: "error"` + `DB_UNREACHABLE` | ❌ Hay URL pero no conecta |
| `mode: "error"` + `DB_SCHEMA_MISSING` | ❌ Conecta, faltan tablas |

### La comprobación visual

En `/tienda`, cuando está conectada:

- **Desaparece** el aviso amarillo «Vista de muestra».
- Los botones dicen **«Añadir»** (antes «Muestra»).
- Los productos muestran SKU reales: `PUL-001`, `CAD-003`…

> **Ojo, esto importa:** el modo muestra ahora **solo** se activa cuando falta
> `DATABASE_URL`. Si te equivocas en la contraseña, verás un **error** que te
> dice qué revisar — la tienda **no** vuelve a las piezas de ejemplo. Antes sí
> lo hacía, y eso escondía el problema. Ese arreglo va en el PR #77.

---

## 3. Subir tus primeros productos

### Paso A · Cargar el catálogo de 20 piezas reales (recomendado)

```bash
npm run seed
```

Carga **10 pulseras + 10 cadenas** con SKU, precio, costo, margen, stock e
imágenes ya incluidas en el repo (`/images/products/pulsera-1.jpg`…).

Es idempotente: puedes correrlo las veces que quieras. Y **no borra nada**:
despublica y oculta lo que no sea del catálogo real.

Resultado esperado en `/api/store/health`:

```json
"products": { "total": 20, "published": 20 },
"categories": { "Pulseras": 10, "Cadenas": 10 }
```

### Paso B · Crear tu usuario para entrar al panel

```bash
npm run staff:create
```

Te pide nombre, correo y contraseña, y crea un usuario **ADMIN**.

> Este script estaba **roto** (importaba un cliente de Prisma que no existe en
> este proyecto). Ya está arreglado en el PR #77.

Luego entra en **`/login`** → **`/dashboard`**.

### Paso C · Dar de alta tus propias piezas

El inventario **no** está en `/dashboard/inventario`. Vive en:

```
/dashboard/marketing
```

Ahí encuentras el botón **«Nuevo producto»**. Pide:

| Campo | Nota |
|---|---|
| `SKU` | Obligatorio y único · formato `PUL-001` |
| Nombre, descripción | — |
| Categoría | Solo `Pulseras · Cadenas · Runas · Piedras` |
| Precio, costo, margen | El margen calcula el precio si lo usas al revés |
| Stock | Si es `0`, la pieza pasa a «Agotado» automáticamente |
| `published` | **Debe estar activo** o no se publica |
| `isVisible` | **Debe estar activo** o no aparece en la tienda |
| `imageUrl` | Ruta ya publicada, ej. `/images/products/pulsera-4.jpg` |

**Quién puede qué:** ADMIN y MARKETING crean y editan; solo ADMIN elimina.

### Tres trampas que ya te ahorro

1. **`published` e `isVisible` en `true`.** Si se te olvida uno, la pieza se
   guarda pero no aparece. Es la causa nº1 de «lo publiqué y no se ve».
2. **Categorías.** Antes el panel ofrecía «Collares» y «Veladoras», que la
   tienda **nunca** muestra. Ya está corregido en el PR #77: solo verás las
   cuatro reales.
3. **Imágenes.** El panel no sube archivos: recibe una ruta. Pon el archivo en
   `public/images/products/` y pega la ruta. (Las 20 del seed ya están.)

> `Runas` y `Piedras` existen en la tienda pero el seed no trae piezas: verás su
> estado vacío. Es correcto, no es un error.

### ¿Y directo en Supabase?

Se puede (Table Editor → `Product`), pero respeta: `id` único, `sku` único en
MAYÚSCULAS, `published` **y** `isVisible` en `true`, `category` exactamente una
de las cuatro, `currency` en `MXN`/`USD`, `availability` en
`available`/`out_of_stock`. El panel valida todo eso por ti.

---

## 4. Orden recomendado (resumen)

```bash
# 1. Configura .env con las dos DATABASE_URL
# 2. Crea las tablas
npx prisma generate && npm run db:push

# 3. Comprueba la conexión
curl -s localhost:3000/api/store/health

# 4. Carga el catálogo
npm run seed

# 5. Crea tu usuario de equipo
npm run staff:create

# 6. Arranca
npm run dev
```

Y en el navegador: `/tienda` (debe decir «Añadir», sin aviso amarillo) y
`/dashboard/marketing` con tu usuario.

---

## 5. Si algo falla

| Síntoma | Causa | Solución |
|---|---|---|
| `DB_UNCONFIGURED` | No hay `DATABASE_URL` | Añádela y **reinicia** `npm run dev` |
| `DB_UNREACHABLE` | Contraseña mal, Supabase pausado | Revisa la cadena; despierta el proyecto |
| `DB_SCHEMA_MISSING` | Faltan tablas | `npm run db:push` |
| Dice `live` pero 0 piezas | Nada publicado | `npm run seed` |
| `/agenda` sin terapeutas | No hay usuarios `ADMIN`/`COLLABORATOR` activos | `npm run staff:create` |
| Cambié `.env` y nada cambia | Next lee el entorno al arrancar | Detén y vuelve a arrancar |
| Error de columna `sku` | Esquema desincronizado | `node scripts/apply-sku.mjs` |

El error técnico completo aparece en la **terminal** donde corre `npm run dev`.
Al navegador solo le llega el mensaje limpio.

---

## 6. Para producción (Vercel)

Añade en **Settings → Environment Variables** (Production):

```
DATABASE_URL · DATABASE_URL_UNPOOLED · AUTH_SECRET · NEXTAUTH_URL · NEXT_PUBLIC_APP_URL
```

- `AUTH_SECRET` **solo es obligatorio en producción** (en local hay un respaldo).
  Genéralo con `openssl rand -base64 32`.
- **No** pongas `db push` en el build: `npm run build` solo genera el cliente.
- Después de cambiar variables hay que **redeployar**.

Verifica en `https://tu-dominio/api/store/health` → `mode: "live"`.
