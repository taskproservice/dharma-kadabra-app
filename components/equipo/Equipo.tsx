"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import { equipoContent, postulacionMailto, type Postulacion } from "@/data/equipo-content";

/**
 * Sección Equipo · diseño de colaboración Dharma Kadabra (prefijo "eq-").
 *
 * Componente autónomo en español (México), integrado en `/equipo` con el SiteHeader y SiteFooter reales:
 *   <Equipo equipo={...} fundadora={{ nombre: 'Paola Hernández' }} hrefLecturas="/lecturas" correo="hola@dharmakadabra.mx" />
 *
 * PENDIENTE DE CONFIRMAR CON PAOLA (ver PR):
 * - Textos de beneficios, pasos, preguntas frecuentes y frases de marca.
 * - Lista de especialidades del formulario (`equipoContent.postulacion.especialidades`).
 * - Unificación del horario de atención (09:00–18:00 vs 19:00).
 * - Inclusión de Elena Naranjo y Danilo Contreras, y continuidad de Mateo Sánchez en el directorio.
 */

export type Miembro = {
  slug: string;
  nombre: string;
  rol: string;
  foto: string;
  /** Posición del rostro dentro del marco (object-position). */
  enfoque?: string;
  /** Ruta del espacio propio del profesional; si se omite, no se enlaza a "#". */
  hrefEspacio?: string;
};

export type Fundadora = {
  nombre: string;
  texto?: string;
  rol?: string;
  href?: string;
};

export type EquipoProps = {
  equipo?: Miembro[];
  fundadora?: Fundadora;
  /** Destino del enlace "Lecturas" de la nota de fundación. */
  hrefLecturas?: string;
  /** Lista opcional de especialidades del formulario de postulación. */
  especialidades?: string[];
  /** Correo al que se envía la postulación mientras no exista backend. */
  correo?: string;
  /** Si se conecta un endpoint de postulaciones, la página pasa esta función. */
  onPostular?: (datos: Postulacion) => Promise<void> | void;
};

const UMBRALES = [0, 0.33, 0.66, 0.93];
const RAD = Math.PI / 180;
const acota = (v: number) => Math.min(1, Math.max(0, v));
const vars = (valores: Record<string, string | number>) => valores as CSSProperties;

function Enlace({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  return href.startsWith("/") ? (
    <Link className={className} href={href}>{children}</Link>
  ) : (
    <a className={className} href={href}>{children}</a>
  );
}

function Flecha() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function Mas() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

function Avatar({
  miembro,
  variante,
  eager,
  prioridad = false,
}: {
  miembro: Miembro;
  variante: "hero" | "card" | "orbit";
  eager?: boolean;
  prioridad?: boolean;
}) {
  const decorativo = variante !== "card";
  const cargarEager = eager ?? variante === "hero";
  return (
    <Image
      className={`eq-av${variante === "card" ? " eq-av-g" : ""}`}
      src={miembro.foto}
      alt={decorativo ? "" : `Retrato de ${miembro.nombre}`}
      width={768}
      height={1024}
      sizes={
        variante === "hero"
          ? "(max-width: 560px) 42vw, (max-width: 980px) 180px, 210px"
          : variante === "card"
            ? "150px"
            : "(max-width: 560px) 54px, (max-width: 980px) 68px, 92px"
      }
      style={{ objectPosition: miembro.enfoque || "50% 25%" }}
      loading={cargarEager ? "eager" : "lazy"}
      fetchPriority={prioridad ? "high" : undefined}
    />
  );
}

/** Arcos en parallax. Decorativos: los nombres y roles completos se leen en la sección siguiente. */
function ColumnaHero({ miembros, columnaId }: { miembros: Miembro[]; columnaId: "a" | "b" }) {
  // En colB el índice 0 es el elemento de buffer superior fuera de pantalla: los 2 retratos visibles son 1 y 2.
  const visibles = 2;
  const inicioEager = columnaId === "b" ? 1 : 0;
  return (
    <div className={`eq-col eq-col-${columnaId}`}>
      {miembros.map((m, i) => {
        const eager = i >= inicioEager && i < inicioEager + visibles;
        const prioridad = i === inicioEager;
        return (
          <figure key={`${m.slug}-${columnaId}-${i}`}>
            <Avatar miembro={m} variante="hero" eager={eager} prioridad={prioridad} />
          </figure>
        );
      })}
    </div>
  );
}

/** El contenido queda visible sin JS; solo se ocultan entradas cuando el movimiento está habilitado. */
function Reveal({
  children,
  retardo = 0,
  className = "",
  tipo = "up",
}: {
  children: ReactNode;
  retardo?: number;
  className?: string;
  tipo?: "up" | "zoom" | "left" | "right";
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        el.setAttribute("data-dentro", "");
        observer.disconnect();
      }
    }, { threshold: 0.08, rootMargin: "0px 0px -5% 0px" });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} className={`eq-rv eq-rv-${tipo} ${className}`} style={vars({ "--d": `${retardo}ms` })}>
      {children}
    </div>
  );
}

