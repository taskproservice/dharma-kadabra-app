"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { Flame } from "lucide-react";
import { DashboardSidebar } from "./dashboard-sidebar";
import { DashboardTopbar } from "./dashboard-topbar";
import { isRouteAllowedForRole, type Role } from "../../lib/rbac-config";
import { usePathname } from "next/navigation";

/**
 * Shell del dashboard: orquesta la barra lateral, el topbar y el contenido.
 *
 * Tema claro (crema y oro), el mismo del sitio y del prototipo de la Fase 3: el panel se
 * siente como una habitación más de la casa, no como un cuarto oscuro pegado
 * detrás. Todo cuelga de `.dkd`, que define la paleta en
 * `app/dashboard/dashboard.css`; fuera de ese contenedor el sitio no cambia.
 */
export function DashboardShell({
  staffName,
  currentRole,
  isRealAdmin,
  homeHref,
  children,
}: {
  staffName: string;
  currentRole: Role;
  isRealAdmin: boolean;
  homeHref: string;
  children: ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();

  // Cerrar el cajón al navegar (móvil).
  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  // Bloquear scroll del fondo con el cajón abierto (móvil), permitir Escape y
  // devolver el foco al disparador al cerrar para teclado/tecnologías de apoyo.
  useEffect(() => {
    if (!sidebarOpen) return;
    const previous = document.body.style.overflow;
    const trigger = document.querySelector<HTMLButtonElement>('[aria-label="Abrir menú"]');
    const closeButton = document.querySelector<HTMLButtonElement>('[aria-label="Cerrar menú"]');
    document.body.style.overflow = "hidden";
    closeButton?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSidebarOpen(false);
        return;
      }
      if (event.key !== "Tab") return;
      const drawer = document.querySelector<HTMLElement>('aside[aria-label="Navegación del dashboard"]');
      const focusable = drawer?.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])');
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKeyDown);
      trigger?.focus();
    };
  }, [sidebarOpen]);

  return (
    <div className="dkd relative min-h-screen bg-dk-crema text-dk-cafe">
      {/* Atmósfera: dos halos de oro muy tenues sobre el crema. */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <span className="absolute -left-40 top-[-10rem] h-[32rem] w-[32rem] rounded-full bg-[radial-gradient(circle,rgba(197,155,95,.16),transparent_70%)] blur-3xl" />
        <span className="absolute bottom-[-14rem] right-[-10rem] h-[36rem] w-[36rem] rounded-full bg-[radial-gradient(circle,rgba(239,230,216,.9),transparent_70%)] blur-3xl" />
      </div>

      {sidebarOpen && (
        <button
          type="button"
          aria-label="Cerrar menú"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-dk-cafe/25 backdrop-blur-sm lg:hidden"
        />
      )}

      <DashboardSidebar currentRole={currentRole} homeHref={homeHref} open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="relative min-h-screen lg:pl-[296px]">
        <DashboardTopbar
          name={staffName}
          currentRole={currentRole}
          isRealAdmin={isRealAdmin}
          onMenuClick={() => setSidebarOpen(true)}
        />
        <main className="px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:py-8 lg:pb-10">{children}</main>
      </div>

      {/* Acceso flotante al asistente Cozy del Dashboard (oculto si ya estamos en /dashboard/cozy) */}
      {pathname !== "/dashboard/cozy" && isRouteAllowedForRole(currentRole, "/dashboard/cozy") && (
        <Link
          href="/dashboard/cozy"
          aria-label="Abrir asistente Cozy"
          title="Abrir asistente Cozy"
          className="fixed bottom-6 right-6 z-40 flex items-center justify-center rounded-full border border-dk-oro/40 bg-white/90 p-2 shadow-[0_18px_40px_-22px_rgba(70,48,24,.6)] transition-transform duration-300 hover:scale-110 focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-dk-oro"
        >
          <Flame className="h-9 w-9 text-[#ff7a1a] cozy-flame-live" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
