/**
 * Efectos de puntero del prototipo, portados a hooks.
 *
 * El prototipo los aplicaba a cualquier `.tilt` / `.btn` desde su script
 * global. Aquí son hooks para que funcionen por componente, respeten
 * `prefers-reduced-motion` y solo corran con puntero fino (ratón): en táctil
 * el tilt no aporta y provoca saltos.
 */

"use client";

import { useEffect, useRef, useState } from "react";

/** ¿Hay ratón de verdad? En táctil `pointer: fine` es falso. */
function useFinePointer() {
  const [fine, setFine] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(pointer: fine)");
    const sync = () => setFine(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);
  return fine;
}

function useCalm() {
  const [calm, setCalm] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setCalm(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);
  return calm;
}

export type TiltProps = {
  ref: React.RefObject<HTMLElement | null>;
  onPointerMove: (e: React.PointerEvent<HTMLElement>) => void;
  onPointerLeave: () => void;
  style: React.CSSProperties;
};

/**
 * Tilt 3D con brillo que sigue al cursor.
 *
 * Es la versión fiel de `.tilt` del prototipo: ±9° en X y ±11° en Y, con un
 * halo radial en las coordenadas del puntero. Con movimiento reducido devuelve
 * un objeto inerte: el elemento se queda plano y sin transformaciones.
 */
export function useTilt(): TiltProps {
  const ref = useRef<HTMLElement | null>(null);
  const fine = useFinePointer();
  const calm = useCalm();

  if (!fine || calm) {
    return { ref, onPointerMove: () => {}, onPointerLeave: () => {}, style: {} };
  }

  return {
    ref,
    onPointerMove: (e) => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      el.style.setProperty("--rx", `${(0.5 - y) * 9}deg`);
      el.style.setProperty("--ry", `${(x - 0.5) * 11}deg`);
      el.style.setProperty("--mx", `${x * 100}%`);
      el.style.setProperty("--my", `${y * 100}%`);
    },
    onPointerLeave: () => {
      const el = ref.current;
      if (!el) return;
      el.style.setProperty("--rx", "0deg");
      el.style.setProperty("--ry", "0deg");
    },
    style: {
      transform: "perspective(900px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg))",
      transition: "transform .25s ease-out, box-shadow .4s",
      transformStyle: "preserve-3d",
    },
  };
}

/**
 * Botón magnético: se desplaza hacia el cursor y vuelve al salir.
 *
 * El prototipo usaba `translate` como propiedad suelta (sin romper el resto de
 * transforms del botón). Se conserva igual, con los mismos factores 0.18 / 0.28.
 */
export function useMagnetic<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const fine = useFinePointer();
  const calm = useCalm();

  if (!fine || calm) {
    return { ref, onPointerMove: () => {}, onPointerLeave: () => {} };
  }

  return {
    ref,
    onPointerMove: (e: React.PointerEvent<T>) => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.18}px ${
        (e.clientY - r.top - r.height / 2) * 0.28
      }px`;
    },
    onPointerLeave: () => {
      if (ref.current) ref.current.style.translate = "0px 0px";
    },
  };
}
