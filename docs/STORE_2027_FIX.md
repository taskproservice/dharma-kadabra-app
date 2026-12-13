# STORE_2027_FIX
**Dharma Kadabra · `/tienda` · Instrucciones de corrección para Arena**

Reemplaza las secciones de hero, tarjetas y rejilla de `STORE_2027_MASTER.md`. Lo demás sigue vigente.

---

## 0. Diagnóstico y reglas

| Síntoma | Causa | Corrección |
|---|---|---|
| Tarjetas de distinto tamaño y escalonadas | El documento anterior lo pedía así (`RITMO`: anchos, proporciones y márgenes distintos) | Rejilla uniforme; se elimina `RITMO` |
| Textos que mueven la composición | Alto de texto libre | Cada renglón con alto fijo |
| Corte vertical duro entre escenas | Cinta horizontal de 5 paneles | Capas apiladas con máscara de empalme |

**Reglas**
- Colores `#F8F5F0`, `#C59B5F`, `#2C221E`. Texto siempre en tinta; el oro es línea y detalle.
- **Usar las fotos que ya están en el repositorio.** No renombrar, mover ni sustituir imágenes.
- No tocar la lógica de bolsa, filtros, buscador ni orden. No tocar la página ni los componentes de Runas existentes.
- Se asume Next.js App Router + Tailwind v3 con los tokens `dk-*` y `ease-dk` ya definidos. En v4, los mismos nombres van en `@theme`.
- Prohibido en tarjetas: `col-span`, `row-span`, `col-start`, márgenes verticales por posición y proporciones alternadas.

> Una captura de página completa mostrará un gran bloque vacío después del hero. Es la distancia de scroll del `sticky`; se valida desplazándose en un navegador, no con la captura.

### Archivos (11 tocados)

| Acción | Archivo |
|---|---|
| Reemplazar | `components/tienda/HeroRitual.tsx` |
| Crear | `components/tienda/useScrollEscenas.ts` |
| Borrar | `components/tienda/useScrollHorizontal.ts` |
| Reemplazar | `components/tienda/TarjetaPieza.tsx` |
| Crear | `components/tienda/RejillaCatalogo.tsx` |
| Borrar | `components/tienda/RejillaEditorial.tsx` |
| Crear | `components/tienda/SelloRuna.tsx` |
| Crear | `lib/runas.ts` |
| Reemplazar o añadir | `app/tienda/tienda.css` |
| Editar | `app/layout.tsx` (fuente rúnica) |
| Editar | la página o componente que hoy monta la rejilla |

Si en el repo los nombres difieren, aplicar al archivo equivalente. `escenas.ts` no cambia. Se suma un archivo de datos de producto para asignar la runa (§3).

---

## 1. Rejilla de productos

### 1.1 Medidas exactas

Contenedor: `mx-auto max-w-[1200px] px-4 md:px-8`. Rejilla: `grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 md:gap-x-6 md:gap-y-14 lg:grid-cols-4`.

| Pantalla | Columnas | Ancho de tarjeta | Foto (4:5) | Alto total de tarjeta |
|---|---|---|---|---|
| 390 px | 2 | 173 px | 173 × 216 px | 356 px |
| 768 px | 3 | ≈219 px | ≈219 × 273 px | 417 px |
| 1024 px | 4 | 222 px | 222 × 278 px | 422 px |
| ≥1200 px | 4 | 266 px | 266 × 333 px | 477 px |

(Con barra de scroll visible, el ancho baja unos pocos píxeles; todas siguen iguales.)

### 1.2 Anatomía fija

| Bloque | Alto móvil | Alto ≥768 |
|---|---|---|
| Foto | `aspect-[4/5]` | igual |
| Separación | `mt-3` (12 px) | igual |
| Categoría, 1 línea | `h-4` (16 px) | igual |
| Título, 2 líneas reservadas | `mt-1 h-10` (40 px) | `h-11` (44 px) |
| Precio | `mt-1 h-5` (20 px) | igual |
| Acción | `h-11` (44 px) | igual |

