"use client";
import { useEffect, useRef, type PointerEvent } from "react";
import {
  Orb,
  Reveal,
  RuneRing,
  useReducedMotion,
  type OpenCalendar,
  type Vars,
} from "./shared";
export function Quien({ openCalendar }: { openCalendar: OpenCalendar }) {
  const tilt = useRef<HTMLDivElement>(null),
    reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) {
      tilt.current?.style.removeProperty("--ry");
      tilt.current?.style.removeProperty("--rx");
    }
  }, [reduced]);
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (reduced) return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty(
      "--ry",
      `${((e.clientX - r.left) / r.width) * 14 - 7}deg`,
    );
    e.currentTarget.style.setProperty(
      "--rx",
      `${-((e.clientY - r.top) / r.height - 0.5) * 12}deg`,
    );
  };
  return (
    <section className="s who" id="intro">
      <Orb diameter="92px" color="#2F8F6B" left="3%" top="10%" />
      <Orb diameter="54px" color="#E3B23C" right="6%" top="18%" />
      <Orb diameter="70px" color="#6B3FA0" right="3%" bottom="8%" />
      <div className="wrap grid">
        <Reveal className="portrait">
          <div className="pring">
            <RuneRing count={20} radius="-190px" />
          </div>
          <div
            className="tilt"
            ref={tilt}
            onPointerMove={move}
            onPointerLeave={() => {
              tilt.current?.style.setProperty("--ry", "0deg");
              tilt.current?.style.setProperty("--rx", "0deg");
            }}
          >
            <div className="arch">
              <img
                src="/media/paola-retrato.webp"
                alt="Paola Hernández caminando por la orilla del mar"
                loading="lazy"
              />
            </div>
            <div className="tag">
              <small>CEO Y FUNDADORA</small>
              <b>Paola Hernández</b>
              <span>Guía espiritual</span>
            </div>
          </div>
        </Reveal>
        <Reveal style={{ "--rd": ".15s" } as Vars}>
          <p className="k">Quién te acompaña</p>
          <h2>
            Detrás de Dharma Kadabra hay <em>una vocación.</em>
          </h2>
          <blockquote>
            «Un puente entre la sabiduría antigua y tu vida de hoy.»
          </blockquote>
          <p className="lead">
            <strong>Paola Hernández</strong> es CEO y fundadora de Dharma
            Kadabra. Fundó este espacio después de años de acompañar procesos de
            sanación, y su trabajo combina lecturas, rituales y prácticas
            cotidianas para que cada persona encuentre su propia brújula, sin
            dogmas y sin prisas.
          </p>
          <div className="xp">
            <div>
              <b>ᚠ</b>
              <h4>Experta en creación de runas</h4>
              <p>
                Su especialidad: runas creadas una por una en su taller, con el
                símbolo que cada momento pide.
              </p>
            </div>
            <div>
              <b>✦</b>
              <h4>Limpieza energética y canalización</h4>
              <p>
                Su fuerte en cada pulsera y collar: cada pieza se limpia y se
                canaliza antes de llegar a ti.
              </p>
            </div>
          </div>
          <div className="cta">
            <a className="btn b1" href="/agenda" onClick={openCalendar}>
              Reservar con Paola
            </a>
            <a className="btn b2" href="/#rituales">
              Conocer los rituales
            </a>
          </div>
          <p className="sign">Con cariño, Paola.</p>
        </Reveal>
      </div>
    </section>
  );
}
