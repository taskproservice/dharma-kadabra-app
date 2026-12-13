"use client";

/**
 * Hero ritual · Dharma Kadabra 2027
 *
 * Full-bleed con scroll horizontal pegado (sticky). La sección presta 500svh
 * de distancia; la cámara se queda quieta y la cinta de escenas viaja en X.
 * El scroll del documento sigue siendo nativo: rueda, dedo y barra funcionan
 * igual, aquí solo se lee el progreso.
 *
 * Reglas que vienen del documento y se respetan:
 *  · `progreso = -section.top / (section.height - camera.height)`, 0–1.
 *  · Pausa cinematográfica: en el 20 % de cada extremo no hay movimiento; el
 *    60 % central viaja con smoothstep. Cada escena «posa» antes de irse.
 *  · Inercia: la posición visible persigue a la meta (lerp 0.12).
 *  · Paralaje de la foto (±6 %) y texto que se desvanece al alejarse.
 *  · Con `prefers-reduced-motion` las escenas se apilan y no se mueve nada.
 *  · El hero se mide en % del contenedor, nunca en `100vw`.
 *
 * La sección de Runas no se toca: su escena solo enlaza a `/servicios/runas`.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { ESCENAS, type EscenaId } from "@/components/store/escenas";

const PAUSA = 0.2;
const limitar = (valor: number) => Math.min(1, Math.max(0, valor));

export type HeroRitualProps = {
  /** Clips opcionales por escena; sustituyen a la foto cuando existen. */
  videos?: Partial<Record<EscenaId, string>>;
  /** Activa el filtro del catálogo y baja a la colección. */
  onFiltrar?: (filtro: "Pulseras" | "Cadenas") => void;
};

