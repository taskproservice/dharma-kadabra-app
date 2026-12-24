"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cx } from "@/components/dk/ui";
import { useCartStore } from "@/stores/cart";

/**
 * Cabecera única del sitio · Dharma Kadabra 2027
 *
 * Fusiona las dos cabeceras que había (la de la landing con anclas y la de las
 * páginas internas con rutas) en una sola, con la navegación de `Menu.jsx`
 * de la Fase 3: Inicio · Akáshicos · Runas · Planes · Agenda · Equipo · Panel · Tienda.
 *
 * - Los iconos llevan `fill="none" stroke="currentColor"` como ATRIBUTOS del
 *   SVG (no solo clases), que es el arreglo que pide la Fase 3 para que no se
 *   pinten de negro si el CSS no carga o cambia de orden.
 * - «Panel» solo se muestra al equipo: se pregunta a `/api/auth/session`, que
 *   responde con la sesión de NextAuth del dashboard. Un visitante nunca ve el
 *   enlace y, aunque escriba `/dashboard`, el middleware lo manda a /login.
 * - Se conservan carrito y «Mi Cuenta», que la cabecera anterior no tenía.
 */

/*
 * El carrito se carga en diferido: su diálogo arrastra Radix y no debe pesar en
 * la primera pantalla de la portada. Se monta con la cabecera, así que sigue
 * habiendo una sola instancia en todo el sitio.
 */
const DkCartDrawer = dynamic(
  () => import("@/components/dk/store/cart-drawer").then((m) => m.DkCartDrawer),
  { ssr: false },
);

export type DkIconName =
  | "cart"
  | "user"
  | "search"
  | "menu"
  | "home"
  | "calendar"
  | "spark"
  | "akashicos"
  | "runas"
  | "equipo"
  | "panel"
  | "tienda";

type NavItem = {
  href: string;
  label: string;
  short: string;
  icon: DkIconName;
  /** Solo visible con sesión de equipo. */
  staff?: boolean;
  /** Desactiva el prefetch del router para no servir la caché al navegar. */
  prefetch?: boolean;
};

/** Mismo orden y mismas rutas que el menú del prototipo de la Fase 3. */
const NAV: NavItem[] = [
  { href: "/", label: "Inicio", short: "Inicio", icon: "home" },
  {
    href: "/lecturas/akashicos",
    label: "REGISTROS AKÁSHICOS",
    short: "REGISTROS AKÁSHICOS",
    icon: "akashicos",
    // El router del cliente debe pedir la landing al servidor; si la prefetcha,
    // al navegar desde Home sirve la versión anterior (Client-side Router Cache).
    prefetch: false,
  },
  { href: "/lecturas/runas", label: "Runas", short: "Runas", icon: "runas" },
  { href: "/planes", label: "Planes", short: "Planes", icon: "spark" },
  { href: "/agenda", label: "Agenda", short: "Agenda", icon: "calendar" },
  { href: "/equipo", label: "Equipo", short: "Equipo", icon: "equipo" },
  { href: "/dashboard", label: "Panel", short: "Panel", icon: "panel", staff: true },
  { href: "/tienda", label: "Tienda", short: "Tienda", icon: "tienda" },
];

/**
 * Iconos compartidos. Todos los trazos van con atributos SVG explícitos:
 * `fill="none"`, `stroke="currentColor"`, grosor 1.5 y extremos redondeados.
 */
export function DkIcon({ name, className }: { name: DkIconName; className?: string }) {
  const paths: Record<DkIconName, React.ReactNode> = {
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
    // Glifo de los Registros Akáshicos: la estrella de ocho puntas de Menu.jsx.
    akashicos: <path d="m12 3 2 7 7 2-7 2-2 7-2-7-7-2 7-2z" />,
    // Runa Raidho estilizada: el camino que se abre.
    runas: <path d="M8 21V3l8 5-8 5 8 8" />,
    // Dos personas: el equipo.
    equipo: (
      <>
        <circle cx="9" cy="8" r="4" />
        <path d="M2 21c0-4 3-6 7-6s7 2 7 6" />
        <path d="M16 4a4 4 0 0 1 0 8M18 15c3 1 4 3 4 6" />
      </>
    ),
    // Cuatro cuadrantes: el panel.
    panel: <path d="M4 4h7v9H4zM13 4h7v5h-7zM13 11h7v9h-7zM4 15h7v5H4z" />,
    tienda: <path d="M5 8h14l1 13H4zM9 10V6a3 3 0 0 1 6 0v4" />,
  };

  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cx("h-[18px] w-[18px]", className)}
    >
      {paths[name]}
    </svg>
  );
}

