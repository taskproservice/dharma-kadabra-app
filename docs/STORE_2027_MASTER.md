# STORE_2027_MASTER
**Dharma Kadabra · `/tienda` · Documento de dirección de arte y ejecución para Arena**

---

## 0. Antes de tocar código

**Base del documento:** la captura de `/tienda` del 12-dic-2026. No se revisó el repositorio. Se asume **React + Next.js (App Router) + Tailwind**; si algo difiere, se adapta la sintaxis, no el diseño.

**Reglas que no se rompen**
1. Colores de marca: `#F8F5F0`, `#C59B5F`, `#2C221E`. Los demás tonos son transparencias o mezclas de estos.
2. Playfair Display para títulos, Inter para texto.
3. **La sección de Runas no se modifica:** ni su JSX, ni sus estilos, ni sus props. Solo se monta dentro del nuevo contexto (§5). No aparece en la captura, así que Arena debe localizar el componente real antes de empezar.
4. Se conservan la navegación flotante, filtros, buscador, orden, bolsa, aviso de catálogo, pilares y footer. No se cambia la lógica del carrito.

**Por verificar en el repo**
- La tienda actual filtra **Pulseras** y **Cadenas**. El banner dice "Collares": la etiqueta es *Collares* y el filtro que activa es `cadenas`.
- **Tarot** y **Limpieza Energética** no aparecen en el menú actual. Sus botones apuntan a `/agenda`; confirmar la ruta y que ambos servicios se puedan reservar.

---

## 1. Concepto visual: "La mesa del ritual"

> La tienda deja de ser un estante y se vuelve una mesa preparada al amanecer. La luz entra de lado. Nada grita. Cada pieza espera su turno, como si alguien la hubiera colocado ahí pensando en ti. Desplazarse no es navegar: es caminar despacio alrededor de la mesa.

| Principio | Traducción concreta |
|---|---|
| **Silencio** | Mucho crema. Un solo mensaje por pantalla. |
| **Materia** | La fotografía manda: madera, piedra, lino, luz cálida. |
| **Filo de oro** | El oro es línea, punto y progreso. Casi nunca relleno. |
| **Lentitud** | Transiciones de 500 a 900 ms con `cubic-bezier(.22,1,.36,1)`. |
| **Luz, no noche** | Velos crema sobre las fotos. Sin fondos oscuros ni índigo. |

**Contraste:** el oro `#C59B5F` sobre crema no alcanza legibilidad para texto pequeño (cerca de 2.3:1). Todo texto va en tinta; el oro queda para filetes, íconos decorativos y el fondo de botones con texto tinta.

**Ritmo de la página**

```
1. Hero ritual        (full-bleed, sticky horizontal, 5 escenas)
2. La colección       (filtros + rejilla editorial)
3. Umbral             (respiro antes de las Runas)
4. Runas              (APROBADA, intacta)
5. Pilares + Footer   (existentes)
```

---

## 2. Arquitectura del Hero

### 2.1 La mecánica

```
<section h=500svh>              ← presta "distancia" de scroll
  <div sticky top=0 h=100svh>   ← la cámara: se queda quieta
    <div flex>                  ← la cinta: se mueve con translate3d en X
      [Runas][Pulseras][Collares][Tarot][Limpieza]
```

- `progreso = -section.top / (section.height - viewport.height)`, limitado a 0–1.
- `posición = progreso × 4` (índice decimal de la escena).
- **Pausa cinematográfica:** en el 20 % inicial y el 20 % final de cada tramo la cinta no se mueve; en el 60 % central viaja con *smoothstep*. Cada escena "posa" antes de irse.
- **Inercia:** la posición visible persigue a la real (`lerp 0.12`). No se secuestra el scroll: la rueda, el dedo y la barra siguen siendo nativos.
- **Paralaje:** la foto se desplaza en sentido contrario (±6 %) con `scale(1.14)` para no mostrar bordes.
- **Texto:** se desvanece y baja 24 px según la distancia de su escena al centro.

**Tres trampas que rompen `sticky`**
1. Un ancestro con `overflow: hidden | auto | scroll`. Usar `overflow-x: clip`.
2. Montar el hero dentro de un contenedor con `max-width` o padding. Va como hijo directo de `<main>`, sin márgenes: eso lo hace *full-bleed*.
3. Usar `100vw` para la cinta (con barra de scroll genera desborde). Aquí todo se mide en `%` del contenedor.

### 2.2 Dirección de fotografía