export default function Equipo({
  equipo = [],
  fundadora = { nombre: "Paola Hernández" },
  hrefLecturas = "/lecturas",
  especialidades = equipoContent.postulacion.especialidades,
  correo = equipoContent.postulacion.correo,
  onPostular,
}: EquipoProps) {
  const raiz = useRef<HTMLElement>(null);
  const historia = useRef<HTMLElement>(null);
  const fraseActiva = useRef(0);
  const [indiceFrase, setIndiceFrase] = useState(0);
  const [indiceSat, setIndiceSat] = useState(0);
  const [faq, setFaq] = useState<number | null>(0);
  const [estado, setEstado] = useState<"idle" | "enviando" | "ok" | "correo" | "error">("idle");
  const [enlaceCorreo, setEnlaceCorreo] = useState("");

  useEffect(() => {
    const root = raiz.current;
    if (!root) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const actualizar = () => {
      frame = 0;
      const y = window.scrollY;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const syHero = Math.round(Math.min(y, window.innerHeight * 1.2));
      root.style.setProperty("--sy", media.matches ? "0" : String(syHero));
      root.style.setProperty("--p", String(acota(y / max)));
      const h = historia.current;
      if (!h) return;
      const top = parseFloat(getComputedStyle(h).getPropertyValue("--site-header-h")) || 0;
      const recorrido = Math.max(1, h.offsetHeight - window.innerHeight + top);
      const k = acota((top - h.getBoundingClientRect().top) / recorrido);
      h.style.setProperty("--k", media.matches ? "0" : k.toFixed(4));
      let visible = 0;
      if (!media.matches) {
        for (let i = 0; i < UMBRALES.length; i++) if (k >= UMBRALES[i]) visible = i;
      }
      if (visible !== fraseActiva.current) {
        fraseActiva.current = visible;
        setIndiceFrase(visible);
      }
    };
    const pedir = () => { if (!frame) frame = requestAnimationFrame(actualizar); };
    const cambiarMovimiento = () => {
      root.toggleAttribute("data-eq-motion", !media.matches);
      pedir();
    };
    cambiarMovimiento();
    window.addEventListener("scroll", pedir, { passive: true });
    window.addEventListener("resize", pedir);
    window.addEventListener("load", pedir, { once: true });
    media.addEventListener("change", cambiarMovimiento);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", pedir);
      window.removeEventListener("resize", pedir);
      window.removeEventListener("load", pedir);
      media.removeEventListener("change", cambiarMovimiento);
    };
  }, []);

  useEffect(() => {
    if (!equipo.length) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: ReturnType<typeof setInterval> | undefined;
    const sincronizar = () => {
      clearInterval(timer);
      if (!media.matches) timer = setInterval(() => setIndiceSat((n) => n + 1), 3400);
    };
    sincronizar();
    media.addEventListener("change", sincronizar);
    return () => { clearInterval(timer); media.removeEventListener("change", sincronizar); };
  }, [equipo.length]);

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const formulario = evento.currentTarget;
    const datosFormulario = new FormData(formulario);
    const datos: Postulacion = {
      nombre: String(datosFormulario.get("nombre") || ""),
      correo: String(datosFormulario.get("correo") || ""),
      whatsapp: String(datosFormulario.get("whatsapp") || ""),
      especialidad: String(datosFormulario.get("especialidad") || ""),
      mensaje: String(datosFormulario.get("mensaje") || ""),
    };
    if (!onPostular) {
      const href = postulacionMailto(correo, datos);
      setEnlaceCorreo(href);
      setEstado("correo");
      window.location.href = href;
      return;
    }
    try {
      setEstado("enviando");
      await onPostular(datos);
      setEstado("ok");
      formulario.reset();
    } catch {
      setEstado("error");
    }
  }

  const c = equipoContent;
  const pares = equipo.filter((_, i) => i % 2 === 0);
  const impares = equipo.filter((_, i) => i % 2 === 1);
  const columna = (lista: Miembro[]) => lista.length
    ? Array.from({ length: Math.max(3, lista.length * 2) }, (_, i) => lista[i % lista.length])
    : [];
  const colA = columna(pares);
  const colBBase =
    impares.length === 1 && pares.length > 0
      ? [impares[0], pares[pares.length - 1]]
      : impares.length
        ? impares
        : pares;
  const colB = columna(colBBase);
  // Buffer fuera de pantalla arriba de colB: evita cortar el retrato superior y evita huecos al hacer scroll.
  const colBConBuffer = colB.length ? [colB[colB.length - 1], ...colB] : [];
  const satelites = [-62, 15, 115].map((angulo, i) => ({
    miembro: equipo.length ? equipo[(indiceSat + i) % equipo.length] : undefined,
    estilo: vars({
      "--a": `${angulo}deg`,
      "--da": `${i * -4}s`,
    }),
  }));
  const hrefFundadora = fundadora.href && fundadora.href !== "#" ? fundadora.href : undefined;
  const rolFundadora = fundadora.rol?.trim() ? `, ${fundadora.rol.trim().replace(" y ", ", ")}` : "";

  return (
    <main ref={raiz} className="eq" id="eq">
      <div className="eq-progreso" aria-hidden="true" />

      {/* 1 · Hero con columnas de arcos en parallax */}
      <section className="eq-hero" aria-labelledby="contenido-equipo">
        <div className="eq-halo" aria-hidden="true" />
        <svg className="eq-anillos" viewBox="-200 -200 400 400" fill="none" stroke="currentColor" aria-hidden="true">
          {[190, 150, 110].map((r) => (
            <circle key={r} r={r} strokeWidth=".6" strokeDasharray={r === 150 ? "2 6" : undefined} />
          ))}
        </svg>
        {equipo.length > 0 && (
          <div className="eq-cols" aria-hidden="true">
            <ColumnaHero miembros={colA} columnaId="a" />
            <ColumnaHero miembros={colBConBuffer} columnaId="b" />
          </div>
        )}
        <div className="eq-polvo" aria-hidden="true">
          {[[14, 22], [27, 68], [76, 24], [88, 70], [63, 12], [9, 82], [50, 92], [93, 44]].map(([x, y], i) => (
            <span key={i} style={vars({ "--x": `${x}%`, "--y": `${y}%`, "--dd": `${i * -1.7}s` })} />
          ))}
        </div>
        <div className="eq-cont eq-hero-grid">
          <div className="eq-hero-txt">
            <p className="eq-et eq-hi" style={vars({ "--i": 0 })}>{c.hero.eyebrow}</p>
            <h1 id="contenido-equipo" tabIndex={-1} className="eq-hi" style={vars({ "--i": 1 })}>
              {c.hero.title} <em>{c.hero.accent}</em>
            </h1>
            <p className="eq-lead eq-hi" style={vars({ "--i": 2 })}>{c.hero.text}</p>
            <div className="eq-acc eq-hi" style={vars({ "--i": 3 })}>
              <a className="eq-btn eq-btn-oro" href="#postula">{c.hero.primary} <Flecha /></a>
              <a className="eq-btn eq-btn-linea" href="#equipo">{c.hero.secondary}</a>
            </div>
          </div>
          <div className="eq-bajar eq-hi" style={vars({ "--i": 4 })} aria-hidden="true">
            <span />{c.historia.hint}
          </div>
        </div>
      </section>

      {/* 2 · Equipo actual */}
      <section className="eq-sec eq-crema" id="equipo" aria-labelledby="eq-comunidad">
        <div className="eq-cont eq-dos">
          <div className="eq-fijo">
            <Reveal tipo="left"><span className="eq-et">{c.comunidad.eyebrow}</span></Reveal>
            <Reveal retardo={100} tipo="left">
              <h2 id="eq-comunidad">{c.comunidad.title} <em>{c.comunidad.accent}</em></h2>
            </Reveal>
            <Reveal retardo={200} tipo="left"><p>{c.comunidad.text}</p></Reveal>
          </div>
          <div>
            {equipo.length > 0 && (
              <div className="eq-arcos">
                {equipo.map((m, i) => {
                  const hrefEspacio = m.hrefEspacio && m.hrefEspacio !== "#" ? m.hrefEspacio : undefined;
                  return (
                    <Reveal key={m.slug} retardo={i * 120} tipo="zoom" className="eq-arco">
                      <Avatar miembro={m} variante="card" />
                      <h3>{m.nombre}</h3>
                      <p>{m.rol}</p>
                      {hrefEspacio && <Enlace className="eq-lk" href={hrefEspacio}>{c.comunidad.profile}</Enlace>}
                    </Reveal>
                  );
                })}
              </div>
            )}
            <Reveal retardo={240}>
              <div className="eq-fund">
                <p>
                  {c.comunidad.note}{" "}
                  {hrefFundadora ? <Enlace href={hrefFundadora}>{fundadora.nombre}</Enlace> : <b>{fundadora.nombre}</b>}
                  {rolFundadora} {c.comunidad.guide}
                  {fundadora.texto ? ` ${fundadora.texto}` : ""}
                </p>
                <Enlace className="eq-lk" href={hrefLecturas}>{c.comunidad.readings}</Enlace>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 3 · Banner de órbita: la órbita gira y las frases cambian al hacer scroll */}
      <section ref={historia} className="eq-hist" aria-label={c.historia.eyebrow}>
        <div className="eq-hist-pega">
          <div className="eq-hist-polvo" aria-hidden="true">
            {[[12, 18], [84, 22], [8, 74], [90, 78], [30, 90], [70, 8]].map(([x, y], i) => (
              <span key={i} style={vars({ "--x": `${x}%`, "--y": `${y}%`, "--dd": `${-(i + 1)}s` })} />
            ))}
          </div>
          <div className="eq-orbita" aria-hidden="true">
            <div className="eq-orbita-gira" />
            <div className="eq-orbita-nucleo"><span /><span /></div>
            {satelites.map(({ miembro, estilo }, i) => (
              <div key={i} className="eq-sat" style={estilo}>
                {miembro && <Avatar miembro={miembro} variante="orbit" />}
              </div>
            ))}
          </div>
          <div className="eq-hist-cont">
            <span className="eq-et">{c.historia.eyebrow}</span>
            <div className="eq-frases">
              {c.historia.frases.map(([linea, acento], i) => (
                <p
                  key={linea}
                  className={`eq-frase${i === indiceFrase ? " eq-frase-on" : ""}`}
                  style={{
                    opacity: i === indiceFrase ? 1 : 0,
                    transform: i === indiceFrase ? "translateY(0)" : `translateY(${i < indiceFrase ? -24 : 24}px)`,
                  }}
                >
                  {linea} <em>{acento}</em>
                </p>
              ))}
            </div>
            <p className="eq-hist-pista" aria-hidden="true">{c.historia.hint}</p>
          </div>
          <div className="eq-hist-guia" aria-hidden="true">
            {c.historia.frases.map((_, i) => <span key={i} className={i <= indiceFrase ? "on" : ""} />)}
          </div>
        </div>
        <p className="eq-hist-estatico">{c.historia.estatica}</p>
      </section>

      {/* 4 · Beneficios */}
      <section className="eq-sec eq-arena" aria-labelledby="eq-beneficios">
        <div className="eq-cont">
          <Reveal><span className="eq-et">{c.beneficios.eyebrow}</span></Reveal>
          <Reveal retardo={100}>
            <h2 id="eq-beneficios">{c.beneficios.title} <em>{c.beneficios.accent}</em></h2>
          </Reveal>
          <div className="eq-ben">
            {c.beneficios.items.map(([titulo, texto], i) => (
              <Reveal key={titulo} retardo={(i % 2) * 140} tipo={i % 2 ? "right" : "left"} className="eq-ben-i">
                <span className="eq-num" aria-hidden="true">{["I", "II", "III", "IV"][i]}</span>
                <h3>{titulo}</h3>
                <p>{texto}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 5 · Pasos */}
      <section className="eq-sec eq-crema" aria-labelledby="eq-pasos">
        <div className="eq-cont">
          <Reveal><span className="eq-et">{c.pasos.eyebrow}</span></Reveal>
          <Reveal retardo={100}>
            <h2 id="eq-pasos">{c.pasos.title} <em>{c.pasos.accent}</em></h2>
          </Reveal>
          <ol className="eq-pasos">
            {c.pasos.items.map(([titulo, texto], i) => (
              <li key={titulo}>
                <Reveal retardo={(i % 2) * 140} tipo={i % 2 ? "right" : "left"} className="eq-paso">
                  <span className="eq-num" aria-hidden="true">{["01", "02", "03", "04"][i]}</span>
                  <div><h3>{titulo}</h3><p>{texto}</p></div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 6 · Formulario de postulación */}
      <section className="eq-sec eq-crema eq-borde" id="postula" aria-labelledby="eq-postulacion">
        <div className="eq-cont eq-dos">
          <div className="eq-fijo">
            <Reveal tipo="left"><span className="eq-et">{c.postulacion.eyebrow}</span></Reveal>
            <Reveal retardo={100} tipo="left">
              <h2 id="eq-postulacion">{c.postulacion.title} <em>{c.postulacion.accent}</em></h2>
            </Reveal>
            <Reveal retardo={200} tipo="left">
              <p>{c.postulacion.text}</p>
              <p className="eq-contacto">{c.postulacion.contacto} <a href={`mailto:${correo}`}>{correo}</a></p>
            </Reveal>
          </div>
          <Reveal tipo="right">
            {estado === "ok" ? (
              <div className="eq-form eq-ok" role="status">
                <span className="eq-et">{c.postulacion.eyebrow}</span>
                <h3>Gracias por postularte</h3>
                <p>{c.postulacion.enviado}</p>
              </div>
            ) : (
              <form className="eq-form" onSubmit={enviar}>
                <label>Nombre completo<input name="nombre" required autoComplete="name" /></label>
                <div className="eq-form-2">
                  <label>Correo<input name="correo" type="email" required autoComplete="email" /></label>
                  <label>WhatsApp<input name="whatsapp" type="tel" required autoComplete="tel" /></label>
                </div>
                <label>
                  Especialidad
                  <select name="especialidad" required defaultValue="">
                    <option value="" disabled>Elige una opción</option>
                    {especialidades.map((e) => <option key={e}>{e}</option>)}
                  </select>
                </label>
                <label>Cuéntanos cómo acompañas<textarea name="mensaje" rows={5} required /></label>
                <button type="submit" className="eq-btn eq-btn-oscuro" disabled={estado === "enviando"}>
                  {estado === "enviando" ? c.postulacion.enviando : c.postulacion.enviar} <Flecha />
                </button>
                <div className="eq-form-estado" role="status" aria-live="polite">
                  {estado === "error" && <p className="eq-error">{c.postulacion.error}</p>}
                  {estado === "correo" && (
                    <>
                      <p>{c.postulacion.correoAbierto}</p>
                      {enlaceCorreo && <a className="eq-lk" href={enlaceCorreo}>Abrir mi aplicación de correo</a>}
                    </>
                  )}
                </div>
              </form>
            )}
          </Reveal>
        </div>
      </section>

      {/* 7 · Preguntas frecuentes */}
      <section className="eq-sec eq-arena" aria-labelledby="eq-faq">
        <div className="eq-cont eq-dos">
          <div className="eq-fijo">
            <Reveal tipo="left"><span className="eq-et">{c.faq.eyebrow}</span></Reveal>
            <Reveal retardo={100} tipo="left">
              <h2 id="eq-faq">{c.faq.title} <em>{c.faq.accent}</em></h2>
            </Reveal>
          </div>
          <Reveal tipo="right">
            <div className="eq-fq">
              {c.faq.items.map(([pregunta, respuesta], i) => (
                <div key={pregunta} className={`eq-fq-i${faq === i ? " eq-fq-on" : ""}`}>
                  <h3>
                    <button
                      type="button"
                      aria-expanded={faq === i}
                      aria-controls={`eq-faq-respuesta-${i}`}
                      id={`eq-faq-pregunta-${i}`}
                      onClick={() => setFaq(faq === i ? null : i)}
                    >
                      <span>{pregunta}</span>
                      <Mas />
                    </button>
                  </h3>
                  <div
                    className="eq-fq-cuerpo"
                    id={`eq-faq-respuesta-${i}`}
                    role="region"
                    aria-labelledby={`eq-faq-pregunta-${i}`}
                    aria-hidden={faq !== i}
                  >
                    <div><p>{respuesta}</p></div>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* 8 · Cierre */}
      <section className="eq-sec eq-cta eq-tinta" aria-labelledby="eq-cierre">
        <div className="eq-cont">
          <Reveal tipo="zoom">
            <div className="eq-cta-caja">
              <span className="eq-et">{c.comunidad.eyebrow}</span>
              <h2 id="eq-cierre">{c.cierre.title} <em>{c.cierre.accent}</em></h2>
              <p className="eq-cta-p">{c.cierre.text}</p>
              <a className="eq-btn eq-btn-oro" href="#postula">{c.cierre.cta} <Flecha /></a>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}
