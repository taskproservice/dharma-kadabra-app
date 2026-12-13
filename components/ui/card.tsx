import type { HTMLAttributes } from "react";

/**
 * Tarjeta del dashboard · superficie blanca de esquinas amplias y sombra
 * cálida, como `.dk-caja` del prototipo de la Fase 3. La piel vive en
 * `app/dashboard/dashboard.css` (`.dkd .glass-panel`); aquí solo se declara
 * el contenedor y la jerarquía de texto.
 */
export function Card({ className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={`glass-panel text-dk-cafe ${className}`} {...props} />;
}

export function CardHeader({ className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={`flex flex-col gap-1.5 p-6 ${className}`} {...props} />;
}

export function CardTitle({ className = "", ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return <h2 className={`font-display text-lg font-normal tracking-tight text-dk-cafe ${className}`} {...props} />;
}

export function CardDescription({ className = "", ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={`text-sm text-dk-humo ${className}`} {...props} />;
}

export function CardContent({ className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={`p-6 pt-0 ${className}`} {...props} />;
}
