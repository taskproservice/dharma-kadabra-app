/**
 * Sistema visual · Dharma Kadabra 2027
 *
 * Portado del prototipo de Claude (`page.html`) a React con tokens `dk-*`.
 * Aquí viven SOLO piezas de presentación sin datos: kicker, títulos, botones,
 * tarjetas, pills y el toast de "Próximamente".
 *
 * Regla: los componentes de página no repiten clases de botón ni de kicker;
 * siempre importan de aquí para que el diseño se mantenga coherente.
 */

"use client";

import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";

/* -------------------------------------------------------------------------- */
/*  Utilidad: clases condicionales                                            */
/* -------------------------------------------------------------------------- */

export function cx(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(" ");
}

/* -------------------------------------------------------------------------- */
/*  Tipografía                                                                */
/* -------------------------------------------------------------------------- */

/**
 * Etiqueta superior del prototipo: línea dorada + texto en versalitas.
 * `align="center"` quita la línea (como hace el CSS original en el cierre).
 */
export function Kicker({
  children,
  align = "left",
  className,
  dataDk,
}: {
  children: ReactNode;
  align?: "left" | "center";
  className?: string;
  dataDk?: string;
}) {
  return (
    <p
      data-dk={dataDk}
      className={cx(
        "mb-[18px] flex items-center gap-[14px] text-[11px] font-semibold uppercase tracking-[.28em] text-dk-oro-tinta",
        align === "center" && "justify-center",
        className,
      )}
    >
      {align === "left" ? <span aria-hidden="true" className="h-px w-[34px] shrink-0 bg-dk-oro" /> : null}
      <span>{children}</span>
    </p>
  );
}

/** Título de sección: serif, con la palabra final en itálica dorada. */
export function SectionTitle({
  children,
  accent,
  className,
  dataDk,
  as: Tag = "h2",
}: {
  children: ReactNode;
  /** Palabra que va en itálica dorada (`em` del prototipo). */
  accent?: string;
  className?: string;
  dataDk?: string;
  as?: "h1" | "h2" | "h3";
}) {
  return (
    <Tag
      data-dk={dataDk}
      className={cx(
        "font-serif font-normal leading-[1.08] tracking-tight text-dk-cafe [text-wrap:balance]",
        Tag === "h1"
          ? "text-[clamp(2.1rem,min(6vw,10.5vh),6.1rem)]"
          : "text-[clamp(2.125rem,4.6vw,4.25rem)]",
        className,
      )}
    >
      {children}
      {accent ? (
        <>
          {" "}
          <em className="italic text-dk-oro-tinta">{accent}</em>
        </>
      ) : null}
    </Tag>
  );
}

/* -------------------------------------------------------------------------- */
/*  Botones                                                                   */
/* -------------------------------------------------------------------------- */

type ButtonVariant = "gold" | "glass" | "ghost";

const BUTTON_BASE =
  "group relative inline-flex items-center justify-center gap-3 overflow-hidden rounded-full border px-6 text-[11px] font-semibold uppercase tracking-[.22em] transition duration-300 min-h-[46px] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-dk-oro-tinta disabled:pointer-events-none disabled:opacity-50";

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  // CTA principal del prototipo: oro sólido con sombra cálida.
  gold: "border-dk-oro bg-dk-oro text-dk-cafe shadow-[0_14px_30px_-14px_rgba(150,105,40,.75)] hover:brightness-[1.06]",
  // Secundario: vidrio translúcido sobre foto.
  glass: "border-dk-linea bg-white/55 text-dk-cafe backdrop-blur-md hover:bg-white/80",
  // Terciario: solo borde.
  ghost: "border-dk-linea bg-transparent text-dk-cafe hover:bg-dk-oro/12",
};

/** Brillo diagonal que cruza el botón al pasar el cursor (`.btn::after`). */
function Shine() {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -translate-x-[110%] bg-[linear-gradient(105deg,transparent_35%,rgba(255,255,255,.7)_50%,transparent_65%)] transition-transform duration-700 group-hover:translate-x-[110%]"
    />
  );
}