`line-clamp-2` recorta lo largo y la altura fija reserva las dos líneas aunque el nombre ocupe una. Hacen falta **ambas**.

### 1.3 Tarjeta

**Archivo:** `components/tienda/TarjetaPieza.tsx`

```tsx
'use client';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { SelloRuna } from './SelloRuna';
import type { RunaId } from '@/lib/runas';

export type Pieza = {
  id: string; nombre: string; categoria: string; precio: number;
  imagen: string; href?: string; agotado?: boolean; runa?: RunaId;
};

export function TarjetaPieza({ pieza, onAgregar }: { pieza: Pieza; onAgregar: (p: Pieza) => void }) {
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
    <Image src={pieza.imagen} alt={pieza.nombre} fill
      sizes="(min-width:1200px) 266px, (min-width:1024px) 23vw, (min-width:768px) 30vw, 45vw"
      className={`object-cover transition-transform duration-[900ms] ease-dk group-hover:scale-[1.045] motion-reduce:transition-none ${pieza.agotado ? 'opacity-60' : ''}`} />
  );

  return (
    <article data-tarjeta className="group flex min-w-0 flex-col">
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[2px] bg-dk-oro/10">
        {pieza.href
          ? <a href={pieza.href} className="absolute inset-0">{foto}</a>
          : foto}
        {pieza.runa && <SelloRuna id={pieza.runa} className="absolute left-2 top-2 max-w-[calc(100%-16px)]" />}
        {pieza.agotado && (
          <span className="absolute bottom-2 right-2 bg-dk-crema/90 px-2 py-1 font-sans text-[10px] uppercase tracking-[0.2em] text-dk-tinta">Agotado</span>
        )}
      </div>

      <p className="mt-3 h-4 truncate font-sans text-[10px] uppercase leading-4 tracking-[0.24em] text-dk-tinta/70">{pieza.categoria}</p>
      <h3 title={pieza.nombre} className="mt-1 h-10 md:h-11">
        <span className="line-clamp-2 break-words font-serif text-[15px] leading-5 text-dk-tinta md:text-[17px] md:leading-[22px]">{pieza.nombre}</span>
      </h3>
      <p className="mt-1 h-5 truncate font-sans text-[13px] leading-5 tabular-nums text-dk-tinta/80">MXN {pieza.precio.toLocaleString('es-MX')}</p>

      <div className="h-11">
        {!pieza.agotado && (
          <button type="button" onClick={agregar} aria-label={`Agregar ${pieza.nombre} a la bolsa`}
            className="dk-enlace h-11 max-w-full whitespace-nowrap font-sans text-[11px] uppercase tracking-[0.12em] text-dk-tinta transition-opacity duration-500 group-focus-within:opacity-100 group-hover:opacity-100 [@media(hover:hover)]:opacity-0 md:tracking-[0.18em]">
            {hecho ? 'En tu bolsa ✓' : <>Agregar<span className="hidden md:inline"> a la bolsa</span></>}
          </button>
        )}
        <span aria-live="polite" className="sr-only">{hecho ? `${pieza.nombre} agregada a la bolsa` : ''}</span>
      </div>
    </article>
  );
}
```

### 1.4 Rejilla escalable

De 12 en 12. El 12 se divide entre 2, 3 y 4, así que cada tanda cierra con filas completas. No usar scroll infinito: el footer quedaría inalcanzable.

**Archivo:** `components/tienda/RejillaCatalogo.tsx`