Carpeta: `/public/img/hero/`. Escritorio **2880×1800**, móvil **1080×1920** (sufijo `-m`), AVIF o WebP, máximo 350 KB por archivo de escritorio. El sujeto va a la **derecha** en escritorio y **arriba** en móvil, porque el texto ocupa la zona contraria.

| # | Archivo | Toma | Titular propuesto | Botón → destino |
|---|---|---|---|---|
| 1 | `runas` | Runas sobre lino crudo, luz rasante | El lenguaje de la piedra | Consultar las runas → `#runas` |
| 2 | `pulseras` | Pulsera de Ojo de Tigre en madera (ya existe en catálogo; pedir original en alta) | Intención en la muñeca | Ver pulseras → `#coleccion` |
| 3 | `collares` | Collar sobre piedra de río o en cuello, sin rostro protagonista | Cerca del corazón | Ver collares → `#coleccion` |
| 4 | `tarot` | Manos y cartas sobre mesa clara | Preguntar con calma | Agendar lectura → `/agenda` |
| 5 | `limpieza` | Salvia o copal, humo visible contra pared crema | Soltar para volver | Agendar limpieza → `/agenda` |

Los titulares son propuesta: validarlos antes de publicar. Si falta alguna foto, no usar stock genérico; producirla con la misma luz que el catálogo. Una foto de catálogo estirada a pantalla completa se verá borrosa.

### 2.3 Datos

**Archivo:** `components/tienda/escenas.ts`

```ts
export type Escena = {
  id: 'runas' | 'pulseras' | 'collares' | 'tarot' | 'limpieza';
  etiqueta: string;
  titulo: string;
  cta: string;
  href: string;
  filtro?: 'pulseras' | 'cadenas';
  alt: string;
};

export const ESCENAS: Escena[] = [
  { id: 'runas', etiqueta: 'Runas', titulo: 'El lenguaje de la piedra', cta: 'Consultar las runas', href: '#runas', alt: 'Runas talladas sobre lino' },
  { id: 'pulseras', etiqueta: 'Pulseras', titulo: 'Intención en la muñeca', cta: 'Ver pulseras', href: '#coleccion', filtro: 'pulseras', alt: 'Pulsera de Ojo de Tigre sobre madera' },
  { id: 'collares', etiqueta: 'Collares', titulo: 'Cerca del corazón', cta: 'Ver collares', href: '#coleccion', filtro: 'cadenas', alt: 'Collar de piedra natural' },
  { id: 'tarot', etiqueta: 'Lecturas de Tarot', titulo: 'Preguntar con calma', cta: 'Agendar lectura', href: '/agenda', alt: 'Cartas de tarot sobre una mesa clara' },
  { id: 'limpieza', etiqueta: 'Limpieza Energética', titulo: 'Soltar para volver', cta: 'Agendar limpieza', href: '/agenda', alt: 'Humo de salvia en luz cálida' },
];
```

### 2.4 El motor

**Archivo:** `components/tienda/useScrollHorizontal.ts`

