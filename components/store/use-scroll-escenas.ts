"use client";

/**
 * Motor del hero empalmado · Dharma Kadabra 2027
 *
 * Cinco fotos apiladas en el mismo lugar. El progreso del scroll decide cuánto
 * entra la siguiente: `--t` va de 0 (tapada) a 1 (completamente revelada) y la
 * máscara diagonal de `.ritual__empalme` hace el empalme sin costura.
 *
 * · `PAUSA = 0.15`: cada escena se queda quieta un 15 % en cada extremo del
 *   tramo antes de viajar; el resto del recorrido usa smoothstep.
 * · La posición visible persigue a la meta (lerp 0.14): hay inercia, pero el
 *   scroll sigue siendo el del documento (rueda, dedo y barra nativos).
 * · El texto sale por completo antes de que entre la siguiente escena:
 *   `--o` cae a 0 a media transición y la capa se oculta.
 * · Con `prefers-reduced-motion` no hay transformaciones: queda el fundido.
 *
 * No se usa `100vw` para nada: todo se mide en % del contenedor.
 */

import { useCallback, useEffect, useRef, useState } from "react";

const PAUSA = 0.15;
const limitar = (valor: number) => Math.min(1, Math.max(0, valor));
const suave = (valor: number) => valor * valor * (3 - 2 * valor);

export function useScrollEscenas(total: number) {
  const seccion = useRef<HTMLElement>(null);
  const camara = useRef<HTMLDivElement>(null);
  const [activa, setActiva] = useState(0);
  const ultima = useRef(0);

  useEffect(() => {
    const s = seccion.current;
    const c = camara.current;
    if (!s || !c) return;

    const fotos = Array.from(c.querySelectorAll<HTMLElement>("[data-foto]"));
    const textos = Array.from(c.querySelectorAll<HTMLElement>("[data-texto]"));
    const reducido = window.matchMedia("(prefers-reduced-motion: reduce)");
    let actual = 0;
    let meta = 0;
    let raf = 0;

    const leer = () => {
      const recorrido = s.offsetHeight - c.offsetHeight;
      const pos = limitar(-s.getBoundingClientRect().top / (recorrido || 1)) * (total - 1);
      const indice = Math.floor(pos);
      meta = indice + suave(limitar((pos - indice - PAUSA) / (1 - PAUSA * 2)));
    };

    const pintar = () => {
      fotos.forEach((el, i) => {
        el.style.setProperty("--t", String(i === 0 ? 1 : limitar(actual - (i - 1))));
      });
      textos.forEach((el, i) => {
        const opacidad = limitar(1 - Math.abs(actual - i) * 2.4);
        el.style.setProperty("--o", String(opacidad));
        el.style.visibility = opacidad > 0 ? "visible" : "hidden";
      });
      s.style.setProperty("--avance", String(actual / Math.max(1, total - 1)));
      const redondeada = Math.round(actual);
      if (redondeada !== ultima.current) {
        ultima.current = redondeada;
        setActiva(redondeada);
      }
    };

    const tick = () => {
      actual += (meta - actual) * 0.14;
      if (Math.abs(meta - actual) < 0.001) actual = meta;
      pintar();
      raf = actual === meta ? 0 : requestAnimationFrame(tick);
    };

    const alMover = () => {
      leer();
      if (reducido.matches) {
        actual = meta;
        pintar();
        return;
      }
      if (!raf) raf = requestAnimationFrame(tick);
    };

    leer();
    actual = meta;
    pintar();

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

  /** Salta a la escena `i` con scroll nativo suave. */
  const irA = useCallback(
    (i: number) => {
      const s = seccion.current;
      const c = camara.current;
      if (!s || !c) return;
      const destino = Math.min(total - 1, Math.max(0, i));
      const inicio = s.getBoundingClientRect().top + window.scrollY;
      const recorrido = s.offsetHeight - c.offsetHeight;
      window.scrollTo({
        top: inicio + (destino / Math.max(1, total - 1)) * recorrido,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      });
    },
    [total],
  );

  return { seccion, camara, activa, irA };
}
