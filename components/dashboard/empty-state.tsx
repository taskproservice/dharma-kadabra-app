import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowRight } from "lucide-react";

/**
 * Estado vacío con llamada a la acción.
 *
 * Cuando una vista lee datos reales, lo normal al empezar es que esté vacía.
 * En vez de una tabla en blanco se explica qué falta y se ofrece el siguiente
 * paso: ir a Venta rápida, abrir la tienda o revisar redes.
 *
 * Es un componente sin estado, así que sirve en servidor y en cliente.
 */
export function EmptyState({
  icon: Icon,
  eyebrow,
  title,
  description,
  action,
  secondary,
}: {
  icon: LucideIcon;
  eyebrow?: string;
  title: string;
  description: string;
  action?: { label: string; href: string };
  secondary?: { label: string; href: string };
}) {
  return (
    <div className="rounded-[26px] border border-dashed border-dk-oro/50 bg-dk-arena/35 px-6 py-12 text-center">
      <span className="mx-auto grid size-14 place-items-center rounded-full border border-dk-oro/40 bg-white text-dk-oro-tinta">
        <Icon size={24} strokeWidth={1.5} aria-hidden="true" />
      </span>

      {eyebrow && (
        <p className="mt-5 text-[10px] font-semibold uppercase tracking-[.28em] text-dk-oro-tinta">{eyebrow}</p>
      )}
      <h3 className="mt-2 font-display text-2xl font-normal text-dk-cafe">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-dk-humo">{description}</p>

      {(action || secondary) && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {action && (
            <Link
              href={action.href}
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#d6b377] to-dk-oro px-6 text-xs font-semibold uppercase tracking-[.14em] text-dk-cafe shadow-[0_16px_30px_-18px_rgba(150,105,40,.9)] transition hover:brightness-[1.04]"
            >
              {action.label} <ArrowRight size={14} aria-hidden="true" />
            </Link>
          )}
          {secondary && (
            <Link
              href={secondary.href}
              className="inline-flex min-h-10 items-center justify-center rounded-full border border-dk-oro/45 bg-white px-5 text-xs font-semibold uppercase tracking-[.14em] text-dk-oro-tinta transition hover:bg-dk-arena/60"
            >
              {secondary.label}
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
