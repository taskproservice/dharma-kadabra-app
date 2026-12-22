# Landing · Acompañamiento Espiritual y Desarrollo de la Conciencia
## Documentación para Arena

Landing page de una sola página con los colores institucionales de Dharma Kadabra (Crema #F8F5F0, Oro #C59B5F, Tinta #2C221E, oro oscuro #7A5A24; Playfair Display para títulos, Inter para texto). React/Next.js (componente cliente), CSS plano, **sin librerías nuevas**. El texto es el que entregó el cliente, sin cambios; solo se añadieron títulos de apoyo derivados de él.

## 1. Qué contiene (de arriba abajo)
1. **Banner (hero) sin borde:** la foto ocupa el lado derecho a sangre y se funde con el fondo tinta. Al bajar, la foto se desplaza más lento (parallax), se acerca y se desvanece. Mandala dorado giratorio y polvo dorado flotando.
2. **Quién te acompaña:** el primer párrafo se ilumina **palabra por palabra** al hacer scroll.
3. **Mi enfoque:** título fijo (sticky) con mandala que gira al scroll; párrafo, tres pilares (ancestral, espiritual, energético) que entran desde la derecha y tres etiquetas.
4. **Acompañamiento personalizado:** párrafo y 4 tarjetas que aparecen en cascada (equilibrio interior, conciencia expandida, potencial individual, dimensión espiritual alineada).
5. **Lo que creo:** fondo tinta con mandala gigante que gira al scroll; las palabras *claridad, plenitud, equilibrio, propósito* aparecen una a una.
6. **Mi misión:** el último párrafo, también iluminado palabra por palabra.
7. **Llamado a la acción** en degradado dorado y pie de página.
Extras: barra de progreso dorada arriba, cabecera que se vuelve crema translúcida al bajar, botones con brillo al pasar el cursor. Respeta «reducir movimiento» del sistema (muestra todo sin animar).

## 2. Archivos y dónde van
| Archivo | Destino |
|---|---|
| `Landing.tsx` | `components/landing/Landing.tsx` |
| `landing.css` | `components/landing/landing.css` |
| `guia.jpg` (banner escritorio, 992 px) | `public/landing/guia.jpg` |
| `guia-m.jpg` (móvil, 800 px) | `public/landing/guia-m.jpg` |

Las dos fotos se entregan junto a este documento. La foto es del propio cliente; no se usan imágenes externas.

## 3. Pasos
1. Copia los 4 archivos a las rutas de la tabla.
2. Crea la página, por ejemplo `app/acompanamiento/page.tsx`:
```tsx
import Landing from '@/components/landing/Landing';
import '@/components/landing/landing.css';
export const metadata = { title: 'Acompañamiento Espiritual · Desarrollo de la conciencia', description: 'Acompañamiento personalizado para elevar tu conciencia, armonizar tu energía y descubrir tu propósito.' };
export default function Page() { return <Landing />; }
```
3. Las fuentes Playfair Display e Inter ya están en el sitio; las clases usan `font-family` directo. Si Arena usa `next/font`, asigna esas familias a `'Playfair Display'` y `'Inter'` o ajusta las dos reglas `.lp` y `.lp .font-serif` del CSS.
4. **Edita `CONFIG`** al inicio de `Landing.tsx`:
   - `whatsapp`: número con lada y solo dígitos (ej. `5216641234567`). Vacío = los botones envían correo.
   - `correo`: hoy `hola@dharmakadabra.mx` (**provisional**, confirmar el del cliente).
   - `marca`: hoy «Acompañamiento Espiritual». Cuando el cliente dé su **nombre**, ponlo aquí (aparece en la cabecera y el pie).
5. Compila y prueba (`tsc`/`next build`).

## 4. Qué confirmar con el cliente
Nombre profesional, WhatsApp, correo y, si quiere, redes sociales. No se inventaron testimonios, precios ni datos que no estén en su texto.

## 5. Comprobaciones
- Escritorio y móvil sin scroll horizontal y sin errores en consola (verificado en Chromium a 1366 px y 390 px).
- El párrafo inicial y el de misión se iluminan al bajar.
- Con «reducir movimiento» activado todo el contenido se ve estático.
- No probado en iPhone/Safari reales.

## 6. Código

### `components/landing/Landing.tsx`
```tsx
'use client';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';

/* ───────── Configuración editable ───────── */
export const CONFIG = {
  marca: 'Acompañamiento Espiritual',
  subtitulo: 'Desarrollo de la conciencia',
  whatsapp: '', // solo dígitos con lada, ej. 5216641234567. Vacío = el botón usa el correo
  correo: 'hola@dharmakadabra.mx',
  foto: '/landing/guia.jpg',
  fotoMovil: '/landing/guia-m.jpg',
};

const TEXTO = {
  intro: 'Acompaño a personas en procesos de evolución espiritual, autoconocimiento y transformación energética, ayudándolas a conectar con su esencia, elevar su nivel de conciencia y descubrir el propósito que da sentido a sus vidas.',
  enfoque: 'Mi enfoque integra conocimientos ancestrales, sabiduría espiritual y trabajo energético, creando espacios de exploración interior que permiten reconocer bloqueos, armonizar la energía personal y desarrollar una conexión más profunda con uno mismo y con el entorno.',
  personalizado: 'A través de un acompañamiento personalizado, facilito procesos orientados a fortalecer el equilibrio interior, expandir la conciencia, despertar el potencial individual y alinear la dimensión espiritual con los objetivos y aspiraciones de cada persona.',
  creencia: 'Creo que el verdadero crecimiento no consiste únicamente en alcanzar el éxito exterior, sino también en desarrollar',
  mision: 'Mi misión es acompañar a las personas a recorrer su propio camino espiritual, transformar su energía y descubrir las herramientas interiores necesarias para vivir con mayor conciencia, dirección y plenitud.',
};

/* ───────── Utilidades de scroll ───────── */
const suscritos = new Set<() => void>();
let escuchando = false;
function alScroll(fn: () => void) {
  suscritos.add(fn);
  if (!escuchando) {
    escuchando = true;
    let pendiente = false;
    const tick = () => { if (pendiente) return; pendiente = true; requestAnimationFrame(() => { pendiente = false; suscritos.forEach((f) => f()); }); };
    addEventListener('scroll', tick, { passive: true });
    addEventListener('resize', tick);
  }
  fn();
  return () => { suscritos.delete(fn); };
}

function Reveal({ children, tipo = 'up', retardo = 0, className = '', as: Tag = 'div' }: { children: ReactNode; tipo?: 'up' | 'left' | 'right' | 'zoom' | 'fade'; retardo?: number; className?: string; as?: 'div' | 'p' | 'h2' | 'h3' | 'li' | 'span' }) {
  const ref = useRef<HTMLElement>(null);
  const [dentro, setDentro] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) { setDentro(true); return; }
    const o = new IntersectionObserver(([x]) => { if (x.isIntersecting) { setDentro(true); o.disconnect(); } }, { threshold: .18, rootMargin: '0px 0px -6% 0px' });
    o.observe(el);
    return () => o.disconnect();
  }, []);
  const T = Tag as 'div';
  return <T ref={ref as never} className={`lp-rv lp-rv-${tipo} ${dentro ? 'lp-in' : ''} ${className}`} style={{ '--d': `${retardo}ms` } as CSSProperties}>{children}</T>;
}

/** Texto que se ilumina palabra por palabra al hacer scroll. */
function PalabrasScroll({ texto, className = '' }: { texto: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const palabras = texto.split(' ');
  const [lit, setLit] = useState(0);
  useEffect(() => alScroll(() => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect(), h = innerHeight;
    const p = Math.min(1, Math.max(0, (h * .86 - r.top) / (h * .55 + r.height * .6)));
    setLit((a) => { const n = Math.round(p * palabras.length); return a === n ? a : n; });
  }), [palabras.length]);
  return (
    <p ref={ref} className={`lp-palabras ${className}`} aria-label={texto}>
      {palabras.map((w, i) => <span key={i} aria-hidden className={i < lit ? 'lp-lit' : ''}>{w} </span>)}
    </p>
  );
}

/* ───────── Iconos ───────── */
const Ico = ({ d, children }: { d?: string; children?: ReactNode }) => (
  <svg viewBox="0 0 48 48" width="44" height="44" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{d ? <path d={d} /> : children}</svg>
);
const IcoEquilibrio = () => <Ico><circle cx="24" cy="24" r="16" /><path d="M24 8v32M8 24h32" opacity=".45" /><circle cx="24" cy="24" r="5" /></Ico>;
const IcoConciencia = () => <Ico><path d="M4 24s7-12 20-12 20 12 20 12-7 12-20 12S4 24 4 24z" /><circle cx="24" cy="24" r="6" /><circle cx="24" cy="24" r="1.6" fill="currentColor" /></Ico>;
const IcoPotencial = () => <Ico><path d="M24 6c2 8 8 12 8 20a8 8 0 0 1-16 0c0-8 6-12 8-20z" /><path d="M24 44V30M17 38l7-8 7 8" opacity=".5" /></Ico>;
const IcoAlinear = () => <Ico><circle cx="24" cy="12" r="4" /><circle cx="24" cy="24" r="4" /><circle cx="24" cy="36" r="4" /><path d="M24 16v4M24 28v4" /><path d="M8 24h8M32 24h8" opacity=".45" /></Ico>;
const Flecha = () => <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 12h14M13 6l6 6-6 6" /></svg>;

function Mandala({ className = '' }: { className?: string }) {
  const petalos = Array.from({ length: 12 }, (_, i) => i * 30);
  return (
    <svg className={`lp-mandala ${className}`} viewBox="-200 -200 400 400" fill="none" stroke="currentColor" strokeWidth=".9" aria-hidden>
      {[190, 150, 112, 76].map((r, i) => <circle key={r} r={r} strokeDasharray={i % 2 ? '2 7' : undefined} opacity={.9 - i * .15} />)}
      {petalos.map((a) => <path key={a} transform={`rotate(${a})`} d="M0 -76 C 18 -112, 18 -150, 0 -186 C -18 -150, -18 -112, 0 -76 Z" opacity=".55" />)}
      {petalos.map((a) => <circle key={'p' + a} transform={`rotate(${a}) translate(0 -190)`} r="3.2" fill="currentColor" stroke="none" />)}
    </svg>
  );
}

function Polvo({ n = 16 }: { n?: number }) {
  return <div className="lp-polvo" aria-hidden>{Array.from({ length: n }, (_, i) => <i key={i} style={{ '--x': `${(i * 37) % 100}%`, '--s': `${2 + (i % 4)}px`, '--t': `${9 + (i * 7) % 11}s`, '--r': `${-(i * 1.7) % 12}s` } as CSSProperties} />)}</div>;
}

/* ───────── Página ───────── */
export default function Landing() {
  const raiz = useRef<HTMLDivElement>(null);
  const [solido, setSolido] = useState(false);

  useEffect(() => alScroll(() => {
    const el = raiz.current;
    if (!el) return;
    const y = scrollY, max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    el.style.setProperty('--sy', String(y));
    el.style.setProperty('--p', String(y / max));
    setSolido(y > 50);
  }), []);

  const contacto = CONFIG.whatsapp
    ? `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent('Hola, me gustaría agendar un acompañamiento espiritual.')}`
    : `mailto:${CONFIG.correo}?subject=${encodeURIComponent('Acompañamiento espiritual')}`;

  return (
    <div ref={raiz} className="lp">
      <div className="lp-progreso" aria-hidden />

      <header className={`lp-cab ${solido ? 'lp-cab-solido' : ''}`}>
        <a href="#inicio" className="lp-marca"><span className="font-serif">{CONFIG.marca}</span><small>{CONFIG.subtitulo}</small></a>
        <nav aria-label="Secciones">
          <a href="#enfoque">Enfoque</a><a href="#proceso">Acompañamiento</a><a href="#proposito">Propósito</a>
        </nav>
        <a className="lp-btn lp-btn-mini" href={contacto}>Agendar</a>
      </header>

      {/* HERO · banner sin borde */}
      <section id="inicio" className="lp-hero">
        <div className="lp-hero-foto" aria-hidden>
          <picture>
            <source media="(max-width:820px)" srcSet={CONFIG.fotoMovil} />
            <img src={CONFIG.foto} alt="" decoding="async" fetchPriority="high" />
          </picture>
          <Mandala className="lp-hero-mandala" />
        </div>
        <Polvo n={18} />
        <div className="lp-hero-texto">
          <p className="lp-ceja lp-hi" style={{ '--i': 0 } as CSSProperties}>Acompañamiento espiritual</p>
          <h1 className="font-serif lp-hi" style={{ '--i': 1 } as CSSProperties}>Desarrollo de la <em>conciencia</em></h1>
          <p className="lp-lead lp-hi" style={{ '--i': 2 } as CSSProperties}>Conecta con tu esencia, eleva tu nivel de conciencia y descubre el propósito que da sentido a tu vida.</p>
          <div className="lp-hero-acc lp-hi" style={{ '--i': 3 } as CSSProperties}>
            <a className="lp-btn" href={contacto}>Agendar mi acompañamiento <Flecha /></a>
            <a className="lp-btn lp-btn-linea" href="#enfoque">Conocer el enfoque</a>
          </div>
        </div>
        <a href="#manifiesto" className="lp-bajar" aria-label="Seguir bajando"><span /></a>
      </section>

      {/* MANIFIESTO */}
      <section id="manifiesto" className="lp-sec lp-crema">
        <div className="lp-cont lp-angosto">
          <Reveal as="p" className="lp-ceja lp-ceja-oro">Quién te acompaña</Reveal>
          <PalabrasScroll texto={TEXTO.intro} className="lp-grande font-serif" />
        </div>
      </section>

      {/* ENFOQUE */}
      <section id="enfoque" className="lp-sec lp-arena">
        <div className="lp-cont lp-dos">
          <div className="lp-fijo">
            <Reveal as="p" className="lp-ceja lp-ceja-oro">Mi enfoque</Reveal>
            <Reveal as="h2" className="font-serif lp-h2" retardo={80}>Saber ancestral, <em>trabajo energético</em></Reveal>
            <Mandala className="lp-fijo-mandala" />
          </div>
          <div>
            <Reveal as="p" className="lp-parrafo">{TEXTO.enfoque}</Reveal>
            <ul className="lp-pilares">
              {[['I', 'Conocimientos ancestrales', 'La raíz de cada proceso.'], ['II', 'Sabiduría espiritual', 'La guía para mirar hacia adentro.'], ['III', 'Trabajo energético', 'La práctica que armoniza y libera.']].map(([n, t, d], i) => (
                <Reveal as="li" key={n} tipo="right" retardo={i * 120} className="lp-pilar">
                  <b className="font-serif">{n}</b><div><h3>{t}</h3><p>{d}</p></div>
                </Reveal>
              ))}
            </ul>
            <div className="lp-trio">
              {['Reconocer bloqueos', 'Armonizar tu energía', 'Conectar contigo y tu entorno'].map((t, i) => <Reveal key={t} tipo="zoom" retardo={i * 110} className="lp-chip">{t}</Reveal>)}
            </div>
          </div>
        </div>
      </section>

      {/* ACOMPAÑAMIENTO PERSONALIZADO */}
      <section id="proceso" className="lp-sec lp-crema">
        <div className="lp-cont">
          <div className="lp-encab">
            <Reveal as="p" className="lp-ceja lp-ceja-oro">Un camino a tu medida</Reveal>
            <Reveal as="h2" className="font-serif lp-h2" retardo={80}>Un acompañamiento <em>personalizado</em></Reveal>
            <Reveal as="p" className="lp-parrafo" retardo={160}>{TEXTO.personalizado}</Reveal>
          </div>
          <div className="lp-cartas">
            {[
              [<IcoEquilibrio key="a" />, 'Equilibrio interior', 'Fortalecer tu centro para sostenerte con calma.'],
              [<IcoConciencia key="b" />, 'Conciencia expandida', 'Ampliar la mirada sobre ti y sobre tu entorno.'],
              [<IcoPotencial key="c" />, 'Potencial individual', 'Despertar lo que ya vive en ti.'],
              [<IcoAlinear key="d" />, 'Dimensión espiritual alineada', 'Con los objetivos y aspiraciones de cada persona.'],
            ].map(([ico, t, d], i) => (
              <Reveal key={String(t)} retardo={i * 120} className="lp-carta">
                <span className="lp-carta-n font-serif">0{i + 1}</span>
                <span className="lp-carta-ico">{ico as ReactNode}</span>
                <h3 className="font-serif">{t as string}</h3>
                <p>{d as string}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CREENCIA */}
      <section id="proposito" className="lp-sec lp-tinta lp-creencia">
        <Mandala className="lp-creencia-mandala" />
        <Polvo n={14} />
        <div className="lp-cont lp-angosto lp-centro">
          <Reveal as="p" className="lp-ceja">Lo que creo</Reveal>
          <Reveal as="p" className="font-serif lp-frase" retardo={80}>{TEXTO.creencia}</Reveal>
          <div className="lp-cuatro">
            {['claridad', 'plenitud', 'equilibrio', 'propósito'].map((w, i) => <Reveal as="span" key={w} tipo="zoom" retardo={260 + i * 220} className="font-serif lp-palabra">{w}</Reveal>)}
          </div>
        </div>
      </section>

      {/* MISIÓN */}
      <section className="lp-sec lp-arena lp-mision">
        <div className="lp-cont lp-angosto lp-centro">
          <Reveal as="p" className="lp-ceja lp-ceja-oro">Mi misión</Reveal>
          <Reveal className="lp-sello" tipo="zoom" retardo={60}><Mandala /></Reveal>
          <PalabrasScroll texto={TEXTO.mision} className="lp-grande lp-grande-mediano font-serif" />
        </div>
      </section>

      {/* CTA */}
      <section id="contacto" className="lp-sec lp-cta">
        <Polvo n={12} />
        <div className="lp-cont lp-angosto lp-centro">
          <Reveal as="h2" className="font-serif lp-h2 lp-h2-claro">Recorre tu propio <em>camino espiritual</em></Reveal>
          <Reveal as="p" className="lp-lead lp-lead-oscuro" retardo={100}>Agenda una conversación y da el primer paso hacia una vida con mayor conciencia, dirección y plenitud.</Reveal>
          <Reveal retardo={200} className="lp-hero-acc lp-centrar">
            <a className="lp-btn lp-btn-oscuro" href={contacto}>{CONFIG.whatsapp ? 'Escribir por WhatsApp' : 'Escribir un correo'} <Flecha /></a>
            {CONFIG.whatsapp && <a className="lp-btn lp-btn-linea-oscuro" href={`mailto:${CONFIG.correo}`}>{CONFIG.correo}</a>}
          </Reveal>
        </div>
      </section>

      <footer className="lp-pie">
        <span className="font-serif">{CONFIG.marca}</span>
        <small>{CONFIG.subtitulo} · © {new Date().getFullYear()}</small>
      </footer>
    </div>
  );
}
```

