/**
 * Estados de datos · Dharma Kadabra
 *
 * Los tres estados que toda vista debe cubrir. Estilos con los tokens del
 * prototipo (`dk-*`), así que Claude puede reemplazar el markup sin tocar la
 * lógica: reciben `message`/`onRetry` y no dependen de la API.
 */

"use client";

import type { ReactNode } from "react";

/* -------------------------------------------------------------------------- */
/*  Cargando                                                                  */
/* -------------------------------------------------------------------------- */

/** Bloque de esqueleto con el ritmo del prototipo. */
export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-sm bg-dk-arena/70 ${className}`}
      aria-hidden="true"
    />
  );
}

/** Rejilla de tarjetas fantasma para el catálogo. */
export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div
      className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
      role="status"
      aria-label="Cargando piezas"
    >
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="space-y-3">
          <Skeleton className="aspect-square w-full" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/3" />
        </div>
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Error                                                                     */
/* -------------------------------------------------------------------------- */

type ErrorStateProps = {
  /** Mensaje listo para mostrar: viene del servidor (`error.error`). */
  message: string;
  /** Si se pasa, muestra el botón "Reintentar". */
  onRetry?: () => void;
  /** Nota técnica opcional (código de error), solo en desarrollo. */
  code?: string;
};

export function ErrorState({ message, onRetry, code }: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="mx-auto max-w-md rounded-sm border border-dk-linea bg-white/60 px-6 py-10 text-center"
    >
      <p className="font-serif text-lg text-dk-cafe">
        {code === "DB_UNREACHABLE" ? "La base de datos no responde" : "No pudimos cargar esto"}
      </p>
      <p className="mt-2 text-sm leading-relaxed text-dk-humo">{message}</p>
      {code === "DB_UNREACHABLE" ? (
        <p className="mt-3 rounded-lg bg-dk-arena/70 px-3 py-2 text-[11px] leading-relaxed text-dk-humo">
          Revisa que <code className="font-mono">DATABASE_URL</code> sea correcta y que el
          proyecto de Supabase esté activo (se pausan solos tras un tiempo sin uso).
        </p>
      ) : null}
      {code && process.env.NODE_ENV !== "production" ? (
        <p className="mt-2 text-[11px] uppercase tracking-widest text-dk-humo/60">{code}</p>
      ) : null}
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="mt-6 border border-dk-oro px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[.22em] text-dk-oro-tinta transition-colors hover:bg-dk-oro hover:text-dk-crema focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dk-oro-tinta"
        >
          Reintentar
        </button>
      ) : null}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Vacío                                                                     */
/* -------------------------------------------------------------------------- */

export function EmptyState({
  title,
  hint,
  action,
}: {
  title: string;
  hint?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mx-auto max-w-md px-6 py-16 text-center">
      <p className="font-serif text-xl text-dk-cafe">{title}</p>
      {hint ? <p className="mt-2 text-sm leading-relaxed text-dk-humo">{hint}</p> : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Wrapper que resuelve loading/error/empty de un `useApi`                   */
/* -------------------------------------------------------------------------- */

type AsyncBoundaryProps = {
  loading: boolean;
  error: { error: string; code?: string } | null;
  onRetry?: () => void;
  /** `true` cuando la consulta terminó bien pero no hay datos. */
  isEmpty?: boolean;
  empty?: ReactNode;
  skeleton?: ReactNode;
  children: ReactNode;
};

export function AsyncBoundary({
  loading,
  error,
  onRetry,
  isEmpty = false,
  empty,
  skeleton,
  children,
}: AsyncBoundaryProps) {
  if (loading) return <>{skeleton ?? <ProductGridSkeleton />}</>;
  if (error) return <ErrorState message={error.error} code={error.code} onRetry={onRetry} />;
  if (isEmpty && empty) return <>{empty}</>;
  return <>{children}</>;
}
