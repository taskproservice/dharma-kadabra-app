/**
 * Paso 3 (fecha): cuadrícula mensual con el patrón de teclado de WAI-ARIA.
 *
 * Un solo Tab entra al calendario; flechas = día/semana, Inicio/Fin = semana,
 * RePág/AvPág = mes, Enter/Espacio = elegir. Los días sin horario se pueden
 * recorrer (`aria-disabled`) para que un lector de pantalla los anuncie.
 */

"use client";

import { useEffect, useRef, useState } from "react";
import { Skeleton } from "@/components/dk/states";
import { cx } from "@/components/dk/ui";
import { ArrowIcon, FOCUS, Notice } from "@/components/dk/agenda/booking-ui";
import { formatAgendaDate } from "@/lib/agenda-availability";
import {
  calendarWeeks,
  isBookableDay,
  monthLabel,
  shiftDateKey,
  shiftMonthKey,
  weekdayIndex,
} from "@/lib/agenda-booking";

const WEEKDAYS = [
  ["Lun", "Lunes"], ["Mar", "Martes"], ["Mié", "Miércoles"], ["Jue", "Jueves"],
  ["Vie", "Viernes"], ["Sáb", "Sábado"], ["Dom", "Domingo"],
] as const;

type Props = {
  month: string;
  /** Vacío hasta que el navegador fija su fecha local (evita desfases con el servidor). */
  todayKey: string | null;
  selectedDay: string | null;
  slotsByDate: Map<string, string[]>;
  loading: boolean;
  error: { error: string } | null;
  onRetry: () => void;
  onMonthChange: (month: string) => void;
  onSelect: (dateKey: string) => void;
};

