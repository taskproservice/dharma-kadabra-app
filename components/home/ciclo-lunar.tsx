"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { diaCorto, proximasFases, type FaseLunar } from "@/lib/lunares";

/**
 * Ciclo lunar · portado del prototipo de la Fase 2.
 *
 * Sustituye la rueda decorativa de «Próximos Rituales» por las cuatro próximas
 * fases (nuevas y llenas) calculadas con Meeus y fechadas en Tijuana. Las
 * fechas se muestran como «Fecha estimada» porque son astronómicas, no
 * eventos agendados: `LEEME.md` §6 prohíbe inventar fechas de rituales.
 *
 * No hay eventos reales todavía, así que solo se pinta el cielo. Cuando
 * `GET /api/events` devuelva algo, el sitio ya tiene su sección de eventos
 * programados en `/agenda`.
 */
export function CicloLunar() {
  const [lunas, setLunas] = useState<FaseLunar[]>([]);
  const [sel, setSel] = useState(0);

  // Se calcula en el cliente: el desfase de hidratación cambiaría la fecha.
  useEffect(() => setLunas(proximasFases(4)), []);
  const actual = lunas[sel];

  return (
    <div className="mt-10 grid items-center gap-[clamp(28px,5vw,64px)] lg:grid-cols-[1.15fr_.85fr]">
      <div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4" role="group" aria-label="Próximas fases lunares">
          {(lunas.length ? lunas : ([null, null, null, null] as const)).map((luna, n) => (
            <button
              key={n}
              type="button"
              data-dk="aparece tarjeta"
              style={{ "--orden": n } as CSSProperties}
              disabled={!luna}
              aria-pressed={n === sel}
              onClick={() => setSel(n)}
              className={
                "flex min-h-[132px] flex-col items-center gap-2 rounded-[99px_99px_20px_20px] border px-1.5 py-4 text-[11px] transition " +
                (n === sel && luna
                  ? "border-dk-cafe bg-dk-cafe text-dk-crema"
                  : "border-dk-linea bg-white/55 text-dk-cafe hover:border-dk-oro/60")
              }
            >
              <Luna llena={Boolean(luna?.llena)} />
              <b className="font-normal">{luna ? (luna.llena ? "Luna llena" : "Luna nueva") : "—"}</b>
              <small className="text-[10px] opacity-75">{luna ? diaCorto(luna.fecha) : " "}</small>
            </button>
          ))}
        </div>

        <p data-dk="aparece" aria-live="polite" className="mt-5 text-sm leading-relaxed text-dk-humo">
          {actual ? (
            <>
              La próxima <b className="font-semibold text-dk-cafe">{actual.llena ? "luna llena" : "luna nueva"}</b>{" "}
              cae el <b className="font-semibold text-dk-cafe">{diaCorto(actual.fecha)}</b>. Fecha
              estimada, en hora de Tijuana.
            </>
          ) : (
            "Calculando el cielo de los próximos meses…"
          )}
        </p>
      </div>

      {/* Rueda de runas + disco lunar. Decorativa: el texto de arriba la resume. */}
      <div className="relative mx-auto grid aspect-square w-full max-w-[340px] place-items-center text-dk-oro">
        <svg
          viewBox="-100 -100 200 200"
          aria-hidden="true"
          className="absolute inset-0 h-full w-full"
          fill="none"
          stroke="currentColor"
          strokeWidth="0.5"
        >
          <g data-dk="orbita" className="origin-center animate-[dk-giro_80s_linear_infinite] motion-reduce:animate-none">
            {[..."ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ"].map((runa, n) => (
              <text
                key={n}
                transform={`rotate(${n * 15}) translate(0 -84)`}
                textAnchor="middle"
                fontSize="9"
                fill="currentColor"
                stroke="none"
              >
                {runa}
              </text>
            ))}
          </g>
          <g className="origin-center animate-[dk-giro_120s_linear_infinite] [animation-direction:reverse] motion-reduce:animate-none">
            {/* Coordenadas redondeadas a 2 decimales: es el arreglo del
                `Rituales.jsx` de la Fase 3 para que el marcado del servidor y
                el del navegador sean idénticos (el globo rojo de hidratación). */}
            {[0, 60, 120, 180, 240, 300].map((a) => (
              <circle
                key={a}
                r="37"
                cx={Number((37 * Math.cos((a * Math.PI) / 180)).toFixed(2))}
                cy={Number((37 * Math.sin((a * Math.PI) / 180)).toFixed(2))}
              />
            ))}
            <circle r="37" />
            <circle r="75" />
            <circle r="95" />
          </g>
        </svg>
        <div key={sel} className="animate-[dk-sale_.8s_ease] motion-reduce:animate-none">
          <Luna llena={Boolean(actual?.llena)} grande />
        </div>
        <p className="absolute bottom-[8%] rounded-full bg-dk-arena/90 px-3.5 py-0.5 text-center text-[11px] text-dk-cafe">
          {actual ? diaCorto(actual.fecha) : "—"}
          <small className="block text-[9px] uppercase tracking-[.18em] text-dk-humo">
            Fecha estimada
          </small>
        </p>
      </div>
    </div>
  );
}

function Luna({ llena, grande = false }: { llena: boolean; grande?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={
        "block shrink-0 rounded-full ring-1 ring-dk-oro/70 " +
        (grande ? "h-[104px] w-[104px] " : "h-9 w-9 ") +
        (llena
          ? "bg-[radial-gradient(circle_at_38%_35%,#fffaf0,#e7cd9a_55%,#b88f52)] shadow-[0_0_30px_rgba(197,155,95,.7)]"
          : "bg-[#3a2c24]")
      }
    />
  );
}
