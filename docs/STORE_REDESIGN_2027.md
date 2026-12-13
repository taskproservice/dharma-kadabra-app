# DHARMA KADABRA --- STORE REDESIGN 2027

## Especificación de experiencia visual, interacción y frontend para `/tienda`

**Versión:** 1.0\
**Objetivo:** evolucionar la tienda actual hacia una experiencia
editorial, sensorial y premium, sin alterar la identidad cromática ni el
logotipo.\
**Dirección creativa:** lujo contemplativo + artesanía ritual +
tecnología invisible.

------------------------------------------------------------------------

## 0. Principios no negociables

### Identidad preservada

La paleta indicada es fija. No introducir colores de marca adicionales
ni reinterpretaciones:

  -----------------------------------------------------------------------
  Token                   Valor                   Uso
  ----------------------- ----------------------- -----------------------
  `dk-crema`              `#F8F5F0`               Fondo principal,
                                                  superficies claras

  `dk-oro`                `#C59B5F`               Acentos, líneas,
                                                  estados activos y
                                                  detalles de luz

  `dk-tinta`              `#2C221E`               Texto principal, fondos
                                                  oscuros puntuales

  `dk-blanco`             `#FFFFFF`               Superficies de producto
                                                  y contraste funcional
  -----------------------------------------------------------------------

El logo actual se conserva sin redibujarlo, deformarlo, recolorearlo ni
sustituirlo. Respetar su proporción y zona de seguridad.

**Regla estética:** el oro debe sentirse como metal y reflejo, no como
un bloque amarillo. Usarlo en pequeñas dosis. La experiencia debe
respirar: grandes márgenes, pocos elementos simultáneos, jerarquía
tipográfica clara y animaciones lentas.

### Lectura del estado actual

Las capturas de referencia muestran una tienda clara y cálida:
navegación superior con logo y enlaces, título "Tienda holística",
descripción breve, filtros tipo píldora ("Todo", "Pulseras", "Cadenas"),
buscador, acceso al carrito y catálogo en tarjetas de varias columnas.
Las fichas presentan fotografía, nombre, precio MXN y botón "Agregar al
carrito". En el pie aparecen los mensajes "Hecho a mano", "Materiales
nobles" y "Envío con intención", además de contacto y newsletter.

La propuesta conserva esos contenidos y funciones, pero cambia la
jerarquía y el ritmo: menos apariencia de listado, más narrativa de
colección. No eliminar búsqueda, filtros, precio, disponibilidad,
carrito, información de envío ni accesibilidad.

### Objetivos de experiencia

1.  Crear una primera impresión inmersiva sin retrasar el acceso al
    catálogo.
2.  Dar protagonismo a cada pieza y a su materialidad.
3.  Hacer que descubrir, comparar y añadir productos sea sencillo y
    predecible.
4.  Comunicar artesanía, intención y procedencia sin afirmaciones no
    verificadas.
5.  Mantener una experiencia rápida, accesible y usable con teclado,
    touch y lectores de pantalla.

------------------------------------------------------------------------

# 1. HERO --- Umbral inmersivo de la tienda

## 1.1 Composición

Crear un hero de ancho completo dentro del contenedor principal, con
altura de referencia de `min(82svh, 820px)` en desktop y `68–76svh` en
móvil. El fondo crema continúa siendo la base visual; el movimiento se
concentra en una capa multimedia contenida.

**Composición desktop:** - Logo y navegación global existentes en la
parte superior. - Fondo multimedia a sangre dentro del hero, con bordes
suaves o máscara orgánica muy sutil. - Bloque editorial alineado a la
izquierda, en el tercio inferior o centro-izquierda. - Microtexto
superior: `OBJETOS CON INTENCIÓN · HECHOS A MANO`. - Título principal:
`Tienda holística`. - Bajada:
`Piezas para acompañar tus rituales cotidianos.` - CTA primario:
`Explorar piezas`. - CTA secundario discreto:
`Descubrir la colección`. - Indicador de continuidad: línea vertical
fina en oro y texto `DESLIZA PARA EXPLORAR`.