export function HeroRitual({ videos, onFiltrar }: HeroRitualProps) {
  const seccion = useRef<HTMLElement>(null);
  const camara = useRef<HTMLDivElement>(null);
  const cinta = useRef<HTMLDivElement>(null);
  const [activa, setActiva] = useState(0);
  const total = ESCENAS.length;

  useEffect(() => {
    const s = seccion.current;
    const c = camara.current;
    const t = cinta.current;
    if (!s || !c || !t) return;

    const escenas = Array.from(t.children) as HTMLElement[];
    const reducido = window.matchMedia("(prefers-reduced-motion: reduce)");
    let actual = 0;
    let meta = 0;
    let raf = 0;
    let ultima = -1;

    const leerMeta = () => {
      const recorrido = s.offsetHeight - c.offsetHeight;
      const progreso = recorrido > 0 ? limitar(-s.getBoundingClientRect().top / recorrido) : 0;
      const posicion = progreso * (total - 1);
      const indice = Math.floor(posicion);
      const fraccion = limitar((posicion - indice - PAUSA) / (1 - PAUSA * 2));
      meta = indice + fraccion * fraccion * (3 - 2 * fraccion);
    };

    const pintar = () => {
      t.style.transform = `translate3d(${-actual * 100}%,0,0)`;
      escenas.forEach((el, i) => {
        const distancia = i - actual;
        el.style.setProperty("--d", String(Math.max(-1, Math.min(1, distancia))));
        el.style.setProperty("--foco", String(limitar(1 - Math.abs(distancia) * 1.6)));
      });
      s.style.setProperty("--avance", String(total > 1 ? actual / (total - 1) : 0));
      const redondeada = Math.round(actual);
      if (redondeada !== ultima) {
        ultima = redondeada;
        setActiva(redondeada);
      }
    };

    const limpiar = () => {
      t.style.transform = "";
      escenas.forEach((el) => {
        el.style.removeProperty("--d");
        el.style.removeProperty("--foco");
      });
    };

    const tick = () => {
      actual += (meta - actual) * 0.12;
      if (Math.abs(meta - actual) < 0.001) actual = meta;
      pintar();
      raf = actual === meta ? 0 : requestAnimationFrame(tick);
    };

    const alMover = () => {
      if (reducido.matches) {
        limpiar();
        return;
      }
      leerMeta();
      if (!raf) raf = requestAnimationFrame(tick);
    };

    if (!reducido.matches) {
      leerMeta();
      actual = meta;
      pintar();
    }

    window.addEventListener("scroll", alMover, { passive: true });
    window.addEventListener("resize", alMover);
    reducido.addEventListener("change", alMover);
    return () => {
      window.removeEventListener("scroll", alMover);
      window.removeEventListener("resize", alMover);
      reducido.removeEventListener("change", alMover);
      cancelAnimationFrame(raf);
    };
  }, [total]);

  /** Lleva el scroll del documento a la escena `i`. */
  const irA = useCallback(
    (i: number) => {
      const s = seccion.current;
      const c = camara.current;
      if (!s || !c) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        document.getElementById(`escena-${ESCENAS[i]?.id}`)?.scrollIntoView({ block: "start" });
        return;
      }
      const inicio = s.getBoundingClientRect().top + window.scrollY;
      const recorrido = s.offsetHeight - c.offsetHeight;
      window.scrollTo({
        top: inicio + (i / Math.max(1, total - 1)) * recorrido,
        behavior: "smooth",
      });
    },
    [total],
  );

  return (
    <section
      ref={seccion}
      className="ritual"
      aria-label="Rituales de Dharma Kadabra"
      data-hero="ritual-2027"
    >
      <h1 className="sr-only">Tienda holística</h1>

      <div ref={camara} className="ritual__camara">
        <div ref={cinta} className="ritual__cinta">
          {ESCENAS.map((escena, i) => {
            const video = videos?.[escena.id];
            return (
              <article
                key={escena.id}
                id={`escena-${escena.id}`}
                className="ritual__escena"
                aria-labelledby={`escena-titulo-${escena.id}`}
                onFocus={(evento) => {
                  const destino = evento.target as HTMLElement;
                  if (destino.matches("a, button") && i !== activa) irA(i);
                }}
              >
                <div className="ritual__media">
                  {video ? (
                    <video
                      className="ritual__foto"
                      poster={escena.imagen}
                      autoPlay
                      muted
                      loop
                      playsInline
                      preload={i < 2 ? "auto" : "metadata"}
                      style={{ objectPosition: escena.foco }}
                    >
                      <source src={video} type="video/mp4" />
                    </video>
                  ) : (
                    <img
                      src={escena.imagen}
                      alt={escena.alt}
                      className="ritual__foto"
                      style={{ objectPosition: escena.foco }}
                      loading={i < 2 ? "eager" : "lazy"}
                      fetchPriority={i === 0 ? "high" : "auto"}
                      decoding="async"
                    />
                  )}
                </div>
                <div className="ritual__velo" aria-hidden="true" />

                <div className="ritual__texto">
                  <p className="ritual__etiqueta">
                    <span className="ritual__filete" aria-hidden="true" />
                    {String(i + 1).padStart(2, "0")} · {escena.etiqueta}
                  </p>
                  <h2 className="ritual__titulo" id={`escena-titulo-${escena.id}`}>
                    {escena.titulo}
                  </h2>
                  <a
                    href={escena.href}
                    className="ritual__cta"
                    onClick={(evento) => {
                      if (!escena.filtro || !onFiltrar) return;
                      evento.preventDefault();
                      onFiltrar(escena.filtro);
                    }}
                  >
                    {escena.cta}
                  </a>
                  {i === 0 ? (
                    <p className="ritual__pista" aria-hidden="true">
                      Desliza para explorar
                    </p>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>

        <nav className="ritual__nav" aria-label="Escenas del ritual">
          <div className="ritual__progreso" aria-hidden="true">
            <span style={{ transform: "scaleX(var(--avance, 0))" }} />
          </div>
          <ol>
            {ESCENAS.map((escena, i) => (
              <li key={escena.id}>
                <button
                  type="button"
                  onClick={() => irA(i)}
                  aria-current={activa === i ? "step" : undefined}
                  aria-label={`Ir a ${escena.etiqueta}`}
                >
                  <span className="ritual__nav-num">{String(i + 1).padStart(2, "0")}</span>
                  <span className="ritual__nav-nombre">{escena.etiqueta}</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </section>
  );
}
