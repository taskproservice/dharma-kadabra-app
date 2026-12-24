"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import { equipoContent, postulacionMailto, type Postulacion } from "@/data/equipo-content";

export type Miembro = {
  slug: string;
  nombre: string;
  rol: string;
  foto: string;
  enfoque?: string;
  hrefEspacio: string;
};

export type EquipoProps = {
  equipo: Miembro[];
  fundadora: { nombre: string; rol: string; href: string };
  hrefLecturas?: string;
  especialidades?: string[];
  correo?: string;
  onPostular?: (datos: Postulacion) => Promise<void> | void;
};

const acota = (value: number) => Math.min(1, Math.max(0, value));
const vars = (values: Record<string, string | number>) => values as CSSProperties;

/** El contenido queda visible sin JS; solo se ocultan entradas cuando el movimiento está habilitado. */
function Reveal({ children, retardo = 0, className = "", tipo = "up" }: {
  children: ReactNode; retardo?: number; className?: string; tipo?: "up" | "zoom" | "left" | "right";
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
    }, { threshold: 0.14, rootMargin: "0px 0px -5% 0px" });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return <div ref={ref} className={`eq-rv eq-rv-${tipo} ${className}`} style={vars({ "--d": `${retardo}ms` })}>{children}</div>;
}

function Flecha() {
  return <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>;
}

function Mas() {
  return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>;
}

function Polvo({ n = 16 }: { n?: number }) {
  return <div className="eq-polvo" aria-hidden="true">{Array.from({ length: n }, (_, i) => <i key={i} style={vars({ "--x": `${(i * 37 + 11) % 100}%`, "--s": `${2 + (i % 4)}px`, "--t": `${10 + (i * 7) % 11}s`, "--r": `${-(i * 1.9) % 13}s` })} />)}</div>;
}

function Ceja({ children, claro = false }: { children: ReactNode; claro?: boolean }) {
  return <p className={`eq-ceja ${claro ? "eq-ceja-claro" : ""}`}><i aria-hidden="true" />{children}</p>;
}

function Avatar({ miembro, variante, indice = 0 }: { miembro: Miembro; variante: "hero" | "card" | "orbit"; indice?: number }) {
  const decorativo = variante !== "card";
  return <Image
    className={`eq-av${variante === "card" ? " eq-av-g" : ""}`}
    src={miembro.foto}
    alt={decorativo ? "" : `Retrato de ${miembro.nombre}`}
    width={768}
    height={1376}
    sizes={variante === "hero" ? "(max-width: 560px) 40vw, 210px" : variante === "card" ? "150px" : "(max-width: 560px) 54px, (max-width: 980px) 68px, 92px"}
    style={{ objectPosition: miembro.enfoque || "50% 25%" }}
    loading={variante === "hero" && indice < 2 ? "eager" : "lazy"}
    fetchPriority={variante === "hero" && indice === 0 ? "high" : undefined}
  />;
}

/** Las columnas se repiten solo lo suficiente para cubrir el arco al desplazarse. */
function columna(equipo: Miembro[]) {
  if (!equipo.length) return [];
  const veces = Math.max(2, Math.ceil(3 / equipo.length));
  return Array.from({ length: veces }, () => equipo).flat();
}

