"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import type { Acompanante, Runa } from "@/lib/runas-pedido";
import { movimientoReducido, useAlDesplazar, type Vars } from "./escena";
import { Hero, type Lectura } from "./hero";
import { Pedir } from "./pedir";
import { Proceso } from "./proceso";
import { Runario } from "./runario";

/** Siete glifos flotantes por sección, con posición fija para que SSR e hidratación coincidan. */
function Glifos({ runas }: { runas: Runa[] }) {
  return (
    <div className="fgs" aria-hidden="true">
      {Array.from({ length: 7 }, (_, i) => (
        <span
          key={i}
          className="fg"
          data-sp={(((i * 37) % 30) / 100 - 0.15).toFixed(2)}
          style={{ "--fs": `${3 + ((i * 23) % 50) / 10}rem`, left: `${(i * 53 + 4) % 92}%`, top: `${(i * 31 + 6) % 86}%` } as Vars}
        >
          {runas[(i * 5 + 3) % 24].glifo}
        </span>
      ))}
    </div>
  );
}

export function RunasLanding({
  runas,
  acompanantes,
  lectura,
}: {
  runas: Runa[];
  acompanantes: Acompanante[];
  lectura: Lectura;
}) {
  const raiz = useRef<HTMLDivElement>(null);
  const progreso = useRef<HTMLDivElement>(null);
  const [elegida, setElegida] = useState<number | null>(null);

  // Aparición 3D al entrar.
  useEffect(() => {
    const observador = new IntersectionObserver(
      (entradas) =>
        entradas.forEach((entrada) => {
          if (!entrada.isIntersecting) return;
          entrada.target.classList.add("in");
          observador.unobserve(entrada.target);
        }),
      { threshold: 0.12 },
    );
    raiz.current!.querySelectorAll(".rv").forEach((el) => observador.observe(el));
    return () => observador.disconnect();
  }, []);

  // Barra de progreso y parallax de los glifos.
  useAlDesplazar(() => {
    const total = document.documentElement.scrollHeight - window.innerHeight;
    progreso.current!.style.transform = `scaleX(${total > 0 ? window.scrollY / total : 0})`;
    if (movimientoReducido()) return;
    raiz.current!.querySelectorAll<HTMLElement>(".fgs").forEach((grupo) => {
      const caja = grupo.getBoundingClientRect();
      if (caja.bottom < 0 || caja.top > window.innerHeight) return;
      const centro = caja.top + caja.height / 2 - window.innerHeight / 2;
      grupo.querySelectorAll<HTMLElement>(".fg").forEach((glifo) => {
        glifo.style.transform = `translateY(${(centro * Number(glifo.dataset.sp)).toFixed(1)}px)`;
      });
    });
  });

  const pedir = (indice: number) => {
    setElegida(indice);
    document.getElementById("pedir")!.scrollIntoView();
    document.getElementById("pedir-titulo")!.focus({ preventScroll: true });
  };

  const inclinar = (evento: PointerEvent<HTMLDivElement>) => {
    if (movimientoReducido()) return;
    const el = evento.currentTarget;
    const caja = el.getBoundingClientRect();
    el.style.setProperty("--ry", `${(((evento.clientX - caja.left) / caja.width - 0.5) * 12).toFixed(1)}deg`);
    el.style.setProperty("--rx", `${(-((evento.clientY - caja.top) / caja.height - 0.5) * 10).toFixed(1)}deg`);
  };
  const enderezar = (evento: PointerEvent<HTMLDivElement>) => {
    evento.currentTarget.style.setProperty("--ry", "0deg");
    evento.currentTarget.style.setProperty("--rx", "0deg");
  };

  return (
    <div ref={raiz}>
      <div ref={progreso} className="pgs" aria-hidden="true" />
      <Hero runas={runas} lectura={lectura} onSacar={setElegida} onQuiero={pedir} />
      <Runario runas={runas} onPedir={pedir} />
      <Proceso glifo={runas[elegida ?? 0].glifo} />
      <section className="pd" id="pedir" aria-labelledby="pedir-titulo">
        <Glifos runas={runas} />
        <Pedir runas={runas} acompanantes={acompanantes} lectura={lectura} elegida={elegida} onElegir={setElegida} />
      </section>
      <section className="xl" aria-label="También puede acompañarte">
        <Glifos runas={runas} />
        <div className="rv">
          <div className="xl-c" onPointerMove={inclinar} onPointerLeave={enderezar}>
            <div>
              <small>TAMBIÉN PUEDE ACOMPAÑARTE</small>
              <h3>Lectura de Registros Akáshicos</h3>
              <p>La memoria del alma · 77 min</p>
            </div>
            {/* Sin prefetch: fuerza pedir `/registros-akashicos` al servidor
                en vez de reutilizar la caché del router. */}
            <Link className="btn b2" href="/registros-akashicos" prefetch={false}>
              Ver esta lectura
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