```tsx
'use client';
import { useEffect, useState } from 'react';
import { TarjetaPieza, type Pieza } from './TarjetaPieza';

const TANDA = 12;

export function RejillaCatalogo({ piezas, onAgregar, claveFiltro }:
  { piezas: Pieza[]; onAgregar: (p: Pieza) => void; claveFiltro: string }) {
  const [visibles, setVisibles] = useState(TANDA);
  useEffect(() => setVisibles(TANDA), [claveFiltro]);
  const restantes = Math.max(0, piezas.length - visibles);

  return (
    <>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 md:gap-x-6 md:gap-y-14 lg:grid-cols-4">
        {piezas.slice(0, visibles).map((p, i) => (
          <li key={p.id} className="dk-aparece min-w-0" style={{ animationDelay: `${(i % 4) * 60}ms` }}>
            <TarjetaPieza pieza={p} onAgregar={onAgregar} />
          </li>
        ))}
      </ul>
      {restantes > 0 && (
        <div className="mt-16 flex justify-center">
          <button type="button" onClick={() => setVisibles((v) => v + TANDA)}
            className="dk-enlace py-3 font-sans text-xs uppercase tracking-[0.24em] text-dk-tinta">
            Mostrar más ({restantes})
          </button>
        </div>
      )}
    </>
  );
}
```

**Integración** (la lista ya filtrada y ordenada es la que hoy existe):

```tsx
<RejillaCatalogo piezas={piezasFiltradas} onAgregar={agregarABolsa}
  claveFiltro={`${filtro}|${busqueda}|${orden}`} />
```

Si las fotos vienen de un dominio externo, declararlo en `images.remotePatterns` de `next.config`.

---

## 2. Hero empalmado

### 2.1 Cómo funciona

- Sección de `340svh` (móvil) / `420svh` (escritorio) con una cámara `sticky` de `100svh`.
- Las 5 fotos están **apiladas en el mismo lugar**. La siguiente se revela sobre la anterior con una máscara diagonal de borde difuminado (40 %), de derecha a izquierda, mientras se asienta desde `+6 %` en X y `+3 %` en Y. No hay costura ni fondo vacío entre escenas.
- El texto vive en una capa aparte: sale por completo antes de que entre el siguiente.
- Rueda, trackpad y dedo vertical usan **scroll nativo** (sin `preventDefault`). El deslizamiento **horizontal** del dedo salta a la escena vecina. Los indicadores permiten saltar con clic o teclado.
- Con "reducir movimiento" queda solo el fundido.

### 2.2 Motor

**Archivo:** `components/tienda/useScrollEscenas.ts`

```ts
'use client';
import { useCallback, useEffect, useRef, useState } from 'react';

const PAUSA = 0.15;
const limitar = (v: number) => Math.min(1, Math.max(0, v));
const suave = (v: number) => v * v * (3 - 2 * v);

export function useScrollEscenas(total: number) {
  const seccion = useRef<HTMLElement>(null);
  const camara = useRef<HTMLDivElement>(null);
  const [activa, setActiva] = useState(0);

  useEffect(() => {
    const s = seccion.current, c = camara.current;
    if (!s || !c) return;
    const fotos = Array.from(c.querySelectorAll<HTMLElement>('[data-foto]'));
    const textos = Array.from(c.querySelectorAll<HTMLElement>('[data-texto]'));
    const reducido = window.matchMedia('(prefers-reduced-motion: reduce)');
    let actual = 0, meta = 0, raf = 0;

    const leer = () => {
      const recorrido = s.offsetHeight - c.offsetHeight;
      const pos = limitar(-s.getBoundingClientRect().top / (recorrido || 1)) * (total - 1);
      const i = Math.floor(pos);
      meta = i + suave(limitar((pos - i - PAUSA) / (1 - PAUSA * 2)));
    };

    const pintar = () => {
      fotos.forEach((el, i) => el.style.setProperty('--t', String(i === 0 ? 1 : limitar(actual - (i - 1)))));
      textos.forEach((el, i) => {
        const o = limitar(1 - Math.abs(actual - i) * 2.4);
        el.style.setProperty('--o', String(o));
        el.style.visibility = o > 0 ? 'visible' : 'hidden';
      });
      s.style.setProperty('--avance', String(actual / (total - 1)));
      setActiva(Math.round(actual));
    };

    const tick = () => {
      actual += (meta - actual) * 0.14;
      if (Math.abs(meta - actual) < 0.001) actual = meta;
      pintar();
      raf = actual === meta ? 0 : requestAnimationFrame(tick);
    };

    const alMover = () => {
      leer();
      if (reducido.matches) { actual = meta; pintar(); return; }
      if (!raf) raf = requestAnimationFrame(tick);
    };

    leer(); actual = meta; pintar();
    window.addEventListener('scroll', alMover, { passive: true });
    window.addEventListener('resize', alMover);
    return () => {
      window.removeEventListener('scroll', alMover);
      window.removeEventListener('resize', alMover);
      cancelAnimationFrame(raf);
    };
  }, [total]);

  const irA = useCallback((i: number) => {
    const s = seccion.current, c = camara.current;
    if (!s || !c) return;
    const destino = Math.min(total - 1, Math.max(0, i));
    const inicio = s.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: inicio + (destino / (total - 1)) * (s.offsetHeight - c.offsetHeight), behavior: 'smooth' });
  }, [total]);

  return { seccion, camara, activa, irA };
}
```