**No** colocar una tarjeta opaca detrás del título. Si la imagen
necesita contraste, aplicar un degradado de tinta muy leve y localizado,
no un overlay oscuro global.

## 1.2 Dirección visual del video MP4

**Opción preferida: video macro cinematográfico**, grabado o producido
específicamente para la marca: - Agua oscura y tranquila con reflejos
cálidos, humo translúcido o haces de luz atravesando una superficie
mineral. - Movimiento lento, orgánico y continuo; nada de partículas
genéricas de videojuego. - Destellos oro muy sutiles, como reflejos
reales sobre metal. - Sin texto incrustado, logotipos generados, cortes
rápidos ni sonido obligatorio. - Loop de 8--14 segundos, con inicio y
final visualmente compatibles. - Composición con zona de baja
complejidad detrás del título.

Archivos sugeridos: - Desktop: `store-hero-desktop.webm` y fallback
`store-hero-desktop.mp4`. - Mobile: `store-hero-mobile.webm` y fallback
`store-hero-mobile.mp4`. - Poster: `store-hero-poster.webp`.

Usar `<video autoplay muted loop playsinline preload="metadata">`. El
video debe estar silenciado por defecto; no iniciar audio
automáticamente. Mostrar el poster hasta que el primer frame esté listo.
Respetar `prefers-reduced-motion`: sustituir por poster estático.

**Alternativa 3D:** canvas WebGL con un campo reducido de partículas
doradas y profundidad atmosférica. Partículas lentas, baja densidad, sin
interacción obligatoria y sin competir con el texto. Implementar lazy
loading, límite de DPR y fallback automático a video/poster cuando WebGL
no esté disponible o el dispositivo esté bajo presión de rendimiento.

## 1.3 Tratamiento tipográfico del título

-   Serif editorial de alto contraste para `Tienda holística`; elegir
    una familia con licencia web adecuada y buena cobertura de
    caracteres en español.
-   Tamaño fluido: `clamp(3.25rem, 7vw, 7.5rem)`.
-   Peso regular; tracking ligeramente negativo; interlineado compacto.
-   Color `text-dk-tinta`.
-   La bajada usa sans serif neutra, tamaño de lectura cómodo y ancho
    máximo de 38--48 caracteres.
-   No usar mayúsculas sostenidas en el título principal.
-   Revelado inicial: opacidad + desplazamiento vertical de 12--18 px,
    duración 700--900 ms, easing suave. Una sola vez por carga; sin
    animación repetitiva.

Clases sugeridas:

``` css
.store-hero             /* wrapper, position:relative; isolation:isolate */
.store-hero__media      /* absolute inset:0; object-fit:cover */
.store-hero__veil       /* gradiente localizado y muy sutil */
.store-hero__content    /* ancho máximo, alineación editorial */
.store-hero__eyebrow    /* sans pequeña, tracking amplio */
.store-hero__title      /* serif fluida, text-dk-tinta */
.store-hero__subtitle   /* sans, contraste alto */
.store-hero__actions    /* CTA y enlace secundario */
.store-hero__scrollcue  /* indicador fino en oro */
```

Tokens utilitarios: `bg-dk-crema`, `text-dk-tinta`, `text-dk-oro`,
`border-dk-oro`.

## 1.4 Comportamiento

-   `Explorar piezas` desplaza al inicio del catálogo con scroll suave;
    no abre una ruta nueva.
-   El header puede pasar de transparente a crema con blur ligero al
    salir del hero. Mantener contraste y altura estable para evitar
    saltos de layout.
-   En móvil, reducir el hero y evitar que el video consuma datos sin
    necesidad: cargar poster primero y video solo cuando la política de
    datos y el navegador lo permitan.

------------------------------------------------------------------------

# 2. CATÁLOGO --- De cuadrícula a galería curada

## 2.1 Patrón principal: galería horizontal editorial

Usar un **rail horizontal de piezas destacadas** como patrón
protagonista, seguido de una sección de catálogo navegable y filtrable.
No convertir todo el inventario en un carrusel difícil de recorrer.

