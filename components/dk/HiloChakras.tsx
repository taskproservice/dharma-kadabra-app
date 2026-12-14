'use client';

import { useEffect, useState } from 'react';
import { CHAKRAS } from './motor';

type Stop = { element: HTMLElement; index: number; name: string };

/** Guía de chakras lateral: la esfera activa sigue el scroll de la página. */
export function HiloChakras() {
  const [stops, setStops] = useState<Stop[]>([]);
  const [active, setActive] = useState(-1);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const elements = Array.from(document.querySelectorAll<HTMLElement>('.dk-home [data-chakra]'));
    const sectionStops = elements
      .map((element) => ({
        element,
        index: Number(element.dataset.chakra),
        name: element.dataset.chakraNombre ?? '',
      }))
      .filter((stop) => Number.isInteger(stop.index) && stop.index >= 0 && stop.index < CHAKRAS.length);
    setStops(sectionStops);

    let frame = 0;
    const measure = () => {
      frame = 0;
      let current = -1;
      sectionStops.forEach((stop, position) => {
        if (stop.element.getBoundingClientRect().top < innerHeight * 0.55) current = position;
      });
      setActive(current);
      setProgress(Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)));
    };
    const scheduleMeasure = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };

    measure();
    addEventListener('scroll', scheduleMeasure, { passive: true });
    addEventListener('resize', scheduleMeasure, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('scroll', scheduleMeasure);
      removeEventListener('resize', scheduleMeasure);
    };
  }, []);

  const jumpTo = (element: HTMLElement) => {
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    element.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  return (
    <>
      <div aria-hidden="true" className="dk-barra" style={{ transform: `scaleX(${progress})` }} />
      <nav aria-label="Recorrido de la página" className={`dk-hilo ${active < 0 ? 'invisible opacity-0' : 'opacity-100'}`}>
        <span aria-hidden="true" className="absolute bottom-4 left-1/2 top-4 w-px bg-[#C59B5F]/30">
          <span
            className="block h-full w-full origin-top bg-[#C59B5F]"
            style={{ transform: `scaleY(${stops.length > 1 ? Math.max(0, active) / (stops.length - 1) : 0})` }}
          />
        </span>
        {stops.map((stop, position) => (
          <button
            key={`${stop.index}-${stop.name}`}
            type="button"
            aria-label={stop.name}
            aria-current={position === active ? 'true' : undefined}
            onClick={() => jumpTo(stop.element)}
            className="group relative grid h-11 w-11 place-items-center"
          >
            <span
              className="dk-cuenta"
              style={{ background: `radial-gradient(circle at 32% 28%, #fff, ${CHAKRAS[stop.index][1]} 55%, #2C221E 130%)` }}
            />
            <span aria-hidden="true" className="pointer-events-none absolute left-9 whitespace-nowrap rounded-full bg-[#F8F5F0] px-3 py-1 font-sans text-[10px] uppercase tracking-[.2em] text-[#2C221E] opacity-0 shadow transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
              {stop.name}
            </span>
          </button>
        ))}
      </nav>
    </>
  );
}