```ts
'use client';
import { useCallback, useEffect, useRef, useState } from 'react';

const PAUSA = 0.2;
const limitar = (v: number) => Math.min(1, Math.max(0, v));

export function useScrollHorizontal(total: number) {
  const seccion = useRef<HTMLElement>(null);
  const camara = useRef<HTMLDivElement>(null);
  const cinta = useRef<HTMLDivElement>(null);
  const [activa, setActiva] = useState(0);

  useEffect(() => {
    const s = seccion.current, c = camara.current, t = cinta.current;
    if (!s || !c || !t) return;

    const escenas = Array.from(t.children) as HTMLElement[];
    const reducido = window.matchMedia('(prefers-reduced-motion: reduce)');
    let actual = 0, meta = 0, raf = 0;

    const leerMeta = () => {
      const recorrido = s.offsetHeight - c.offsetHeight;
      const p = recorrido > 0 ? limitar(-s.getBoundingClientRect().top / recorrido) : 0;
      const pos = p * (total - 1);
      const i = Math.floor(pos);
      const f = limitar((pos - i - PAUSA) / (1 - PAUSA * 2));
      meta = i + f * f * (3 - 2 * f); // smoothstep
    };

    const pintar = () => {
      t.style.transform = `translate3d(${-actual * 100}%,0,0)`;
      escenas.forEach((el, i) => {
        const d = i - actual;
        el.style.setProperty('--d', String(Math.max(-1, Math.min(1, d))));
        el.style.setProperty('--foco', String(limitar(1 - Math.abs(d) * 1.6)));
      });
      s.style.setProperty('--avance', String(actual / (total - 1)));
      setActiva(Math.round(actual));
    };

    const limpiar = () => {
      t.style.transform = '';
      escenas.forEach((el) => {
        el.style.removeProperty('--d');
        el.style.removeProperty('--foco');
      });
    };

    const tick = () => {
      actual += (meta - actual) * 0.12;
      if (Math.abs(meta - actual) < 0.001) actual = meta;
      pintar();
      raf = actual === meta ? 0 : requestAnimationFrame(tick);
    };

    const alMover = () => {
      if (reducido.matches) { limpiar(); return; }
      leerMeta();
      if (!raf) raf = requestAnimationFrame(tick);
    };

    if (!reducido.matches) { leerMeta(); actual = meta; pintar(); }

    window.addEventListener('scroll', alMover, { passive: true });
    window.addEventListener('resize', alMover);
    reducido.addEventListener('change', alMover);
    return () => {
      window.removeEventListener('scroll', alMover);
      window.removeEventListener('resize', alMover);
      reducido.removeEventListener('change', alMover);
      cancelAnimationFrame(raf);
    };
  }, [total]);

  const irA = useCallback((i: number) => {
    const s = seccion.current, c = camara.current;
    if (!s || !c) return;
    const inicio = s.getBoundingClientRect().top + window.scrollY;
    const recorrido = s.offsetHeight - c.offsetHeight;
    window.scrollTo({ top: inicio + (i / (total - 1)) * recorrido, behavior: 'smooth' });
  }, [total]);

  return { seccion, camara, cinta, activa, irA };
}
```

### 2.5 El componente

**Archivo:** `components/tienda/HeroRitual.tsx`

```tsx
'use client';
import { ESCENAS, type Escena } from './escenas';
import { useScrollHorizontal } from './useScrollHorizontal';

export function HeroRitual({ onFiltrar }: { onFiltrar?: (f: NonNullable<Escena['filtro']>) => void }) {
  const { seccion, camara, cinta, activa, irA } = useScrollHorizontal(ESCENAS.length);

  return (
    <section ref={seccion} aria-label="Rituales de Dharma Kadabra"
      className="relative bg-dk-crema motion-safe:h-[420svh] motion-safe:md:h-[500svh]">
      <h1 className="sr-only">Tienda holística</h1>

      <div ref={camara} className="sticky top-0 h-[100svh] overflow-clip motion-reduce:static motion-reduce:h-auto">
        <div ref={cinta} className="flex h-full w-full will-change-transform motion-reduce:h-auto motion-reduce:flex-col">
          {ESCENAS.map((e, i) => (
            <article key={e.id}
              className="relative h-full w-full shrink-0 overflow-clip motion-reduce:h-[100svh]"
              onFocus={(ev) => { if (ev.target.matches(':focus-visible')) irA(i); }}>
              <picture>
                <source media="(max-width: 767px)" srcSet={`/img/hero/${e.id}-m.webp`} />
                <img src={`/img/hero/${e.id}.webp`} alt={e.alt}
                  loading={i < 2 ? 'eager' : 'lazy'} fetchPriority={i === 0 ? 'high' : 'auto'}
                  className="dk-paralaje absolute inset-0 h-full w-full object-cover" />
              </picture>
              <div aria-hidden className="dk-velo absolute inset-0" />

              <div className="dk-texto absolute inset-x-6 bottom-28 md:inset-x-auto md:bottom-auto md:left-[8vw] md:top-1/2 md:max-w-[36rem] md:-translate-y-1/2">
                <p className="mb-5 flex items-center gap-3 font-sans text-[11px] uppercase tracking-[0.32em] text-dk-tinta">
                  <span className="h-px w-10 bg-dk-oro" />
                  {String(i + 1).padStart(2, '0')} · {e.etiqueta}
                </p>
                <h2 className="font-serif text-[clamp(2.75rem,6.5vw,6rem)] leading-[0.98] tracking-tight text-dk-tinta">
                  {e.titulo}
                </h2>
                <a href={e.href} onClick={() => e.filtro && onFiltrar?.(e.filtro)}
                  className="dk-enlace mt-8 inline-block py-3 font-sans text-xs uppercase tracking-[0.24em] text-dk-tinta">
                  {e.cta}
                </a>
              </div>
            </article>
          ))}
        </div>

        <nav aria-label="Escenas" className="absolute inset-x-6 bottom-6 md:inset-x-[8vw] motion-reduce:hidden">
          <div className="h-px bg-dk-tinta/15">
            <div className="h-px origin-left bg-dk-oro [transform:scaleX(var(--avance,0))]" />
          </div>
          <ol className="mt-3 flex justify-between">
            {ESCENAS.map((e, i) => (
              <li key={e.id}>
                <button type="button" onClick={() => irA(i)} aria-label={e.etiqueta}
                  aria-current={activa === i ? 'step' : undefined}
                  className="min-h-11 min-w-11 font-sans text-[10px] uppercase tracking-[0.22em] text-dk-tinta/60 transition-colors aria-[current=step]:text-dk-tinta">
                  <span className="md:hidden">{String(i + 1).padStart(2, '0')}</span>
                  <span className="hidden md:inline">{e.etiqueta}</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </section>
  );
}
```