### 2.3 Componente

**Antes de reemplazar el archivo:** copiar a `FOTOS` las rutas de imagen que usa hoy el hero. Las de abajo son las del documento anterior.

**Archivo:** `components/tienda/HeroRitual.tsx`

```tsx
'use client';
import { useRef } from 'react';
import { ESCENAS, type Escena } from './escenas';
import { useScrollEscenas } from './useScrollEscenas';

const FOTOS: Record<Escena['id'], { escritorio: string; movil: string }> = {
  runas: { escritorio: '/img/hero/runas.webp', movil: '/img/hero/runas-m.webp' },
  pulseras: { escritorio: '/img/hero/pulseras.webp', movil: '/img/hero/pulseras-m.webp' },
  collares: { escritorio: '/img/hero/collares.webp', movil: '/img/hero/collares-m.webp' },
  tarot: { escritorio: '/img/hero/tarot.webp', movil: '/img/hero/tarot-m.webp' },
  limpieza: { escritorio: '/img/hero/limpieza.webp', movil: '/img/hero/limpieza-m.webp' },
};

export function HeroRitual({ onFiltrar }: { onFiltrar?: (f: NonNullable<Escena['filtro']>) => void }) {
  const { seccion, camara, activa, irA } = useScrollEscenas(ESCENAS.length);
  const toque = useRef<{ x: number; y: number } | null>(null);

  return (
    <section ref={seccion} aria-label="Rituales de Dharma Kadabra" className="relative h-[340svh] bg-dk-crema md:h-[420svh]">
      <h1 className="sr-only">Tienda holística</h1>
      <div ref={camara} className="sticky top-0 h-[100svh] touch-pan-y overflow-clip"
        onTouchStart={(e) => { toque.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
        onTouchEnd={(e) => {
          if (!toque.current) return;
          const dx = e.changedTouches[0].clientX - toque.current.x;
          const dy = e.changedTouches[0].clientY - toque.current.y;
          toque.current = null;
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) irA(activa + (dx < 0 ? 1 : -1));
        }}>

        {ESCENAS.map((e, i) => (
          <div key={e.id} data-foto className="dk-empalme absolute inset-0">
            <picture>
              <source media="(max-width: 767px)" srcSet={FOTOS[e.id].movil} />
              <img src={FOTOS[e.id].escritorio} alt={e.alt} loading={i < 2 ? 'eager' : 'lazy'}
                className="dk-foto absolute inset-0 h-full w-full object-cover" />
            </picture>
          </div>
        ))}

        <div aria-hidden className="dk-velo pointer-events-none absolute inset-0" />

        {ESCENAS.map((e, i) => (
          <div key={e.id} data-texto
            className={`dk-texto absolute inset-x-6 bottom-28 md:inset-x-auto md:bottom-auto md:left-[8vw] md:top-[30%] md:max-w-[36rem] ${i ? 'invisible' : ''}`}>
            <p className="mb-5 flex items-center gap-3 font-sans text-[11px] uppercase tracking-[0.32em] text-dk-tinta">
              <span className="h-px w-10 bg-dk-oro" />{String(i + 1).padStart(2, '0')} · {e.etiqueta}
            </p>
            <h2 className="font-serif text-[clamp(2.75rem,6.5vw,6rem)] leading-[0.98] tracking-tight text-dk-tinta">{e.titulo}</h2>
            <a href={e.href} onClick={() => e.filtro && onFiltrar?.(e.filtro)}
              className="dk-enlace mt-8 inline-block py-3 font-sans text-xs uppercase tracking-[0.24em] text-dk-tinta">{e.cta}</a>
          </div>
        ))}

        <nav aria-label="Escenas" className="absolute inset-x-6 bottom-6 md:inset-x-[8vw]">
          <div className="h-px bg-dk-tinta/15">
            <div className="h-px origin-left bg-dk-oro [transform:scaleX(var(--avance,0))]" />
          </div>
          <ol className="mt-3 flex justify-between">
            {ESCENAS.map((e, i) => (
              <li key={e.id}>
                <button type="button" onClick={() => irA(i)} aria-label={e.etiqueta}
                  aria-current={activa === i ? 'step' : undefined}
                  className="min-h-11 min-w-11 font-sans text-[10px] uppercase tracking-[0.22em] text-dk-tinta/60 aria-[current=step]:text-dk-tinta">
                  <span className="lg:hidden">{String(i + 1).padStart(2, '0')}</span>
                  <span className="hidden lg:inline">{e.etiqueta}</span>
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

El hero va como hijo directo de `<main className="overflow-x-clip">`, sin padding ni `max-width`. Ningún ancestro con `overflow-hidden`.

---

## 3. Módulo de Runas

### 3.1 Diseño: "el sello"

Píldora crema translúcida con filo oro, glifo en Noto Sans Runic y una palabra. Vive **dentro de la foto** en `position:absolute`, así que no suma ni un píxel a la tarjeta. Alto 28 px. Al pasar el mouse, el glifo se ilumina una vez.

En la tarjeta: `ᚠ ABUNDANCIA`. En la ficha del producto (`tamano="ficha"`): glifo, "Fehu: Abundancia" y la nota de entrega.

**Archivo:** `components/tienda/SelloRuna.tsx`

```tsx
import { RUNAS, type RunaId } from '@/lib/runas';

