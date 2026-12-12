"use client";

import { useEffect } from "react";
import Link from "next/link";

/**
 * Frontera de error de `/tienda`: si un fallo inesperado ocurre al renderizar
 * la página, el visitante ve el mismo lenguaje visual del sitio en lugar del
 * error genérico de Next.js.
 */
export default function TiendaError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[Dharma Kadabra] Error de render en /tienda:", error);
  }, [error]);

  return (
    <main className="grid min-h-screen place-items-center bg-dk-crema px-5 py-24 text-dk-cafe">
      <div className="mx-auto max-w-md text-center">
        <p className="mb-[18px] flex items-center justify-center gap-[14px] text-[11px] font-semibold uppercase tracking-[.28em] text-dk-oro-tinta">
          <span aria-hidden="true" className="h-px w-[34px] shrink-0 bg-dk-oro" />
          Un momento
        </p>
        <h1 className="font-serif text-[clamp(2rem,5vw,3rem)] leading-tight text-dk-cafe">
          No pudimos abrir<em className="italic text-dk-oro-tinta"> la tienda.</em>
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-dk-humo">
          Algo interrumpió la carga del catálogo. Puedes intentarlo de nuevo o volver al inicio;
          tu selección se conserva.
        </p>

        <div className="mt-7 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-dk-oro bg-dk-oro px-6 text-[10px] font-semibold uppercase tracking-[.2em] text-dk-cafe transition hover:brightness-105"
          >
            Reintentar
          </button>
          <Link
            href="/"
            className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-dk-linea bg-white/60 px-6 text-[10px] font-semibold uppercase tracking-[.2em] text-dk-cafe transition hover:border-dk-oro"
          >
            Ir al inicio
          </Link>
        </div>
      </div>
    </main>
  );
}
