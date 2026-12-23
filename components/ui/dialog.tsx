"use client";

import { useState, type ReactNode } from "react";
import { X } from "lucide-react";

type DialogProps = {
  trigger: ReactNode;
  title: string;
  children: (close: () => void) => ReactNode;
  appearance?: "claro" | "night" | "papyrus";
  triggerClassName?: string;
};

/**
 * Diálogo del dashboard · superficie blanca con filete de oro sobre un velo
 * cálido. `appearance="night"` se conserva solo por compatibilidad: el panel
 * ya es claro y cualquier valor distinto de `claro` cae en la misma piel.
 */
export function Dialog({ trigger, title, children, appearance = "claro", triggerClassName = "" }: DialogProps) {
  const [open, setOpen] = useState(false);
  void appearance;

  return <>
    <span onClick={() => setOpen(true)} className={`inline-flex cursor-pointer ${triggerClassName}`}>{trigger}</span>
    {open && <div className="fixed inset-0 z-[60] grid place-items-center bg-dk-cafe/35 p-4 backdrop-blur-sm" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false); }}>
      <section
        role="dialog"
        aria-modal="true"
        aria-label={title}
        style={{ colorScheme: "light" }}
        className="max-h-[min(90dvh,calc(100dvh-2rem))] w-full max-w-lg overflow-y-auto overscroll-y-contain rounded-[26px] border border-dk-linea bg-white p-5 text-dk-cafe shadow-[0_40px_90px_-40px_rgba(70,48,24,.65)] sm:p-6"
      >
        <div className="mb-5 flex items-center justify-between border-b border-dk-linea pb-3">
          <h2 className="font-display text-xl font-normal text-dk-cafe">{title}</h2>
          <button type="button" aria-label="Cerrar" onClick={() => setOpen(false)} className="rounded-lg p-2 text-dk-humo transition hover:bg-dk-arena hover:text-dk-cafe">
            <X size={18} />
          </button>
        </div>
        {children(() => setOpen(false))}
      </section>
    </div>}
  </>;
}
