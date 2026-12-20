"use client";
import { useEffect, useRef } from "react";
import piezas from "@/data/piezas.json";
import { Reveal, useReducedMotion, useVisible } from "./shared";
export function Tienda() {
  const section = useRef<HTMLElement>(null),
    wall = useRef<HTMLDivElement>(null),
    visible = useVisible(section),
    reduced = useReducedMotion();
  useEffect(() => {
    const el = section.current,
      container = wall.current;
    if (!el || !container || !visible || reduced) return;
    const update = () => {
      const r = el.getBoundingClientRect(),
        progress = (innerHeight - r.top) / (innerHeight + r.height);
      Array.from(container.children).forEach((row, i) => {
        (row as HTMLElement).style.transform =
          `translateX(${(i % 2 ? 1 : -1) * progress * 420 - 520}px)`;
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [visible, reduced]);
  return (
    <section ref={section} className="s col" id="coleccion">
      <div className="wallv" aria-hidden="true">
        <div className="wall" ref={wall}>
          {[0, 4, 8].map((offset) => (
            <div className="row" key={offset}>
              {[0, 1].flatMap((copy) =>
                piezas.map((_, i) => {
                  const pieza = piezas[(i + offset) % piezas.length];
                  return (
                    <img
                      key={`${copy}-${pieza.id}`}
                      src={pieza.imagen}
                      alt=""
                      loading="lazy"
                      data-id={pieza.id}
                      data-tipo={pieza.tipo}
                      data-nombre={pieza.nombre}
                      data-descripcion={pieza.descripcion}
                    />
                  );
                }),
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="wrap">
        <Reveal className="glass">
          <p className="k" style={{ justifyContent: "center" }}>
            La tienda
          </p>
          <h2>
            Cada pieza lleva <em>una intención.</em>
          </h2>
          <p className="lead" style={{ margin: "1rem auto 0" }}>
            Pulseras, collares y malas hechas a mano por Paola, con limpieza
            energética y canalización. Elige la tuya en la tienda.
          </p>
          <div className="cta" style={{ justifyContent: "center" }}>
            <a className="btn b1" href="/tienda">
              Entrar a la tienda →
            </a>
            <a className="btn b2" href="/tienda#personalizado">
              Diseñar la mía
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
