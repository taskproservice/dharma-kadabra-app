"use client";

import { useRef, useState } from "react";
import { useEscena, type Vars } from "./escena";

/*
 * Los pasos 4 y 5 («limpieza energética y canalización», «guía de cuidado»)
 * vienen de la dueña y de la tienda. PENDIENTE: confirmar redacción con Paola.
 */
const PASOS = [
  {
    titulo: "Eliges tu intención",
    texto: "Cuéntanos qué necesitas hoy: protección, abundancia, amor, claridad, fuerza, calma o un nuevo comienzo.",
  },
  {
    titulo: "Se escoge la piedra",
    texto: "Cada pieza se arma en el taller, una por una, con piedras naturales elegidas con cuidado.",
  },
  { titulo: "Se graba tu runa", texto: "El símbolo que tu momento pide queda grabado en la piedra." },
  {
    titulo: "Limpieza y canalización",
    texto: "Antes de llegar a ti, la pieza pasa por limpieza energética y canalización.",
  },
  { titulo: "Llega a ti", texto: "Se empaca con cuidado y una guía de cuidado. Un amuleto, no un adorno." },
];

export function Proceso({ glifo }: { glifo: string }) {
  const pista = useRef<HTMLElement>(null);
  const escenario = useRef<HTMLDivElement>(null);
  const [paso, setPaso] = useState(0);

  useEscena(pista, escenario, (p) => setPaso(Math.min(PASOS.length - 1, Math.floor(p * PASOS.length))));

  return (
    <section ref={pista} className="pr-track" id="proceso" aria-label="Cómo se crea una runa">
      <div ref={escenario} className="pr-stage" data-s={paso}>
        <div className="pr-v" aria-hidden="true">
          <div className="pr-rp">
            {[0, 1.2, 2.4].map((retraso) => (
              <i key={retraso} style={{ "--d": `${retraso}s` } as Vars} />
            ))}
          </div>
          <div className="pr-aura" />
          <div className="pr-st">
            <span className="pr-g">{glifo}</span>
          </div>
          <span className="pr-tag">Para ti</span>
        </div>
        <div>
          <p className="k">Cómo se crea una runa</p>
          <h2>
            De la piedra <em>a tus manos.</em>
          </h2>
          <ol className="pr-steps">
            {PASOS.map((item, i) => (
              <li key={item.titulo} className={i === paso ? "on" : ""}>
                <b aria-hidden="true">0{i + 1}</b>
                <div>
                  <h3>{item.titulo}</h3>
                  <p>{item.texto}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
