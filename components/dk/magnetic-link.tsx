/**
 * Enlace con atracción magnética, como los `.btn` del prototipo.
 *
 * El botón se desplaza una fracción de la distancia al cursor (0.18 en X,
 * 0.28 en Y) y vuelve a su sitio al salir. Con `prefers-reduced-motion` o en
 * pantallas táctiles se comporta como un enlace normal: sin movimiento.
 *
 * Se apoya en `DkButtonLink` para no duplicar estilos ni variantes.
 */

"use client";

import { DkButtonLink, dkButtonClassName } from "@/components/dk/ui";
import { useMagnetic } from "@/components/dk/motion-hooks";

type Props = {
  href: string;
  variant?: "gold" | "glass" | "ghost";
  children: React.ReactNode;
  className?: string;
  external?: boolean;
};

export function MagneticLink({ href, variant, children, className, external }: Props) {
  const magnetic = useMagnetic<HTMLAnchorElement>();

  /*
    Se usa `DkButtonLink` como fuente de estilos (`dkButtonClassName`) y se
    renderiza un <a> propio para poder colgarle la `ref` del efecto magnético.
    Añadir `forwardRef` a `DkButtonLink` obligaría a tocar todos los botones
    del proyecto por un detalle de un solo componente.
  */
  return (
    <a
      href={href}
      ref={magnetic.ref}
      onPointerMove={magnetic.onPointerMove}
      onPointerLeave={magnetic.onPointerLeave}
      className={dkButtonClassName(variant, className)}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
    </a>
  );
}
