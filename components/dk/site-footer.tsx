/**
 * Pie de página · Dharma Kadabra 2027
 *
 * Cuatro columnas, newsletter con toast «Próximamente» (aún no persiste
 * suscriptores) y los enlaces legales reales del proyecto.
 *
 * Desde la revisión del Ingeniero el pie es CLARO: degradado crema → arena
 * (`.dk-footer-claro`), texto café y humo, y el oro reservado a filetes y
 * bordes. El dorado puro sobre crema no llega a AA como texto, así que los
 * títulos y enlaces usan el oro de tinta (#765421), que sí.
 */

"use client";

import Image from "next/image";
import Link from "next/link";
import { DkIcon } from "@/components/dk/site-header";
import { useComingSoon } from "@/components/dk/ui";
import { BRAND_EMAIL } from "@/lib/brand";

const SOCIAL = [
  {
    label: "Instagram",
    href: process.env.NEXT_PUBLIC_INSTAGRAM_URL ?? "",
    path: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.2" cy="6.8" r="1" />
      </>
    ),
  },
  {
    label: "Facebook",
    href: process.env.NEXT_PUBLIC_FACEBOOK_URL ?? "",
    path: <path d="M14 8h3V4h-3a5 5 0 0 0-5 5v3H6v4h3v8h4v-8h3l1-4h-4V9a1 1 0 0 1 1-1z" />,
  },
] as const;

const LEGAL = [
  { href: "/aviso-de-privacidad", label: "Aviso de privacidad" },
  { href: "/terminos-y-condiciones", label: "Términos y condiciones" },
  { href: "/politica-de-envios", label: "Política de envíos" },
] as const;

/** Clases repetidas: enlace de navegación sobre fondo claro. */
const LINK = "rounded-sm transition-colors hover:text-dk-oro-tinta hover:underline underline-offset-4";

