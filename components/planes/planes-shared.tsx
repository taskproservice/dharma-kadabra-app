import type { ReactNode } from "react";
import { cssVars } from "@/components/akashic/akashic-shared";

const TRAZO = { fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

export const Flecha = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" strokeWidth="1.9" {...TRAZO}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

export const Palomita = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" strokeWidth="2" {...TRAZO}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

export const Mas = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" strokeWidth="1.6" {...TRAZO}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const Ceja = ({ children, clara = false }: { children: ReactNode; clara?: boolean }) => (
  <p className={`pl-ceja ${clara ? "pl-ceja-claro" : ""}`}>
    <i aria-hidden="true" />
    {children}
  </p>
);

/** Motas doradas que suben. Los valores dependen del índice: igual en servidor y navegador. */
export const Polvo = ({ n }: { n: number }) => (
  <div className="pl-polvo" aria-hidden="true">
    {Array.from({ length: n }, (_, i) => (
      <i
        key={i}
        style={cssVars({
          "--x": `${(i * 37 + 11) % 100}%`,
          "--s": `${2 + (i % 4)}px`,
          "--t": `${10 + ((i * 7) % 11)}s`,
          "--r": `${-((i * 19) % 130) / 10}s`,
        })}
      />
    ))}
  </div>
);