/** Marca: logo + nombre + bajada. `accesible` permite usar el texto visible como nombre del enlace. */
export function DkBrand({ compact = false, accesible = false }: { compact?: boolean; accesible?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-[10px]" aria-label={accesible ? undefined : "Dharma Kadabra, ir al inicio"}>
      <Image
        src="/images/dk/logo.webp"
        alt=""
        width={52}
        height={42}
        className="h-[42px] w-[52px] shrink-0 object-contain"
        priority
      />
      <span className="leading-none">
        <b className="block font-serif text-[15px] font-normal tracking-[.2em] text-dk-cafe">
          DHARMA{accesible ? " " : null}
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

/**
 * ¿La persona que mira es del equipo? Se pregunta una vez por carga a la ruta
 * de sesión de NextAuth. Devuelve `null` mientras no se sabe: así el enlace
 * «Panel» no aparece y desaparece.
 */
function useIsStaff() {
  const [isStaff, setIsStaff] = useState<boolean | null>(null);

  useEffect(() => {
    let vivo = true;
    fetch("/api/auth/session", { credentials: "same-origin" })
      .then((r) => (r.ok ? r.json() : null))
      .then((s) => vivo && setIsStaff(Boolean(s?.user?.role)))
      .catch(() => vivo && setIsStaff(false));
    return () => {
      vivo = false;
    };
  }, []);

  return isStaff;
}

const esActiva = (pathname: string, href: string) =>
  href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

/** `sinRunas`: para páginas dedicadas a otra lectura, que no enlazan a las runas. */
export function SiteHeader({ sinRunas = false, marcaAccesible = false }: { sinRunas?: boolean; marcaAccesible?: boolean } = {}) {
  const pathname = usePathname();
  const isStaff = useIsStaff();
  const [scrolled, setScrolled] = useState(false);
  const items = useCartStore((state) => state.items);
  const openCart = useCartStore((state) => state.openCart);
  const count = items.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const visibles = NAV.filter(
    (item) => (!item.staff || isStaff) && !(sinRunas && item.icon === "runas"),
  );

  return (
    <>
      <header
        className={cx(
          "fixed inset-x-3 top-[10px] z-50 flex items-center justify-between gap-2 rounded-full border px-[14px] py-2",
          // Glassmorphism: blanco semitransparente, blur de 12px y filete dorado.
          "border-[rgba(197,155,95,.28)] bg-white/70 shadow-[0_10px_36px_-18px_rgba(120,84,33,.30)]",
          "backdrop-blur-[12px] backdrop-saturate-150",
          "max-[1180px]:rounded-3xl",
          scrolled && "bg-white/85 shadow-[0_14px_40px_-20px_rgba(120,84,33,.38)]",
        )}
      >
        <DkBrand accesible={marcaAccesible} />

        <nav
          aria-label="Navegación principal"
          className="hidden gap-[2px] min-[1180px]:flex"
        >
          {visibles.map((item) => {
            const activa = esActiva(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={item.prefetch}
                aria-current={activa ? "page" : undefined}
                className={cx(
                  "flex flex-col items-center justify-center gap-[3px] rounded-[18px] px-[10px] py-[7px]",
                  "text-[11px] leading-none transition-colors",
                  activa
                    ? "bg-dk-oro/12 text-dk-oro-tinta shadow-[inset_0_-1.5px_0_rgba(197,155,95,.75)] [&_svg]:text-dk-oro"
                    : "text-dk-cafe hover:bg-dk-oro/12 [&_svg]:text-dk-oro-tinta",
                )}
              >
                <DkIcon name={item.icon} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={openCart}
            className="relative flex h-10 items-center justify-center gap-2 rounded-full border border-dk-linea px-[11px] text-[12px] transition hover:bg-dk-oro/12"
            aria-label={count > 0 ? `Abrir carrito, ${count} piezas` : "Abrir carrito"}
            data-bolsa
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
            aria-label="Mi cuenta"
            className="flex h-10 items-center justify-center gap-2 rounded-full border border-dk-linea px-[11px] text-[12px] whitespace-nowrap transition hover:bg-dk-oro/12"
          >
            <DkIcon name="user" />
            <span className="hidden min-[520px]:inline">Mi Cuenta</span>
          </Link>
        </div>
      </header>

      {/* Barra inferior en móvil / tablet: misma navegación, versión compacta. */}
      <nav
        aria-label="Navegación principal (móvil)"
        className="fixed inset-x-2 bottom-[calc(8px+env(safe-area-inset-bottom))] z-50 flex justify-between gap-1 overflow-x-auto rounded-3xl border border-[rgba(197,155,95,.24)] bg-[rgba(251,249,244,.95)] p-[6px] shadow-[0_8px_34px_-10px_rgba(120,84,33,.35)] backdrop-blur-[12px] min-[1180px]:hidden"
      >
        {visibles.map((item) => {
          const activa = esActiva(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch={item.prefetch}
              aria-current={activa ? "page" : undefined}
              className={cx(
                "flex flex-1 flex-col items-center justify-center gap-[3px] rounded-[14px] px-1.5 py-[7px]",
                "text-center text-[9px] leading-tight transition-colors",
                activa
                  ? "bg-dk-cafe text-dk-crema [&_svg]:text-dk-oro"
                  : "text-dk-cafe [&_svg]:text-dk-oro-tinta",
              )}
            >
              <DkIcon name={item.icon} />
              <span>{item.short}</span>
            </Link>
          );
        })}
      </nav>

      {/* El carrito se monta con la cabecera: cualquier página con header puede
          abrirlo y no hay dos diálogos escuchando el mismo estado. */}
      <DkCartDrawer />
    </>
  );
}
