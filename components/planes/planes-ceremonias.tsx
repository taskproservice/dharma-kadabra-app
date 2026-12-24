"use client";

import Link from "next/link";
import { useEffect, useRef, type FocusEvent } from "react";
import { alScroll } from "@/components/akashic/akashic-motion";
import { enlaceContacto } from "@/components/boutique/AMedida";
import { planesContent, type CeremoniaId } from "@/data/planes-content";
import { BRAND_EMAIL } from "@/lib/brand";
import { Ceja, Flecha } from "./planes-shared";

const GLIFOS: Record<CeremoniaId, React.ReactNode> = {
  ceremonia: (
    <>
      <path d="M0 -50 C 26 -22, 26 12, 0 34 C -26 12, -26 -22, 0 -50 Z" />
      <path d="M0 -26 C 12 -10, 12 6, 0 18 C -12 6, -12 -10, 0 -26 Z" />
      <path d="M-38 48h76M-24 58h48" />
    </>
  ),
  bautizo: (
    <>
      <path d="M0 -52 C 30 -14, 36 6, 36 20 a36 36 0 0 1 -72 0 C -36 6, -30 -14, 0 -52 Z" />
      <path d="M-16 24 a16 16 0 0 0 16 16" />
      <path d="M-60 62 q15 -9 30 0 t30 0 t30 0 t30 0" strokeWidth=".8" />
    </>
  ),
  boda: (
    <>
      <circle cx="-20" cy="6" r="30" />
      <circle cx="20" cy="6" r="30" />
      <path d="M0 -40 l6 -12 l-6 -10 l-6 10 z" />
    </>
  ),
  medida: (
    <>
      <path d="M0 -56 L12 -12 L56 0 L12 12 L0 56 L-12 12 L-56 0 L-12 -12 Z" />
      <circle r="6" />
    </>
  ),
};

/** La agenda no cotiza ceremonias: se abre WhatsApp (o el correo) con el mensaje listo. */
const cotizar = (title: string) =>
  enlaceContacto(
    `Cotización · ${title}`,
    `Hola, quiero cotizar: ${title}. ¿Me cuentan cómo organizarla?`,
    BRAND_EMAIL,
    process.env.NEXT_PUBLIC_STORE_WHATSAPP,
  );

/**
 * Sección fija donde el scroll vertical mueve los paneles de costado. Con
 * «reducir movimiento» el CSS la convierte en un scroll horizontal nativo.
 */
export function PlanesCeremonias() {
  const seccion = useRef<HTMLElement>(null);
  const pista = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    return alScroll(() => {
      const el = seccion.current;
      const fila = pista.current;
      if (!el || !fila) return;
      const avance = Math.min(1, Math.max(0, -el.getBoundingClientRect().top / (el.offsetHeight - innerHeight)));
      const recorrido = Math.max(0, fila.scrollWidth - fila.parentElement!.clientWidth);
      fila.style.transform = `translate3d(${-avance * recorrido}px,0,0)`;
      el.style.setProperty("--k", avance.toFixed(4));
    });
  }, []);

  /** Con teclado, la página se desplaza hasta que el panel enfocado queda a la vista. */
  function mostrar(event: FocusEvent<HTMLElement>) {
    const el = seccion.current;
    const fila = pista.current;
    if (!el || !fila || !event.target.matches(":focus-visible")) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const visor = fila.parentElement!.clientWidth;
    const recorrido = fila.scrollWidth - visor;
    if (recorrido <= 0) return;
    const panel = event.currentTarget;
    const destino = panel.offsetLeft + panel.offsetWidth / 2 - visor / 2;
    const avance = Math.min(1, Math.max(0, destino / recorrido));
    const inicio = el.getBoundingClientRect().top + scrollY;
    window.scrollTo({ top: inicio + avance * (el.offsetHeight - innerHeight), behavior: "instant" });
  }

  return (
    <section className="pl-hz" ref={seccion} aria-labelledby="pl-ceremonias">
      <div className="pl-hz-pega">
        <div className="pl-hz-cab pl-cont">
          <Ceja clara>Ceremonias personalizadas</Ceja>
          <h2 id="pl-ceremonias" className="font-serif pl-h2">
            Celebra lo que importa, <em>a tu manera</em>
          </h2>
        </div>
        <div className="pl-hz-visor">
          <div className="pl-hz-pista" ref={pista}>
            {planesContent.ceremonias.map((item) => (
              <article key={item.id} className="pl-pan" onFocus={mostrar}>
                <span className="pl-pan-n font-serif" aria-hidden="true">{item.n}</span>
                <svg className="pl-glifo" viewBox="-100 -100 200 200" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={1} strokeLinecap="round" strokeLinejoin="round">
                  <circle r="92" strokeWidth=".6" />
                  <circle r="70" strokeWidth=".6" strokeDasharray="2 5" />
                  {GLIFOS[item.id]}
                </svg>
                <h3 className="font-serif">{item.title}</h3>
                <p>{item.text}</p>
                <a className="pl-btn pl-btn-linea-c" href={cotizar(item.title)}>
                  Cotiza tu ceremonia <span className="sr-only">: {item.title}</span> <Flecha />
                </a>
              </article>
            ))}
            <article className="pl-pan pl-pan-fin" onFocus={mostrar}>
              <h3 className="font-serif">
                Cuéntanos tu <em>ceremonia</em>
              </h3>
              <p>
                Personalizamos cada detalle según tu historia, sujeto a la disponibilidad de agenda de los
                colaboradores.
              </p>
              <Link className="pl-btn" href="/agenda">
                Agendar ahora <Flecha />
              </Link>
            </article>
          </div>
        </div>
        <div className="pl-hz-guia" aria-hidden="true">
          <div />
        </div>
        <p className="pl-hz-pie" aria-hidden="true">Sigue bajando →</p>
      </div>
    </section>
  );
}