export function SelloRuna({ id, tamano = 'tarjeta', className = '' }:
  { id: RunaId; tamano?: 'tarjeta' | 'ficha'; className?: string }) {
  const r = RUNAS[id];

  if (tamano === 'ficha') {
    return (
      <div className={`flex items-center gap-4 border-y border-dk-oro/40 py-4 ${className}`}>
        <span aria-hidden className="dk-glifo text-4xl text-dk-tinta">{r.glifo}</span>
        <div>
          <p className="font-serif text-xl text-dk-tinta">{r.nombre}: {r.clave}</p>
          <p className="font-sans text-xs text-dk-tinta/70">El significado completo se entrega con tu compra.</p>
        </div>
      </div>
    );
  }

  return (
    <span title={`${r.nombre}: ${r.clave}`}
      className={`pointer-events-none flex h-7 items-center gap-1.5 rounded-full border border-dk-oro/70 bg-dk-crema/90 px-2.5 backdrop-blur-sm ${className}`}>
      <span aria-hidden className="dk-glifo shrink-0 text-base leading-none text-dk-tinta">{r.glifo}</span>
      <span className="sr-only">Runa {r.nombre}: </span>
      <span className="truncate font-sans text-[10px] uppercase leading-none tracking-[0.12em] text-dk-tinta">{r.clave}</span>
    </span>
  );
}
```

### 3.2 Datos públicos (24 runas, Futhark antiguo)

Palabras clave propuestas: **la dueña de la marca debe aprobarlas.** La referencia de Ezostylia sirve para la estructura (símbolo, nombre, clave); no se copian sus textos.

**Archivo:** `lib/runas.ts`

```ts
const r = (glifo: string, nombre: string, clave: string) => ({ glifo, nombre, clave });

