import type { ReactNode } from "react";
import { Flecha, Polvo as PolvoBase } from "@/components/akashic/akashic-shared";

const TRAZO = { fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

// La flecha es el mismo glifo de las secciones de Akáshicos: se reutiliza.
export { Flecha };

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

/** Motas doradas que suben; mismo componente que Akáshicos con el prefijo `pl-` del CSS de /planes. */
export const Polvo = ({ n }: { n: number }) => <PolvoBase n={n} clase="pl-polvo" />;
