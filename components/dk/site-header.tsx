/**
 * Cabecera pública · Dharma Kadabra 2027
 *
 * Replica la píldora flotante del prototipo de Claude: fondo marfil
 * translúcido con blur, logo, navegación con iconos y accesos de cuenta.
 * En móvil la navegación baja a una barra inferior fija (como el prototipo).
 *
 * Es la cabecera de la LANDING (anclas). Tienda y Mi Cuenta usan
 * `PublicSiteHeader` de `components/dk/public-site-header.tsx`, que navega
 * entre páginas reales.
 */

"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { cx } from "@/components/dk/ui";

type NavItem = { id: string; label: string; icon: React.ReactNode };

const NAV: NavItem[] = [
  {
    id: "inicio",
    label: "Inicio",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M3 11 12 3l9 8v10H3z" />
        <path d="M9 21v-7h6v7" />
      </svg>
    ),
  },
  {
    id: "piedras",
    label: "Piedras",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="4.2" />
        <path d="M12 2.6v2.6M12 18.8v2.6M2.6 12h2.6M18.8 12h2.6M5.4 5.4l1.8 1.8M16.8 16.8l1.8 1.8M18.6 5.4l-1.8 1.8M7.2 16.8l-1.8 1.8" />
      </svg>
    ),
  },
  {
    id: "servicios",
    label: "Servicios",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="m11 3 2 6 6 2-6 2-2 6-2-6-6-2 6-4z" />
      </svg>
    ),
  },
  {
    id: "agenda",
    label: "Agenda",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M3 10h18M8 3v4M16 3v4" />
      </svg>
    ),
  },
  {
    id: "colaboradores",
    label: "Equipo",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="8" r="3.5" />
        <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
      </svg>
    ),
  },
];

/** Iconos compartidos (trazo 1.5, como el prototipo). */
export function DkIcon({
  name,
  className,
}: {
  name: "cart" | "user" | "search" | "menu" | "home" | "calendar" | "spark";
  className?: string;
}) {
  const paths = {
    cart: <path d="M5 8h14l1 13H4zM9 10V6a3 3 0 0 1 6 0v4" />,
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
      </>
    ),
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m16 16 4 4" />
      </>
    ),
    menu: <path d="M4 7h16M4 12h16M4 17h16" />,
    home: <path d="M4 11.5 12 4l8 7.5M6.5 10v9h4v-5h3v5h4v-9" />,
    calendar: (
      <>
        <rect x="3.5" y="5.5" width="17" height="15" rx="2.5" />
        <path d="M8 3.5v4M16 3.5v4M3.5 10.5h17" />
      </>
    ),
    spark: <path d="M12 3.5 13.6 9l5.4 1.9-5.4 1.9L12 18.5l-1.6-5.7L5 11l5.4-1.9z" />,
  } as const;

  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={cx("h-[18px] w-[18px] fill-none stroke-current stroke-[1.5] [stroke-linecap:round] [stroke-linejoin:round]", className)}
    >
      {paths[name]}
    </svg>
  );
}

/** Marca: logo + nombre + bajada. */
export function DkBrand({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-[10px]" aria-label="Dharma Kadabra, ir al inicio">
      <Image
        src="/images/dk/logo.webp"
        alt=""
        width={52}
        height={42}
        className="h-[42px] w-[52px] object-contain"
        priority
      />
      <span className="leading-none">
        <b className="block font-serif text-[15px] font-normal tracking-[.2em] text-dk-cafe">
          DHARMA
          <span className="block text-dk-oro-tinta">KADABRA</span>
        </b>
        {compact ? null : (
          <small className="mt-1 block text-[6.5px] font-semibold uppercase leading-[1.5] tracking-[.2em] text-dk-humo">
            Sabiduría ancestral · Presencia viva
          </small>
        )}
      </span>
    </Link>
  );
}

export function SiteHeader({ activeId }: { activeId?: string }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header
        className={cx(
          "fixed inset-x-3 top-[10px] z-50 flex items-center justify-between gap-3 rounded-full border px-[14px] py-2",
          // Glassmorphism: blanco semitransparente, blur de 12px y filete dorado.
          "border-[rgba(197,155,95,.28)] bg-white/70 shadow-[0_10px_36px_-18px_rgba(120,84,33,.30)]",
          "backdrop-blur-[12px] backdrop-saturate-150",
          // En móvil se vuelve una barra menos redondeada (igual que el prototipo).
          "max-[1180px]:rounded-3xl",
          scrolled && "bg-white/85 shadow-[0_14px_40px_-20px_rgba(120,84,33,.38)]",
        )}
      >
        <DkBrand />

        <nav aria-label="Secciones de la página" className="hidden gap-[2px] min-[1180px]:flex">
          {NAV.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              data-nav={item.id}
              /*
                Sin fondo negro: el estado activo lo pinta `.dk-home [data-nav].on`
                (resplandor dorado + filete inferior). main.js es quien mueve la
                clase `on` con el scroll-spy, así que aquí solo se deja la base.
              */
              className={cx(
                "flex flex-col items-center justify-center gap-[3px] rounded-[18px] px-[11px] py-[7px]",
                "text-[11px] leading-none transition-colors",
                "text-dk-cafe hover:bg-dk-oro/12 [&_svg]:text-dk-oro-tinta",
              )}
              aria-current={activeId === item.id ? "true" : undefined}
            >
              {item.icon}
              <span>{item.label}</span>
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/tienda"
            className="flex h-10 items-center justify-center gap-2 rounded-full border border-dk-linea px-[11px] text-[12px] whitespace-nowrap transition hover:bg-dk-oro/12"
          >
            <DkIcon name="cart" />
            <span className="hidden min-[520px]:inline">Tienda</span>
          </Link>
          <Link
            href="/mi-cuenta"
            className="flex h-10 items-center justify-center gap-2 rounded-full border border-dk-linea px-[11px] text-[12px] whitespace-nowrap transition hover:bg-dk-oro/12"
          >
            <DkIcon name="user" />
            <span className="hidden min-[520px]:inline">Mi Cuenta</span>
          </Link>
        </div>
      </header>

      {/* Barra inferior en móvil / tablet (el prototipo la ancla abajo). */}
      <nav
        aria-label="Navegación"
        className="fixed inset-x-2 bottom-[calc(8px+env(safe-area-inset-bottom))] z-50 flex justify-between gap-1 overflow-x-auto rounded-3xl border border-[rgba(197,155,95,.24)] bg-white/80 p-[6px] shadow-[0_8px_34px_-10px_rgba(120,84,33,.35)] backdrop-blur-[12px] min-[1180px]:hidden"
      >
        {NAV.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            data-nav={item.id}
            className={cx(
              "flex flex-1 flex-col items-center justify-center gap-[3px] rounded-[14px] px-1.5 py-1.5",
              "text-center text-[9px] leading-tight transition-colors",
              "text-dk-cafe [&_svg]:text-dk-oro-tinta",
            )}
            aria-current={activeId === item.id ? "true" : undefined}
          >
            {item.icon}
            <span>{item.label}</span>
          </a>
        ))}
        <Link
          href="/tienda"
          className="flex flex-1 flex-col items-center gap-[3px] rounded-[14px] px-1.5 py-1.5 text-center text-[9px] leading-tight text-dk-cafe [&_svg]:text-dk-oro-tinta"
        >
          <DkIcon name="cart" />
          <span>Tienda</span>
        </Link>
      </nav>
    </>
  );
}
