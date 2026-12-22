"use client";

/**
 * Landing de la Psic. Elena Naranjo · parte interactiva.
 *
 * Puerto del componente de la referencia del cliente
 * (`docs/references/colaboradores/elena-naranjo.md`): hero con parallax, línea de
 * tiempo con números que cuentan, diagrama «Tú» con tres áreas, cinta de roles
 * ligada al scroll, párrafo que se ilumina, camino horizontal anclado y cierre.
 *
 * Con «reducir movimiento» el componente no mueve nada: números al valor final,
 * párrafo completo y camino apilado (también en CSS).
 */

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { contacto, elena } from "@/lib/data/elena-naranjo";

/* ───────── Utilidades de scroll ───────── */
const suscritos = new Set<() => void>();
let escuchando = false;
function alScroll(fn: () => void) {
  suscritos.add(fn);
  if (!escuchando) {
    escuchando = true;
    let pendiente = false;
    const tick = () => {
      if (pendiente) return;
      pendiente = true;
      requestAnimationFrame(() => {
        pendiente = false;
        suscritos.forEach((f) => f());
      });
    };
    addEventListener("scroll", tick, { passive: true });
    addEventListener("resize", tick);
  }
  fn();
  return () => {
    suscritos.delete(fn);
  };
}

const acota = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/** `true` si el sistema pide reducir movimiento. */
function prefiereQuieto() {
  return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function Reveal({
  children,
  tipo = "up",
  retardo = 0,
  className = "",
  as: Tag = "div",
}: {
  children: ReactNode;
  tipo?: "up" | "left" | "right" | "zoom";
  retardo?: number;
  className?: string;
  as?: "div" | "p" | "h2" | "h3" | "li" | "span";
}) {
  const ref = useRef<HTMLElement>(null);
  const [dentro, setDentro] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window) || prefiereQuieto()) {
      setDentro(true);
      return;
    }
    const o = new IntersectionObserver(
      ([x]) => {
        if (x.isIntersecting) {
          setDentro(true);
          o.disconnect();
        }
      },
      { threshold: 0.18, rootMargin: "0px 0px -6% 0px" },
    );
    o.observe(el);
    return () => o.disconnect();
  }, []);
  const T = Tag as "div";
  return (
    <T ref={ref as never} className={`el-rv el-rv-${tipo} ${dentro ? "el-in" : ""} ${className}`} style={{ "--d": `${retardo}ms` } as CSSProperties}>
      {children}
    </T>
  );
}

/** Número que cuenta hacia arriba al entrar en pantalla. */
function Cuenta({ hasta, prefijo = "" }: { hasta: number; prefijo?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window) || prefiereQuieto()) {
      setN(hasta);
      return;
    }
    const ir = () => {
      const t0 = performance.now();
      const paso = (t: number) => {
        const k = acota((t - t0) / 1600);
        setN(Math.round(hasta * (1 - Math.pow(1 - k, 3))));
        if (k < 1) requestAnimationFrame(paso);
      };
      requestAnimationFrame(paso);
    };
    const o = new IntersectionObserver(
      ([x]) => {
        if (x.isIntersecting) {
          ir();
          o.disconnect();
        }
      },
      { threshold: 0.6 },
    );
    o.observe(el);
    return () => o.disconnect();
  }, [hasta]);
  return (
    <span ref={ref}>
      {prefijo}
      {n}
    </span>
  );
}

/** Texto que se ilumina palabra por palabra con el scroll. */
function PalabrasScroll({ texto, className = "" }: { texto: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const palabras = texto.split(" ");
  const [lit, setLit] = useState(0);
  useEffect(() => {
    if (prefiereQuieto()) {
      setLit(palabras.length);
      return;
    }
    return alScroll(() => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const h = innerHeight;
      const p = acota((h * 0.86 - r.top) / (h * 0.55 + r.height * 0.6));
      const n = Math.round(p * palabras.length);
      setLit((a) => (a === n ? a : n));
    });
  }, [palabras.length]);
  return (
    <p ref={ref} className={`el-palabras ${className}`}>
      {palabras.map((w, i) => (
        <span key={i} className={i < lit ? "el-lit" : undefined}>
          {w}{" "}
        </span>
      ))}
    </p>
  );
}

