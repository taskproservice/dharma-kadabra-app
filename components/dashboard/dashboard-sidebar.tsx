"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { getNavigationForRole, isNavItemActive } from "../../lib/navigation";
import { ROLE_PERMISSIONS, type Role } from "../../lib/rbac-config";
import { BrandLockup } from "./brand-lockup";

/**
 * Barra lateral del dashboard: tarjeta blanca flotante en escritorio, cajón en
 * móvil. Sigue el diseño del prototipo de la Fase 3 (`.dk-panel aside`): superficie
 * blanca de esquinas amplias, el módulo activo en la pastilla de oro y el resto
 * en humo. El menú proviene de `lib/navigation.ts`, ya filtrado por rol.
 */
export function DashboardSidebar({
  currentRole,
  homeHref,
  open,
  onClose,
}: {
  currentRole: Role;
  homeHref: string;
  open: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();
  const sections = getNavigationForRole(currentRole);
  const roleConfig = ROLE_PERMISSIONS[currentRole];

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-40 flex w-[272px] max-w-[86vw] flex-col border-r border-dk-linea bg-white shadow-[0_30px_60px_-40px_rgba(70,48,24,.55)] transition-transform duration-300 ease-[cubic-bezier(.22,.61,.36,1)] lg:inset-y-4 lg:left-4 lg:rounded-[28px] lg:border lg:shadow-[0_26px_50px_-40px_rgba(70,48,24,.7)] lg:translate-x-0 ${
        open ? "translate-x-0" : "-translate-x-full"
      }`}
      aria-label="Navegación del dashboard"
    >
      {/* Resplandor superior: el mismo velo de oro del prototipo. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-0 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(197,155,95,.18),transparent_70%)] blur-2xl"
      />

      <div className="flex items-center justify-between gap-3 px-6 pb-5 pt-6">
        <Link href={homeHref} onClick={onClose} className="flex items-center" aria-label="Dharma Kadabra · Dashboard">
          <BrandLockup size={42} />
        </Link>
        <button
          type="button"
          aria-label="Cerrar menú"
          onClick={onClose}
          className="grid size-8 place-items-center rounded-lg border border-dk-linea text-dk-humo transition hover:border-dk-oro hover:text-dk-cafe lg:hidden"
        >
          <X size={15} />
        </button>
      </div>

      {/* Rol activo */}
      <div className="mx-4 mb-4 rounded-2xl border border-dk-oro/35 bg-dk-crema/70 px-3.5 py-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[9px] font-semibold uppercase tracking-[.22em] text-dk-humo">Rol activo</span>
          <span className="rounded-full border border-dk-oro/50 bg-dk-arena px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[.12em] text-dk-oro-tinta">
            {roleConfig.badge}
          </span>
        </div>
        <p className="mt-1.5 font-display text-[15px] leading-tight text-dk-cafe">{roleConfig.label}</p>
      </div>

      <nav className="flex-1 overflow-y-auto overscroll-contain px-3 pb-6" aria-label="Navegación principal">
        {sections.map((section) => (
          <div key={section.title} className="mb-5">
            <h2 className="mb-2 flex items-center gap-2.5 px-3 text-[9px] font-semibold uppercase tracking-[.26em] text-dk-oro-tinta">
              <span className="h-px w-3 bg-dk-oro/60" aria-hidden="true" />
              {section.title}
            </h2>
            <ul className="space-y-0.5">
              {section.items.map(({ label, href, icon: Icon }) => {
                const active = isNavItemActive(pathname, href);
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      onClick={onClose}
                      aria-current={active ? "page" : undefined}
                      className={`group relative flex items-center gap-3 rounded-2xl px-3 py-2 text-[13px] transition-colors ${
                        active
                          ? "bg-gradient-to-r from-[#d6b377] to-dk-oro font-semibold text-dk-cafe shadow-[0_12px_24px_-18px_rgba(150,105,40,.9)]"
                          : "text-dk-humo hover:bg-dk-arena/70 hover:text-dk-cafe"
                      }`}
                    >
                      <Icon
                        size={17}
                        strokeWidth={1.6}
                        className={active ? "text-dk-cafe" : "text-dk-oro-tinta/70 transition-colors group-hover:text-dk-oro-tinta"}
                        aria-hidden="true"
                      />
                      <span className="truncate">{label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-dk-linea px-6 py-4">
        <p className="font-display text-[13px] italic text-dk-humo">Conecta · Transforma · Armoniza</p>
      </div>
    </aside>
  );
}
