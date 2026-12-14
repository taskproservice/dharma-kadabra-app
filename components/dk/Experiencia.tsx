'use client';

import { useEffect } from 'react';

/** Un motor de interacción para el home; los bloques solo declaran data-dk. */
export function Experiencia() {
  useEffect(() => {
    const root = document.documentElement;
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
    const observed = new WeakSet<Element>();
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        (entry.target as HTMLElement).dataset.visto = '';
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12 });

    const registerReveals = () => {
      document.querySelectorAll<HTMLElement>(
        '.dk-home [data-dk~="aparece"], .dk-home [data-dk~="titulo"], .dk-home [data-dk~="foto"]',
      ).forEach((element) => {
        if (observed.has(element)) return;
        observed.add(element);
        if (element.getBoundingClientRect().top < innerHeight * 0.9) element.dataset.visto = '';
        else revealObserver.observe(element);
      });
    };

    document.querySelectorAll<HTMLElement>(
      '.dk-home header a[aria-label="Dharma Kadabra, ir al inicio"]:not([data-dk])',
    ).forEach((element) => element.setAttribute('data-dk', 'marca'));
    registerReveals();
    root.dataset.dkListo = '';

    const mutationObserver = new MutationObserver(registerReveals);
    mutationObserver.observe(document.body, { childList: true, subtree: true });

    let frame = 0;
    const measureScroll = () => {
      frame = 0;
      document.querySelectorAll<HTMLElement>('.dk-home [data-dk~="foto"], .dk-home [data-dk~="orbita"]').forEach((element) => {
        const bounds = element.getBoundingClientRect();
        const progress = Math.min(1, Math.max(0, (innerHeight - bounds.top) / (innerHeight + bounds.height)));
        element.style.setProperty('--p', progress.toFixed(4));
      });

      const phrase = document.querySelector<HTMLElement>('.dk-home #frase');
      const words = phrase?.querySelectorAll<HTMLElement>('.dk-manifiesto-palabra');
      if (phrase && words?.length) {
        const bounds = phrase.getBoundingClientRect();
        const progress = Math.min(1, Math.max(0, (innerHeight * 0.88 - bounds.top) / (innerHeight * 0.55)));
        const lit = Math.ceil(progress * words.length);
        words.forEach((word, index) => word.classList.toggle('lit', index < lit));
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measureScroll);
    };
    measureScroll();
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll, { passive: true });

    let active: HTMLElement[] = [];
    const reset = (element: HTMLElement) => {
      delete element.dataset.activo;
      ['--rx', '--ry', '--ix', '--iy'].forEach((property) => element.style.removeProperty(property));
    };
    const release = () => {
      active.forEach(reset);
      active = [];
    };
    const playCardTone = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const target = event.target instanceof Element ? event.target : null;
      const card = target?.closest<HTMLElement>('.dk-home .tilt');
      if (!card || (event.relatedTarget instanceof Node && card.contains(event.relatedTarget))) return;
      window.dispatchEvent(new CustomEvent('dk:bowl', { detail: { frequency: 528, volume: 0.025 } }));
    };

    const move = (event: PointerEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      const magnet = target?.closest<HTMLElement>('.dk-home [data-dk~="iman"]') ?? null;
      const card = target?.closest<HTMLElement>('.dk-home [data-dk~="tarjeta"]') ?? null;
      const elements = [card, magnet].filter((element): element is HTMLElement => Boolean(element));
      if (elements.length !== active.length || elements.some((element, index) => element !== active[index])) {
        release();
        active = elements;
        active.forEach((element) => { element.dataset.activo = ''; });
      }

      elements.forEach((element) => {
        const bounds = element.getBoundingClientRect();
        if (!bounds.width || !bounds.height) return;
        const x = (event.clientX - bounds.left) / bounds.width;
        const y = (event.clientY - bounds.top) / bounds.height;
        if (element.dataset.dk?.split(/\s+/).includes('iman')) {
          element.style.setProperty('--ix', `${(x - 0.5) * 10}px`);
          element.style.setProperty('--iy', `${(y - 0.5) * 8}px`);
        } else {
          const tilt = bounds.width > 600 ? 2 : 7;
          element.style.setProperty('--mx', `${x * 100}%`);
          element.style.setProperty('--my', `${y * 100}%`);
          element.style.setProperty('--rx', `${(0.5 - y) * tilt}deg`);
          element.style.setProperty('--ry', `${(x - 0.5) * tilt}deg`);
        }
      });
    };

    if (finePointer) {
      document.addEventListener('pointermove', move, { passive: true });
      document.addEventListener('pointerover', playCardTone, { passive: true });
      root.addEventListener('pointerleave', release);
    }

    return () => {
      delete root.dataset.dkListo;
      release();
      revealObserver.disconnect();
      mutationObserver.disconnect();
      cancelAnimationFrame(frame);
      removeEventListener('scroll', onScroll);
      removeEventListener('resize', onScroll);
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerover', playCardTone);
      root.removeEventListener('pointerleave', release);
    };
  }, []);

  return null;
}