export function BookingCalendar({
  month,
  todayKey,
  selectedDay,
  slotsByDate,
  loading,
  error,
  onRetry,
  onMonthChange,
  onSelect,
}: Props) {
  const gridRef = useRef<HTMLTableElement>(null);
  const [cursor, setCursor] = useState<string | null>(null);
  const moveFocus = useRef(false);

  const busy = loading || !todayKey;
  const weeks = calendarWeeks(month);
  const days = weeks.flat().filter((day): day is string => day !== null);
  const freeSlots = (day: string) =>
    !busy && todayKey && isBookableDay(day, todayKey) ? slotsByDate.get(day)?.length ?? 0 : 0;
  const firstFree = days.find((day) => freeSlots(day) > 0);

  // Único día con tabIndex=0: el último recorrido, el elegido o el primero libre.
  const tabStop =
    [cursor, selectedDay, firstFree, todayKey].find((day) => day?.startsWith(month)) ?? days[0];

  const isFirstMonth = !todayKey || month <= todayKey.slice(0, 7);

  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-day="${cursor}"]`)?.focus();
  }, [cursor, month]);

  function moveTo(day: string) {
    if (todayKey && day.slice(0, 7) < todayKey.slice(0, 7)) return;
    moveFocus.current = true;
    setCursor(day);
    if (day.slice(0, 7) !== month) onMonthChange(day.slice(0, 7));
  }

  function onKeyDown(event: React.KeyboardEvent, day: string) {
    const lastOf = (key: string) => shiftDateKey(`${shiftMonthKey(key, 1)}-01`, -1);
    const sameDayIn = (amount: number) => {
      const target = shiftMonthKey(month, amount);
      const last = lastOf(target);
      const candidate = `${target}-${day.slice(8)}`;
      return candidate > last ? last : candidate;
    };
    const targets: Record<string, () => string> = {
      ArrowLeft: () => shiftDateKey(day, -1),
      ArrowRight: () => shiftDateKey(day, 1),
      ArrowUp: () => shiftDateKey(day, -7),
      ArrowDown: () => shiftDateKey(day, 7),
      Home: () => shiftDateKey(day, -weekdayIndex(day)),
      End: () => shiftDateKey(day, 6 - weekdayIndex(day)),
      PageUp: () => sameDayIn(-1),
      PageDown: () => sameDayIn(1),
    };
    const target = targets[event.key];
    if (!target) return;
    event.preventDefault();
    moveTo(target());
  }

  const navButton = cx(
    "grid h-11 w-11 place-items-center rounded-full border border-dk-oro-tinta/60 text-dk-oro-tinta transition-colors hover:bg-dk-oro/15 motion-reduce:transition-none",
    "disabled:cursor-not-allowed disabled:border-dk-humo/20 disabled:text-dk-humo/40 disabled:hover:bg-transparent",
    FOCUS,
  );

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <button type="button" aria-label="Mes anterior" disabled={isFirstMonth} onClick={() => onMonthChange(shiftMonthKey(month, -1))} className={navButton}>
          <ArrowIcon back />
        </button>
        <p id="agenda-mes" aria-live="polite" className="text-center font-serif text-[20px] text-dk-cafe first-letter:uppercase">
          {todayKey ? monthLabel(month) : "Cargando…"}
        </p>
        <button type="button" aria-label="Mes siguiente" onClick={() => onMonthChange(shiftMonthKey(month, 1))} className={navButton}>
          <ArrowIcon />
        </button>
      </div>

      {error ? (
        <div className="mt-5">
          <Notice tone="error" title="No pudimos cargar los horarios" action={{ label: "Reintentar", onClick: onRetry }}>
            {error.error}
          </Notice>
        </div>
      ) : !todayKey ? (
        <Skeleton className="mt-4 h-[320px] rounded-2xl motion-reduce:animate-none" />
      ) : (
        <>
          <table ref={gridRef} role="grid" aria-labelledby="agenda-mes" aria-busy={busy} className="mt-4 w-full table-fixed border-separate border-spacing-[3px] sm:border-spacing-1">
            <thead>
              <tr>
                {WEEKDAYS.map(([short, long]) => (
                  <th key={short} scope="col" abbr={long} className="pb-1.5 text-[13px] font-normal text-dk-humo">
                    {short}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {weeks.map((week, index) => (
                <tr key={index}>
                  {week.map((day, weekday) => {
                    if (!day) return <td key={weekday} />;
                    const free = freeSlots(day);
                    const selected = day === selectedDay;
                    const status = busy
                      ? "consultando horarios"
                      : free === 0
                        ? "sin horarios disponibles"
                        : free === 1 ? "1 horario libre" : `${free} horarios libres`;
                    return (
                      <td key={day} aria-selected={selected} className="p-0">
                        <button
                          type="button"
                          data-day={day}
                          tabIndex={day === tabStop ? 0 : -1}
                          aria-disabled={free === 0}
                          aria-current={day === todayKey ? "date" : undefined}
                          aria-label={`${formatAgendaDate(day, { weekday: "long", day: "numeric", month: "long" })}, ${status}`}
                          onKeyDown={(event) => onKeyDown(event, day)}
                          onClick={() => {
                            setCursor(day);
                            if (free > 0) onSelect(day);
                          }}
                          className={cx(
                            "relative grid h-11 w-full place-items-center rounded-xl border transition-colors motion-reduce:transition-none sm:h-[50px]",
                            busy && "animate-pulse cursor-progress border-transparent bg-dk-arena/60 text-dk-humo/70 motion-reduce:animate-none",
                            !busy && selected && "border-dk-cafe bg-dk-cafe font-semibold text-dk-crema",
                            !busy && !selected && free > 0 && "border-dk-oro/60 bg-white font-semibold text-dk-cafe hover:border-dk-oro-tinta hover:bg-[#FBF3E4]",
                            !busy && !selected && free === 0 && "cursor-not-allowed border-transparent text-dk-humo/70",
                            FOCUS,
                          )}
                        >
                          <span className="text-[15px]">{Number(day.slice(8))}</span>
                          {day === todayKey ? (
                            <span aria-hidden="true" className={cx("absolute bottom-1 h-[3px] w-4 rounded-full sm:bottom-1.5", selected ? "bg-dk-oro" : "bg-dk-oro-tinta")} />
                          ) : null}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>

          {!busy && !firstFree ? (
            <div className="mt-4">
              <Notice action={{ label: `Ver ${monthLabel(shiftMonthKey(month, 1))}`, onClick: () => onMonthChange(shiftMonthKey(month, 1)) }}>
                Ya no quedan horarios libres en {monthLabel(month)}.
              </Notice>
            </div>
          ) : (
            <p className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-dk-humo">
              <span className="flex items-center gap-2">
                <span aria-hidden="true" className="h-4 w-4 rounded-[5px] border border-dk-oro bg-white" />
                Con horarios
              </span>
              <span className="flex items-center gap-2">
                <span aria-hidden="true" className="h-[3px] w-4 rounded-full bg-dk-oro-tinta" />
                Hoy
              </span>
              <span>Atendemos de lunes a sábado.</span>
            </p>
          )}
        </>
      )}
    </div>
  );
}