type ButtonProps = {
  variant?: ButtonVariant;
  children: ReactNode;
} & ComponentPropsWithoutRef<"button">;

export function DkButton({ variant = "ghost", className, children, ...props }: ButtonProps) {
  return (
    <button type="button" className={cx(BUTTON_BASE, BUTTON_VARIANTS[variant], className)} {...props}>
      <Shine />
      <span className="relative">{children}</span>
    </button>
  );
}

type ButtonLinkProps = {
  href: string;
  variant?: ButtonVariant;
  children: ReactNode;
  className?: string;
  dataDk?: string;
  /** Fuerza `<a>` (enlaces externos o anclas) en vez de `next/link`. */
  external?: boolean;
  prefetch?: boolean;
};

/**
 * Clases de un CTA con la variante aplicada. Se exporta para componentes que
 * necesitan un <a> propio (p. ej. los botones magnéticos, que requieren `ref`).
 */
export function dkButtonClassName(variant: ButtonVariant = "ghost", extra?: string) {
  return cx(BUTTON_BASE, BUTTON_VARIANTS[variant], extra);
}

export function DkButtonLink({
  href,
  variant = "ghost",
  children,
  className,
  dataDk,
  external = false,
  prefetch,
}: ButtonLinkProps) {
  const classes = cx(BUTTON_BASE, BUTTON_VARIANTS[variant], className);

  if (external) {
    return (
      <a href={href} data-dk={dataDk} className={classes} target="_blank" rel="noopener noreferrer">
        <Shine />
        <span className="relative">{children}</span>
      </a>
    );
  }

  return (
    <Link href={href} data-dk={dataDk} className={classes} prefetch={prefetch}>
      <Shine />
      <span className="relative">{children}</span>
    </Link>
  );
}

/* -------------------------------------------------------------------------- */
/*  Contenedores                                                              */
/* -------------------------------------------------------------------------- */

/**
 * Sección estándar del prototipo: `padding: clamp(72px,10vw,140px) clamp(20px,6vw,104px)`.
 * `tone` replica los fondos alternos (crema / arena).
 */
export function DkSection({
  id,
  children,
  tone = "crema",
  className,
  bleed = false,
  dataChakra,
  dataChakraNombre,
}: {
  id?: string;
  children: ReactNode;
  tone?: "crema" | "arena";
  className?: string;
  /** Sin padding lateral (para secciones de dos columnas a sangre). */
  bleed?: boolean;
  dataChakra?: number;
  dataChakraNombre?: string;
}) {
  return (
    <section
      id={id}
      data-chakra={dataChakra}
      data-chakra-nombre={dataChakraNombre}
      className={cx(
        "relative scroll-mt-24",
        tone === "arena" ? "bg-dk-arena" : "bg-dk-crema",
        bleed ? "p-0" : "px-[clamp(20px,6vw,104px)] py-[clamp(72px,10vw,140px)]",
        className,
      )}
    >
      {children}
    </section>
  );
}

/** Bloque interior centrado del prototipo (ancho máximo cómodo de lectura). */
export function DkContainer({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("mx-auto w-full max-w-[1240px]", className)}>{children}</div>;
}

