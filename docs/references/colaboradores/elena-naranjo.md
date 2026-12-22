> **Nota de implementación (Dharma Kadabra).** Este es el documento que entregó
> el cliente, tal cual. Lo construido vive en
> `app/colaboradores/elena-naranjo/{page.tsx,Elena.tsx,elena.css}`, la foto en
> `public/media/colaboradores/elena-naranjo.jpg` y el contenido compartido con la
> tarjeta de la Home en `lib/data/elena-naranjo.ts`. Donde el documento y el
> sitio no coincidían se siguió el sitio: ruta `/colaboradores/elena-naranjo`,
> título «Psic. Elena Naranjo · Dharma Kadabra», cabecera y pie del sitio en
> lugar de los propios, y la cita se agenda en `/agenda` (sin `?servicio=`,
> porque la psicoterapia no está entre los servicios agendables).

# Landing · Psic. Elena Naranjo (psicoterapia cognitivo conductual)
## Documentación para Arena

Segunda landing con la **misma arquitectura** que la de Acompañamiento Espiritual (componente cliente de React/Next.js + CSS plano, sin librerías, mismas fuentes y colores: Crema #F8F5F0, Oro #C59B5F, Tinta #2C221E, oro oscuro #7A5A24; Playfair Display + Inter), pero con **otra UI y otra UX** para que cada perfil tenga identidad propia. Todas las clases llevan el prefijo `el-` y no chocan con las de la otra landing (`lp-`): pueden vivir en el mismo proyecto.

## 1. Qué contiene (de arriba abajo)
1. **Hero claro, foto a sangre a la izquierda** (en la otra landing el hero es oscuro y la foto va a la derecha). La foto se mueve con parallax y se funde con el fondo crema; dos etiquetas de cristal flotan sobre ella («Maestría» y «Enfoque integrativo»).
2. **Mi historia:** línea de tiempo vertical con números que **cuentan hacia arriba** (30 → +15 → Hoy) y título fijo (sticky).
3. **Enfoque (pregunta y respuesta interactiva):** «¿Por qué psicoterapia cognitivo conductual, si no es holística?» con un diagrama orbital «Tú» y tres áreas (cognitivo, emocional, espiritual). Se pueden tocar los nodos o las pestañas; si nadie interactúa, rota sola cada 4 s.
4. **Roles:** franja oscura con las palabras *mujer · madre · hija · hermana · aliada* en letras gigantes que **corren con el scroll** (alternan relleno y contorno dorado).
5. **Aliada:** el párrafo del trabajo en equipo se ilumina palabra por palabra al bajar.
6. **Camino (scroll horizontal anclado):** al bajar, la sección se queda fija y las tarjetas «Identificar → Elegir → Caminar con menos dolor» se deslizan en horizontal con barra de progreso. En móvil se convierte en tarjetas apiladas.
7. **Cierre oscuro** «Con amor y respeto, aquí te acompaño», firma «Psic. Elena Naranjo» y botones de contacto; pie de página.
Extras comunes: barra dorada de progreso arriba, cabecera translúcida al bajar, botones con brillo. Respeta «reducir movimiento» del sistema.

## 2. Archivos y dónde van
| Archivo | Destino |
|---|---|
| `Elena.tsx` | `components/landing-elena/Elena.tsx` |
| `elena.css` | `components/landing-elena/elena.css` |
| `elena.jpg` (escritorio, 864×1152) | `public/landing/elena.jpg` |
| `elena-m.jpg` (móvil, 640 px) | `public/landing/elena-m.jpg` |

Las dos fotos se entregan con este documento (es la foto que envió el cliente; no se usan imágenes externas).

## 3. Pasos
1. Copia los 4 archivos a las rutas de la tabla.
2. Crea la página, por ejemplo `app/psic-elena-naranjo/page.tsx`:
```tsx
import Elena from '@/components/landing-elena/Elena';
import '@/components/landing-elena/elena.css';
export const metadata = { title: 'Psic. Elena Naranjo · Psicoterapia cognitivo conductual', description: 'Acompañamiento psicológico integrativo: elecciones conscientes con conductas vivientes.' };
export default function Page() { return <Elena />; }
```
3. Playfair Display e Inter ya están en el sitio; el CSS usa `font-family` directo. Si Arena usa `next/font`, asigna esas familias o ajusta las reglas `.el` y `.el .font-serif`.
4. **Edita `CONFIG`** al inicio de `Elena.tsx`:
   - `whatsapp`: número con lada y solo dígitos (ej. `5216641234567`). Vacío = los botones envían correo.
   - `correo`: hoy `hola@dharmakadabra.mx` (**provisional**, confirmar con la Psic. Elena).
5. Compila y prueba (`tsc`/`next build`).

## 4. Sobre el texto
Se conserva el mensaje y la voz de la Psic. Elena en primera persona. Solo se corrigieron erratas y puntuación del original («podris», «una madres», signos de pregunta, «holistico») y se ordenó la información en secciones; los títulos de apoyo («Una vocación que esperó su momento», «Tres movimientos…», etc.) se derivan de su texto. Las cifras son las suyas: **30 años** al entrar a la carrera y **15 años más** hasta cumplir el proyecto; no se calcula su edad actual. No se inventaron cédula, precios, testimonios ni años de experiencia.

## 5. Qué confirmar con la Psic. Elena
WhatsApp, correo, si desea mostrar cédula profesional o modalidades de consulta (en línea/presencial), y si quiere agregar redes sociales. Se pueden añadir sin cambiar la estructura.

## 6. Comprobaciones
- Escritorio (1366 px) y móvil (390 px): sin errores en consola y sin scroll horizontal.
- En escritorio la sección «Camino» se ancla y avanza en horizontal al bajar; en móvil queda apilada.
- No probado en iPhone/Safari reales.

## 7. Código

### `components/landing-elena/Elena.tsx`
```tsx
'use client';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';

/* ───────── Configuración editable ───────── */
export const CONFIG = {
  marca: 'Psic. Elena Naranjo',
  subtitulo: 'Psicoterapia cognitivo conductual',
  whatsapp: '', // solo dígitos con lada, ej. 5216641234567. Vacío = los botones envían correo
  correo: 'hola@dharmakadabra.mx', // provisional: confirmar con la Psic. Elena
  foto: '/landing/elena.jpg',
  fotoMovil: '/landing/elena-m.jpg',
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
const acota = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

function Reveal({ children, tipo = 'up', retardo = 0, className = '', as: Tag = 'div' }: { children: ReactNode; tipo?: 'up' | 'left' | 'right' | 'zoom'; retardo?: number; className?: string; as?: 'div' | 'p' | 'h2' | 'h3' | 'li' | 'span' }) {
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
  return <T ref={ref as never} className={`el-rv el-rv-${tipo} ${dentro ? 'el-in' : ''} ${className}`} style={{ '--d': `${retardo}ms` } as CSSProperties}>{children}</T>;
}

/** Número que cuenta hacia arriba al entrar en pantalla. */
function Cuenta({ hasta, prefijo = '' }: { hasta: number; prefijo?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ir = () => { const t0 = performance.now(); const paso = (t: number) => { const k = acota((t - t0) / 1600); setN(Math.round(hasta * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(paso); }; requestAnimationFrame(paso); };
    if (!('IntersectionObserver' in window)) { setN(hasta); return; }
    const o = new IntersectionObserver(([x]) => { if (x.isIntersecting) { ir(); o.disconnect(); } }, { threshold: .6 });
    o.observe(el);
    return () => o.disconnect();
  }, [hasta]);
  return <span ref={ref}>{prefijo}{n}</span>;
}

/** Texto que se ilumina palabra por palabra con el scroll. */
function PalabrasScroll({ texto, className = '' }: { texto: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const palabras = texto.split(' ');
  const [lit, setLit] = useState(0);
  useEffect(() => alScroll(() => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect(), h = innerHeight;
    const p = acota((h * .86 - r.top) / (h * .55 + r.height * .6));
    setLit((a) => { const n = Math.round(p * palabras.length); return a === n ? a : n; });
  }), [palabras.length]);
  return <p ref={ref} className={`el-palabras ${className}`} aria-label={texto}>{palabras.map((w, i) => <span key={i} aria-hidden className={i < lit ? 'el-lit' : ''}>{w} </span>)}</p>;
}

const Flecha = () => <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 12h14M13 6l6 6-6 6" /></svg>;

function Anillos({ className = '' }: { className?: string }) {
  return (
    <svg className={`el-anillos ${className}`} viewBox="-200 -200 400 400" fill="none" stroke="currentColor" strokeWidth=".9" aria-hidden>
      {[190, 150, 110, 70].map((r, i) => <circle key={r} r={r} strokeDasharray={i % 2 ? '2 8' : undefined} opacity={.85 - i * .12} />)}
      {[0, 120, 240].map((a) => <g key={a} transform={`rotate(${a})`}><circle cx="0" cy="-150" r="5" fill="currentColor" stroke="none" /><circle cx="0" cy="-110" r="3" fill="currentColor" stroke="none" opacity=".6" /></g>)}
    </svg>
  );
}

/* ───────── Datos ───────── */
const AREAS = [
  { id: 'mente', t: 'Lo cognitivo', k: 'El mundo de las ideas', d: 'Los procesos mentales: cómo piensas, qué te dices y qué sistema de ideas sostiene tus conductas. Aquí es donde te acompaño, de manera integrativa.' },
  { id: 'emocion', t: 'Lo emocional', k: 'Lo que sientes', d: 'Tu área emocional también es parte del camino. Encontrarte e integrarla es parte de seguir creciendo.' },
  { id: 'espiritu', t: 'Lo espiritual', k: 'Lo intuitivo', d: 'Lo holístico vive en ti: en seguir creciendo de manera intuitiva y en integrar tu área espiritual con todo lo demás.' },
];
const ROLES = ['mujer', 'madre', 'hija', 'hermana', 'aliada'];
const PASOS = [
  { n: '01', t: 'Identificar', d: 'Reconocer, en equipo, el sistema que ahora te genera conflictos.' },
  { n: '02', t: 'Elegir', d: 'Decidir con conciencia si quieres reestructurarlo o mantenerlo. Son elecciones conscientes con conductas vivientes.' },
  { n: '03', t: 'Caminar con menos dolor', d: 'Crear estrategias menos dolorosas para andar nuestros caminos.' },
];

/* ───────── Página ───────── */
export default function Elena() {
  const raiz = useRef<HTMLDivElement>(null);
  const [solido, setSolido] = useState(false);
  const [area, setArea] = useState(0);
  const manual = useRef(false);
  const camSec = useRef<HTMLElement>(null), camPista = useRef<HTMLDivElement>(null), camBarra = useRef<HTMLDivElement>(null);

  useEffect(() => alScroll(() => {
    const el = raiz.current;
    if (el) {
      const y = scrollY, max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      el.style.setProperty('--sy', String(y));
      el.style.setProperty('--p', String(y / max));
    }
    setSolido(scrollY > 50);
    const s = camSec.current, p = camPista.current, b = camBarra.current;
    if (s && p && b) {
      if (innerWidth <= 820) { p.style.transform = ''; b.style.transform = 'scaleX(1)'; return; }
      const r = s.getBoundingClientRect(), k = acota(-r.top / Math.max(1, s.offsetHeight - innerHeight));
      p.style.transform = `translate3d(${-k * Math.max(0, p.scrollWidth - innerWidth)}px,0,0)`;
      b.style.transform = `scaleX(${k})`;
    }
  }), []);

  useEffect(() => {
    const t = setInterval(() => { if (!manual.current) setArea((a) => (a + 1) % AREAS.length); }, 4200);
    return () => clearInterval(t);
  }, []);

  const contacto = CONFIG.whatsapp
    ? `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent('Hola Psic. Elena, me gustaría agendar una primera cita.')}`
    : `mailto:${CONFIG.correo}?subject=${encodeURIComponent('Primera cita · Psic. Elena Naranjo')}`;
  const act = AREAS[area];

  return (
    <div ref={raiz} className="el">
      <div className="el-progreso" aria-hidden />
      <header className={`el-cab ${solido ? 'el-cab-solido' : ''}`}>
        <a href="#inicio" className="el-marca"><span className="font-serif">{CONFIG.marca}</span><small>{CONFIG.subtitulo}</small></a>
        <nav aria-label="Secciones"><a href="#historia">Mi historia</a><a href="#enfoque">Enfoque</a><a href="#camino">Camino</a></nav>
        <a className="el-btn el-btn-mini" href={contacto}>Agendar</a>
      </header>

      {/* HERO · foto a sangre, mitad izquierda */}
      <section id="inicio" className="el-hero">
        <div className="el-hero-foto">
          <picture>
            <source media="(max-width:820px)" srcSet={CONFIG.fotoMovil} />
            <img src={CONFIG.foto} alt="Psic. Elena Naranjo sonriendo, sentada en su consultorio" decoding="async" fetchPriority="high" />
          </picture>
          <div className="el-chip el-chip-a"><b>Maestría</b><span>Psicoterapia cognitivo conductual</span></div>
          <div className="el-chip el-chip-b"><b>Enfoque integrativo</b><span>Mente · emoción · espíritu</span></div>
        </div>
        <div className="el-hero-texto">
          <p className="el-ceja el-hi" style={{ '--i': 0 } as CSSProperties}>Psicóloga de profesión y pasión</p>
          <h1 className="font-serif el-hi" style={{ '--i': 1 } as CSSProperties}>Elecciones conscientes, <em>conductas vivientes</em></h1>
          <p className="el-lead el-hi" style={{ '--i': 2 } as CSSProperties}>Te acompaño en lo cognitivo, “el mundo de las ideas”, y en integrar tu área emocional y espiritual para caminar con amor y respeto.</p>
          <div className="el-acc el-hi" style={{ '--i': 3 } as CSSProperties}>
            <a className="el-btn" href={contacto}>Agendar mi primera cita <Flecha /></a>
            <a className="el-btn el-btn-linea" href="#historia">Conocer mi historia</a>
          </div>
        </div>
      </section>

      {/* HISTORIA · línea de tiempo con números */}
      <section id="historia" className="el-sec el-crema">
        <div className="el-cont el-dos">
          <div className="el-fijo">
            <Reveal as="p" className="el-ceja el-ceja-oro">Mi historia</Reveal>
            <Reveal as="h2" className="font-serif el-h2" retardo={80}>Una vocación que <em>esperó su momento</em></Reveal>
          </div>
          <ol className="el-tiempo">
            <Reveal as="li" className="el-hito">
              <b className="font-serif"><Cuenta hasta={30} /></b>
              <div><h3>Escasos 30 años</h3><p>Cuando entré a la carrera de psicología tenía escasos 30 años.</p></div>
            </Reveal>
            <Reveal as="li" className="el-hito" retardo={120}>
              <b className="font-serif"><Cuenta hasta={15} prefijo="+" /></b>
              <div><h3>La vida y quince años más</h3><p>Tuvo que pasar la vida y 15 años más para que mi proyecto se cumpliera.</p></div>
            </Reveal>
            <Reveal as="li" className="el-hito" retardo={240}>
              <b className="font-serif">Hoy</b>
              <div><h3>Maestría en psicoterapia cognitivo conductual</h3><p>Actualmente cuento con una maestría en psicoterapia cognitivo conductual.</p></div>
            </Reveal>
          </ol>
        </div>
      </section>

      {/* ENFOQUE · pregunta y respuesta interactiva */}
      <section id="enfoque" className="el-sec el-arena">
        <div className="el-cont el-angosto el-centro">
          <Reveal as="p" className="el-ceja el-ceja-oro">Podrías preguntarme</Reveal>
          <Reveal as="h2" className="font-serif el-h2 el-pregunta" retardo={80}>¿Por qué psicoterapia cognitivo conductual, <em>si no es holística?</em></Reveal>
        </div>
        <div className="el-cont el-enfoque">
          <div className="el-orbita" aria-hidden>
            <Anillos className="el-orbita-anillos" />
            <div className="el-centro-tu font-serif">Tú</div>
            {AREAS.map((a, i) => <button key={a.id} tabIndex={-1} className={`el-nodo el-nodo-${i} ${area === i ? 'el-nodo-on' : ''}`} onClick={() => { manual.current = true; setArea(i); }}>{a.t}</button>)}
          </div>
          <div className="el-resp">
            <Reveal as="p" className="el-parrafo">Porque para llegar a la salud y al bienestar físico y emocional hay un camino que inicia en la mente. ¿Y lo holístico dónde queda? <b>En ti</b>: en seguir creciendo de manera intuitiva, en encontrarte e integrar tu área espiritual y tu área emocional.</Reveal>
            <div className="el-tabs" role="tablist" aria-label="Áreas del acompañamiento">
              {AREAS.map((a, i) => <button key={a.id} role="tab" aria-selected={area === i} className={area === i ? 'el-tab el-tab-on' : 'el-tab'} onClick={() => { manual.current = true; setArea(i); }}>{a.t}</button>)}
            </div>
            <div className="el-panel" role="tabpanel" key={act.id}>
              <small>{act.k}</small>
              <p>{act.d}</p>
            </div>
            <p className="el-nota">Y yo, si me lo permites, te acompaño de manera integrativa en lo cognitivo (los procesos mentales), que yo refiero como “el mundo de las ideas”.</p>
          </div>
        </div>
      </section>

      {/* ROLES · letrero que corre con el scroll */}
      <section className="el-roles" aria-label="Quién soy">
        <p className="el-roles-ini">Soy una persona,</p>
        <div className="el-cinta" aria-hidden><div style={{ transform: 'translate3d(calc(var(--sy)*-.35px),0,0)' }}>{[...ROLES, ...ROLES, ...ROLES].map((r, i) => <span key={i} className="font-serif">{r}<i>·</i></span>)}</div></div>
        <span className="el-sr">una mujer, una madre, una hija, una hermana y una aliada.</span>
      </section>

      {/* ALIADA · párrafo que se ilumina */}
      <section className="el-sec el-crema">
        <div className="el-cont el-angosto">
          <Reveal as="p" className="el-ceja el-ceja-oro">Una aliada en tu camino</Reveal>
          <PalabrasScroll className="el-grande font-serif" texto="Una aliada que, si tú me lo permites, te acompañará con un trabajo en equipo a identificar, y elegir reestructurar o mantener, el sistema que ahora te genera conflictos. Yo lo nombro: elecciones conscientes con conductas vivientes, creando estrategias menos dolorosas para andar nuestros caminos." />
        </div>
      </section>

      {/* CAMINO · scroll horizontal anclado */}
      <section id="camino" ref={camSec} className="el-camino">
        <div className="el-camino-pega">
          <div className="el-camino-cab el-cont">
            <p className="el-ceja">Trabajo en equipo</p>
            <div className="el-barra"><div ref={camBarra} /></div>
          </div>
          <div ref={camPista} className="el-pista">
            <div className="el-pista-ini"><h2 className="font-serif el-h2">Tres movimientos <em>para andar tu camino</em></h2><p>Desliza hacia abajo: el camino avanza contigo.</p></div>
            {PASOS.map((p) => <article key={p.n} className="el-paso"><span className="font-serif">{p.n}</span><h3 className="font-serif">{p.t}</h3><p>{p.d}</p></article>)}
          </div>
        </div>
      </section>

      {/* CIERRE */}
      <section id="contacto" className="el-sec el-cierre">
        <Anillos className="el-cierre-anillos" />
        <div className="el-cont el-angosto el-centro">
          <Reveal as="p" className="el-ceja">Cuando estés lista o listo</Reveal>
          <Reveal as="h2" className="font-serif el-h2 el-h2-claro" retardo={80}>Con amor y respeto, <em>aquí te acompaño</em></Reveal>
          <Reveal as="p" className="el-firma font-serif" tipo="zoom" retardo={160}>Psic. Elena Naranjo</Reveal>
          <Reveal className="el-acc el-centrar" retardo={260}>
            <a className="el-btn" href={contacto}>{CONFIG.whatsapp ? 'Escribir por WhatsApp' : 'Escribir un correo'} <Flecha /></a>
            {CONFIG.whatsapp && <a className="el-btn el-btn-linea" href={`mailto:${CONFIG.correo}`}>{CONFIG.correo}</a>}
          </Reveal>
        </div>
      </section>
      <footer className="el-pie"><span className="font-serif">{CONFIG.marca}</span><small>{CONFIG.subtitulo} · © {new Date().getFullYear()}</small></footer>
    </div>
  );
}
```

