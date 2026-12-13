import type { ButtonHTMLAttributes } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "default" | "outline" | "ghost" | "danger" | "gold"; size?: "default" | "sm" };

/**
 * Botón del dashboard · tema claro.
 *
 * `gold` es la acción principal (oro macizo con texto café: 6.07:1), `default`
 * una secundaria con filete de oro, `outline` y `ghost` para lo terciario y
 * `danger` el rojo suave de las cancelaciones (`.dk-cita em.cancelada`).
 */
export function Button({ className = "", variant = "default", size = "default", ...props }: Props) {
  const styles = {
    default: "border border-dk-oro/55 bg-white text-dk-cafe hover:border-dk-oro hover:bg-dk-arena/60",
    outline: "border border-dk-linea bg-transparent text-dk-humo hover:border-dk-oro hover:bg-dk-arena/50 hover:text-dk-cafe",
    ghost: "border border-transparent text-dk-humo hover:bg-dk-arena/60 hover:text-dk-cafe",
    danger: "border border-[#c8694b]/45 bg-[#f7e6e0] text-[#8a3522] hover:bg-[#f2d9d0] hover:border-[#c8694b]",
    gold: "border border-dk-oro bg-gradient-to-r from-[#d6b377] to-dk-oro text-dk-cafe font-semibold shadow-[0_12px_26px_-16px_rgba(150,105,40,.9)] hover:brightness-[1.04]",
  };
  const sizes = { default: "h-10 px-4 text-sm", sm: "h-9 px-3 text-sm" };
  return <button className={`inline-flex items-center justify-center gap-2 rounded-xl font-medium transition disabled:pointer-events-none disabled:opacity-45 ${sizes[size]} ${styles[variant]} ${className}`} {...props} />;
}