/** Cabecera de sección: título a la izquierda, entradilla a la derecha. */
export function SectionHead({
  kicker,
  title,
  accent,
  lead,
  className,
}: {
  kicker: string;
  title: ReactNode;
  accent?: string;
  lead?: string;
  className?: string;
}) {
  return (
    <div
      data-dk="aparece"
      className={cx(
        "mb-[52px] flex flex-wrap items-end justify-between gap-[30px]",
        className,
      )}
    >
      <div>
        <Kicker dataDk="aparece">{kicker}</Kicker>
        <SectionTitle dataDk="titulo" accent={accent}>{title}</SectionTitle>
      </div>
      {lead ? <p className="max-w-[40ch] text-sm leading-relaxed text-dk-humo">{lead}</p> : null}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Superficies                                                               */
/* -------------------------------------------------------------------------- */

/** Tarjeta sobre crema: borde fino dorado y esquinas suaves. */
export function DkCard({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cx(
        "rounded-[28px] border border-dk-linea bg-white/60 p-[clamp(20px,3vw,36px)]",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** Chip/pastilla (categorías, filtros, estados). */
export function DkPill({
  children,
  active = false,
  className,
  ...props
}: { children: ReactNode; active?: boolean } & ComponentPropsWithoutRef<"button">) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cx(
        "rounded-full border px-5 py-2 text-[10px] font-semibold uppercase tracking-[.22em] transition",
        active
          ? "border-dk-cafe bg-dk-cafe text-dk-crema"
          : "border-dk-linea bg-white/50 text-dk-humo hover:border-dk-oro hover:text-dk-oro-tinta",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

/** Sello circular con símbolo (usado en las tarjetas de servicio). */
export function DkSeal({ symbol, size = "md" }: { symbol: string; size?: "sm" | "md" }) {
  const dimension = size === "md" ? "h-[118px] w-[118px] text-[56px]" : "h-16 w-16 text-3xl";
  return (
    <span
      aria-hidden="true"
      className={cx(
        "relative grid shrink-0 place-items-center rounded-full font-serif text-dk-oro-tinta",
        "bg-[radial-gradient(circle,#fff,rgba(197,155,95,.22))]",
        dimension,
      )}
    >
      <span
        aria-hidden="true"
        className="absolute -inset-[9px] rounded-full bg-[conic-gradient(transparent,var(--color-dk-oro),transparent_40%,var(--color-dk-oro),transparent_75%)] [mask:radial-gradient(farthest-side,transparent_calc(100%-1.5px),#000_0)] motion-safe:animate-[dk-spin_9s_linear_infinite]"
      />
      <span className="relative">{symbol}</span>
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*  Toast "Próximamente" (replica el `#toast` del prototipo)                  */
/* -------------------------------------------------------------------------- */

type ToastApi = { show: (message: string) => void };

const ToastContext = createContext<ToastApi | null>(null);

/**
 * Proveedor del toast. Debe envolver las páginas que tengan botones sin API
 * (Newsletter, redes sociales, etc.). El mensaje se anuncia con `role="status"`
 * para lectores de pantalla.
 */
export function DkToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = useCallback((next: string) => {
    setMessage(next);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setMessage(null), 2600);
  }, []);

  useEffect(() => () => (timer.current ? clearTimeout(timer.current) : undefined), []);

  const api = useMemo<ToastApi>(() => ({ show }), [show]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className={cx(
          "pointer-events-none fixed bottom-[96px] left-1/2 z-[70] w-max max-w-[88vw] -translate-x-1/2 rounded-[14px] bg-dk-cafe px-[18px] py-[10px] text-[13px] text-dk-crema transition-all duration-300",
          message ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-5 opacity-0",
        )}
      >
        {message ?? ""}
      </div>
    </ToastContext.Provider>
  );
}

/**
 * Botón/pastilla que aún no tiene API: muestra el toast "Próximamente" del
 * prototipo en vez de navegar a una ruta vacía.
 */
export function useComingSoon() {
  const context = useContext(ToastContext);
  return useCallback(
    (label: string) =>
      context?.show(`${label} estará disponible muy pronto. Gracias por tu paciencia.`) ??
      undefined,
    [context],
  );
}

/** Envoltorio: `onClick` que dispara el toast en lugar de navegar. */
export function ComingSoonButton({
  label,
  children,
  variant = "ghost",
  className,
}: {
  label: string;
  children: ReactNode;
  variant?: ButtonVariant;
  className?: string;
}) {
  const notify = useComingSoon();
  return (
    <DkButton variant={variant} className={className} onClick={() => notify(label)}>
      {children}
    </DkButton>
  );
}