Estructura: 1. Encabezado editorial `Piezas para tu camino`. 2. Texto
breve que explique la selección sin claims esotéricos o terapéuticos no
demostrados. 3. Barra de filtros. 4. Rail horizontal de productos, con
tarjetas de gran formato. 5. Acceso visible `Ver todas las piezas` que
lleva a una vista de catálogo completa, ordenable y paginada o con carga
progresiva.

En desktop, el rail puede ocupar el ancho de viewport y mostrar 2.2--2.8
tarjetas según resolución. Cada tarjeta tiene una anchura aproximada de
`clamp(280px, 31vw, 440px)` y una altura visual generosa. Usar
`overflow-x:auto`, `scroll-snap-type:x mandatory` y controles de avance
accesibles. El scroll con rueda vertical debe seguir funcionando
normalmente; no secuestrar el scroll global para forzar desplazamiento
horizontal.

En móvil, convertir el rail en carrusel táctil con `scroll-snap`,
tarjetas de 78--88vw y una pista de progreso. Los gestos horizontales no
deben interferir con el scroll vertical.

## 2.2 Tarjeta de producto

La tarjeta deja de parecer una caja de e-commerce convencional: - Imagen
principal grande, preferentemente recorte macro y fondo crema/mineral. -
Superficie crema o blanca cálida, esquinas moderadas (no excesivamente
redondeadas). - Nombre en serif editorial; precio en sans pequeña. -
Etiqueta opcional y discreta: `Pieza única`, `Edición limitada` o
`Disponible`, solo si el dato es real. - Acción principal aparece como
botón visible en móvil y como acción enfatizada en hover/focus en
desktop. - El nombre y la imagen abren la ficha del producto. El botón
de agregar no debe disparar la navegación.

**No** esconder el precio, la disponibilidad ni la acción de compra
detrás del hover.

Clases:

``` css
.product-rail
.product-rail__track
.product-card
.product-card__media
.product-card__image
.product-card__meta
.product-card__name
.product-card__price
.product-card__availability
.product-card__add
.product-card__quickview
```

## 2.3 Filtros de colección

Mantener categorías equivalentes a las existentes: `Todo`, `Pulseras`,
`Cadenas` y añadir `Talismanes` solo si el inventario tiene esa
categoría. No cambiar el vocabulario comercial sin validarlo con el
catálogo real.

Tratamiento visual: **barra flotante tipo cristal mate**, no un panel
translúcido excesivo: - Fondo `rgba(248,245,240,.82)`. -
`backdrop-filter: blur(16px) saturate(110%)`. - Borde de 1 px con oro al
20--30% de opacidad. - Radio de píldora. - Estado activo: fondo
`bg-dk-tinta`, texto `text-dk-crema`; indicador oro fino. - Estados
inactivos: texto tinta, fondo transparente. - Foco de teclado claramente
visible.

Desktop: filtros a la izquierda; búsqueda y orden a la derecha. Móvil:
filtros en una fila desplazable, buscador debajo o en un botón que
expanda un campo; no comprimir todos los controles en una sola línea.

Búsqueda: - Placeholder: `Buscar una pieza…` - Buscar por nombre y SKU
si el backend lo permite. - Debounce de 250--350 ms. - Estado vacío
útil: `No encontramos piezas con esos términos` + acción
`Limpiar búsqueda`. - Conservar los filtros al volver desde una ficha,
si la navegación lo permite.

Clases:

``` css
.store-toolbar
.store-filters
.store-filter
.store-filter[aria-pressed="true"]
.store-search
.store-sort
```

## 2.4 Vista de catálogo completo

El rail editorial no reemplaza la capacidad de explorar todo el
inventario. La vista `Ver todas las piezas` usa una grilla adaptable: -
Desktop amplio: 3 columnas; 4 solo si las imágenes mantienen un tamaño
suficiente. - Tablet: 2 columnas. - Móvil: 2 columnas compactas o 1
columna si la legibilidad de las piezas lo requiere. - Mantener la misma
tarjeta, tipografía, acciones y estados del rail. - Filtros, búsqueda y
orden permanecen disponibles. - Carga progresiva con placeholders de
proporción fija para evitar CLS.

