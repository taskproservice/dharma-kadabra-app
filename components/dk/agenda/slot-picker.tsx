/** Paso 3 (hora): horarios libres del día elegido. */

"use client";

import { Skeleton } from "@/components/dk/states";
import { cx } from "@/components/dk/ui";
import { ChoiceOption, Notice } from "@/components/dk/agenda/booking-ui";
import { formatAgendaDate } from "@/lib/agenda-availability";
import { groupSlots } from "@/lib/agenda-booking";

export function SlotPicker({
  day,
  slots,
  value,
  loading,
  failed,
  timeZoneNote,
  onChange,
  onEscape,
}: {
  day: string | null;
  slots: string[];
  value: string | null;
  loading: boolean;
  failed: boolean;
  timeZoneNote: string;
  onChange: (slot: string) => void;
  /** Esc suelta la hora y regresa al calendario. */
  onEscape: () => void;
}) {
  const dayLabel = day ? formatAgendaDate(day, { weekday: "long", day: "numeric", month: "long" }) : null;

  return (
    <div>
      <h3 id="agenda-hora" className="font-serif text-[20px] leading-[44px] text-dk-cafe">Hora</h3>
      <p aria-live="polite" className="text-[14px] leading-relaxed text-dk-humo">
        {!day
          ? "Elige un día en el calendario para ver los horarios disponibles."
          : loading
            ? `Consultando horarios del ${dayLabel}…`
            : failed
              ? "Vuelve a cargar el calendario para ver los horarios."
              : slots.length > 0
                ? <>Horarios libres del <strong className="font-semibold text-dk-cafe">{dayLabel}</strong></>
                : null}
      </p>

      {day && loading ? (
        <div className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(84px,1fr))] gap-2">
          {Array.from({ length: 6 }, (_, index) => (
            <Skeleton key={index} className="h-11 rounded-xl motion-reduce:animate-none" />
          ))}
        </div>
      ) : null}

      {day && !loading && !failed && slots.length === 0 ? (
        <Notice>Ese día ya no tiene horarios libres. Prueba con otro.</Notice>
      ) : null}

      {day && !loading && !failed && slots.length > 0 ? (
        <div
          role="radiogroup"
          aria-labelledby="agenda-hora"
          onKeyDown={(event) => {
            if (event.key === "Escape") onEscape();
          }}
          className="mt-4 space-y-4"
        >
          {groupSlots(slots).map((group) => (
            <div key={group.label} role="group" aria-label={group.label}>
              <p aria-hidden="true" className="mb-2 text-[13px] text-dk-humo">{group.label}</p>
              <div className="grid grid-cols-[repeat(auto-fill,minmax(84px,1fr))] gap-2">
                {group.slots.map((slot) => (
                  <ChoiceOption
                    key={slot}
                    name="agenda-hora"
                    value={slot}
                    checked={slot === value}
                    onSelect={() => onChange(slot)}
                    className={cx(
                      "grid min-h-11 place-items-center rounded-xl text-[15px] tabular-nums",
                      slot === value
                        ? "border-dk-cafe bg-dk-cafe font-semibold text-dk-crema"
                        : "border-dk-oro/60 bg-white text-dk-cafe hover:border-dk-oro-tinta hover:bg-[#FBF3E4]",
                    )}
                  >
                    {slot}
                  </ChoiceOption>
                ))}
              </div>
            </div>
          ))}
          <p className="text-[13px] leading-relaxed text-dk-humo">{timeZoneNote}</p>
        </div>
      ) : null}
    </div>
  );
}