export default function Equipo({ equipo, fundadora, hrefLecturas = "/lecturas", especialidades = equipoContent.postulacion.especialidades, correo = equipoContent.postulacion.correo, onPostular }: EquipoProps) {
  const raiz = useRef<HTMLElement>(null);
  const historia = useRef<HTMLElement>(null);
  const frases = useRef<(HTMLDivElement | null)[]>([]);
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
      root.style.setProperty("--sy", media.matches ? "0" : String(Math.round(y)));
      root.style.setProperty("--p", String(y / max));
      const h = historia.current;
      if (!h) return;
      const top = parseFloat(getComputedStyle(h).getPropertyValue("--site-header-h")) || 0;
      const recorrido = Math.max(1, h.offsetHeight - window.innerHeight + top);
      const k = acota((top - h.getBoundingClientRect().top) / recorrido);
      h.style.setProperty("--k", media.matches ? "0" : k.toFixed(4));
      frases.current.forEach((el, i) => {
        if (!el) return;
        if (media.matches) {
          el.style.opacity = "";
          el.style.transform = "";
          el.style.filter = "";
          return;
        }
        const centro = (i + 0.5) / equipoContent.historia.frases.length;
        const distancia = Math.abs(k - centro) / (1 / equipoContent.historia.frases.length * 0.62);
        const opacidad = acota(1 - distancia * distancia);
        const direccion = k < centro ? 1 : -1;
        el.style.opacity = String(opacidad);
        el.style.transform = `translate3d(0,${(1 - opacidad) * 46 * direccion}px,0) scale(${0.96 + opacidad * 0.04})`;
        el.style.filter = `blur(${(1 - opacidad) * 6}px)`;
      });
    };
    const pedir = () => { if (!frame) frame = requestAnimationFrame(actualizar); };
    const cambiarMovimiento = () => {
      root.toggleAttribute("data-eq-motion", !media.matches);
      pedir();
    };
    cambiarMovimiento();
    addEventListener("scroll", pedir, { passive: true });
    addEventListener("resize", pedir);
    media.addEventListener("change", cambiarMovimiento);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", pedir);
      removeEventListener("resize", pedir);
      media.removeEventListener("change", cambiarMovimiento);
    };
  }, []);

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

  const pares = equipo.filter((_, i) => i % 2 === 0);
  const impares = equipo.filter((_, i) => i % 2 === 1);
  const colA = columna(pares);
  const colB = columna(impares.length ? impares : pares);

  return (
    <main className="eq" ref={raiz}>
      <div className="eq-progreso" aria-hidden="true" />

      <section className="eq-hero" aria-labelledby="contenido-equipo">
        <div className="eq-capa eq-halo" aria-hidden="true" />
        <svg className="eq-capa eq-anillos" viewBox="-200 -200 400 400" fill="none" stroke="currentColor" aria-hidden="true">{[190, 150, 110].map((r) => <circle key={r} r={r} strokeWidth=".6" strokeDasharray={r === 150 ? "2 6" : undefined} />)}</svg>
        <Polvo n={20} />
        <div className="eq-cont eq-hero-grid">
          <div>
            <p className="eq-ceja eq-hi" style={vars({ "--i": 0 })}><i aria-hidden="true" />{equipoContent.hero.eyebrow}</p>
            <h1 id="contenido-equipo" tabIndex={-1} className="eq-serif eq-hi" style={vars({ "--i": 1 })}>{equipoContent.hero.title} <em>{equipoContent.hero.accent}</em></h1>
            <p className="eq-lead eq-hi" style={vars({ "--i": 2 })}>{equipoContent.hero.text}</p>
            <div className="eq-acc eq-hi" style={vars({ "--i": 3 })}>
              <a className="eq-btn" href="#postula">{equipoContent.hero.primary} <Flecha /></a>
              <a className="eq-btn eq-btn-linea" href="#equipo">{equipoContent.hero.secondary}</a>
            </div>
          </div>
          <div className="eq-cols eq-hi" style={vars({ "--i": 3 })} aria-hidden="true">
            <div className="eq-col eq-col-a">{colA.map((m, i) => <figure key={`${m.slug}-${i}`}><Avatar miembro={m} variante="hero" indice={i} /></figure>)}</div>
            <div className="eq-col eq-col-b">{colB.map((m, i) => <figure key={`${m.slug}-${i}`}><Avatar miembro={m} variante="hero" indice={i + 2} /></figure>)}</div>
          </div>
        </div>
        <div className="eq-bajar" aria-hidden="true"><span /></div>
      </section>

      <section className="eq-sec eq-crema" id="equipo" aria-labelledby="eq-comunidad">
        <div className="eq-cont">
          <Reveal><div className="eq-encab"><Ceja>{equipoContent.comunidad.eyebrow}</Ceja><h2 id="eq-comunidad" className="eq-serif eq-h2">{equipoContent.comunidad.title} <em>{equipoContent.comunidad.accent}</em></h2><p className="eq-parrafo">{equipoContent.comunidad.text}</p></div></Reveal>
          <div className="eq-arcos">
            {equipo.map((m, i) => <Reveal key={m.slug} retardo={i * 110} tipo="zoom"><article className="eq-arco">
              <Avatar miembro={m} variante="card" />
              <h3 className="eq-serif">{m.nombre}</h3><p className="eq-arco-rol">{m.rol}</p>
              <Link className="eq-btn eq-btn-sm eq-btn-linea" href={m.hrefEspacio}>{equipoContent.comunidad.profile}</Link>
            </article></Reveal>)}
          </div>
          <Reveal><div className="eq-fund"><p>{equipoContent.comunidad.note} <Link href={fundadora.href}>{fundadora.nombre}</Link>, {fundadora.rol.replace(" y ", ", ")} {equipoContent.comunidad.guide}</p><Link className="eq-btn eq-btn-sm eq-btn-linea" href={hrefLecturas}>{equipoContent.comunidad.readings} <Flecha /></Link></div></Reveal>
        </div>
      </section>

      <section ref={historia} className="eq-hist" aria-label={equipoContent.historia.eyebrow}>
        <div className="eq-hist-pega">
          <Polvo n={20} />
          <div className="eq-orbita" aria-hidden="true">
            {equipo.map((m, i) => <span key={m.slug} className="eq-sat" style={vars({ "--a": `${360 / Math.max(1, equipo.length) * i}deg` })}><span><Avatar miembro={m} variante="orbit" /></span></span>)}
            <i className="eq-orb-anillo" /><i className="eq-orb-anillo eq-orb-2" />
          </div>
          <div className="eq-hist-escena">
            <Ceja claro>{equipoContent.historia.eyebrow}</Ceja>
            <div className="eq-frases">{equipoContent.historia.frases.map(([linea, acento], i) => <div key={linea} className="eq-frase eq-serif" ref={(el) => { frases.current[i] = el; }}><span>{linea}</span><em>{acento}</em></div>)}</div>
          </div>
          <div className="eq-hist-guia" aria-hidden="true"><div /></div>
          <p className="eq-hist-pista" aria-hidden="true">{equipoContent.historia.hint}</p>
        </div>
        <div className="eq-hist-estatico"><p className="eq-serif">{equipoContent.historia.estatica}</p></div>
      </section>

      <section className="eq-sec eq-arena" aria-labelledby="eq-beneficios">
        <div className="eq-cont">
          <Reveal><div className="eq-encab"><Ceja>{equipoContent.beneficios.eyebrow}</Ceja><h2 id="eq-beneficios" className="eq-serif eq-h2">{equipoContent.beneficios.title} <em>{equipoContent.beneficios.accent}</em></h2></div></Reveal>
          <div className="eq-ben">{equipoContent.beneficios.items.map(([titulo, texto], i) => <Reveal key={titulo} retardo={i * 100}><article className="eq-carta"><span className="eq-carta-n eq-serif" aria-hidden="true">{["I", "II", "III", "IV"][i]}</span><h3 className="eq-serif">{titulo}</h3><p>{texto}</p></article></Reveal>)}</div>
        </div>
      </section>

      <section className="eq-sec eq-tinta" aria-labelledby="eq-pasos">
        <Polvo n={14} />
        <div className="eq-cont">
          <Reveal><div className="eq-encab"><Ceja claro>{equipoContent.pasos.eyebrow}</Ceja><h2 id="eq-pasos" className="eq-serif eq-h2">{equipoContent.pasos.title} <em>{equipoContent.pasos.accent}</em></h2></div></Reveal>
          <ol className="eq-pasos">{equipoContent.pasos.items.map(([titulo, texto], i) => <li key={titulo}><Reveal retardo={i * 120}><b className="eq-serif" aria-hidden="true">{i + 1}</b><h3 className="eq-serif">{titulo}</h3><p>{texto}</p></Reveal></li>)}</ol>
        </div>
      </section>

      <section className="eq-sec eq-crema" id="postula" aria-labelledby="eq-postulacion">
        <div className="eq-cont eq-dos">
          <div className="eq-fijo"><Reveal tipo="left"><Ceja>{equipoContent.postulacion.eyebrow}</Ceja><h2 id="eq-postulacion" className="eq-serif eq-h2">{equipoContent.postulacion.title} <em>{equipoContent.postulacion.accent}</em></h2><p className="eq-parrafo">{equipoContent.postulacion.text}</p><p className="eq-contacto">{equipoContent.postulacion.contacto} <a href={`mailto:${correo}`}>{correo}</a></p></Reveal></div>
          <Reveal tipo="right"><form className="eq-form" onSubmit={enviar}>
            <label>Nombre completo<input name="nombre" required autoComplete="name" /></label>
            <div className="eq-form-2"><label>Correo<input name="correo" type="email" required autoComplete="email" /></label><label>WhatsApp<input name="whatsapp" type="tel" required autoComplete="tel" /></label></div>
            <label>Especialidad<select name="especialidad" required defaultValue=""><option value="" disabled>Elige una opción</option>{especialidades.map((e) => <option key={e}>{e}</option>)}</select></label>
            <label>Cuéntanos cómo acompañas<textarea name="mensaje" rows={5} required /></label>
            <button type="submit" className="eq-btn eq-btn-oscuro" disabled={estado === "enviando"}>{estado === "enviando" ? equipoContent.postulacion.enviando : equipoContent.postulacion.enviar} <Flecha /></button>
            <div className="eq-form-estado" role="status" aria-live="polite">
              {estado === "ok" && <p>{equipoContent.postulacion.enviado}</p>}
              {estado === "correo" && <><p>{equipoContent.postulacion.correoAbierto}</p><a href={enlaceCorreo}>Abrir mi aplicación de correo</a></>}
              {estado === "error" && <p>{equipoContent.postulacion.error}</p>}
            </div>
          </form></Reveal>
        </div>
      </section>

      <section className="eq-sec eq-arena" aria-labelledby="eq-faq">
        <div className="eq-cont eq-dos">
          <div className="eq-fijo"><Reveal tipo="left"><Ceja>{equipoContent.faq.eyebrow}</Ceja><h2 id="eq-faq" className="eq-serif eq-h2">{equipoContent.faq.title} <em>{equipoContent.faq.accent}</em></h2></Reveal></div>
          <ul className="eq-faq">{equipoContent.faq.items.map(([pregunta, respuesta], i) => <li key={pregunta} className={`eq-fq ${faq === i ? "eq-fq-on" : ""}`}>
            <h3><button type="button" aria-expanded={faq === i} aria-controls={`eq-faq-respuesta-${i}`} id={`eq-faq-pregunta-${i}`} onClick={() => setFaq(faq === i ? null : i)}><span className="eq-serif">{pregunta}</span><Mas /></button></h3>
            <div className="eq-fq-cuerpo" id={`eq-faq-respuesta-${i}`} role="region" aria-labelledby={`eq-faq-pregunta-${i}`} aria-hidden={faq !== i}><div><p>{respuesta}</p></div></div>
          </li>)}</ul>
        </div>
      </section>

      <section className="eq-sec eq-cta eq-centro" aria-labelledby="eq-cierre">
        <Polvo n={18} />
        <div className="eq-cont"><Reveal tipo="zoom"><h2 id="eq-cierre" className="eq-serif eq-h2">{equipoContent.cierre.title} <em>{equipoContent.cierre.accent}</em></h2><p className="eq-cta-p">{equipoContent.cierre.text}</p><div className="eq-acc eq-centrar"><a className="eq-btn eq-btn-oscuro" href="#postula">{equipoContent.cierre.cta} <Flecha /></a></div></Reveal></div>
      </section>
    </main>
  );
}