## 2.5 Pedestal 3D: uso selectivo

No renderizar cada producto como un objeto WebGL independiente. Reservar
el pedestal 3D para una pieza destacada, una campaña o una ficha
individual.

En la sección destacada: - Pieza sobre pedestal mineral mate, con luz
lateral cálida. - Rotación lenta de 8--15 grados o interacción
drag-to-rotate limitada. - Control visible `Girar pieza` y alternativa
de imágenes estáticas. - Sin rotación automática agresiva; pausar cuando
la tarjeta no esté visible. - En caso de ausencia de modelo 3D, usar
secuencia fotográfica o video de giro real.

------------------------------------------------------------------------

# 3. MICROINTERACCIONES --- Materialidad y respuesta táctil

## 3.1 Hover y focus de producto

Al pasar el cursor sobre una tarjeta: 1. La imagen escala de `1` a
`1.025` en 450--600 ms. 2. Un reflejo diagonal muy sutil atraviesa la
superficie una sola vez; evitar destellos estroboscópicos. 3. La sombra
se amplía ligeramente y el borde oro aparece con opacidad baja. 4. El
CTA `Agregar al carrito` sube 6--10 px o se revela con fade. 5. El
cursor no cambia a un efecto personalizado que perjudique la
accesibilidad.

En dispositivos sin hover, la acción debe estar siempre visible. En
teclado, `:focus-visible` reproduce el énfasis sin depender del mouse.

Ejemplo:

``` css
.product-card__image {
  transition: transform 550ms cubic-bezier(.2,.7,.2,1);
}
.product-card:hover .product-card__image {
  transform: scale(1.025);
}
.product-card__add {
  transition: transform 300ms ease, opacity 300ms ease;
}
.product-card:focus-within .product-card__add,
.product-card:hover .product-card__add {
  transform: translateY(0);
  opacity: 1;
}
@media (hover: none) {
  .product-card__add { opacity: 1; transform: none; }
}
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { scroll-behavior: auto !important; transition-duration: .01ms !important; }
}
```

## 3.2 Agregar al carrito

Al pulsar agregar: - El botón cambia a `Agregado` durante un intervalo
breve, con confirmación textual accesible. - El contador del carrito se
actualiza sin recargar la página. - Mostrar un toast sobrio:
`La pieza se añadió a tu bolsa`. - No abrir el drawer automáticamente en
cada adición; ofrecer `Ver bolsa` en el toast. Si el usuario pulsa,
abrir el panel lateral. - Deshabilitar temporalmente el botón durante la
petición para evitar duplicados. - Si falla, conservar el estado y
ofrecer reintento con mensaje claro.

## 3.3 Sonido

El sonido es **opcional y nunca automático**. En una marca de bienestar,
la experiencia silenciosa debe ser la predeterminada. - Si se incorpora,
incluir control `Sonido` explícito y persistir la preferencia solo con
consentimiento adecuado. - Sonidos cortos, discretos y de volumen bajo;
sin sonidos de caja registradora. - Respetar `prefers-reduced-motion` y
las preferencias de audio del navegador. - La confirmación visual y
háptica (cuando esté disponible) debe bastar sin audio.

------------------------------------------------------------------------

# 4. FICHA DE PRODUCTO --- Un ritual editorial por pieza

## 4.1 Above the fold

Diseño de dos columnas en desktop: - Izquierda (55--60%): galería visual
con imagen principal, video 360 o visor 3D. - Derecha (40--45%):
breadcrumb, categoría, nombre, precio MXN, descripción breve, variantes
reales, disponibilidad y CTA `Agregar al carrito`. - En móvil: galería
primero, información inmediatamente después; CTA fijo inferior solo
cuando no tape contenido ni controles.

