# Tienda · Rediseño 2027 (implementado)

Documentos de referencia:
- [`docs/STORE_2027_MASTER.md`](./STORE_2027_MASTER.md): dirección de arte maestra (hero ritual, tarjetas editoriales, rejilla).
- [`docs/STORE_REDESIGN_2027.md`](./STORE_REDESIGN_2027.md): especificación anterior (base del hero de video, la ficha y el pedestal).

Este archivo registra **qué se implementó**, **cómo se sube el video del hero** y **qué queda pendiente** para las siguientes fases del documento. No cambia la paleta ni el logo.

## Qué cambió en `/tienda`

| Pieza | Antes | Ahora |
| --- | --- | --- |
| Hero | Encabezado con `h1` + párrafo | Hero inmersivo `min(82svh, 820px)` con velo de crema, eyebrow «OBJETOS CON INTENCIÓN · HECHOS A MANO», título editorial, bajada, dos CTA y cue «Desliza para explorar» |
| Medio del hero | — | `HeroTienda`: `<video>` si existe MP4; si no, fallback de luz cálida (solo CSS, sin WebGL). `prefers-reduced-motion` apaga el video |
| Catálogo | Grilla de 3 columnas | Rail horizontal con `scroll-snap` (tarjetas de 280–440 px), flechas accesibles y botón **Ver todas las piezas** que abre la grilla completa (2/3/4 columnas) |
| Barra de filtros | Píldoras + buscador + carrito | Barra de cristal mate (`blur(16px)`), filtro activo en tinta, búsqueda con debounce de 300 ms, **orden** (selección, precio ↑↓, nombre) y botón **Bolsa (n)** |
| Búsqueda sin resultados | Texto plano | Estado vacío «No encontramos piezas con esos términos» + **Limpiar búsqueda** |
| Tarjeta | Imagen + nombre + precio + botón | Tarjeta editorial: vitrina 4:5, etiqueta Disponible/Agotada, categoría, precio siempre visible, imagen `1 → 1.025`, reflejo diagonal de una pasada y CTA que confirma «Agregado ✓» sin abrir el cajón |
| Carrito | Cajón sólido | Cajón de cristal cálido `min(460px, 92vw)`, overlay tinta 38 %, borde oro, «Tu bolsa», «Seguir explorando», vacío con «Explorar la tienda», CTA «Continuar al checkout · WhatsApp» |
| Aviso al agregar | Abría el drawer | Toast sobrio + región `aria-live` con «Ver bolsa» (abrir solo si se pide) |

Lo que **no** se movió ni se reescribió: `getStorefrontCatalog()`, `stores/cart.ts`, el cierre por WhatsApp, `Stripe` (sigue sin existir), la cabecera y el pie globales, las políticas de mantenimiento y las tres promesas de la casa bajo el catálogo.

## Cómo subir el video del hero (Ingeniero)

1. Deja los archivos en `public/media/`:
   - `store-hero-desktop.mp4` (H.264, 1600×900 aprox., ≤ 4 MB, 6–10 s en loop)
   - `store-hero-mobile.mp4` (vertical 1080×1350, ≤ 2.5 MB) — opcional
   - `store-hero-poster.webp` (primer fotograma, 1600 px de ancho)
2. Define en Vercel (Production) y en `.env.local`:

   ```bash
   NEXT_PUBLIC_STORE_HERO_VIDEO=/media/store-hero-desktop.mp4
   NEXT_PUBLIC_STORE_HERO_VIDEO_MOBILE=/media/store-hero-mobile.mp4
   NEXT_PUBLIC_STORE_HERO_POSTER=/media/store-hero-poster.webp
   ```

3. Redeploy. Si la variable está vacía, la tienda muestra el fallback de luz (nunca un hueco negro ni un `404` de video).

El video se reproduce silencioso, en loop, `playsinline`, con `preload="metadata"` y se pausa cuando sale del viewport. Con `prefers-reduced-motion` no se descarga ni se reproduce.

## Fases 2 y 3 · ficha `/tienda/[sku]` y pedestal

### Cómo se construye la URL

El esquema de Prisma **no tiene columna `slug`** y no se toca: la URL de la ficha usa el **SKU**, que ya es único y estable (`/tienda/pul-001`). La comparación es insensible a mayúsculas y solo resuelve piezas publicadas y visibles.

