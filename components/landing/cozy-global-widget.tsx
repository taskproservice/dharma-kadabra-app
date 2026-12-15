"use client";

import { usePathname } from "next/navigation";
import { CozyWidget } from "./cozy-widget";

const PRIVATE_PATHS = ["/dashboard", "/login", "/mi-cuenta"];

/**
 * Cozy global para las rutas públicas. El dashboard ya tiene su propio acceso
 * al asistente; se excluye para no superponer dos botones flotantes.
 */
export function CozyGlobalWidget() {
  const pathname = usePathname() ?? "/";
  const isPrivate = PRIVATE_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );

  if (isPrivate) return null;
  return <CozyWidget homeHero />;
}