---

## 3. Diseño de tarjetas

### 3.1 Especificaciones

| Elemento | Móvil (<768) | Tablet (768–1023) | Escritorio (≥1024) |
|---|---|---|---|
| Columnas | 2 | 3 | 12 (composición asimétrica) |
| Ancho de tarjeta | ~160–175 px | ~220–300 px | ~265 px (normal), ~360 px (protagonista) |
| Proporción | 4:5 | 4:5 | alterna 4:5 y 1:1 |
| Separación | 12 px × 40 px | 24 px × 56 px | 24 px × 80 px |
| Nombre | Playfair 15/20 | Playfair 17/22 | Playfair 18/24 |
| Categoría | Inter 10 px, mayúsculas, `0.24em` | igual | igual |
| Precio | Inter 13 px, `tabular-nums` | igual | igual |

- **Sin caja:** fuera borde, sombra y fondo blanco. La foto (radio 2 px) y el texto flotan sobre el crema.
- **Sin etiqueta "Disponible":** solo se marca la excepción, "Agotado".
- **Composición:** ciclo de 6 piezas en dos filas, con columnas vacías y desfases verticales. Se usa `grid`, no `columns`, para que el orden de lectura y el orden del selector se respeten.

### 3.2 Estados

| Estado | Comportamiento |
|---|---|
| Reposo | Foto quieta, texto debajo. |
| Hover | Foto `scale(1.045)` en 900 ms. Aparece "Agregar a la bolsa" con línea inferior que se dibuja de izquierda a derecha. |
| Foco por teclado | Igual que hover, más contorno oro de 2 px. |
| Táctil | No hay hover: botón **+** de 44×44 px siempre visible sobre la foto. |
| Agregado | El texto cambia a "En tu bolsa ✓" por 1.6 s y se anuncia con `aria-live`. |
| Agotado | Foto al 60 % de opacidad, sin botón. |

### 3.3 Componente

**Archivo:** `components/tienda/TarjetaPieza.tsx`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';

export type Pieza = {
  id: string; nombre: string; categoria: string; precio: number;
  imagen: string; href?: string; agotado?: boolean;
};