La ficha debe comunicar con claridad: - Qué es la pieza. - Materiales y
dimensiones, únicamente cuando estén confirmados. - Variantes y
disponibilidad. - Precio total y condiciones relevantes. - Cuidados,
empaque y envío. - Fotografías reales del producto.

## 4.2 Video 360 / modelo 3D

Preferencia: video de giro real de 6--10 segundos, 24--30 fps, loop
suave, encuadre constante y fondo neutro. Ofrecer controles de pausa y
reproducción si el movimiento no es decorativo. Para un visor
interactivo, usar modelo glTF/GLB optimizado con `model-viewer` o
solución equivalente: - Arrastrar para girar. - Zoom limitado y
controlado. - Botón `Restablecer vista`. - No iniciar el 3D hasta que el
usuario llegue a la zona o lo active. - Fallback a galería de imágenes
en equipos incompatibles.

El video no debe fingir que la pieza es interactiva. Si no existe modelo
real, presentar el video como `Vista 360°` o `Giro de la pieza`, no como
visor 3D.

## 4.3 Scroll-telling

Debajo del bloque de compra, organizar el relato en módulos
verticales: 1. **La pieza:** descripción concreta y tono poético breve.
2. **Materialidad:** materiales, piedras, metales y acabados
verificados. 3. **Hecha a mano:** proceso o taller, solo con información
confirmada. 4. **Cómo acompañarla:** ideas de uso y cuidado, sin
prometer beneficios médicos o resultados energéticos. 5. **Envío y
presentación:** empaque, tiempos y políticas reales. 6. **Piezas
relacionadas:** productos de la misma colección.

Revelado al entrar en viewport: - Opacidad de 0 a 1 y desplazamiento
máximo de 16 px. - Duración 500--700 ms. - Secuencia escalonada solo
para grupos pequeños. - No fijar bloques durante largos tramos ni
bloquear el scroll. - Con movimiento reducido, mostrar todo el contenido
sin animación.

## 4.4 Tipografía y jerarquía

-   Nombre del producto: serif editorial, `clamp(2.4rem, 4vw, 4.8rem)`.
-   Precio y datos: sans clara, con numerales legibles.
-   Subtítulos de módulos: serif de tamaño medio.
-   Descripciones: ancho máximo 58--68 caracteres por línea.
-   Usar `text-dk-tinta`; oro reservado a etiquetas, divisores e
    iconografía.

Clases:

``` css
.product-detail
.product-detail__gallery
.product-detail__viewer
.product-detail__summary
.product-detail__title
.product-detail__price
.product-detail__options
.product-detail__purchase
.product-story
.product-story__chapter
.product-story__media
.product-story__copy
.product-related
```

------------------------------------------------------------------------

# 5. CARRITO --- Drawer lateral de cristal cálido

## 5.1 Apertura y composición

El carrito se abre como drawer desde la derecha en desktop: - Ancho
`min(460px, 92vw)`. - Fondo crema con transparencia baja;
`backdrop-filter: blur(18px)`. - Overlay detrás en tinta al 30--40%. -
Borde izquierdo fino oro al 25%. - Cabecera: `Tu bolsa` + contador +
botón cerrar. - Lista de artículos con miniatura, nombre, variante,
precio, selector de cantidad y eliminar. - Subtotal y nota de envío
real. - CTA principal `Continuar al checkout`. - Enlace secundario
`Seguir explorando`.

En móvil, usar drawer de ancho completo o bottom sheet de altura casi
completa; el patrón elegido debe conservar botón cerrar y área de
interacción cómoda.

## 5.2 Comportamiento funcional

-   Abrir desde el icono de bolsa y desde `Ver bolsa`.
-   Cerrar con botón, `Escape` y click en overlay.
-   Mantener el foco dentro del drawer mientras esté abierto; devolverlo
    al disparador al cerrar.
-   Bloquear scroll del documento detrás del panel.
-   Actualizar cantidades y subtotal en tiempo real.
-   Persistir el carrito según la arquitectura de comercio existente;
    validar stock y precio en servidor antes de checkout.
-   Estados: vacío, cargando, con artículos, error de actualización y
    producto sin disponibilidad.

