"use client";

/**
 * Hero de la tienda · Dharma Kadabra 2027
 *
 * Dos capas, en este orden:
 *  1. `videoSrc` — si el Ingeniero ya subió los clips a `/public/media/`, el
 *     video manda (autoplay silencioso, `playsinline`, `preload="metadata"` y
 *     poster inmediato). Basta con definir `NEXT_PUBLIC_STORE_HERO_VIDEO`
 *     (y opcionalmente `..._VIDEO_MOBILE` / `..._VIDEO_POSTER`).
 *  2. Si no hay video, o el visitante pidió menos movimiento, se pinta el
 *     fallback de luz cálida sobre superficie mineral: nada se descarga, nada
 *     depende de WebGL y el título nunca queda sobre un fondo cambiante.
 *
 * El documento prohíbe un overlay oscuro: el velo es de crema, localizado a
 * la izquierda, y la única dosis de oro es un resplandor difuso. El 3D no se
 * añade todavía (fase 3 del documento): "primero debe sentirse premium;
 * después, moverse".
 */

import { useEffect, useRef, useState } from "react";
import { DkButton } from "@/components/dk/ui";

export type HeroTiendaProps = {
  /** MP4/WebM de escritorio. Sin valor, se usa el fallback de luz. */
  videoSrc?: string;
  /** Versión vertical para móvil. Cae a `videoSrc` si no existe. */
  videoSrcMobile?: string;
  /** Imagen inmediata mientras el video carga. */
  posterSrc?: string;
};

/** Baja hasta un ancla sin secuestrar el scroll ni ignorar reduced-motion. */
function irA(id: string) {
  const destino = document.getElementById(id);
  if (!destino) return;
  const suave = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  destino.scrollIntoView({ behavior: suave ? "smooth" : "auto", block: "start" });
  destino.setAttribute("tabindex", "-1");
  destino.focus({ preventScroll: true });
}

export function HeroTienda({ videoSrc, videoSrcMobile, posterSrc }: HeroTiendaProps) {
  const [movimientoReducido, setMovimientoReducido] = useState(false);
  const [videoListo, setVideoListo] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  // La preferencia se escucha en vivo: si el visitante la cambia con la
  // página abierta, el video se detiene y vuelve el fallback.
  useEffect(() => {
    const consulta = window.matchMedia("(prefers-reduced-motion: reduce)");
    setMovimientoReducido(consulta.matches);
    const alCambiar = (evento: MediaQueryListEvent) => setMovimientoReducido(evento.matches);
    consulta.addEventListener("change", alCambiar);
    return () => consulta.removeEventListener("change", alCambiar);
  }, []);

  // Fuera del viewport no se reproduce: ahorra batería y CPU.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || movimientoReducido) return;
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (entrada.isIntersecting) void video.play().catch(() => undefined);
        else video.pause();
      },
      { threshold: 0.15 },
    );
    observador.observe(video);
    return () => observador.disconnect();
  }, [movimientoReducido, videoListo]);

  const conVideo = Boolean(videoSrc) && !movimientoReducido;

  return (
    <section
      className={"store store-hero" + (conVideo ? "" : " store-hero--luz")}
      aria-labelledby="hero-tienda-titulo"
      data-hero="2027"
    >
      <div className="store-hero__media" aria-hidden="true">
        {conVideo ? (
          <video
            ref={videoRef}
            poster={posterSrc}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            onLoadedData={() => setVideoListo(true)}
          >
            {videoSrcMobile ? (
              <source src={videoSrcMobile} media="(max-width: 767px)" type="video/mp4" />
            ) : null}
            <source src={videoSrc} type="video/mp4" />
          </video>
        ) : (
          <span className="store-hero__ray" />
        )}
      </div>
      <div className="store-hero__veil" aria-hidden="true" />

      <div className="store-hero__content">
        <p className="store-hero__eyebrow">Objetos con intención · Hechos a mano</p>
        <h1 id="hero-tienda-titulo" className="store-hero__title">
          Tienda holística
        </h1>
        <p className="store-hero__subtitle">Piezas para acompañar tus rituales cotidianos.</p>

        <div className="store-hero__actions">
          <DkButton
            variant="gold"
            className="store-cta group"
            onClick={() => irA("piezas")}
          >
            Explorar piezas
          </DkButton>
          <DkButton
            variant="ghost"
            className="store-cta group"
            onClick={() => irA("destacados")}
          >
            Descubrir la colección
          </DkButton>
        </div>
      </div>

      <p className="store-hero__scrollcue" aria-hidden="true">
        Desliza para explorar
      </p>
    </section>
  );
}