### `components/landing/landing.css`
```css
/* Landing · Acompañamiento Espiritual · colores institucionales Dharma Kadabra */
.lp{--crema:#F8F5F0;--arena:#EFE7DA;--oro:#C59B5F;--oro-d:#7A5A24;--tinta:#2C221E;--sy:0;--p:0;font-family:'Inter',system-ui,sans-serif;color:var(--tinta);background:var(--crema);overflow-x:clip;-webkit-font-smoothing:antialiased}
.lp *{box-sizing:border-box}
.lp .font-serif{font-family:'Playfair Display',Georgia,serif;font-weight:500}
.lp em{font-style:italic;color:var(--oro)}
.lp a{color:inherit;text-decoration:none}
.lp-progreso{position:fixed;top:0;left:0;right:0;height:3px;z-index:80;background:linear-gradient(90deg,var(--oro),#ecd0a0);transform-origin:left;transform:scaleX(var(--p));pointer-events:none}

/* Cabecera */
.lp-cab{position:fixed;top:0;left:0;right:0;z-index:70;display:flex;align-items:center;justify-content:space-between;gap:24px;padding:18px clamp(20px,5vw,56px);color:var(--crema);transition:background .4s,color .4s,padding .4s,box-shadow .4s}
.lp-cab-solido{background:rgba(248,245,240,.88);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);color:var(--tinta);padding-top:12px;padding-bottom:12px;box-shadow:0 1px 0 rgba(197,155,95,.3)}
.lp-marca{display:flex;flex-direction:column;line-height:1.1}
.lp-marca span{font-size:1.2rem;letter-spacing:.01em}
.lp-marca small{font-size:.62rem;letter-spacing:.22em;text-transform:uppercase;color:var(--oro);margin-top:3px}
.lp-cab nav{display:flex;gap:34px;font-size:.85rem;letter-spacing:.04em}
.lp-cab nav a{position:relative;padding:4px 0;opacity:.88}
.lp-cab nav a::after{content:'';position:absolute;left:0;bottom:0;height:1px;width:100%;background:var(--oro);transform:scaleX(0);transform-origin:left;transition:transform .35s}
.lp-cab nav a:hover::after{transform:scaleX(1)}
@media(max-width:820px){.lp-cab nav{display:none}}

/* Botones */
.lp-btn{position:relative;overflow:hidden;display:inline-flex;align-items:center;gap:12px;padding:17px 32px;border-radius:999px;background:var(--oro);color:var(--tinta)!important;font-size:.78rem;font-weight:600;letter-spacing:.16em;text-transform:uppercase;border:1px solid var(--oro);transition:transform .35s,box-shadow .35s,background .35s}
.lp-btn::after{content:'';position:absolute;inset:0;background:linear-gradient(110deg,transparent 30%,rgba(255,255,255,.45) 50%,transparent 70%);transform:translateX(-120%);transition:transform .8s}
.lp-btn:hover{transform:translateY(-3px);box-shadow:0 14px 34px -10px rgba(197,155,95,.8)}
.lp-btn:hover::after{transform:translateX(120%)}
.lp-btn svg{transition:transform .35s}.lp-btn:hover svg{transform:translateX(4px)}
.lp-btn-mini{padding:11px 22px;font-size:.7rem}
.lp-btn-linea{background:transparent;color:var(--crema)!important;border-color:rgba(248,245,240,.45)}
.lp-btn-linea:hover{background:rgba(248,245,240,.08);box-shadow:none}
.lp-btn-oscuro{background:var(--tinta);border-color:var(--tinta);color:var(--crema)!important}
.lp-btn-oscuro:hover{box-shadow:0 14px 34px -10px rgba(44,34,30,.7)}
.lp-btn-linea-oscuro{background:transparent;border-color:rgba(44,34,30,.5);color:var(--tinta)!important}
.lp-btn-linea-oscuro:hover{background:rgba(44,34,30,.07);box-shadow:none}

/* Hero (banner sin borde) */
.lp-hero{position:relative;min-height:100svh;display:flex;align-items:center;background:var(--tinta);color:var(--crema);overflow:hidden}
.lp-hero-foto{position:absolute;top:64px;right:0;bottom:0;width:64%;z-index:1;overflow:hidden;-webkit-mask-image:linear-gradient(180deg,transparent 0,#000 16%);mask-image:linear-gradient(180deg,transparent 0,#000 16%)}
.lp-hero-foto img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 0%;filter:saturate(.96) contrast(1.04) sepia(.1);transform:translate3d(0,calc(var(--sy)*.09px),0) scale(calc(1.04 + var(--sy)*.00006));opacity:calc(1 - var(--sy)/1500);will-change:transform}
.lp-hero-foto::before{content:'';position:absolute;inset:0;z-index:2;background:linear-gradient(90deg,var(--tinta) 0%,rgba(44,34,30,.9) 14%,rgba(44,34,30,.25) 48%,transparent 72%)}
.lp-hero-foto::after{content:'';position:absolute;left:0;right:0;bottom:0;height:26%;z-index:2;background:linear-gradient(0deg,rgba(44,34,30,.92),transparent)}
.lp-mandala{color:var(--oro);pointer-events:none}
.lp-hero-mandala{position:absolute;z-index:1;width:min(78vh,760px);left:46%;top:46%;opacity:.3;mix-blend-mode:screen;transform:translate(-50%,-50%) rotate(calc(var(--sy)*.05deg));animation:lp-gira 160s linear infinite}
@keyframes lp-gira{to{rotate:360deg}}
.lp-hero-texto{position:relative;z-index:4;padding:140px clamp(24px,6vw,96px) 110px;max-width:min(680px,100%)}
.lp-ceja{font-size:.74rem;letter-spacing:.34em;text-transform:uppercase;color:var(--oro);margin:0 0 22px;font-weight:600}
.lp-ceja-oro{color:var(--oro-d)}
.lp-hero h1{font-size:clamp(2.7rem,6.2vw,5.4rem);line-height:1.04;margin:0 0 26px;letter-spacing:-.01em;text-shadow:0 2px 30px rgba(0,0,0,.35)}
.lp-lead{font-size:clamp(1.02rem,1.5vw,1.2rem);line-height:1.7;max-width:34em;margin:0 0 38px;color:rgba(248,245,240,.84)}
.lp-lead-oscuro{color:rgba(44,34,30,.82);margin-left:auto;margin-right:auto}
.lp-hero-acc{display:flex;flex-wrap:wrap;gap:16px}
.lp-centrar{justify-content:center}
.lp-hi{opacity:0;animation:lp-sube 1.1s cubic-bezier(.2,.7,.2,1) forwards;animation-delay:calc(var(--i)*150ms + 250ms)}
@keyframes lp-sube{from{opacity:0;transform:translateY(34px)}to{opacity:1;transform:none}}
.lp-bajar{position:absolute;z-index:5;left:50%;bottom:26px;width:26px;height:44px;border:1.5px solid rgba(248,245,240,.5);border-radius:14px;transform:translateX(-50%)}
.lp-bajar span{position:absolute;left:50%;top:8px;width:3px;height:8px;margin-left:-1.5px;border-radius:2px;background:var(--oro);animation:lp-rueda 1.8s ease-in-out infinite}
@keyframes lp-rueda{0%{opacity:0;transform:translateY(0)}30%{opacity:1}100%{opacity:0;transform:translateY(16px)}}

/* Polvo dorado */
.lp-polvo{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:3}
.lp-polvo i{position:absolute;left:var(--x);bottom:-12px;width:var(--s);height:var(--s);border-radius:50%;background:radial-gradient(circle,#f3dcae,var(--oro));box-shadow:0 0 10px 2px rgba(197,155,95,.6);opacity:0;animation:lp-flota var(--t) linear var(--r) infinite}
@keyframes lp-flota{0%{opacity:0;transform:translate(0,0)}12%{opacity:.8}50%{transform:translate(18px,-55vh)}88%{opacity:.5}100%{opacity:0;transform:translate(-14px,-108vh)}}

/* Revelado al hacer scroll */
.lp-rv{opacity:0;transition:opacity 1s cubic-bezier(.2,.7,.2,1) var(--d),transform 1s cubic-bezier(.2,.7,.2,1) var(--d)}
.lp-rv-up{transform:translateY(44px)}.lp-rv-left{transform:translateX(-56px)}.lp-rv-right{transform:translateX(56px)}.lp-rv-zoom{transform:scale(.86)}
.lp-rv.lp-in{opacity:1;transform:none}
span.lp-rv{display:inline-block}

/* Secciones */
.lp-sec{position:relative;padding:clamp(84px,12vw,168px) 0}
.lp-crema{background:var(--crema)}.lp-arena{background:var(--arena)}
.lp-tinta{background:var(--tinta);color:var(--crema)}
.lp-cont{width:100%;max-width:1200px;margin:0 auto;padding:0 clamp(22px,5vw,52px);position:relative;z-index:2}
.lp-angosto{max-width:920px}.lp-centro{text-align:center}
.lp-grande{font-size:clamp(1.65rem,3.5vw,2.85rem);line-height:1.32;margin:0;letter-spacing:-.005em}
.lp-grande-mediano{font-size:clamp(1.5rem,3vw,2.4rem)}
.lp-palabras span{opacity:.16;transition:opacity .45s ease,color .45s}
.lp-palabras span.lp-lit{opacity:1}
.lp-h2{font-size:clamp(2rem,4.4vw,3.6rem);line-height:1.1;margin:0 0 24px}
.lp-h2-claro{color:var(--tinta)}.lp-h2-claro em{color:#fff8ec}
.lp-parrafo{font-size:clamp(1.02rem,1.4vw,1.14rem);line-height:1.85;color:rgba(44,34,30,.82);margin:0 0 36px}

/* Enfoque */
.lp-dos{display:grid;grid-template-columns:.9fr 1.1fr;gap:clamp(40px,7vw,110px);align-items:start}
.lp-fijo{position:sticky;top:130px}
.lp-fijo-mandala{width:min(100%,380px);margin-top:36px;opacity:.5;transform:rotate(calc(var(--sy)*.06deg))}
.lp-pilares{list-style:none;margin:0 0 34px;padding:0}
.lp-pilar{display:flex;gap:26px;align-items:flex-start;padding:26px 0;border-top:1px solid rgba(122,90,36,.3)}
.lp-pilar:last-child{border-bottom:1px solid rgba(122,90,36,.3)}
.lp-pilar b{font-size:2.1rem;color:var(--oro);min-width:56px;font-weight:500}
.lp-pilar h3{margin:0 0 4px;font-size:1.12rem;font-weight:600}.lp-pilar p{margin:0;color:rgba(44,34,30,.7);line-height:1.6}
.lp-trio{display:flex;flex-wrap:wrap;gap:12px}
.lp-chip{padding:11px 22px;border:1px solid var(--oro);border-radius:999px;font-size:.86rem;color:var(--oro-d);background:rgba(255,255,255,.4)}

/* Cartas */
.lp-encab{max-width:760px;margin:0 auto clamp(48px,7vw,90px);text-align:center}
.lp-cartas{display:grid;grid-template-columns:repeat(4,1fr);gap:22px}
.lp-carta{position:relative;padding:38px 28px 34px;border-radius:24px;background:#fff;border:1px solid rgba(197,155,95,.35);transition:opacity 1s var(--d),transform .5s,box-shadow .5s,border-color .5s}
.lp-carta.lp-in:hover{transform:translateY(-10px);box-shadow:0 30px 60px -28px rgba(122,90,36,.55);border-color:var(--oro)}
.lp-carta-n{position:absolute;right:22px;top:16px;font-size:3rem;color:rgba(197,155,95,.22);line-height:1}
.lp-carta-ico{display:block;color:var(--oro-d);margin-bottom:22px}
.lp-carta h3{font-size:1.35rem;margin:0 0 10px;line-height:1.2}
.lp-carta p{margin:0;color:rgba(44,34,30,.72);line-height:1.65;font-size:.96rem}

/* Creencia */
.lp-creencia{overflow:hidden}
.lp-creencia-mandala{position:absolute;left:50%;top:50%;width:min(130vw,1100px);opacity:.16;transform:translate(-50%,-50%) rotate(calc(var(--sy)*-.05deg))}
.lp-frase{font-size:clamp(1.35rem,2.7vw,2.1rem);line-height:1.5;margin:0 0 42px;color:rgba(248,245,240,.9)}
.lp-cuatro{display:flex;flex-wrap:wrap;justify-content:center;gap:10px clamp(18px,4vw,52px)}
.lp-palabra{font-size:clamp(2.2rem,6.4vw,4.8rem);font-style:italic;color:var(--oro);line-height:1.1;text-shadow:0 0 40px rgba(197,155,95,.35)}

/* Misión */
.lp-sello{width:96px;margin:0 auto 34px}.lp-sello .lp-mandala{width:100%;color:var(--oro-d);animation:lp-gira 90s linear infinite}

/* CTA */
.lp-cta{background:linear-gradient(135deg,#C59B5F 0%,#dcbb84 52%,#C59B5F 100%);overflow:hidden}
.lp-cta .lp-polvo i{background:#fff6e2;box-shadow:0 0 12px 3px rgba(255,246,226,.7)}
.lp-pie{display:flex;flex-direction:column;align-items:center;gap:4px;padding:38px 20px;background:var(--tinta);color:rgba(248,245,240,.8);text-align:center}
.lp-pie span{font-size:1.1rem;color:var(--crema)}.lp-pie small{font-size:.7rem;letter-spacing:.18em;text-transform:uppercase;color:var(--oro)}

/* Responsive */
@media(max-width:1020px){.lp-cartas{grid-template-columns:repeat(2,1fr)}}
@media(max-width:820px){
  .lp-hero{display:block;min-height:0}
  .lp-hero-foto{position:relative;top:0;width:100%;height:72svh;min-height:420px;-webkit-mask-image:none;mask-image:none}
  .lp-marca span{font-size:1rem}.lp-marca small{display:none}
  .lp-hero-foto img{object-position:50% 12%}
  .lp-hero-foto::before{background:linear-gradient(0deg,var(--tinta) 0%,rgba(44,34,30,.7) 22%,transparent 55%),linear-gradient(180deg,rgba(33,25,21,.55),transparent 22%)}
  .lp-hero-foto::after{display:none}
  .lp-hero-mandala{left:50%;top:42%;width:120vw}
  .lp-hero-texto{margin-top:-150px;padding:0 24px 96px}
  .lp-hero-acc .lp-btn{width:100%;justify-content:center}
  .lp-dos{grid-template-columns:1fr}.lp-fijo{position:static}.lp-fijo-mandala{display:none}
  .lp-cartas{grid-template-columns:1fr}
  .lp-bajar{display:none}
}
@media(prefers-reduced-motion:reduce){
  .lp *,.lp *::before,.lp *::after{animation:none!important;transition:none!important}
  .lp-rv{opacity:1;transform:none}.lp-hi{opacity:1}.lp-palabras span{opacity:1}
  .lp-hero-foto img{transform:none;opacity:1}
}
```