**Carrito vacío:** imagen o composición abstracta pequeña, texto
`Tu bolsa está esperando una pieza especial` y CTA `Explorar la tienda`.

Clases:

``` css
.cart-overlay
.cart-drawer
.cart-drawer__header
.cart-drawer__items
.cart-line
.cart-line__quantity
.cart-drawer__summary
.cart-drawer__checkout
```

## 5.3 Glassmorphism controlado

No usar vidrio transparente sobre texto de bajo contraste. El panel debe
mantener una superficie suficientemente opaca para lectura y contraste.
El blur es un detalle ambiental, no el mecanismo que define la
legibilidad.

------------------------------------------------------------------------

# 6. CHECKOUT --- Continuidad, claridad y confianza

El checkout debe ser más sobrio que la tienda. La inmersión cede el
protagonismo a la conversión y a la confianza.

-   Mantener logo actual y paleta.
-   Fondo `bg-dk-crema`; contenedores limpios; texto `text-dk-tinta`.
-   Layout de una columna en móvil y dos columnas en desktop: formulario
    / resumen de pedido.
-   Pasos explícitos: contacto, envío, pago y confirmación, según el
    proveedor real.
-   Mostrar precio, envío, impuestos y total antes de confirmar.
-   Validación inline, mensajes concretos y conservación de datos ante
    errores.
-   No introducir animaciones de fondo, audio ni efectos 3D durante el
    pago.
-   No rediseñar ni sustituir el flujo seguro del proveedor de pagos sin
    validar requisitos técnicos y de cumplimiento.
-   Mostrar políticas de envío, cambios y privacidad en puntos
    relevantes.

Clases:

``` css
.checkout
.checkout__steps
.checkout__form
.checkout__field
.checkout__summary
.checkout__total
.checkout__submit
.checkout__trust
```

------------------------------------------------------------------------

# 7. RESPONSIVE, ACCESIBILIDAD Y RENDIMIENTO

## 7.1 Breakpoints de referencia

Ajustar a los breakpoints reales del proyecto; estos valores son una
guía de diseño:

  -----------------------------------------------------------------------
  Rango                               Comportamiento
  ----------------------------------- -----------------------------------
  `>= 1200px`                         Hero amplio, rail de 2.2--2.8
                                      tarjetas, ficha en dos columnas

  `768–1199px`                        Hero medio, rail de 1.6--2
                                      tarjetas, ficha con columnas más
                                      equilibradas

  `< 768px`                           Hero compacto, carrusel táctil,
                                      ficha apilada, filtros desplazables

  `<= 380px`                          Controles apilados, tipografía
                                      fluida y botones de ancho completo
                                      cuando haga falta
  -----------------------------------------------------------------------

## 7.2 Sustituciones en móvil

-   Canvas 3D pesado → video MP4/WebM comprimido o poster estático.
-   Drag 3D → galería táctil o video de giro.
-   Scroll horizontal con controles de mouse → carrusel táctil con
    `scroll-snap`.
-   Filtros flotantes anchos → fila desplazable y buscador expandible.
-   Drawer estrecho → panel de ancho completo o bottom sheet.
-   Hover → acciones visibles y estados `:active` / `:focus-visible`.

No asumir que todos los móviles son lentos ni que todos los desktop son
potentes: adaptar por capacidades, conexión y preferencias del usuario.

## 7.3 Presupuesto de rendimiento

Objetivos de implementación: - LCP: objetivo ≤ 2.5 s en condiciones de
laboratorio representativas. - INP: objetivo ≤ 200 ms. - CLS: objetivo ≤
0.1. - Hero poster optimizado y dimensiones explícitas. - Cargar videos
y 3D bajo demanda; no descargar todos los medios del catálogo al
inicio. - Imágenes AVIF/WebP con `srcset`, `sizes`, `width` y
`height`. - Lazy loading para imágenes fuera del primer viewport. -
Precargar solo la fuente crítica y el recurso visual estrictamente
necesario. - Limitar animaciones a `transform` y `opacity` cuando sea
posible. - Canvas con `devicePixelRatio` limitado (por ejemplo, máximo
1.5--2 según medición), pausa al salir de viewport y fallback por
`prefers-reduced-motion`. - Evitar librerías 3D si el efecto se puede
resolver con video o fotografía.

