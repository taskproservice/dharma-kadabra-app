/** Piezas compartidas por los pasos de la reserva. */

"use client";

import type { ReactNode } from "react";
import { cx } from "@/components/dk/ui";

/** Anillo de foco único de la agenda (3:1 o más sobre crema y blanco). */
export const FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dk-oro-tinta";

export function CheckIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={cx("h-4 w-4", className)}>
      <path d="m3.5 8.5 3 3 6-7" />
    </svg>
  );
}

export function ArrowIcon({ back = false }: { back?: boolean }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className={cx("h-4 w-4", back && "rotate-180")}>
      <path d="M3 8h10M9 4l4 4-4 4" />
    </svg>
  );
}

/** Sección de un paso. `tabIndex=-1` permite mover el foco al saltar a ella. */
export function BookingStep({
  id,
  number,
  title,
  hint,
  children,
}: {
  id: string;
  number: number;
  title: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} tabIndex={-1} aria-labelledby={`${id}-titulo`} className="scroll-mt-28 outline-none">
      <h2 id={`${id}-titulo`} className="flex items-baseline gap-3 font-serif text-[23px] leading-tight text-dk-cafe sm:text-[27px]">
        <span aria-hidden="true" className="text-dk-oro-tinta">{number}.</span>
        {title}
      </h2>
      {hint ? <p className="mt-1.5 text-[14px] leading-relaxed text-dk-humo">{hint}</p> : null}
      <div className="mt-5">{children}</div>
    </section>
  );
}

/**
 * Opción única sobre un radio nativo: Tab entra al grupo, las flechas cambian
 * la opción y Espacio o Enter la eligen.
 */
export function ChoiceOption({
  name,
  value,
  checked,
  onSelect,
  className,
  children,
}: {
  name: string;
  value: string;
  checked: boolean;
  onSelect: () => void;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label
      className={cx(
        "relative cursor-pointer border transition-colors motion-reduce:transition-none",
        "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-dk-oro-tinta",
        className,
      )}
    >
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={onSelect}
        onKeyDown={(event) => {
          if (event.key !== "Enter") return;
          event.preventDefault();
          onSelect();
        }}
        className="sr-only"
      />
      {children}
    </label>
  );
}

/** Aviso en línea para estados vacíos y de error, con acción opcional. */
export function Notice({
  tone = "neutral",
  title,
  children,
  action,
}: {
  tone?: "neutral" | "error";
  title?: string;
  children: ReactNode;
  action?: { label: string; onClick: () => void };
}) {
  return (
    <div
      role={tone === "error" ? "alert" : undefined}
      className={cx(
        "rounded-2xl px-5 py-4 text-[14px] leading-relaxed",
        tone === "error" ? "border border-[#A9573A] bg-[#FBEFE8] text-[#6E3820]" : "bg-dk-arena/70 text-dk-cafe",
      )}
    >
      {title ? <p className="font-semibold">{title}</p> : null}
      <p>{children}</p>
      {action ? (
        <button type="button" onClick={action.onClick} className={cx("mt-2 inline-flex min-h-11 items-center rounded-md underline decoration-1 underline-offset-4 hover:decoration-2", FOCUS)}>
          <span className="text-[14px] font-semibold">{action.label}</span>
        </button>
      ) : null}
    </div>
  );
}