export function TarjetaPieza({ pieza, onAgregar, formato = 'aspect-[4/5]' }:
  { pieza: Pieza; onAgregar: (p: Pieza) => void; formato?: string }) {
  const [hecho, setHecho] = useState(false);
  const reloj = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(reloj.current), []);

  const agregar = () => {
    onAgregar(pieza);
    setHecho(true);
    clearTimeout(reloj.current);
    reloj.current = setTimeout(() => setHecho(false), 1600);
  };

  const foto = (
    <img src={pieza.imagen} alt={pieza.nombre} loading="lazy"
      className={`h-full w-full object-cover transition-transform duration-[900ms] ease-dk group-hover:scale-[1.045] motion-reduce:transition-none ${pieza.agotado ? 'opacity-60' : ''}`} />
  );

  return (
    <article className="group relative">
      <div className={`relative overflow-hidden rounded-[2px] ${formato}`}>
        {pieza.href ? <a href={pieza.href} className="block h-full">{foto}</a> : foto}
        {pieza.agotado ? (
          <span className="absolute left-3 top-3 bg-dk-crema/90 px-2 py-1 font-sans text-[10px] uppercase tracking-[0.2em] text-dk-tinta">Agotado</span>
        ) : (
          <button type="button" onClick={agregar} aria-label={`Agregar ${pieza.nombre} a la bolsa`}
            className="absolute bottom-2 right-2 grid h-11 w-11 place-items-center rounded-full bg-dk-crema/90 text-xl text-dk-tinta [@media(hover:hover)]:hidden">
            {hecho ? '✓' : '+'}
          </button>
        )}
      </div>

      <div className="pt-3">
        <p className="font-sans text-[10px] uppercase tracking-[0.24em] text-dk-tinta/70">{pieza.categoria}</p>
        <h3 className="mt-1 font-serif text-[15px] leading-5 text-dk-tinta md:text-[17px] md:leading-[22px] lg:text-lg lg:leading-6">{pieza.nombre}</h3>
        <p className="mt-1 font-sans text-[13px] tabular-nums text-dk-tinta/80">MXN {pieza.precio.toLocaleString('es-MX')}</p>
        {!pieza.agotado && (
          <button type="button" onClick={agregar}
            className="dk-enlace mt-2 hidden py-2 font-sans text-[11px] uppercase tracking-[0.2em] text-dk-tinta opacity-0 transition-opacity duration-500 focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 [@media(hover:hover)]:inline-block">
            {hecho ? 'En tu bolsa ✓' : 'Agregar a la bolsa'}
          </button>
        )}
        <span aria-live="polite" className="sr-only">{hecho ? `${pieza.nombre} agregada a la bolsa` : ''}</span>
      </div>
    </article>
  );
}
```

**Archivo:** `components/tienda/RejillaEditorial.tsx`

```tsx
'use client';
import { TarjetaPieza, type Pieza } from './TarjetaPieza';

// Ciclo de 6: [posición en escritorio, proporción de la foto]
const RITMO = [
  ['lg:col-start-1 lg:col-span-3', 'aspect-[4/5]'],
  ['lg:col-start-4 lg:col-span-3 lg:mt-20', 'aspect-[4/5] lg:aspect-square'],
  ['lg:col-start-8 lg:col-span-4 lg:mt-6', 'aspect-[4/5]'],
  ['lg:col-start-2 lg:col-span-3', 'aspect-[4/5] lg:aspect-square'],
  ['lg:col-start-6 lg:col-span-3 lg:mt-14', 'aspect-[4/5]'],
  ['lg:col-start-10 lg:col-span-3 lg:mt-4', 'aspect-[4/5] lg:aspect-square'],
] as const;

export function RejillaEditorial({ piezas, onAgregar }: { piezas: Pieza[]; onAgregar: (p: Pieza) => void }) {
  return (
    <ul className="grid grid-cols-2 items-start gap-x-3 gap-y-10 md:grid-cols-3 md:gap-x-6 md:gap-y-14 lg:grid-cols-12 lg:gap-y-20">
      {piezas.map((p, i) => {
        const [posicion, formato] = RITMO[i % RITMO.length];
        return (
          <li key={p.id} className={posicion}>
            <TarjetaPieza pieza={p} onAgregar={onAgregar} formato={formato} />
          </li>
        );
      })}
    </ul>
  );
}
```

---

## 4. La colección: encabezado y filtros

- Contenedor: `mx-auto max-w-[1200px] px-4 md:px-8 py-24 md:py-40`, con `id="coleccion"`.
- Encabezado en dos columnas (`lg:grid-cols-12`): título *"Piezas para rituales cotidianos"* en 7 columnas; el párrafo actual en las 4 últimas.
- El aviso de catálogo se conserva como una línea de texto con un punto oro, sin caja.
- Filtros sin cápsula contenedora: **Todo · Pulseras · Cadenas** como texto con subrayado oro en el activo; buscador con solo línea inferior; orden y **Bolsa (n)** a la derecha.
- Barra: `sticky top-[88px] z-20 bg-dk-crema/85 backdrop-blur-md`. Ajustar `88px` a la altura real del menú flotante.
- Mostrar 12 piezas al entrar; "Ver todas las piezas" revela las 20.

---

## 5. El contexto de las Runas (sin tocarlas)

Lo nuevo vive **antes** de la sección, nunca dentro.

**Archivo:** `components/tienda/UmbralRunas.tsx`

```tsx
import type { ReactNode } from 'react';

