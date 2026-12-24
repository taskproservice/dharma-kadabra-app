import type { CSSProperties, ReactNode } from "react";

/** Estilo en línea con variables CSS (`--i`, `--d`…), que React no tipa. */
export const cssVars = (vars: Record<`--${string}`, string | number>) => vars as CSSProperties;

export function Flecha() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

/** Filete dorado + rótulo en versalitas. `centrada` añade el filete de cierre. */
export function Ceja({ children, centrada = false }: { children: ReactNode; centrada?: boolean }) {
  return (
    <p className={`ak-ceja ${centrada ? "ak-ceja-centro" : ""}`}>
      <i aria-hidden="true" />
      {children}
      {centrada ? <i aria-hidden="true" /> : null}
    </p>
  );
}

/**
 * Motas de oro que suben. Posiciones fijas por índice: iguales en servidor y
 * cliente. `clase` permite reutilizar el componente con el prefijo CSS de otra
 * sección (p. ej. `pl-polvo` en /planes).
 */
export function Polvo({ n, clase = "ak-polvo" }: { n: number; clase?: string }) {
  return (
    <div className={clase} aria-hidden="true">
      {Array.from({ length: n }, (_, i) => (
        <i
          key={i}
          style={cssVars({
            "--x": `${(i * 37 + 11) % 100}%`,
            "--s": `${2 + (i % 4)}px`,
            "--t": `${10 + ((i * 7) % 11)}s`,
            "--r": `${-(i * 1.9) % 13}s`,
          })}
        />
      ))}
    </div>
  );
}
