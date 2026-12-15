# README para Arena · Hero «La memoria del alma» (paquete listo para copiar)

**Importante:** la implementación anterior no usó este material (no llevaba mar, arena ni mujer; las piedras eran círculos laterales; quedaba un bloque oscuro vacío). Este paquete es **código final, no una inspiración**: copiarlo tal cual. No redibujar, no reemplazar las imágenes por degradados, no cambiar valores.

## Qué se ve (verificado en 1440×900)
- **Inicio del scroll:** hora dorada. Sol bajo sobre el mar turquesa cristalino, arena clara, Paola de blanco a la derecha (64 % del ancho), texto a la izquierda, piedras con runas sobre la arena.
- **Mitad:** el sol se oculta, cielo violeta, la luna enorme empieza a salir detrás del horizonte.
- **Final:** noche, luna llena grande detrás de Paola, brillo sobre ella y destello en el agua. La sección siguiente sube encima con esquinas redondeadas.

## Archivos
| Ruta en el paquete | Destino en el repo |
|---|---|
| `hero.html` | Primera sección de `/registros-akashicos`, justo debajo del header. Reemplaza el hero actual. |
| `hero.css` | Hoja global o módulo (clases con prefijo `mh-`). |
| `hero.js` | Llamar `initMemoriaHero()` al montar. React/Next: `useEffect(() => initMemoriaHero(), [])` (devuelve la función de limpieza). |
| `media/mh-dorada.webp`, `media/mh-noche.webp` | `/public/media/` (rutas ya referenciadas como `/media/...`). |
| `index.html` | Página de prueba local (`npx serve .`) con header simulado. |

## Reglas que no se negocian
1. **Full-bleed:** sin márgenes ni marco; el banner ocupa el 100 % del ancho. No envolver en `.container`.
2. **Header del sitio:** es opaco y crema, así que el hero lo respeta: `--hdr` (por defecto `var(--site-header-h, 75px)`) debe igualar su altura real. En esta ruta el header mide 75 px incluyendo el borde inferior; `--site-header-h` se define en el layout. No añadir un segundo header dentro del hero.
3. **No quitar `.mh-track` (340vh):** es el recorrido del scroll. El `position:sticky` requiere que ningún ancestro tenga `overflow:hidden/auto`; revisar `html, body, main`.
4. **Imágenes:** son las placas finales (2560×932). No sustituir por CSS. Mantener `object-position:64% 0` para que Paola quede alineada con la luna.
5. **Piedras:** 6 piedras flotando sobre la arena, solo en los costados (2 en móvil). Son decorativas (`aria-hidden`), no botones ni flechas.
6. **Marca:** oro #C49A5A, tinta #2B211C, crema #F8F4EE y las tipografías del sitio. Los colores de cielo/luna son de escena.
7. Textos y enlaces: «Reservar mi lectura» (#reservar), «Conocer la tradición» (#intro), «Ver próximos rituales» (/#rituales). Quitar el «;» suelto del botón.

## Video (fase 2, cuando exista el MP4 con IA)
Reemplazar solo la primera `<img>` de `.mh-plate` por `<video autoplay muted loop playsinline poster="/media/mh-dorada.webp">` (16:9 y 9:16, ≤4 MB), con `object-fit:cover; object-position:64% 0`. La capa nocturna, la luna y el scroll no cambian. Prompt y condiciones en https://claude.ai/artifact/7bzJVh6DrQ1SLbtUB3LJiX (usar sol bajo al inicio, luna grande al final, agua cristalina, arena blanca limpia). Requiere autorización de Paola.

## Aceptación (comparar con la preview)
Capturas a p=0, 0.5 y 1 deben coincidir con la preview · sin bloque oscuro vacío antes ni después · texto legible (AA) en todo el recorrido · LCP < 2.5 s móvil (`fetchpriority=high` en la dorada) · CLS 0 · `prefers-reduced-motion`: estado fijo (p=.8) · probar 360, 768, 1440 y 2560 px.
Preview de referencia: memoria-hero-preview.html