export const RUNAS = {
  fehu: r('ᚠ', 'Fehu', 'Abundancia'),
  uruz: r('ᚢ', 'Uruz', 'Fuerza'),
  thurisaz: r('ᚦ', 'Thurisaz', 'Defensa'),
  ansuz: r('ᚨ', 'Ansuz', 'Inspiración'),
  raidho: r('ᚱ', 'Raidho', 'Camino'),
  kenaz: r('ᚲ', 'Kenaz', 'Claridad'),
  gebo: r('ᚷ', 'Gebo', 'Ofrenda'),
  wunjo: r('ᚹ', 'Wunjo', 'Alegría'),
  hagalaz: r('ᚺ', 'Hagalaz', 'Cambio'),
  nauthiz: r('ᚾ', 'Nauthiz', 'Paciencia'),
  isa: r('ᛁ', 'Isa', 'Quietud'),
  jera: r('ᛃ', 'Jera', 'Cosecha'),
  eihwaz: r('ᛇ', 'Eihwaz', 'Resistencia'),
  perthro: r('ᛈ', 'Perthro', 'Misterio'),
  algiz: r('ᛉ', 'Algiz', 'Protección'),
  sowilo: r('ᛊ', 'Sowilo', 'Vitalidad'),
  tiwaz: r('ᛏ', 'Tiwaz', 'Justicia'),
  berkana: r('ᛒ', 'Berkana', 'Renacer'),
  ehwaz: r('ᛖ', 'Ehwaz', 'Confianza'),
  mannaz: r('ᛗ', 'Mannaz', 'Humanidad'),
  laguz: r('ᛚ', 'Laguz', 'Intuición'),
  ingwaz: r('ᛜ', 'Ingwaz', 'Semilla'),
  dagaz: r('ᛞ', 'Dagaz', 'Despertar'),
  othala: r('ᛟ', 'Othala', 'Herencia'),
} as const;