const Flecha = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

function Anillos({ className = "" }: { className?: string }) {
  return (
    <svg className={`el-anillos ${className}`} viewBox="-200 -200 400 400" fill="none" stroke="currentColor" strokeWidth=".9" aria-hidden>
      {[190, 150, 110, 70].map((r, i) => (
        <circle key={r} r={r} strokeDasharray={i % 2 ? "2 8" : undefined} opacity={0.85 - i * 0.12} />
      ))}
      {[0, 120, 240].map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <circle cx="0" cy="-150" r="5" fill="currentColor" stroke="none" />
          <circle cx="0" cy="-110" r="3" fill="currentColor" stroke="none" opacity=".6" />
        </g>
      ))}
    </svg>
  );
}

/* ───────── Datos de la referencia ───────── */
const AREAS = [
  {
    id: "mente",
    t: "Lo cognitivo",
    k: "El mundo de las ideas",
    d: "Los procesos mentales: cómo piensas, qué te dices y qué sistema de ideas sostiene tus conductas. Aquí es donde te acompaño, de manera integrativa.",
  },
  {
    id: "emocion",
    t: "Lo emocional",
    k: "Lo que sientes",
    d: "Tu área emocional también es parte del camino. Encontrarte e integrarla es parte de seguir creciendo.",
  },
  {
    id: "espiritu",
    t: "Lo espiritual",
    k: "Lo intuitivo",
    d: "Lo holístico vive en ti: en seguir creciendo de manera intuitiva y en integrar tu área espiritual con todo lo demás.",
  },
];
const ROLES = ["mujer", "madre", "hija", "hermana", "aliada"];
const PASOS = [
  { n: "01", t: "Identificar", d: "Reconocer, en equipo, el sistema que ahora te genera conflictos." },
  {
    n: "02",
    t: "Elegir",
    d: "Decidir con conciencia si quieres reestructurarlo o mantenerlo. Son elecciones conscientes con conductas vivientes.",
  },
  { n: "03", t: "Caminar con menos dolor", d: "Crear estrategias menos dolorosas para andar nuestros caminos." },
];

const ALIADA =
  "Una aliada que, si tú me lo permites, te acompañará con un trabajo en equipo a identificar, y elegir reestructurar o mantener, el sistema que ahora te genera conflictos. Yo lo nombro: elecciones conscientes con conductas vivientes, creando estrategias menos dolorosas para andar nuestros caminos.";

