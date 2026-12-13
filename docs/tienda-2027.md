# Tienda · Rediseño 2027 (implementado)

Documento de referencia completo: [`docs/STORE_REDESIGN_2027.md`](./STORE_REDESIGN_2027.md) (el del Ingeniero, copiado tal cual).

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

## Pendiente (fases siguientes del documento)

- **Ficha de producto** (`/tienda/[slug]`): galería 55–60 % / panel 40–45 %, módulos de historia, cuidado y envío, relacionados. Hoy la tarjeta no enlaza a ninguna ficha porque esa ruta no existe; no se dejaron enlaces muertos.
- **Pedestal 3D** de una sola pieza destacada (fase 3): requiere fotografía/medios reales y medición de LCP/INP antes de habilitarse.
- **Pieza destacada** con video de giro: depende del material del taller.
- **Core Web Vitals en producción**: no se pudieron medir desde este entorno (sin navegador ni acceso a Vercel); se validó `tsc`, `next build` y HTTP local.

## Verificación hecha

- `npx tsc --noEmit` → 0 errores.
- `next build` → compila (ver PR).
- HTTP local: `/` `/tienda` `/agenda` `/login` responden 200; `/panel` sigue en 404.
- Accesibilidad revisada en código: foco visible, contraste AA con los tokens existentes (oro puro solo como filete, texto en `#765421`), `aria-live` en el aviso del carrito, foco atrapado por el `Drawer` (Vaul) y devuelto al cerrar, objetivos táctiles ≥ 44 px, `prefers-reduced-motion` global.
- **No** se pudo validar visualmente (sin navegador/GPU en este entorno): el veredicto estético queda al dueño.