### Estructura de la ficha

| Bloque | Contenido |
| --- | --- |
| Migas | Tienda / Categoría / Nombre (con `aria-current`) |
| Vitrina + compra | Galería 55–60 % / panel 40–45 % en desktop; apilado en móvil. La pieza destacada usa el **pedestal**; el resto, vitrina sobria |
| Panel | Categoría, `h1`, precio real, Disponible/Agotada, SKU, descripción, cantidad (1–9), «Agregar a la bolsa · total», «Ver la bolsa (n)», nota de cierre por WhatsApp y tres sellos de la casa |
| Scroll-telling | Índice fijo en desktop + módulos 01 La intención (descripción real) · 02 Materiales y taller (copy por categoría) · 03 Cuidado · 04 Envío y empaque con enlaces a políticas |
| Relacionadas | Mismas tarjetas y mismo carrito que la tienda, mismas categorías primero |
| SEO | `generateMetadata` con título/descripción/imagen + JSON-LD `Product` con precio y disponibilidad reales (sin reseñas inventadas) |

No se prometen propiedades médicas ni energéticas: el copy editorial habla de material, taller, cuidado y envío. **La descripción de cada pieza es la que está cargada en el panel**, así que si alguna frase promete algo que la casa no quiere afirmar, se corrige desde ahí.

### Pedestal 3D (fase 3)

`components/store/pedestal-pieza.tsx` — **sin WebGL y sin librerías**: 3D en CSS (`perspective` + `rotateY`), deliberadamente, porque el documento pide evitar librerías 3D si el efecto se resuelve sin ellas y medir antes de expandir.

- Oscilación automática de **±9°** (el documento pide 8–15°), nunca vueltas completas.
- **Drag** con puntero limitado a ±16° y **flechas ← →** con el foco en el pedestal (`role="slider"`, `aria-valuenow`).
- Controles «Girar pieza» / «Detener giro» (`aria-pressed`) y «Ver de frente».
- Se detiene al salir del viewport y con `prefers-reduced-motion` (queda estática, el drag sigue disponible).

**Qué pieza lo usa:** la que indique `NEXT_PUBLIC_STORE_FEATURED_SKU`; si está vacía, la más reciente del catálogo. Es **una sola** pieza, como pide el documento; el resto de fichas usan la vitrina fotográfica. Cuando haya foto de giro o video 360°, el componente se sustituye sin tocar el resto de la ficha.

### Detalle honesto sobre la URL inexistente

Una URL con un SKU que no existe muestra la pantalla de «Pieza no encontrada» con `robots: noindex`, pero Next devuelve **HTTP 200** en rutas dinámicas con streaming (el estado ya se envió). El contenido y el `noindex` son correctos para buscadores; si se quiere un 404 duro haría falta una comprobación previa en middleware con acceso a base de datos.

## Pendiente

- **Foto de giro / video 360°** de la pieza destacada (hoy el pedestal gira la foto real).
- **Medición de Core Web Vitals** en producción: no se puede medir desde este entorno (sin navegador ni acceso a Vercel).
- **Sitemap de fichas**: no existe `sitemap.ts`; sería el siguiente paso para que Google descubra las URLs por SKU.

## Verificación hecha

- `npx tsc --noEmit` → 0 errores.
- `next build` → compila (ver PR).
- HTTP local: `/` `/tienda` `/agenda` `/login` responden 200; `/panel` sigue en 404; `/tienda/pul-001` (destacada, con pedestal) y `/tienda/pul-003` (vitrina) responden 200; un SKU inexistente muestra la pantalla de no encontrada con `noindex`.
- Accesibilidad revisada en código: foco visible, contraste AA con los tokens existentes (oro puro solo como filete, texto en `#765421`), `aria-live` en el aviso del carrito, foco atrapado por el `Drawer` (Vaul) y devuelto al cerrar, objetivos táctiles ≥ 44 px, `prefers-reduced-motion` global.
- **No** se pudo validar visualmente (sin navegador/GPU en este entorno): el veredicto estético queda al dueño.


---

## Rediseño maestro (hero ritual + tarjetas editoriales)