export default function Elena() {
  const raiz = useRef<HTMLDivElement>(null);
  const [area, setArea] = useState(0);
  const manual = useRef(false);
  const camSec = useRef<HTMLElement>(null);
  const camPista = useRef<HTMLDivElement>(null);
  const camBarra = useRef<HTMLDivElement>(null);

  const elegir = useCallback((i: number) => {
    manual.current = true;
    setArea(i);
  }, []);

  useEffect(() => {
    let quieto = prefiereQuieto();
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const cambio = () => {
      quieto = mq.matches;
    };
    mq.addEventListener("change", cambio);

    const quitar = alScroll(() => {
      const el = raiz.current;
      if (el && !quieto) {
        const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
        el.style.setProperty("--sy", String(scrollY));
        el.style.setProperty("--p", String(scrollY / max));
      }
      const s = camSec.current;
      const p = camPista.current;
      const b = camBarra.current;
      if (!s || !p || !b) return;
      if (quieto || innerWidth <= 820) {
        p.style.transform = "";
        b.style.transform = "";
        return;
      }
      const r = s.getBoundingClientRect();
      const k = acota(-r.top / Math.max(1, s.offsetHeight - innerHeight));
      p.style.transform = `translate3d(${-k * Math.max(0, p.scrollWidth - innerWidth)}px,0,0)`;
      b.style.transform = `scaleX(${k})`;
    });

    return () => {
      mq.removeEventListener("change", cambio);
      quitar();
    };
  }, []);

  // Rotación de las áreas; se detiene en cuanto alguien elige.
  useEffect(() => {
    if (prefiereQuieto()) return;
    const t = setInterval(() => {
      if (!manual.current) setArea((a) => (a + 1) % AREAS.length);
    }, 4200);
    return () => clearInterval(t);
  }, []);

  const act = AREAS[area];

  return (
    <div ref={raiz} className="elena">
      <div className="el-progreso" aria-hidden />

      {/* HERO · foto a sangre, mitad izquierda */}
      <section id="inicio" className="el-hero">
        <div className="el-hero-foto">
          <Image
            src={elena.foto.src}
            alt={elena.foto.alt}
            fill
            priority
            sizes="(max-width: 820px) 100vw, 50vw"
          />
          <div className="el-chip el-chip-a">
            <b>Maestría</b>
            <span>Psicoterapia cognitivo conductual</span>
          </div>
          <div className="el-chip el-chip-b">
            <b>Enfoque integrativo</b>
            <span>Mente · emoción · espíritu</span>
          </div>
        </div>
        <div className="el-hero-texto">
          <p className="el-ceja el-hi" style={{ "--i": 0 } as CSSProperties}>
            Psicóloga de profesión y pasión
          </p>
          <h1 className="el-hi" style={{ "--i": 1 } as CSSProperties}>
            Elecciones conscientes, <em>conductas vivientes</em>
          </h1>
          <p className="el-lead el-hi" style={{ "--i": 2 } as CSSProperties}>
            Te acompaño en lo cognitivo, “el mundo de las ideas”, y en integrar tu área emocional y espiritual para
            caminar con amor y respeto.
          </p>
          <div className="el-acc el-hi" style={{ "--i": 3 } as CSSProperties}>
            <Link className="el-btn" href={contacto.href}>
              Agendar mi primera cita <Flecha />
            </Link>
            <a className="el-btn el-btn-linea" href="#historia">
              Conocer mi historia
            </a>
          </div>
        </div>
      </section>

      {/* HISTORIA · línea de tiempo con números */}
      <section id="historia" className="el-sec el-crema">
        <div className="el-cont el-dos">
          <div className="el-fijo">
            <Reveal as="p" className="el-ceja el-ceja-oro">
              Mi historia
            </Reveal>
            <Reveal as="h2" className="el-h2" retardo={80}>
              Una vocación que <em>esperó su momento</em>
            </Reveal>
          </div>
          <ol className="el-tiempo">
            <Reveal as="li" className="el-hito">
              <b>
                <Cuenta hasta={30} />
              </b>
              <div>
                <h3>Escasos 30 años</h3>
                <p>Cuando entré a la carrera de psicología tenía escasos 30 años.</p>
              </div>
            </Reveal>
            <Reveal as="li" className="el-hito" retardo={120}>
              <b>
                <Cuenta hasta={15} prefijo="+" />
              </b>
              <div>
                <h3>La vida y quince años más</h3>
                <p>Tuvo que pasar la vida y 15 años más para que mi proyecto se cumpliera.</p>
              </div>
            </Reveal>
            <Reveal as="li" className="el-hito" retardo={240}>
              <b>Hoy</b>
              <div>
                <h3>Maestría en psicoterapia cognitivo conductual</h3>
                <p>Actualmente cuento con una maestría en psicoterapia cognitivo conductual.</p>
              </div>
            </Reveal>
          </ol>
        </div>
      </section>

      {/* ENFOQUE · pregunta y respuesta interactiva */}
      <section id="enfoque" className="el-sec el-arena">
        <div className="el-cont el-angosto el-centro">
          <Reveal as="p" className="el-ceja el-ceja-oro">
            Podrías preguntarme
          </Reveal>
          <Reveal as="h2" className="el-h2 el-pregunta" retardo={80}>
            ¿Por qué psicoterapia cognitivo conductual, <em>si no es holística?</em>
          </Reveal>
        </div>
        <div className="el-cont el-enfoque">
          <div className="el-orbita" aria-hidden>
            <Anillos className="el-orbita-anillos" />
            <div className="el-centro-tu">Tú</div>
            {AREAS.map((a, i) => (
              <button key={a.id} type="button" tabIndex={-1} className={`el-nodo el-nodo-${i} ${area === i ? "el-nodo-on" : ""}`} onClick={() => elegir(i)}>
                {a.t}
              </button>
            ))}
          </div>
          <div className="el-resp">
            <Reveal as="p" className="el-parrafo">
              Porque para llegar a la salud y al bienestar físico y emocional hay un camino que inicia en la mente. ¿Y
              lo holístico dónde queda? <b>En ti</b>: en seguir creciendo de manera intuitiva, en encontrarte e integrar
              tu área espiritual y tu área emocional.
            </Reveal>
            <div className="el-tabs" role="tablist" aria-label="Áreas del acompañamiento">
              {AREAS.map((a, i) => (
                <button
                  key={a.id}
                  type="button"
                  role="tab"
                  id={`el-tab-${a.id}`}
                  aria-selected={area === i}
                  aria-controls="el-panel-area"
                  className={area === i ? "el-tab el-tab-on" : "el-tab"}
                  onClick={() => elegir(i)}
                >
                  {a.t}
                </button>
              ))}
            </div>
            <div className="el-panel" role="tabpanel" id="el-panel-area" aria-labelledby={`el-tab-${act.id}`} key={act.id}>
              <small>{act.k}</small>
              <p>{act.d}</p>
            </div>
            <p className="el-nota">
              Y yo, si me lo permites, te acompaño de manera integrativa en lo cognitivo (los procesos mentales), que yo
              refiero como “el mundo de las ideas”.
            </p>
          </div>
        </div>
      </section>

      {/* ROLES · letrero que corre con el scroll */}
      <section className="el-roles" aria-label="Quién soy">
        <p className="el-roles-ini">Soy una persona,</p>
        <div className="el-cinta" aria-hidden>
          <div>
            {[...ROLES, ...ROLES, ...ROLES].map((r, i) => (
              <span key={i}>
                {r}
                <i>·</i>
              </span>
            ))}
          </div>
        </div>
        <span className="el-sr">una mujer, una madre, una hija, una hermana y una aliada.</span>
      </section>

      {/* ALIADA · párrafo que se ilumina */}
      <section className="el-sec el-crema">
        <div className="el-cont el-angosto">
          <Reveal as="p" className="el-ceja el-ceja-oro">
            Una aliada en tu camino
          </Reveal>
          <PalabrasScroll className="el-grande" texto={ALIADA} />
        </div>
      </section>

      {/* CAMINO · scroll horizontal anclado */}
      <section id="camino" ref={camSec} className="el-camino">
        <div className="el-camino-pega">
          <div className="el-camino-cab el-cont">
            <p className="el-ceja">Trabajo en equipo</p>
            <div className="el-barra">
              <div ref={camBarra} />
            </div>
          </div>
          <div ref={camPista} className="el-pista">
            <div className="el-pista-ini">
              <h2 className="el-h2">
                Tres movimientos <em>para andar tu camino</em>
              </h2>
              <p>Desliza hacia abajo: el camino avanza contigo.</p>
            </div>
            {PASOS.map((p) => (
              <article key={p.n} className="el-paso">
                <span aria-hidden="true">{p.n}</span>
                <h3>{p.t}</h3>
                <p>{p.d}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* CIERRE */}
      <section id="contacto" className="el-sec el-cierre">
        <Anillos className="el-cierre-anillos" />
        <div className="el-cont el-angosto el-centro">
          <Reveal as="p" className="el-ceja">
            Cuando estés lista o listo
          </Reveal>
          <Reveal as="h2" className="el-h2 el-h2-claro" retardo={80}>
            Con amor y respeto, <em>aquí te acompaño</em>
          </Reveal>
          <Reveal as="p" className="el-firma" tipo="zoom" retardo={160}>
            Psic. Elena Naranjo
          </Reveal>
          <Reveal className="el-acc el-centrar" retardo={260}>
            <Link className="el-btn el-btn-cierre" href={contacto.href}>
              {contacto.accion} <Flecha />
            </Link>
            <a className="el-btn el-btn-linea el-btn-linea-clara" href={contacto.correoHref}>
              {contacto.correo}
            </a>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
