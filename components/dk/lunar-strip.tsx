/**
 * Franja lunar · Dharma Kadabra 2027
 *
 * Calcula la fase con la fecha REAL del visitante. Debe vivir en el cliente:
 * si se calculara en el servidor, la página estática quedaría congelada en la
 * fecha del build y además el HTML no coincidiría con el del navegador
 * (mismatch de hidratación).
 *
 * Antes de hidratar se muestra un esqueleto con la misma silueta, de modo que
 * no hay salto de layout ni contenido inventado.
 */

"use client";

import { useEffect, useState } from "react";
import { DkButtonLink, DkContainer } from "@/components/dk/ui";

type MoonPhase = {
  name: string;
  guidance: string;
  illumination: number;
  shadowOffset: number;
};

/** Fase lunar aproximada (misma fórmula que el prototipo, sin dependencias). */
function getMoonPhase(date: Date): MoonPhase {
  const synodic = 29.530588853;
  const knownNew = Date.UTC(2000, 0, 6, 18, 14); // luna nueva de referencia
  const days = (date.getTime() - knownNew) / 86_400_000;
  const age = ((days % synodic) + synodic) % synodic;
  const fraction = age / synodic;
  const illumination = Math.round((1 - Math.cos(2 * Math.PI * fraction)) * 50);

  const phases: Array<{ upTo: number; name: string; guidance: string }> = [
    { upTo: 0.03, name: "Luna nueva", guidance: "Un lienzo en blanco: siembra una intención." },
    { upTo: 0.22, name: "Luna creciente", guidance: "Tiempo de avanzar y sostener el impulso." },
    { upTo: 0.28, name: "Cuarto creciente", guidance: "Ajusta el rumbo antes de crecer más." },
    { upTo: 0.47, name: "Gibosa creciente", guidance: "Refina los detalles de lo que construyes." },
    { upTo: 0.53, name: "Luna llena", guidance: "Claridad y cierre: agradece lo que ya está." },
    { upTo: 0.72, name: "Gibosa menguante", guidance: "Suelta lo que ya cumplió su función." },
    { upTo: 0.78, name: "Cuarto menguante", guidance: "Revisa, depura y haz espacio." },
    { upTo: 0.97, name: "Luna menguante", guidance: "Descansa; el reposo también es práctica." },
    { upTo: 1, name: "Luna nueva", guidance: "Vuelve al origen y elige un nuevo inicio." },
  ];

  const match = phases.find((item) => fraction < item.upTo) ?? phases[phases.length - 1];
  return {
    name: match.name,
    guidance: match.guidance,
    illumination,
    shadowOffset: -34 + fraction * 68,
  };
}

export function LunarStrip() {
  const [phase, setPhase] = useState<MoonPhase | null>(null);

  useEffect(() => {
    setPhase(getMoonPhase(new Date()));
  }, []);

  return (
    <div className="relative z-10 -mt-16 bg-dk-arena px-[clamp(20px,6vw,104px)] pb-14 pt-0">
      <DkContainer>
        <div data-dk="aparece tarjeta" className="tilt grid items-center gap-[clamp(20px,4vw,60px)] rounded-[32px] bg-[rgba(255,253,249,.8)] px-[clamp(22px,3.5vw,48px)] py-[30px] md:grid-cols-[auto_1.4fr_auto]">
          <div className="flex items-center gap-[18px]">
            <span
              aria-hidden="true"
              className="relative h-[76px] w-[76px] shrink-0 overflow-hidden rounded-full bg-[radial-gradient(circle_at_70%_40%,#fffaf0,#e2c794_60%,#b88f52)] shadow-[0_0_36px_rgba(197,155,95,.55)]"
            >
              <span
                aria-hidden="true"
                className="absolute inset-0 rounded-full bg-dk-cafe opacity-90 transition-transform duration-700"
                style={{ transform: `translateX(${phase?.shadowOffset ?? -34}%)` }}
              />
            </span>
            <div>
              <small className="block text-[11px] font-semibold uppercase tracking-[.14em] text-dk-oro-tinta">
                Calendario lunar
              </small>
              <b className="block font-serif text-2xl font-normal leading-snug text-dk-cafe">
                {phase ? phase.name : "Consultando el cielo"}
              </b>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-dk-humo">
            {phase ? (
              <>
                {phase.guidance}{" "}
                <span className="text-[12px] text-dk-humo/70">
                  Iluminación: {phase.illumination}%.
                </span>
              </>
            ) : (
              "La fase de esta noche se calcula en tu dispositivo."
            )}
          </p>

          <DkButtonLink href="/agenda" variant="glass" dataDk="iman">
            Ver la agenda →
          </DkButtonLink>
        </div>
      </DkContainer>
    </div>
  );
}