export function UmbralRunas({ children }: { children: ReactNode }) {
  return (
    <div id="runas" className="scroll-mt-24">
      <div className="flex flex-col items-center px-6 pb-16 pt-8 text-center">
        <span aria-hidden className="h-24 w-px bg-gradient-to-b from-transparent to-dk-oro" />
        <p className="mt-6 font-serif text-2xl italic text-dk-tinta md:text-3xl">Antes de elegir, escucha.</p>
      </div>
      {children}
    </div>
  );
}
```

No envolver `children` en nada con `transform`, `filter`, `opacity` animada ni clases tipográficas heredables.

**Ensamble de la página**

```tsx
<main className="overflow-x-clip bg-dk-crema">
  <HeroRitual onFiltrar={setFiltro} />
  <section id="coleccion">{/* encabezado + filtros + <RejillaEditorial /> */}</section>
  <UmbralRunas>
    <RunasSection /> {/* componente existente, sin cambios */}
  </UmbralRunas>
  {/* Pilares existentes: Hecho a mano · Materiales nobles · Envío con intención */}
</main>
```

---

## 6. CSS y clases

### 6.1 Tokens (Tailwind v3)

```js
// tailwind.config: theme.extend
colors: { dk: { crema: '#F8F5F0', oro: '#C59B5F', tinta: '#2C221E' } },
fontFamily: {
  serif: ['var(--font-playfair)', 'Playfair Display', 'serif'],
  sans: ['var(--font-inter)', 'Inter', 'sans-serif'],
},
transitionTimingFunction: { dk: 'cubic-bezier(.22,1,.36,1)' },
```

Con **Tailwind v4**, en el CSS global:

```css
@theme {
  --color-dk-crema: #F8F5F0;
  --color-dk-oro: #C59B5F;
  --color-dk-tinta: #2C221E;
  --font-serif: var(--font-playfair), 'Playfair Display', serif;
  --font-sans: var(--font-inter), 'Inter', sans-serif;
  --ease-dk: cubic-bezier(.22,1,.36,1);
}
```

### 6.2 Utilidades propias

**Archivo:** `app/tienda/tienda.css` (importar en la página)

```css
.dk-paralaje { transform: translate3d(calc(var(--d, 0) * -6%), 0, 0) scale(1.14); }

.dk-velo {
  background: linear-gradient(0deg, rgb(248 245 240 / .97) 0%, rgb(248 245 240 / .85) 40%, transparent 70%);
}
@media (min-width: 768px) {
  .dk-velo {
    background:
      linear-gradient(0deg, rgb(248 245 240 / .9) 0%, transparent 24%),
      linear-gradient(90deg, rgb(248 245 240 / .96) 0%, rgb(248 245 240 / .82) 38%, transparent 66%);
  }
}

.dk-texto { opacity: var(--foco, 1); translate: 0 calc((1 - var(--foco, 1)) * 24px); }

.dk-enlace {
  background: linear-gradient(#C59B5F, #C59B5F) left bottom / 32px 1px no-repeat;
  transition: background-size .5s cubic-bezier(.22,1,.36,1), opacity .5s;
}
.dk-enlace:hover, .dk-enlace:focus-visible { background-size: 100% 1px; }

:where(a, button):focus-visible { outline: 2px solid #C59B5F; outline-offset: 3px; }

@media (prefers-reduced-motion: reduce) {
  .dk-paralaje { transform: none; }
}
```

`.dk-texto` usa la propiedad `translate` (no `transform`) para no anular el centrado vertical de Tailwind v3.

---

## 7. Criterios de aceptación

- [ ] El hero toca ambos bordes a 390, 768, 1440 y 1920 px, sin scroll horizontal del documento.
- [ ] Orden exacto: Runas → Pulseras → Collares → Lecturas de Tarot → Limpieza Energética.
- [ ] Al hacer scroll hacia abajo la cinta avanza; hacia arriba, retrocede; al terminar la quinta escena la página sigue normal.
- [ ] Los indicadores y la tecla Tab llevan a la escena correcta.
- [ ] Con "reducir movimiento", las cinco escenas se apilan en vertical y todo es legible.
- [ ] En un teléfono real (Safari y Chrome) no hay saltos al ocultarse la barra del navegador.
- [ ] "Collares" activa el filtro de Cadenas.
- [ ] Agregar, contador de bolsa, búsqueda, filtros y orden funcionan igual que antes.
- [ ] La sección de Runas se ve **idéntica** (comparar capturas antes y después).
- [ ] Lighthouse móvil: LCP < 2.5 s y CLS < 0.1.

**Orden de trabajo:** tokens → rejilla y tarjetas → hero con fotos provisionales → fotos finales → umbral de Runas → QA.
