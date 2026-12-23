"use client";

import Link from "next/link";
import { useRef, useState, type KeyboardEvent } from "react";
import { tiendaRunaHref, type Runa } from "@/lib/runas-pedido";
import { acotar, altoCabecera, claseGlifo, colorDe, movimientoReducido, useEscena, type Vars } from "./escena";

const AETTS = [
  { nombre: "Aett I · Freyr", desde: 0 },
  { nombre: "Aett II · Heimdall", desde: 8 },
  { nombre: "Aett III · Tyr", desde: 16 },
  { nombre: "Wyrd", desde: 24 },
];
const aettDe = (indice: number) => Math.floor(indice / 8);
/** Aire antes de la primera piedra. */
const MARGEN = 40;

export function Runario({ runas, onPedir }: { runas: Runa[]; onPedir: (indice: number) => void }) {
  const pista = useRef<HTMLElement>(null);
  const escenario = useRef<HTMLDivElement>(null);
  const riel = useRef<HTMLDivElement>(null);
  const barra = useRef<HTMLElement>(null);
  const [actual, setActual] = useState(0);
  const ultima = runas.length - 1;

  useEscena(pista, escenario, (p, st) => {
    const piedras = [...riel.current!.children] as HTMLElement[];
    const plano = movimientoReducido();
    const ancho = piedras[0].offsetWidth;
    const vista = st.clientWidth;
    const foco = vista > 900 ? vista * 0.66 : vista * 0.5;
    const x = foco - (MARGEN + ancho / 2 + p * ultima * ancho);
    riel.current!.style.transform = `translateX(${x}px)`;
    piedras.forEach((piedra, i) => {
      const d = (MARGEN + i * ancho + ancho / 2 + x - foco) / ancho;
      const lejos = Math.abs(d);
      piedra.style.transform = plano
        ? ""
        : `translateZ(${-lejos * 70}px) rotateY(${acotar(-d * 24, -55, 55)}deg) scale(${Math.max(0.6, 1 - lejos * 0.13)})`;
      // Solo se desvanece la piedra: su rótulo debe seguir siendo legible (AA).
      (piedra.firstElementChild as HTMLElement).style.opacity = String(Math.max(0.22, 1 - lejos * 0.22));
    });
    barra.current!.style.width = `${p * 100}%`;
    setActual(Math.round(p * ultima));
  });

  const saltar = (i: number) => {
    const tr = pista.current!;
    const st = escenario.current!;
    const inicio = tr.getBoundingClientRect().top + window.scrollY - altoCabecera(st);
    // Sin `behavior`: hereda `scroll-behavior`, que ya respeta movimiento reducido.
    window.scrollTo({ top: inicio + (i / ultima) * (tr.offsetHeight - st.offsetHeight) });
  };

  // El riel es una sola parada del tabulador; dentro se recorre con las flechas.
  const conTeclado = (evento: KeyboardEvent<HTMLDivElement>) => {
    const desde = [...riel.current!.children].indexOf(evento.target as Element);
    const destino = {
      ArrowRight: desde + 1,
      ArrowLeft: desde - 1,
      Home: 0,
      End: ultima,
    }[evento.key];
    if (desde < 0 || destino === undefined) return;
    evento.preventDefault();
    const i = acotar(destino, 0, ultima);
    (riel.current!.children[i] as HTMLElement).focus({ preventScroll: true });
    saltar(i);
  };

  const runa = runas[actual];
  const aett = aettDe(actual);

  return (
    <section ref={pista} className="rn-track" id="runario" aria-label="El runario">
      <div ref={escenario} className="rn-stage">
        <div className="rn-info">
          <p className="k">El runario</p>
          <h2>
            Las veinticinco <em>runas.</em>
          </h2>
          <div className="rn-d">
            <div className="gg" aria-hidden="true">
              {runa.glifo}
            </div>
            <small>
              Runa {actual + 1} de {runas.length} · {AETTS[aett].nombre}
            </small>
            <b key={runa.id}>
              {runa.nombre} — {runa.palabra}
            </b>
            <p>{runa.significado}</p>
            <div className="cta">
              <button type="button" className="btn b1" onClick={() => onPedir(actual)}>
                Pedir esta runa
              </button>
              <Link className="btn b2" href={tiendaRunaHref(runa.id)} prefetch={false}>
                Verla en la tienda
              </Link>
            </div>
          </div>
          <div className="ae" role="group" aria-label="Ir a un aett">
            {AETTS.map((item, i) => (
              <button
                key={item.nombre}
                type="button"
                className={i === aett ? "on" : ""}
                aria-current={i === aett ? "true" : undefined}
                onClick={() => saltar(item.desde)}
              >
                {item.nombre}
              </button>
            ))}
          </div>
        </div>
        <div className="rw">
          <div
            ref={riel}
            className="rail"
            role="group"
            aria-label="Las veinticinco runas: recórrelas con las flechas"
            onKeyDown={conTeclado}
          >
            {runas.map((item, i) => (
              <button
                key={item.id}
                type="button"
                className={`rn-s${i === actual ? " cur" : ""}`}
                style={{ "--c": colorDe(i) } as Vars}
                tabIndex={i === actual ? 0 : -1}
                aria-current={i === actual ? "true" : undefined}
                aria-label={`${item.nombre}, ${item.palabra}. Runa ${i + 1} de ${runas.length}`}
                onClick={() => saltar(i)}
              >
                <i className={claseGlifo(i)}>{item.glifo}</i>
                <small>
                  {String(i + 1).padStart(2, "0")} · {item.nombre.toUpperCase()}
                </small>
              </button>
            ))}
          </div>
        </div>
        <div className="rn-bar" aria-hidden="true">
          <i ref={barra} />
        </div>
      </div>
    </section>
  );
}
