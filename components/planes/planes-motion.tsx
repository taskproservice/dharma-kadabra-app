"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { alScroll } from "@/components/akashic/akashic-motion";
import { cssVars } from "@/components/akashic/akashic-shared";

/**
 * Raíz de la página: un solo escuchador de scroll escribe el desplazamiento
 * (`--sy`) y el avance de lectura (`--p`), que mueven el parallax en CSS.
 */
export function PlanesRaiz({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    return alScroll(() => {
      const max = document.documentElement.scrollHeight - innerHeight;
      ref.current?.style.setProperty("--sy", String(Math.round(scrollY)));
      ref.current?.style.setProperty("--p", String(max > 0 ? scrollY / max : 0));
    });
  }, []);

  return (
    <main ref={ref} className="pl">
      {children}
    </main>
  );
}

/** Entra con una transición la primera vez que asoma en pantalla. */
export function Reveal({
  children,
  retardo = 0,
  tipo = "up",
}: {
  children: ReactNode;
  retardo?: number;
  tipo?: "up" | "left" | "right" | "zoom";
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.classList.add("pl-in");
        observer.disconnect();
      },
      { threshold: 0.14, rootMargin: "0px 0px -5% 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={`pl-rv pl-rv-${tipo}`} style={cssVars({ "--d": `${retardo}ms` })}>
      {children}
    </div>
  );
}
