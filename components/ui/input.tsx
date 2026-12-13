import type { InputHTMLAttributes } from "react";

/** Campo del dashboard · fondo marfil, borde de oro suave y focus dorado. */
export function Input({ className = "", ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`field-light h-10 rounded-xl px-3 ${className}`} {...props} />;
}