## 7.4 Accesibilidad

-   Contraste de texto y controles conforme a WCAG 2.2 AA.
-   Navegación completa por teclado.
-   Foco visible, orden de tabulación lógico y foco gestionado en
    drawer/modal.
-   Botones con nombres accesibles; imágenes con alt descriptivo y no
    redundante.
-   No transmitir información solo mediante color o movimiento.
-   `aria-live="polite"` para confirmaciones del carrito.
-   `prefers-reduced-motion` para todas las transiciones y efectos no
    esenciales.
-   Objetivos táctiles de al menos 44 × 44 px como referencia.
-   El contenido esencial debe existir en HTML; no renderizar texto
    dentro de canvas.

------------------------------------------------------------------------

# 8. SISTEMA DE DISEÑO Y CLASES CSS

## 8.1 Tokens

``` css
:root {
  --dk-crema: #F8F5F0;
  --dk-oro: #C59B5F;
  --dk-tinta: #2C221E;
  --dk-blanco: #FFFFFF;

  --dk-font-display: "SerifEditorial", Georgia, serif;
  --dk-font-body: "SansEditorial", Arial, sans-serif;

  --dk-content-max: 1440px;
  --dk-page-gutter: clamp(20px, 5vw, 88px);

  --dk-radius-card: 18px;
  --dk-radius-control: 999px;

  --dk-shadow-soft: 0 18px 48px rgba(44, 34, 30, .08);
  --dk-border-gold: rgba(197, 155, 95, .28);
}
```

Si Tailwind está instalado, extender el tema:

``` js
// tailwind.config.js — integrar en la configuración existente
theme: {
  extend: {
    colors: {
      "dk-crema": "#F8F5F0",
      "dk-oro": "#C59B5F",
      "dk-tinta": "#2C221E",
      "dk-blanco": "#FFFFFF",
    },
    fontFamily: {
      display: ["SerifEditorial", "Georgia", "serif"],
      body: ["SansEditorial", "Arial", "sans-serif"],
    },
  },
}
```

Clases de uso esperadas: `bg-dk-crema`, `bg-dk-tinta`, `text-dk-tinta`,
`text-dk-oro`, `border-dk-oro`, `font-display`, `font-body`.

## 8.2 Ritmo y espaciado

-   Contenedor: `max-width: var(--dk-content-max)` y gutters fluidos.
-   Secciones: padding vertical de `clamp(72px, 10vw, 160px)`.
-   Divisores: 1 px en tinta al 8% u oro al 20%.
-   Tarjetas: sombra difusa y borde casi imperceptible.
-   Evitar sombras negras duras, gradientes saturados y exceso de radios
    tipo app.

------------------------------------------------------------------------

# 9. ARQUITECTURA DE COMPONENTES Y ESTADOS

Propuesta agnóstica al framework; adaptar nombres a la arquitectura
actual sin duplicar lógica de negocio:

``` text
StorePage
├── StoreHeader                  # reutilizar header global
├── StoreHero
│   ├── HeroMedia                # video / poster / canvas fallback
│   └── HeroContent
├── StoreCatalog
│   ├── StoreToolbar
│   │   ├── CategoryFilters
│   │   ├── ProductSearch
│   │   └── ProductSort
│   ├── FeaturedProductRail
│   │   └── ProductCard
│   └── AllProductsGrid
├── StoreValues                  # Hecho a mano / Materiales nobles / Envío...
├── StoreFooter                  # reutilizar footer global
├── CartDrawer                   # estado global compartido
└── ProductQuickFeedback         # toast accesible
```

Ruta de ficha:

``` text
ProductPage
├── StoreHeader
├── ProductBreadcrumbs
├── ProductHero
│   ├── ProductMediaGallery
│   └── ProductPurchasePanel
├── ProductStory
├── ProductDetails
├── ProductCareAndShipping
├── RelatedProducts
├── CartDrawer
└── StoreFooter
```

