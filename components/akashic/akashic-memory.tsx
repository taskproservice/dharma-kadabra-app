"use client";

import { useEffect, useRef } from "react";
import { akashicContent } from "@/data/akashic-content";
import { alScroll } from "./akashic-motion";
import { Ceja, Polvo, cssVars } from "./akashic-shared";

const { hero, memory } = akashicContent;
const PASO = 1 / memory.phrases.length;
const acota = (valor: number) => Math.min(1, Math.max(0, valor));

/** Anillos que se dibujan y giran con el avance `--k` (0–1) de la sección. */
function Sigilo() {
  return (
    <svg className="ak-sigilo" viewBox="-200 -200 400 400" fill="none" stroke="currentColor" aria-hidden="true">
      {[185, 150, 115, 80].map((r, i) => (
        <circle key={r} className="ak-anillo" r={r} pathLength={1} strokeWidth={i === 0 ? 1.2 : 0.8} style={cssVars({ "--i": i })} />
      ))}
      <g className="ak-petalos">
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} transform={`rotate(${i * 30})`} d="M0 -80 C 15 -112, 15 -150, 0 -182 C -15 -150, -15 -112, 0 -80 Z" strokeWidth=".7" />
        ))}
      </g>
      <path className="ak-estrella" d="M0 -46 L10 -10 L46 0 L10 10 L0 46 L-10 10 L-46 0 L-10 -10 Z" strokeWidth="1.3" />
    </svg>
  );
}

/**
 * «La memoria del alma»: escena fija que recorre el párrafo frase por frase.
 *
 * El avance se escribe directo en el DOM, sin estado de React, y el listener de
 * scroll solo existe mientras la sección está en pantalla. Con movimiento
 * reducido (y al imprimir) el CSS muestra el párrafo completo, sin escena fija.
 */
export function AkashicMemory() {
  const seccion = useRef<HTMLElement>(null);
  const frases = useRef<(HTMLParagraphElement | null)[]>([]);

  useEffect(() => {
    const el = seccion.current;
    if (!el) return;

    const pintar = () => {
      const k = acota(-el.getBoundingClientRect().top / Math.max(1, el.offsetHeight - innerHeight));
      el.style.setProperty("--k", k.toFixed(4));
      frases.current.forEach((frase, i) => {
        if (!frase) return;
        const centro = (i + 0.5) * PASO;
        const o = acota(1 - (Math.abs(k - centro) / (PASO * 0.62)) ** 2);
        frase.style.opacity = String(o);
        frase.style.transform = `translate3d(0,${(1 - o) * (k < centro ? 46 : -46)}px,0) scale(${0.96 + o * 0.04})`;
        frase.style.filter = `blur(${(1 - o) * 6}px)`;
      });
    };

    let soltar: (() => void) | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      el.toggleAttribute("data-activa", entry.isIntersecting);
      soltar?.();
      soltar = entry.isIntersecting ? alScroll(pintar) : undefined;
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      soltar?.();
    };
  }, []);

  return (
    <section id="memoria" ref={seccion} className="ak-escena ak-hist" aria-label={memory.eyebrow}>
      <div className="ak-hist-pega">
        <Polvo n={22} />
        <Sigilo />
        <div className="ak-hist-escena">
          <Ceja centrada>{memory.eyebrow}</Ceja>
          <div className="ak-frases">
            {memory.phrases.map(([lead, accent], i) => (
              <p
                key={lead}
                ref={(el) => {
                  frases.current[i] = el;
                }}
                className="ak-serif ak-frase"
              >
                {lead} <em>{accent}</em>
              </p>
            ))}
          </div>
          <p className="ak-serif ak-hist-estatico">{hero.text}</p>
        </div>
        <p className="ak-hist-pista" aria-hidden="true">
          {memory.hint}
        </p>
        <div className="ak-hist-guia" aria-hidden="true">
          <div />
        </div>
      </div>
    </section>
  );
}
