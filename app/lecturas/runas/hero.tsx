"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Runa } from "@/lib/runas-pedido";
import { claseGlifo, colorDe, movimientoReducido, useEscena, type Vars } from "./escena";

export type Lectura = { esencia: string; descripcion: string; duracion: string; precio: string; pago: string };

export function Hero({
  runas,
  lectura,
  onSacar,
  onQuiero,
}: {
  runas: Runa[];
  lectura: Lectura;
  onSacar: (indice: number) => void;
  onQuiero: (indice: number) => void;
}) {
  const pista = useRef<HTMLElement>(null);
  const escenario = useRef<HTMLDivElement>(null);
  const anillo = useRef<HTMLDivElement>(null);
  const [sacada, setSacada] = useState<number | null>(null);
  const [vueltas, setVueltas] = useState(0);
  const espera = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(espera.current), []);

  useEscena(pista, escenario, (p, st) => {
    const el = anillo.current!;
    const quieto = movimientoReducido();
    el.style.setProperty("--rz", `${quieto ? 0 : p * 260}deg`);
    el.style.setProperty("--tx", `${quieto ? 64 : 72 - p * 16}deg`);
    st.style.setProperty("--p", p.toFixed(3));
    const encendidas = Math.floor(p * 30);
    el.querySelectorAll(".gl").forEach((glifo, i) => glifo.classList.toggle("on", i < encendidas));
  });

  const sacar = () => {
    // «Sacar otra» nunca repite la que ya está en la mano.
    let siguiente = Math.floor(Math.random() * (sacada === null ? runas.length : runas.length - 1));
    if (sacada !== null && siguiente >= sacada) siguiente += 1;
    setVueltas((n) => n + 1);
    clearTimeout(espera.current);
    espera.current = setTimeout(
      () => {
        setSacada(siguiente);
        onSacar(siguiente);
      },
      movimientoReducido() ? 0 : 520,
    );
  };

  const runa = sacada === null ? null : runas[sacada];

  return (
    <section ref={pista} className="rh-track" aria-label="Lectura de Runas">
      <div ref={escenario} className="rh-stage">
        <div className="rh-copy">
          <p className="k">Lectura · {lectura.duracion}</p>
          <h1>
            Lectura de <em>Runas</em>
          </h1>
          <p className="rh-sub">{lectura.esencia}.</p>
          <p className="lead">{lectura.descripcion}</p>
          <p className="rh-pr">
            {lectura.precio}
            <small>· {lectura.duracion.toUpperCase()}</small>
          </p>
          <p className="rh-pago">{lectura.pago}</p>
          <div className="rh-cta">
            <Link className="btn b1" href="/agenda?servicio=runas">
              Reserva tu sesión
            </Link>
            <a className="btn b2" href="#runario">
              Explora las veinticinco runas →
            </a>
          </div>
        </div>

        <div ref={anillo} className="rh-ring">
          <div className="rr" aria-hidden="true">
            {runas.slice(0, 24).map((item, i) => (
              <span key={item.id} className="gl" style={{ "--a": `${i * 15}deg` } as Vars}>
                {item.glifo}
              </span>
            ))}
          </div>
          <button type="button" className="stn" aria-label="Saca una runa" onClick={sacar}>
            <span
              className={`sb ${sacada === null ? "" : claseGlifo(sacada)}`}
              style={
                {
                  transform: `rotateY(${vueltas * 360}deg)`,
                  ...(sacada === null ? {} : { "--sc": colorDe(sacada) }),
                } as Vars
              }
            >
              {runa ? runa.glifo : <span className="q">?</span>}
            </span>
          </button>
        </div>

        <p className="rh-hint" data-oculto={runa ? "" : undefined}>
          Respira, piensa en tu pregunta y toca la piedra.
        </p>

        <div className={`rh-card${runa ? " on" : ""}`} aria-live="polite">
          {runa && sacada !== null ? (
            <>
              <small>TU RUNA · {runa.nombre.toUpperCase()}</small>
              <b>
                <span className="rune" aria-hidden="true">
                  {runa.glifo}
                </span>{" "}
                {runa.nombre} — {runa.palabra}
              </b>
              <p>{runa.significado}</p>
              <div className="rh-card-cta">
                <button type="button" className="btn b1" onClick={() => onQuiero(sacada)}>
                  Quiero esta runa
                </button>
                <button type="button" className="btn b2" onClick={sacar}>
                  Sacar otra
                </button>
              </div>
              <p className="aviso">Una invitación a reflexionar; no sustituye una sesión.</p>
            </>
          ) : null}
        </div>
      </div>
    </section>
  );
}
