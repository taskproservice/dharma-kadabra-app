/**
 * Cabecera de páginas internas · Dharma Kadabra 2027
 *
 * Misma píldora flotante que la landing, pero con navegación ENTRE RUTAS
 * (Tienda, Agenda, Mi Cuenta) en lugar de anclas. Mantiene el carrito visible
 * con el contador de piezas, que es el único estado global de la tienda.
 */

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { DkBrand, DkIcon } from "@/components/dk/site-header";
import { cx } from "@/components/dk/ui";
import { useCartStore } from "@/stores/cart";

const ROUTES = [
  { href: "/", label: "Inicio", short: "Inicio", icon: "home" },
  { href: "/tienda", label: "Tienda", short: "Tienda", icon: "spark" },
  { href: "/agenda", label: "Agenda", short: "Agenda", icon: "calendar" },
  { href: "/mi-cuenta", label: "Mi Cuenta", short: "Cuenta", icon: "user" },
] as const satisfies ReadonlyArray<{
  href: string;
  label: string;
  short: string;
  icon: "cart" | "user" | "search" | "menu" | "home" | "calendar" | "spark";
}>;

export function PublicSiteHeader({ tone = "crema" }: { tone?: "crema" | "arena" }) {
  const pathname = usePathname();
  const items = useCartStore((state) => state.items);
  const openCart = useCartStore((state) => state.openCart);
  const count = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <>
    <header
      className={cx(
        "fixed inset-x-3 top-[10px] z-50 flex items-center justify-between gap-3 rounded-full px-[14px] py-2",
        "shadow-[0_10px_40px_-18px_rgba(70,48,24,.35)] backdrop-blur-[18px] backdrop-saturate-150",
        tone === "arena" ? "bg-[rgba(251,249,244,.8)]" : "bg-[rgba(251,249,244,.72)]",
        "max-[1180px]:rounded-3xl",
      )}
    >
      <DkBrand compact />

      <nav aria-label="Navegación principal" className="hidden gap-[2px] sm:flex">
        {ROUTES.map((route) => {
          const active = route.href === "/" ? pathname === "/" : pathname.startsWith(route.href);
          return (
            <Link
              key={route.href}
              href={route.href}
              className={cx(
                "rounded-[18px] px-[13px] py-[9px] text-[11px] uppercase tracking-[.16em] transition",
                "hover:bg-dk-oro/14",
                active ? "bg-dk-cafe text-dk-crema" : "text-dk-cafe",
              )}
              aria-current={active ? "page" : undefined}
            >
              {route.label}
            </Link>
          );
        })}
      </nav>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={openCart}
          className="relative flex h-10 items-center justify-center gap-2 rounded-full border border-dk-linea px-[13px] text-[12px] transition hover:bg-dk-oro/12"
          aria-label={count > 0 ? `Abrir carrito, ${count} piezas` : "Abrir carrito"}
        >
          <DkIcon name="cart" />
          {count > 0 ? (
            <span className="grid h-5 min-w-5 place-items-center rounded-full bg-dk-oro px-1 text-[10px] font-semibold text-dk-cafe">
              {count}
            </span>
          ) : null}
        </button>
        <Link
          href="/mi-cuenta"
          className="flex h-10 items-center justify-center gap-2 rounded-full border border-dk-linea px-[13px] text-[12px] transition hover:bg-dk-oro/12"
        >
          <DkIcon name="user" />
          <span className="hidden sm:inline">Cuenta</span>
        </Link>
      </div>
    </header>

      {/* Barra inferior móvil: sin ella, en pantallas <640px el sitio interno
          se quedaba sin navegación (el nav superior es `sm:flex`). */}
      <nav
        aria-label="Navegación principal (móvil)"
        className="fixed inset-x-2 bottom-[calc(8px+env(safe-area-inset-bottom))] z-50 flex justify-between gap-1 rounded-3xl bg-[rgba(251,249,244,.95)] p-[6px] shadow-[0_8px_34px_-10px_rgba(70,48,24,.45)] backdrop-blur-[14px] sm:hidden"
      >
        {ROUTES.map((route) => {
          const active = route.href === "/" ? pathname === "/" : pathname.startsWith(route.href);
          return (
            <Link
              key={route.href}
              href={route.href}
              className={cx(
                "flex flex-1 flex-col items-center gap-[3px] rounded-[14px] px-1.5 py-[7px] text-center text-[9px] leading-tight transition",
                active
                  ? "bg-dk-cafe text-dk-crema [&_svg]:text-dk-oro"
                  : "text-dk-cafe [&_svg]:text-dk-oro-tinta",
              )}
              aria-current={active ? "page" : undefined}
            >
              <DkIcon name={route.icon} />
              <span>{route.short}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={openCart}
          className="relative flex flex-1 flex-col items-center gap-[3px] rounded-[14px] px-1.5 py-[7px] text-center text-[9px] leading-tight text-dk-cafe [&_svg]:text-dk-oro-tinta"
          aria-label={count > 0 ? `Abrir carrito, ${count} piezas` : "Abrir carrito"}
        >
          <DkIcon name="cart" />
          <span>Carrito</span>
          {count > 0 ? (
            <span className="absolute right-2 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-dk-oro px-1 text-[9px] font-semibold leading-none text-dk-cafe">
              {count}
            </span>
          ) : null}
        </button>
      </nav>
    </>
  );
}