export type RunaId = keyof typeof RUNAS;
```

**Asignación:** agregar `runa: 'fehu'` a cada producto que la tenga. Sin ese campo no hay sello. No adivinar la runa a partir de la foto o el nombre. Si debe existir el filtro "Runas", agregarlo con el mismo mecanismo que Pulseras y Cadenas.

### 3.3 Fuente

En `app/layout.tsx`:

```tsx
import { Noto_Sans_Runic } from 'next/font/google';
const fuenteRunas = Noto_Sans_Runic({ subsets: ['runic'], weight: '400', variable: '--font-runas' });
// añadir fuenteRunas.variable al className de <html>
```

### 3.4 Entrega del significado completo

- Los textos completos **no** van en `lib/runas.ts` ni en ningún componente cliente: se podrían leer sin comprar.
- Guardarlos solo en servidor (por ejemplo `lib/runas-completas.server.ts` con `import 'server-only'`, paquete `server-only`) e incluirlos en el correo o la página de pedido **después de que el servidor confirme el pago**.
- Los 24 textos los debe escribir o aprobar la marca.
- Si la tienda aún no confirma pagos en servidor, esta entrega queda **pendiente**: no simularla en el navegador.

---

## 4. CSS y keyframes

**Archivo:** `app/tienda/tienda.css`

```css
.dk-empalme {
  opacity: min(1, calc(var(--t, 0) * 2));
  -webkit-mask-image: linear-gradient(105deg, transparent calc(100% - var(--t, 0) * 140%), #000 calc(140% - var(--t, 0) * 140%));
  mask-image: linear-gradient(105deg, transparent calc(100% - var(--t, 0) * 140%), #000 calc(140% - var(--t, 0) * 140%));
}
.dk-empalme:first-of-type { opacity: 1; -webkit-mask-image: none; mask-image: none; }

.dk-foto {
  transform: translate3d(calc((1 - var(--t, 0)) * 6%), calc((1 - var(--t, 0)) * 3%), 0) scale(1.14);
}

.dk-velo {
  background: linear-gradient(0deg, rgb(248 245 240 / .97) 0%, rgb(248 245 240 / .85) 40%, transparent 70%);
}
@media (min-width: 768px) {
  .dk-velo {
    background:
      linear-gradient(0deg, rgb(248 245 240 / .9) 0%, transparent 24%),
      linear-gradient(90deg, rgb(248 245 240 / .96) 0%, rgb(248 245 240 / .82) 38%, rgb(248 245 240 / .3) 54%, transparent 70%);
  }
}

.dk-texto { opacity: var(--o, 1); translate: 0 calc((1 - var(--o, 1)) * 24px); }

.dk-enlace {
  background: linear-gradient(#C59B5F, #C59B5F) left bottom 8px / 32px 1px no-repeat;
  transition: background-size .5s cubic-bezier(.22,1,.36,1), opacity .5s;
}
.dk-enlace:hover, .dk-enlace:focus-visible { background-size: 100% 1px; }

.dk-glifo { font-family: var(--font-runas), 'Noto Sans Runic', 'Segoe UI Historic', sans-serif; }

@keyframes dk-aparece {
  from { opacity: 0; transform: translate3d(0, 12px, 0); }
  to   { opacity: 1; transform: translate3d(0, 0, 0); }
}
.dk-aparece { animation: dk-aparece .6s cubic-bezier(.22,1,.36,1) backwards; }

@keyframes dk-destello {
  0%, 100% { text-shadow: 0 0 0 transparent; }
  50%      { text-shadow: 0 0 8px #C59B5F; }
}
.group:hover .dk-glifo { animation: dk-destello .9s ease-in-out 1; }

:where(a, button):focus-visible { outline: 2px solid #C59B5F; outline-offset: 2px; }

@media (prefers-reduced-motion: reduce) {
  .dk-empalme { -webkit-mask-image: none; mask-image: none; opacity: var(--t, 0); }
  .dk-foto { transform: none; }
  .dk-texto { translate: none; }
  .dk-aparece, .group:hover .dk-glifo { animation: none; }
}
```

---

## 5. Criterios de aceptación

- [ ] En consola, a 390, 768, 1024 y 1440 px, esto devuelve **un solo valor**:
  `new Set([...document.querySelectorAll('[data-tarjeta]')].map(e => e.offsetWidth + 'x' + e.offsetHeight))`
- [ ] Un nombre de 90 caracteres, uno de una palabra, una pieza agotada y una con sello miden lo mismo.
- [ ] Sin scroll horizontal en el documento.
- [ ] 40+ productos: 12 al inicio, "Mostrar más" suma 12 y se reinicia al filtrar.
- [ ] Hero: 5 escenas en orden, sin costuras ni huecos, en rueda y dedo; reversible.
- [ ] El deslizamiento horizontal en teléfono cambia de escena.
- [ ] Los glifos se ven (sin cuadros vacíos) en iPhone, Android y Windows.
- [ ] Los significados completos no aparecen en el JavaScript del navegador.
- [ ] Bolsa, buscador, filtros y orden funcionan como antes.

**Orden de trabajo:** rejilla y tarjeta → verificar medidas → sello → hero → QA en teléfono real.
