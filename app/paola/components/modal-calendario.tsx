"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { proximasFases, ZONA } from "@/lib/lunares";
const services = [
  {
    id: "akashicos",
    name: "Registros Akáshicos",
    detail: "77 min · $1,333 MXN",
  },
  { id: "runas", name: "Lectura de Runas", detail: "77 min · $1,111 MXN" },
] as const;
function todayTijuana() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: ZONA,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const get = (type: string) =>
    Number(parts.find((p) => p.type === type)?.value);
  return new Date(get("year"), get("month") - 1, get("day"));
}
function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
export function ModalCalendario({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [today, setToday] = useState<Date | null>(null),
    [month, setMonth] = useState<Date | null>(null),
    [day, setDay] = useState<string | null>(null),
    [service, setService] = useState(0),
    [error, setError] = useState(false);
  // Misma fuente que el calendario lunar del sitio, con día civil de Tijuana.
  // Se comienza antes del mes para no perder una fase cerca de medianoche UTC.
  const moons = useMemo(() => {
    const phases = new Map<string, "mnn" | "lln">();
    if (!month) return phases;
    const start = new Date(Date.UTC(month.getFullYear(), month.getMonth(), 1) - 86400000);
    const format = new Intl.DateTimeFormat("en-CA", {
      timeZone: ZONA, year: "numeric", month: "2-digit", day: "2-digit",
    });
    for (const phase of proximasFases(5, start)) {
      const parts = format.formatToParts(phase.fecha);
      const get = (type: string) => parts.find(part => part.type === type)?.value;
      phases.set(`${get("year")}-${get("month")}-${get("day")}`, phase.llena ? "lln" : "mnn");
    }
    return phases;
  }, [month]);
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null,
      oldOverflow = document.body.style.overflow,
      now = todayTijuana();
    setToday(now);
    setMonth(new Date(now.getFullYear(), now.getMonth(), 1));
    setDay(null);
    setError(false);
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab") return;
      const items = dialogRef.current?.querySelectorAll<HTMLElement>(
        'button:not(:disabled), a[href], [tabindex="0"]',
      );
      if (!items?.length) return;
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault(); first.focus();
      }
    };
    window.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = oldOverflow;
      window.removeEventListener("keydown", key);
      previous?.focus();
    };
  }, [open, onClose]);
  const off = month ? (month.getDay() + 6) % 7 : 0,
    n = month
      ? new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
      : 0;
  const difference =
    month && today
      ? (month.getFullYear() - today.getFullYear()) * 12 +
        month.getMonth() -
        today.getMonth()
      : 0;
  const move = (delta: number) => {
    if (month)
      setMonth(new Date(month.getFullYear(), month.getMonth() + delta, 1));
  };
  return (
    <div
      className="mdl"
      id="cal"
      hidden={!open}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className="cd"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cal-title"
      >
        <button
          className="x"
          ref={closeRef}
          aria-label="Cerrar"
          onClick={onClose}
        >
          ×
        </button>
        <p className="k">Reservar con Paola</p>
        <h3 id="cal-title">
          Elige tu sesión y tu <em>día.</em>
        </h3>
        <div className="sv">
          {services.map((s, i) => (
            <button
              key={s.id}
              className={i === service ? "on" : ""}
              aria-pressed={i === service}
              onClick={() => setService(i)}
            >
              {s.name}
              <small>{s.detail}</small>
            </button>
          ))}
        </div>
        <div className="cm">
          <header>
            <button
              aria-label="Mes anterior"
              disabled={difference <= 0}
              onClick={() => move(-1)}
            >
              ‹
            </button>
            <b>
              {month?.toLocaleDateString("es-MX", {
                month: "long",
                year: "numeric",
              })}
            </b>
            <button
              aria-label="Mes siguiente"
              disabled={difference >= 3}
              onClick={() => move(1)}
            >
              ›
            </button>
          </header>
          <div className="dw">
            {["L", "M", "M", "J", "V", "S", "D"].map((d, i) => (
              <span key={i}>{d}</span>
            ))}
          </div>
          <div className="dg">
            {Array.from({ length: off }, (_, i) => (
              <span key={`empty-${i}`} />
            ))}
            {month &&
              today &&
              Array.from({ length: n }, (_, i) => {
                const date = new Date(
                    month.getFullYear(),
                    month.getMonth(),
                    i + 1,
                  ),
                  key = dateKey(date),
                  phase = moons.get(key);
                return (
                  <button
                    key={key}
                    disabled={date < today || date.getDay() === 0}
                    className={day === key ? "sel" : ""}
                    aria-pressed={day === key}
                    aria-label={`${date.toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}${phase === "mnn" ? ", luna nueva estimada" : phase === "lln" ? ", luna llena estimada" : ""}`}
                    onClick={() => {
                      setDay(key);
                      setError(false);
                    }}
                  >
                    {i + 1}
                    {phase && <i className={phase} />}
                  </button>
                );
              })}
          </div>
        </div>
        <p className="lg">
          <i className="mnn" />
          Luna nueva <i className="lln" />
          Luna llena (fechas estimadas)
        </p>
        <p className="hr">
          Atención de lunes a sábado, 9:00 a 18:00 (hora de Tijuana). Reserva
          con anticipo del 20 %. En la agenda eliges la hora.
        </p>
        {error && <p role="alert">Elige un día para continuar.</p>}
        <a
          className="btn b1"
          href={
            day
              ? `/agenda?servicio=${services[service].id}&fecha=${day}`
              : "/agenda"
          }
          onClick={(e) => {
            if (!day) {
              e.preventDefault();
              setError(true);
            }
          }}
        >
          Continuar a la agenda →
        </a>
      </div>
    </div>
  );
}
