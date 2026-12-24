"use client";

import { useEffect, useRef, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { cssVars } from "./akashic-shared";

/** Entra con una transición la primera vez que asoma en pantalla. */
export function Reveal({
  as: Tag = "div",
  children,
  retardo = 0,
  tipo = "up",
  className = "",
}: {
  as?: "div" | "li";
  children: ReactNode;
  /** Milisegundos. */
  retardo?: number;
  tipo?: "up" | "left";
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.setAttribute("data-dentro", "");
        observer.disconnect();
      },
      { threshold: 0.14, rootMargin: "0px 0px -5% 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag
      ref={(el: HTMLElement | null) => {
        ref.current = el;
      }}
      className={`ak-rv ak-rv-${tipo} ${className}`}
      style={cssVars({ "--d": `${retardo}ms` })}
    >
      {children}
    </Tag>
  );
}

/**
 * Sección con animaciones en bucle. Solo corren con `data-activa`, es decir,
 * mientras la sección se ve; fuera de pantalla el CSS las deja en pausa.
 */
export function Escena({ className = "", ...props }: ComponentPropsWithoutRef<"section">) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) =>
      el.toggleAttribute("data-activa", entry.isIntersecting),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return <section ref={ref} className={`ak-escena ${className}`} {...props} />;
}

/** Llama a `fn` como mucho una vez por fotograma al hacer scroll o redimensionar. */
export function alScroll(fn: () => void) {
  let frame = 0;
  const tick = () => {
    frame ||= requestAnimationFrame(() => {
      frame = 0;
      fn();
    });
  };
  addEventListener("scroll", tick, { passive: true });
  addEventListener("resize", tick);
  fn();
  return () => {
    cancelAnimationFrame(frame);
    removeEventListener("scroll", tick);
    removeEventListener("resize", tick);
  };
}

/** Barra fina de avance de lectura. */
export function Progreso() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(
    () =>
      alScroll(() => {
        const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
        ref.current?.style.setProperty("--p", String(scrollY / max));
      }),
    [],
  );

  return <div ref={ref} className="ak-progreso" aria-hidden="true" />;
}
