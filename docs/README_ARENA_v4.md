# README para Arena · v4 · Landing de Paola Hernández (con fotos reales de las piezas)
Sustituye a v2 y v3. `index.html` es **código final de referencia** (HTML + CSS + JS vanilla, sin librerías; solo Google Fonts). Portarlo tal cual al stack del repo; no reinterpretar ni cambiar imágenes, valores o textos.
Marca intacta: oro #C49A5A · tinta #2B211C · crema #F8F4EE · bronce #7A5A28 · chakras #A83A2C #D9622B #E3B23C #2F8F6B #2F54A8 #6B3FA0 #E8E4F0. Tipografías: Cormorant Garamond (título del hero), Playfair Display (secciones), Inter (texto), Noto Sans Runic (runas).

## Orden de la landing
1. **Hero cinematográfico** (bajo el header real del sitio): sol bajo → luna enorme con el scroll (track 340vh sticky), anillo de runas sobre la arena, rayos de luz, polvo dorado, «Paola Hernández · Fundadora de Dharma Kadabra» y chips Runas · Pulseras y collares · Limpieza y canalización.
2. **Quién te acompaña**: retrato en arco con inclinación 3D, tarjeta flotante, anillo de runas, esferas de chakras con parallax.
3. **Tres caminos**: tarjetas en arco con inclinación 3D (runa de piedra · **medallón con foto real** del collar de colores → «Ver la colección» · ondas con vela).
4. **Deja que tu runa te elija**: órbita 3D arrastrable de 7 piedras con runa y significado.
5. **La colección (NUEVO)**: galería 3D tipo coverflow con **12 fotos reales** de las piezas, en tarjetas en arco como la tienda. Flechas, teclado (← →), swipe/arrastre, clic en las tarjetas laterales y avance automático lento (se detiene al interactuar y fuera de pantalla). Cada pieza muestra tipo, nombre, descripción y botón «Consultar esta pieza» → `/tienda?pieza={id}`.
6. **Lo diseñamos a tu medida**: pulsera 3D que gira; 5 piedras cambian el color de las cuentas.
7. **Limpieza y canalización**: ondas con vela y 3 pasos + aviso de que no sustituye consejo médico, psicológico o legal.
8. **Cierre 2027**: luna y CTAs a reservar y a la tienda.

## Archivos
| Ruta | Uso |
|---|---|
| `index.html` | Referencia completa (CSS y JS inline; extraer a módulos si se prefiere). El `site-h` es solo de prueba: usar header/footer reales y definir `--site-header-h`. |
| `media/mh-dorada.webp`, `mh-noche.webp`, `paola-retrato.webp` | Banner (2560×932) y retrato → `/public/media/`. |
| `media/piezas/p-01…p-12.webp` | 12 fotos reales (620×830, las horizontales 1100×820), ya recortadas y comprimidas → `/public/media/piezas/`. |
| `data/piezas.json` | Datos de la galería (id, tipo, nombre, descripción, imagen). **Fuente única:** si la tienda tiene catálogo, reemplazar el arreglo `PZ` del JS por esos datos conservando `id`, `tipo`, `nombre`, `descripcion` e `imagen`. |

## Reglas
- Banner full-bleed, sin marco; `.mh-track` obligatorio; ningún ancestro con `overflow` que rompa `position:sticky`.
- Todo el 3D es CSS 3D + JS vanilla. Respetar `prefers-reduced-motion` (ya contemplado). Los bucles (órbita, polvo, galería) solo corren si el bloque es visible.
- **Fotos reales:** usarlas tal cual (sin filtros ni reencuadres de IA). La foto del banner/retrato es la única retocada (cielo y mar).
- **Textos de las piezas son descriptivos de lo que se ve.** Los campos `verificar_con_paola: true` deben revisarse con Paola (nombre comercial, materiales, precio) antes de publicar. No inventar materiales ni propiedades; los significados de piedras y runas van como «tradicionalmente».
- Se omitió una foto duplicada (pulsera café y azul, enviada dos veces).
- Enlaces: «Reservar con Paola» #reservar · «Conocer los rituales» /#rituales · runas → /tienda · «Ver la colección» #coleccion · «Consultar esta pieza» /tienda?pieza={id} · «Diseñar la mía» /tienda#personalizado.
- Quitar del sitio el «;» suelto junto a «Reservar mi lectura» en el resto de páginas.

## Video (fase 2)
Con el MP4 de IA: reemplazar solo la primera `<img>` de `.mh-plate` por `<video autoplay muted loop playsinline poster="/media/mh-dorada.webp">` (16:9 y 9:16, ≤4 MB). Prompt en https://claude.ai/artifact/7bzJVh6DrQ1SLbtUB3LJiX. Autorización de Paola requerida.

## Aceptación
Capturas a 360, 768, 1440 y 2560 px · hero p=0/.5/1 igual a la preview · galería usable con mouse, teclado y táctil · sin bloques vacíos ni errores de consola · LCP < 2.5 s móvil (dorada con `fetchpriority=high`, resto `loading=lazy`) · CLS 0 · contraste AA.
Preview: memoria-landing-preview.html