### `components/landing-elena/elena.css`
```css
/* Landing · Psic. Elena Naranjo · colores institucionales Dharma Kadabra */
.el{--crema:#F8F5F0;--arena:#EFE7DA;--oro:#C59B5F;--oro-d:#7A5A24;--tinta:#2C221E;--sy:0;--p:0;font-family:'Inter',system-ui,sans-serif;color:var(--tinta);background:var(--crema);overflow-x:clip;-webkit-font-smoothing:antialiased}
.el *{box-sizing:border-box}
.el .font-serif{font-family:'Playfair Display',Georgia,serif;font-weight:500}
.el em{font-style:italic;color:var(--oro-d)}
.el a{color:inherit;text-decoration:none}
.el-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.el-progreso{position:fixed;top:0;left:0;right:0;height:3px;z-index:80;background:linear-gradient(90deg,var(--oro),#ecd0a0);transform-origin:left;transform:scaleX(var(--p));pointer-events:none}

/* Cabecera (clara) */
.el-cab{position:fixed;top:0;left:0;right:0;z-index:70;display:flex;align-items:center;justify-content:space-between;gap:24px;padding:18px clamp(20px,5vw,56px);color:var(--tinta);background:linear-gradient(180deg,rgba(248,245,240,.92),rgba(248,245,240,0));transition:background .4s,padding .4s,box-shadow .4s}
.el-cab-solido{background:rgba(248,245,240,.9);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);padding-top:12px;padding-bottom:12px;box-shadow:0 1px 0 rgba(197,155,95,.3)}
.el-marca{display:flex;flex-direction:column;line-height:1.1}
.el-marca span{font-size:1.2rem}
.el-marca small{font-size:.62rem;letter-spacing:.2em;text-transform:uppercase;color:var(--oro-d);margin-top:3px}
.el-cab nav{display:flex;gap:34px;font-size:.85rem;letter-spacing:.04em}
.el-cab nav a{position:relative;padding:4px 0}
.el-cab nav a::after{content:'';position:absolute;left:0;bottom:0;height:1px;width:100%;background:var(--oro);transform:scaleX(0);transform-origin:left;transition:transform .35s}
.el-cab nav a:hover::after{transform:scaleX(1)}

/* Botones */
.el-btn{position:relative;overflow:hidden;display:inline-flex;align-items:center;gap:12px;padding:17px 32px;border-radius:999px;background:var(--tinta);color:var(--crema)!important;font-size:.78rem;font-weight:600;letter-spacing:.16em;text-transform:uppercase;border:1px solid var(--tinta);transition:transform .35s,box-shadow .35s,background .35s}
.el-btn::after{content:'';position:absolute;inset:0;background:linear-gradient(110deg,transparent 30%,rgba(255,255,255,.28) 50%,transparent 70%);transform:translateX(-120%);transition:transform .8s}
.el-btn:hover{transform:translateY(-3px);box-shadow:0 14px 34px -12px rgba(44,34,30,.65)}
.el-btn:hover::after{transform:translateX(120%)}
.el-btn svg{transition:transform .35s}.el-btn:hover svg{transform:translateX(4px)}
.el-btn-mini{padding:11px 22px;font-size:.7rem;background:var(--oro);border-color:var(--oro);color:var(--tinta)!important}
.el-btn-linea{background:transparent;color:var(--tinta)!important;border-color:rgba(44,34,30,.4)}
.el-btn-linea:hover{background:rgba(44,34,30,.06);box-shadow:none}
.el-cierre .el-btn{background:var(--oro);border-color:var(--oro);color:var(--tinta)!important}
.el-cierre .el-btn-linea{background:transparent;border-color:rgba(248,245,240,.5);color:var(--crema)!important}
.el-acc{display:flex;flex-wrap:wrap;gap:16px}.el-centrar{justify-content:center}

/* Hero claro, foto a sangre a la izquierda */
.el-hero{position:relative;min-height:100svh;display:grid;grid-template-columns:50% 50%;align-items:center;background:var(--crema);overflow:hidden}
.el-hero-foto{position:relative;align-self:stretch;overflow:hidden;min-height:100svh}
.el-hero-foto img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 30%;transform:translate3d(0,calc(var(--sy)*.08px),0) scale(calc(1.05 + var(--sy)*.00005));will-change:transform}
.el-hero-foto::after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,transparent 62%,var(--crema) 100%),linear-gradient(0deg,rgba(44,34,30,.28),transparent 30%)}
.el-chip{position:absolute;z-index:3;display:flex;flex-direction:column;gap:2px;padding:14px 20px;border-radius:18px;background:rgba(248,245,240,.82);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border:1px solid rgba(197,155,95,.5);box-shadow:0 18px 40px -22px rgba(44,34,30,.6);animation:el-flota 6s ease-in-out infinite}
.el-chip b{font-size:.74rem;letter-spacing:.2em;text-transform:uppercase;color:var(--oro-d)}
.el-chip span{font-size:.92rem}
.el-chip-a{left:7%;bottom:15%}
.el-chip-b{right:12%;top:24%;animation-delay:-3s}
@keyframes el-flota{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
.el-hero-texto{position:relative;z-index:2;padding:130px clamp(24px,5vw,84px) 100px clamp(8px,2vw,36px);max-width:680px}
.el-ceja{font-size:.74rem;letter-spacing:.32em;text-transform:uppercase;color:var(--oro);margin:0 0 22px;font-weight:600}
.el-ceja-oro{color:var(--oro-d)}
.el-hero h1{font-size:clamp(2.4rem,4.8vw,4.3rem);line-height:1.08;margin:0 0 26px;letter-spacing:-.01em}
.el-lead{font-size:clamp(1.02rem,1.4vw,1.18rem);line-height:1.75;max-width:33em;margin:0 0 36px;color:rgba(44,34,30,.82)}
.el-hi{opacity:0;animation:el-sube 1.1s cubic-bezier(.2,.7,.2,1) forwards;animation-delay:calc(var(--i)*150ms + 250ms)}
@keyframes el-sube{from{opacity:0;transform:translateY(34px)}to{opacity:1;transform:none}}

/* Revelado */
.el-rv{opacity:0;transition:opacity 1s cubic-bezier(.2,.7,.2,1) var(--d),transform 1s cubic-bezier(.2,.7,.2,1) var(--d)}
.el-rv-up{transform:translateY(44px)}.el-rv-left{transform:translateX(-56px)}.el-rv-right{transform:translateX(56px)}.el-rv-zoom{transform:scale(.88)}
.el-rv.el-in{opacity:1;transform:none}
span.el-rv{display:inline-block}

/* Secciones */
.el-sec{position:relative;padding:clamp(84px,12vw,160px) 0}
.el-crema{background:var(--crema)}.el-arena{background:var(--arena)}
.el-cont{width:100%;max-width:1200px;margin:0 auto;padding:0 clamp(22px,5vw,52px);position:relative;z-index:2}
.el-angosto{max-width:920px}.el-centro{text-align:center}
.el-h2{font-size:clamp(2rem,4.2vw,3.5rem);line-height:1.12;margin:0 0 24px}
.el-h2-claro{color:var(--crema)}.el-h2-claro em{color:var(--oro)}
.el-parrafo{font-size:clamp(1.02rem,1.4vw,1.14rem);line-height:1.85;color:rgba(44,34,30,.84);margin:0 0 30px}
.el-grande{font-size:clamp(1.55rem,3.2vw,2.6rem);line-height:1.36;margin:0}
.el-palabras span{opacity:.16;transition:opacity .45s ease}.el-palabras span.el-lit{opacity:1}

/* Historia */
.el-dos{display:grid;grid-template-columns:.9fr 1.1fr;gap:clamp(40px,7vw,110px);align-items:start}
.el-fijo{position:sticky;top:130px}
.el-tiempo{list-style:none;margin:0;padding:0 0 0 38px;position:relative}
.el-tiempo::before{content:'';position:absolute;left:0;top:10px;bottom:10px;width:2px;background:linear-gradient(180deg,var(--oro),rgba(197,155,95,.15))}
.el-hito{position:relative;display:grid;grid-template-columns:150px 1fr;gap:26px;align-items:baseline;padding:0 0 clamp(44px,6vw,72px)}
.el-hito::before{content:'';position:absolute;left:-46px;top:18px;width:16px;height:16px;border-radius:50%;background:var(--crema);border:2px solid var(--oro);box-shadow:0 0 0 6px rgba(197,155,95,.18)}
.el-hito b{font-size:clamp(2.8rem,5.4vw,4.4rem);line-height:1;color:var(--oro);font-weight:500}
.el-hito h3{font-size:1.15rem;margin:0 0 6px;font-weight:600}.el-hito p{margin:0;color:rgba(44,34,30,.74);line-height:1.7}

/* Enfoque */
.el-pregunta{margin-bottom:0}
.el-enfoque{display:grid;grid-template-columns:.95fr 1.05fr;gap:clamp(30px,6vw,90px);align-items:center;margin-top:clamp(40px,6vw,80px)}
.el-orbita{position:relative;width:min(100%,420px);aspect-ratio:1;margin:0 auto}
.el-orbita-anillos{position:absolute;inset:0;width:100%;height:100%;color:var(--oro);opacity:.7;animation:el-gira 120s linear infinite}
@keyframes el-gira{to{rotate:360deg}}
.el-centro-tu{position:absolute;left:50%;top:50%;width:104px;height:104px;margin:-52px 0 0 -52px;border-radius:50%;display:grid;place-items:center;background:var(--tinta);color:var(--oro);font-size:1.7rem;font-style:italic;box-shadow:0 0 0 10px rgba(197,155,95,.2)}
.el-nodo{position:absolute;transform:translate(-50%,-50%);padding:11px 20px;border-radius:999px;border:1px solid var(--oro);background:var(--crema);color:var(--oro-d);font:600 .82rem 'Inter',sans-serif;cursor:pointer;transition:background .4s,color .4s,transform .4s,box-shadow .4s;white-space:nowrap}
.el-nodo-0{left:50%;top:7%}.el-nodo-1{left:90%;top:72%}.el-nodo-2{left:10%;top:72%}
.el-nodo-on{background:var(--tinta);color:var(--crema);border-color:var(--tinta);transform:translate(-50%,-50%) scale(1.12);box-shadow:0 14px 28px -12px rgba(44,34,30,.6)}
.el-tabs{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:18px}
.el-tab{padding:10px 20px;border-radius:999px;border:1px solid rgba(122,90,36,.4);background:transparent;color:var(--oro-d);font:600 .82rem 'Inter',sans-serif;cursor:pointer;transition:all .35s}
.el-tab-on{background:var(--tinta);border-color:var(--tinta);color:var(--crema)}
.el-panel{padding:26px 28px;border-radius:22px;background:#fff;border:1px solid rgba(197,155,95,.4);animation:el-entra .6s cubic-bezier(.2,.7,.2,1);min-height:170px}
.el-panel small{display:block;font-size:.72rem;letter-spacing:.22em;text-transform:uppercase;color:var(--oro-d);margin-bottom:10px;font-weight:600}
.el-panel p{margin:0;line-height:1.75;color:rgba(44,34,30,.84)}
@keyframes el-entra{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
.el-nota{margin:22px 0 0;line-height:1.75;font-style:italic;font-family:'Playfair Display',serif;font-size:1.08rem;color:rgba(44,34,30,.82)}

/* Roles: cinta ligada al scroll */
.el-roles{background:var(--tinta);color:var(--crema);overflow:hidden;padding:clamp(60px,9vw,110px) 0 clamp(40px,6vw,80px)}
.el-roles-ini{margin:0 0 6px clamp(22px,5vw,52px);font-size:.78rem;letter-spacing:.32em;text-transform:uppercase;color:var(--oro)}
.el-cinta>div{display:flex;white-space:nowrap;will-change:transform}
.el-cinta span{font-size:clamp(4.4rem,15vw,12rem);font-style:italic;line-height:1.1;padding-right:.18em;color:var(--oro)}
.el-cinta span:nth-child(even){color:transparent;-webkit-text-stroke:1.2px var(--oro)}
.el-cinta i{font-style:normal;color:var(--crema);opacity:.4;padding-left:.25em}

/* Camino: scroll horizontal anclado */
.el-camino{position:relative;height:340vh;background:var(--arena)}
.el-camino-pega{position:sticky;top:0;height:100svh;display:flex;flex-direction:column;justify-content:center;gap:36px;overflow:hidden}
.el-camino-cab{display:flex;align-items:center;gap:24px}.el-camino-cab .el-ceja{margin:0;color:var(--oro-d);white-space:nowrap}
.el-barra{flex:1;height:2px;background:rgba(122,90,36,.25);overflow:hidden}.el-barra div{height:100%;background:var(--oro);transform-origin:left;transform:scaleX(0)}
.el-pista{display:flex;gap:28px;padding:0 clamp(22px,5vw,52px) 0 max(clamp(22px,5vw,52px),calc((100vw - 1200px)/2 + 52px));will-change:transform;width:max-content}
.el-pista-ini{width:min(440px,78vw);align-self:center;padding-right:24px}
.el-pista-ini p{color:rgba(44,34,30,.7);margin:0}
.el-paso{width:min(420px,80vw);min-height:360px;padding:38px 34px;border-radius:28px;background:#fff;border:1px solid rgba(197,155,95,.45);display:flex;flex-direction:column;justify-content:flex-end;box-shadow:0 30px 60px -36px rgba(122,90,36,.55);position:relative;overflow:hidden}
.el-paso>span{position:absolute;right:24px;top:10px;font-size:5.4rem;line-height:1;color:rgba(197,155,95,.25)}
.el-paso h3{font-size:1.8rem;margin:0 0 12px;line-height:1.15}.el-paso p{margin:0;color:rgba(44,34,30,.76);line-height:1.7}

/* Cierre */
.el-cierre{background:var(--tinta);color:var(--crema);overflow:hidden}
.el-cierre-anillos{position:absolute;left:50%;top:50%;width:min(130vw,1000px);color:var(--oro);opacity:.16;transform:translate(-50%,-50%) rotate(calc(var(--sy)*-.05deg))}
.el-firma{font-size:clamp(2rem,5vw,3.6rem);font-style:italic;color:var(--oro);margin:0 0 40px}
.el-pie{display:flex;flex-direction:column;align-items:center;gap:4px;padding:34px 20px;background:#211915;color:rgba(248,245,240,.8);text-align:center}
.el-pie span{font-size:1.1rem;color:var(--crema)}.el-pie small{font-size:.7rem;letter-spacing:.18em;text-transform:uppercase;color:var(--oro)}

/* Responsive */
@media(max-width:820px){
  .el-cab nav{display:none}.el-marca small{display:none}
  .el-hero{display:block}
  .el-hero-foto{min-height:0;height:74svh}
  .el-hero-foto img{object-position:50% 28%}
  .el-hero-foto::after{background:linear-gradient(0deg,var(--crema) 0%,rgba(248,245,240,.7) 14%,transparent 40%)}
  .el-chip-a{left:5%;bottom:14%}.el-chip-b{right:5%;top:16%}
  .el-hero-texto{padding:6px 24px 80px;margin-top:-36px}
  .el-acc .el-btn{width:100%;justify-content:center}
  .el-dos,.el-enfoque{grid-template-columns:1fr}.el-fijo{position:static}
  .el-hito{grid-template-columns:1fr;gap:8px}
  .el-camino{height:auto;padding:90px 0}.el-camino-pega{position:static;height:auto;overflow:visible}
  .el-barra{display:none}
  .el-pista{flex-direction:column;width:auto;padding:0 22px}.el-pista-ini,.el-paso{width:100%}.el-paso{min-height:240px}
}
@media(prefers-reduced-motion:reduce){
  .el *,.el *::before,.el *::after{animation:none!important;transition:none!important}
  .el-rv{opacity:1;transform:none}.el-hi{opacity:1}.el-palabras span{opacity:1}
  .el-hero-foto img{transform:none}
}
```
