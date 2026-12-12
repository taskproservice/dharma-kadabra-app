/**
 * Manifiesto · Dharma Kadabra 2027
 *
 * El comentario original de la landing prometía «cada palabra se ilumina al
 * entrar en pantalla», pero el código solo pintaba texto estático con
 * `transition-opacity`: nunca cambiaba la opacidad. Aquí se cumple de verdad.
 *
 * Cómo funciona:
 * - Las palabras empiezan atenuadas (`data-manifesto-word`).
 * - Un `IntersectionObserver` marca el párrafo como visible y un `rAF` calcula
 *   el progreso de lectura según la posición del bloque en el viewport.
 * - Cada palabra se ilumina cuando el progreso alcanza su índice.
 *
 * Accesibilidad y robustez:
 * - Con `prefers-reduced-motion` no hay animación: todo se ve iluminado.
 * - Sin JS (o antes de hidratar) el texto ya es legible: el atenuado se aplica
 *   desde el cliente, nunca desde el CSS del servidor.
 */

"use client";

import { useEffect, useRef, useState } from "react";

export function ManifestoText({ lines }: { lines: readonly { text: string; em: boolean }[] }) {
  // `null` = sin JS todavía → se pinta todo a plena opacidad.
  const [visible, setVisible] = useState<number | null>(null);
  const [reduced, setReduced] = useState(false);
  const rootRef = useRef<HTMLParagraphElement | null>(null);

  const words: Array<{ text: string; em: boolean }> = [];
  for (const line of lines) {
    line.text.split(" ").forEach((word, index, all) => {
      words.push({ text: word, em: line.em });
      if (index < all.length - 1) words.push({ text: " ", em: line.em });
    });
    words.push({ text: " ", em: false });
  }

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (media.matches) {
      setReduced(true);
      setVisible(words.length);
      return;
    }

    const node = rootRef.current;
    if (!node) return;

    let frame = 0;
    let active = false;

    const update = () => {
      frame = 0;
      const rect = node.getBoundingClientRect();
      const viewport = window.innerHeight || 1;
      // Progreso 0→1 mientras el bloque cruza el centro del viewport.
      const start = viewport * 0.85;
      const end = viewport * 0.25;
      const raw = (start - rect.top) / (start - end);
      const progress = Math.min(1, Math.max(0, raw));
      setVisible(Math.round(progress * words.length));
    };

    const schedule = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          active = entry.isIntersecting;
        }
        if (active) schedule();
      },
      { threshold: 0, rootMargin: "0px 0px -10% 0px" },
    );

    observer.observe(node);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    schedule();

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) window.cancelAnimationFrame(frame);
    };
    // `words.length` solo cambia si cambia el texto, que es constante.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <p
      ref={rootRef}
      className="font-serif text-[clamp(1.7rem,3.1vw,3rem)] leading-[1.36] text-dk-cafe"
    >
      {words.map((word, index) => {
        const lit = reduced || visible === null || index < visible;
        return (
          <span
            key={index}
            className={
              "transition-opacity duration-700 " + (word.em ? "italic text-dk-oro-tinta" : "")
            }
            style={{ opacity: lit ? 1 : 0.22 }}
          >
            {word.text}
          </span>
        );
      })}
    </p>
  );
}