Estados mínimos a implementar: - Catálogo: `loading`, `success`,
`empty`, `error`. - Filtro: `all`, categoría seleccionada y combinación
con búsqueda. - Producto: `available`, `low-stock` si existe ese dato,
`sold-out`. - Agregar: `idle`, `pending`, `added`, `error`. - Carrito:
`closed`, `open`, `empty`, `populated`, `updating`, `error`. - Medios:
`poster`, `loading`, `playing`, `fallback`.

La fuente de verdad para precio, stock, variantes y subtotal debe ser el
backend o proveedor de comercio; nunca confiar en el estado visual del
cliente para confirmar una compra.

------------------------------------------------------------------------

# 10. CRITERIOS DE ACEPTACIÓN

La implementación se considera lista cuando:

-   [ ] La paleta `#F8F5F0`, `#C59B5F` y `#2C221E` se mantiene sin
    desviaciones.
-   [ ] El logo actual se conserva sin alteraciones.
-   [ ] El hero tiene poster inmediato, video optimizado y fallback
    accesible.
-   [ ] "Tienda holística" mantiene jerarquía editorial y legibilidad
    sobre el fondo.
-   [ ] Se puede descubrir el catálogo completo sin quedar atrapado en
    un rail horizontal.
-   [ ] Los filtros actuales siguen funcionando y muestran claramente el
    estado activo.
-   [ ] Cada tarjeta permite abrir la ficha y agregar al carrito sin
    conflictos de interacción.
-   [ ] Hover no es requisito para acceder a precio o CTA.
-   [ ] La ficha incluye galería/video real, detalles confirmados y
    compra visible.
-   [ ] El drawer funciona con teclado, foco gestionado y estados de
    carrito completos.
-   [ ] El checkout comunica el total y conserva un flujo de pago
    seguro.
-   [ ] Móvil tiene carrusel táctil, controles cómodos y medios
    alternativos al 3D pesado.
-   [ ] `prefers-reduced-motion` elimina movimiento no esencial.
-   [ ] Se verifican Core Web Vitals y accesibilidad antes de publicar.
-   [ ] Se prueban estados de error, inventario agotado, carrito vacío y
    fallos de red.

------------------------------------------------------------------------

# 11. ORDEN DE IMPLEMENTACIÓN RECOMENDADO

**Fase 1 --- Fundamentos y conversión** 1. Crear tokens, tipografías y
componentes base. 2. Reestructurar toolbar, tarjetas y catálogo
completo. 3. Implementar drawer de carrito accesible y feedback de
agregar. 4. Validar responsive y checkout existente.

**Fase 2 --- Dirección editorial** 1. Implementar hero con poster y
video optimizado. 2. Crear rail horizontal de destacados. 3. Construir
plantilla de ficha con scroll-telling. 4. Producir fotografía y clips de
producto consistentes.

**Fase 3 --- Inmersión avanzada** 1. Añadir un único pedestal 3D para
pieza destacada. 2. Medir impacto en LCP, INP, consumo de memoria y
conversión. 3. Expandir 3D solo si aporta valor medible frente a video.
4. Realizar pruebas A/B de hero, CTA y presentación de producto.

**Regla de decisión:** primero debe sentirse premium; después debe
moverse. Si un efecto complica la compra, ralentiza la página o distrae
de la pieza, se elimina.

------------------------------------------------------------------------

## Resultado esperado

`/tienda` deja de ser únicamente una cuadrícula de productos y se
convierte en una galería digital de objetos con intención: un umbral
audiovisual sereno, una selección horizontal que invita a descubrir,
fichas que cuentan la materialidad de cada pieza y un proceso de compra
silencioso, claro y confiable.

La innovación 2027 no consiste en añadir efectos por añadirlos: consiste
en usar movimiento, profundidad y tecnología con contención, para que la
pieza ---y no la interfaz--- sea siempre la protagonista.