Última capa, siguiendo `docs/STORE_2027_MASTER.md`.

### Hero ritual (full-bleed, scroll horizontal pegado)

- `components/store/hero-ritual.tsx` + `components/store/escenas.ts`.
- Cinco escenas en orden fijo: **Runas → Pulseras → Collares → Lecturas de Tarot → Limpieza Energética**.
- La sección mide `420svh` en móvil y `500svh` en escritorio; dentro, una cámara `sticky` de `100svh` y una cinta que viaja en X.
- Pausa cinematográfica (20 % en cada extremo de cada tramo), smoothstep en el 60 % central, inercia `lerp 0.12`, paralaje de ±6 % y texto que se desvanece al alejarse. **El scroll del documento sigue siendo nativo.**
- Indicadores numerados con línea de progreso dorada; `Tab` lleva a la escena correcta; con `prefers-reduced-motion` las cinco escenas se apilan y no hay animación.

**Fotos reales usadas** (todas de `public/images/`):

| Escena | Archivo | Destino del CTA |
| --- | --- | --- |
| Runas | `runas/runas-sobre-madera.jpg` | `/servicios/runas` |
| Pulseras | `store-banner/banner-pulseras.jpg` | `#coleccion` + filtro **Pulseras** |
| Collares | `store-banner/banner-cadenas.jpg` | `#coleccion` + filtro **Cadenas** |
| Tarot | `hero/sabiduria-ancestral.jpg` | `/agenda` |
| Limpieza | `productos/vela-intencion.jpg` | `/agenda` |

**Cómo añadir los clips** (opcional, uno por escena): sube los MP4 a `public/media/` y define en Vercel:

```bash
NEXT_PUBLIC_STORE_HERO_VIDEO_RUNAS=/media/runas.mp4
NEXT_PUBLIC_STORE_HERO_VIDEO_PULSERAS=/media/pulseras.mp4
NEXT_PUBLIC_STORE_HERO_VIDEO_COLLARES=/media/collares.mp4
NEXT_PUBLIC_STORE_HERO_VIDEO_TAROT=/media/tarot.mp4
NEXT_PUBLIC_STORE_HERO_VIDEO_LIMPIEZA=/media/limpieza.mp4
```

El video de cada escena sustituye a su foto (mudo, en loop, `playsinline`, con la foto como `poster`). Las que no tengan variable siguen en foto.

### Tarjetas y rejilla editorial

- `components/store/pieza-card.tsx`: **sin caja**. Foto con radio 2 px, categoría en versalitas, nombre en Playfair 15–18 px, precio con `tabular-nums`. Solo se etiqueta la excepción («Agotado»); ya no dice «Disponible».
- Hover / foco: la foto escala 1.045 en 900 ms y aparece «Agregar a la bolsa» con línea que se dibuja. En táctil, botón **+** de 44 × 44 siempre visible. Agregado → «En tu bolsa ✓» 1.6 s con `aria-live`.
- `components/store/rejilla-editorial.tsx`: 2 columnas en móvil, 3 en tablet y composición asimétrica de 12 columnas con desfases en escritorio (ciclo de 6). Se muestran **12 piezas** al entrar; «Ver todas las piezas» revela el resto.
- La colección perdió la cápsula de filtros: ahora son texto con subrayado oro, buscador con línea inferior, orden y **Bolsa (n)** a la derecha, en una barra sticky con crema translúcido.
- El rail horizontal se conserva **en la ficha** para las piezas relacionadas; la colección usa la rejilla del documento.

### Umbral y Runas

- Entre la colección y los pilares hay un *umbral*: hilo dorado, «Antes de elegir, escucha.» y enlace a `/servicios/runas`.
- **La sección de Runas no se tocó**: ni `app/servicios/runas`, ni `components/runes`, ni sus estilos. Solo se enlaza a ella.

### Verificación de esta capa

- `tsc` 0 errores · `next build` verde · `npm test` 41/41.
- HTML servido: 5 escenas con sus 5 fotos reales, 12 tarjetas en la rejilla, barra y umbral presentes.
- **Sin navegador en el entorno**: la coreografía del sticky, el contraste real de cada foto y los saltos de la barra del navegador en móvil no se pudieron ver; hay que revisarlos en un teléfono real.
