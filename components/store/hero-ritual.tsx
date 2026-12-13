"use client";

/**
 * Hero empalmado · Dharma Kadabra 2027
 *
 * Corrección sobre la cinta horizontal (`docs/STORE_2027_FIX.md` §2): las cinco
 * fotos van **apiladas en el mismo lugar** y la siguiente se revela sobre la
 * anterior con una máscara diagonal difuminada, mientras se asienta desde
 * +6 % en X y +3 % en Y. No hay costura, ni hueco, ni corte vertical entre
 * escenas.
 *
 * · Sección de 340svh (móvil) / 420svh (escritorio) y cámara `sticky` de 100svh.
 * · Rueda, trackpad y dedo vertical usan scroll nativo; el deslizamiento
 *   **horizontal** del dedo salta a la escena vecina.
 * · Indicadores con clic y teclado; línea de progreso dorada.
 * · Con `prefers-reduced-motion` queda solo el fundido.
 *
 * La sección de Runas no se toca: la escena 1 enlaza a `/servicios/runas`.
 */

import { useRef } from "react";
import { ESCENAS, type EscenaId } from "@/components/store/escenas";
import { useScrollEscenas } from "@/components/store/use-scroll-escenas";

export type HeroRitualProps = {
  /** Clips opcionales por escena; sustituyen a la foto cuando existen. */
  videos?: Partial<Record<EscenaId, string>>;
  /** Activa el filtro del catálogo y baja a la colección. */
  onFiltrar?: (filtro: "Pulseras" | "Cadenas") => void;
};

export function HeroRitual({ videos, onFiltrar }: HeroRitualProps) {
  const { seccion, camara, activa, irA } = useScrollEscenas(ESCENAS.length);
  const toque = useRef<{ x: number; y: number } | null>(null);

  return (
    <section ref={seccion} className="ritual" aria-label="Rituales de Dharma Kadabra">
      <h1 className="sr-only">Tienda holística</h1>

      <div
        ref={camara}
        className="ritual__camara"
        onTouchStart={(evento) => {
          toque.current = { x: evento.touches[0].clientX, y: evento.touches[0].clientY };
        }}
        onTouchEnd={(evento) => {
          if (!toque.current) return;
          const dx = evento.changedTouches[0].clientX - toque.current.x;
          const dy = evento.changedTouches[0].clientY - toque.current.y;
          toque.current = null;
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
            irA(activa + (dx < 0 ? 1 : -1));
          }
        }}
      >
        {ESCENAS.map((escena, i) => {
          const video = videos?.[escena.id];
          return (
            <div key={escena.id} data-foto className="ritual__empalme">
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
                  <img src={escena.imagen} alt={escena.alt} className="ritual__foto" />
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
          );
        })}

        <div className="ritual__velo" aria-hidden="true" />

        {ESCENAS.map((escena, i) => (
          <div
            key={escena.id}
            data-texto
            className="ritual__texto"
            style={{ visibility: i === 0 ? "visible" : "hidden" }}
          >
            <p className="ritual__etiqueta">
              <span className="ritual__filete" aria-hidden="true" />
              {String(i + 1).padStart(2, "0")} · {escena.etiqueta}
            </p>
            <h2 className="ritual__titulo">{escena.titulo}</h2>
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
        ))}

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