/** `sinRunas`: para páginas dedicadas a otra lectura. `nivelTitulos` conserva el valor legado salvo opt-in. */
export function SiteFooter({ sinRunas = false, nivelTitulos = 4 }: { sinRunas?: boolean; nivelTitulos?: 2 | 4 } = {}) {
  const notify = useComingSoon();
  const Titulo = nivelTitulos === 2 ? "h2" : "h4";

  return (
    <footer className="dk-footer-claro border-t border-dk-oro/30 px-[clamp(20px,6vw,104px)] pb-[calc(40px+env(safe-area-inset-bottom))] pt-[72px] text-dk-cafe max-sm:pb-[104px]">
      <div className="mx-auto grid w-full max-w-[1240px] grid-cols-1 gap-9 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.2fr]">
        {/* Marca */}
        <div>
          <div data-dk="marca" className="flex items-center gap-[10px]">
            <Image
              src="/images/dk/logo.webp"
              alt=""
              width={52}
              height={42}
              className="h-[42px] w-[52px] object-contain"
            />
            <span className="leading-none">
              <b className="block font-serif text-[15px] font-normal tracking-[.2em] text-dk-cafe">
                DHARMA
                <span className="block text-dk-oro-tinta">KADABRA</span>
              </b>
            </span>
          </div>
          <p className="mt-5 max-w-[34ch] text-[13px] leading-relaxed text-dk-humo">
            Sabiduría ancestral, presencia viva. Un espacio para volver a ti a través de rituales,
            lecturas y acompañamiento consciente.
          </p>
          <div className="mt-4 flex gap-[10px]">
            {SOCIAL.map((social) =>
              social.href ? (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="grid h-9 w-9 place-items-center rounded-full border border-dk-oro/50 bg-white/60 text-dk-oro-tinta transition hover:border-dk-oro hover:bg-dk-oro hover:text-dk-cafe"
                >
                  <svg
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-[18px] w-[18px]"
                  >
                    {social.path}
                  </svg>
                </a>
              ) : (
                <button
                  key={social.label}
                  type="button"
                  onClick={() => notify(social.label)}
                  aria-label={`${social.label} (próximamente)`}
                  title={`${social.label} · Próximamente`}
                  className="grid h-9 w-9 place-items-center rounded-full border border-dk-oro/30 bg-white/40 text-dk-humo transition hover:border-dk-oro/60 hover:text-dk-oro-tinta"
                >
                  <svg
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-[18px] w-[18px]"
                  >
                    {social.path}
                  </svg>
                </button>
              ),
            )}
          </div>
        </div>

        {/* Explorar */}
        <div>
          <Titulo className="mb-5 text-[10px] font-semibold uppercase tracking-[.3em] text-dk-oro-tinta">
            Explorar
          </Titulo>
          <ul className="space-y-3 text-[13px] text-dk-humo">
            <li>
              <Link href="/tienda" className={LINK}>
                Tienda holística
              </Link>
            </li>
            <li>
              <Link href="/agenda" className={LINK}>
                Agenda digital
              </Link>
            </li>
            {sinRunas ? null : (
              <li>
                <Link href="/servicios/runas" className={LINK}>
                  Lectura de runas
                </Link>
              </li>
            )}
            <li>
              <Link href="/registros-akashicos" className={LINK} prefetch={false}>
                REGISTROS AKÁSHICOS
              </Link>
            </li>
            <li>
              <Link href="/lecturas" className={LINK}>
                Las lecturas
              </Link>
            </li>
            <li>
              <Link href="/planes" className={LINK}>
                Planes y membresía
              </Link>
            </li>
            <li>
              <Link href="/equipo" className={LINK}>
                Equipo
              </Link>
            </li>
          </ul>
        </div>

        {/* Contacto */}
        <div>
          <Titulo className="mb-5 text-[10px] font-semibold uppercase tracking-[.3em] text-dk-oro-tinta">
            Contacto
          </Titulo>
          <dl className="text-[13px] text-dk-cafe">
            <dt className="text-[10px] uppercase tracking-[.18em] text-dk-humo">Correo</dt>
            <dd className="mb-[14px]">
              <a href={`mailto:${BRAND_EMAIL}`} className={LINK}>
                {BRAND_EMAIL}
              </a>
            </dd>
            <dt className="text-[10px] uppercase tracking-[.18em] text-dk-humo">Estudio</dt>
            <dd className="mb-[14px]">Tijuana, Baja California · México</dd>
            <dt className="text-[10px] uppercase tracking-[.18em] text-dk-humo">Horario</dt>
            <dd>Lunes a sábado · 09:00–18:00</dd>
          </dl>
        </div>

        {/* Newsletter */}
        <div>
          <Titulo className="mb-5 text-[10px] font-semibold uppercase tracking-[.3em] text-dk-oro-tinta">
            Carta lunar
          </Titulo>
          <p className="mb-4 text-[13px] leading-relaxed text-dk-humo">
            Rituales, fases lunares y nuevas piezas. Sin ruido.
          </p>
          <form
            className="flex overflow-hidden rounded-[14px] border border-dk-oro/40 bg-white/75 focus-within:border-dk-oro"
            onSubmit={(event) => {
              event.preventDefault();
              notify("La carta lunar");
            }}
          >
            <label className="sr-only" htmlFor="dk-newsletter">
              Correo electrónico
            </label>
            <input
              id="dk-newsletter"
              type="email"
              required
              placeholder="tu@correo.com"
              className="min-w-0 flex-1 border-0 bg-transparent px-[14px] py-3 text-[13px] text-dk-cafe placeholder:text-dk-humo/70 focus:outline-none"
            />
            <button
              type="submit"
              className="grid w-[50px] place-items-center bg-dk-oro text-dk-cafe transition hover:brightness-105"
              aria-label="Suscribirme a la carta lunar"
            >
              <DkIcon name="menu" className="rotate-90" />
            </button>
          </form>
          <p className="mt-3 text-[10px] uppercase tracking-[.18em] text-dk-humo">
            Muy pronto · sin envíos todavía
          </p>
        </div>
      </div>

      <div className="mx-auto mt-11 flex w-full max-w-[1240px] flex-wrap justify-between gap-[14px] border-t border-dk-oro/25 pt-[26px] text-[11px] uppercase tracking-[.14em] text-dk-humo">
        <p>© {new Date().getFullYear()} Dharma Kadabra · Todos los derechos reservados</p>
        <ul className="flex flex-wrap gap-5">
          {LEGAL.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className={LINK}>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      {/* Espacio para la barra de navegación móvil. */}
      <div aria-hidden="true" className="h-20 min-[1180px]:hidden" />
    </footer>
  );
}
