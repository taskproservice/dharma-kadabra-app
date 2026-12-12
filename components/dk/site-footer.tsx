/**
 * Pie de página · Dharma Kadabra 2027
 *
 * Replica el footer del prototipo: degradado madera oscura, cuatro columnas,
 * newsletter con toast "Próximamente" (aún no persiste suscriptores) y
 * enlaces legales reales que ya existen en el proyecto.
 */

"use client";

import Image from "next/image";
import Link from "next/link";
import { DkIcon } from "@/components/dk/site-header";
import { useComingSoon } from "@/components/dk/ui";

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

export function SiteFooter() {
  const notify = useComingSoon();

  return (
    <footer className="bg-[linear-gradient(160deg,#35271f,#221915)] px-[clamp(20px,6vw,104px)] pb-[calc(40px+env(safe-area-inset-bottom))] pt-[72px] text-[#e9ded0] max-sm:pb-[104px]">
      <div className="mx-auto grid w-full max-w-[1240px] grid-cols-1 gap-9 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.2fr]">
        {/* Marca */}
        <div>
          <div className="flex items-center gap-[10px]">
            <Image
              src="/images/dk/logo.webp"
              alt=""
              width={52}
              height={42}
              className="h-[42px] w-[52px] object-contain"
            />
            <span className="leading-none">
              <b className="block font-serif text-[15px] font-normal tracking-[.2em]">
                DHARMA
                <span className="block text-dk-oro">KADABRA</span>
              </b>
            </span>
          </div>
          <p className="mt-5 max-w-[34ch] text-[13px] leading-relaxed">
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
                  className="grid h-9 w-9 place-items-center rounded-full border border-dk-linea transition hover:bg-dk-oro hover:text-dk-cafe"
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true" className="h-[18px] w-[18px] fill-none stroke-current stroke-[1.5]">
                    {social.path}
                  </svg>
                </a>
              ) : (
                <button
                  key={social.label}
                  type="button"
                  onClick={() => notify(social.label)}
                  aria-label={`${social.label} (próximamente)`}
                  className="grid h-9 w-9 place-items-center rounded-full border border-dk-linea opacity-60 transition hover:bg-dk-oro hover:text-dk-cafe"
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true" className="h-[18px] w-[18px] fill-none stroke-current stroke-[1.5]">
                    {social.path}
                  </svg>
                </button>
              ),
            )}
          </div>
        </div>

        {/* Explorar */}
        <div>
          <h4 className="mb-5 text-[10px] uppercase tracking-[.3em] text-dk-oro">Explorar</h4>
          <ul className="space-y-3 text-[13px]">
            <li>
              <Link href="/tienda" className="transition hover:text-dk-oro">
                Tienda holística
              </Link>
            </li>
            <li>
              <Link href="/agenda" className="transition hover:text-dk-oro">
                Agenda digital
              </Link>
            </li>
            <li>
              <Link href="/servicios/runas" className="transition hover:text-dk-oro">
                Lectura de runas
              </Link>
            </li>
            <li>
              <Link href="/registros-akashicos" className="transition hover:text-dk-oro">
                Registros akáshicos
              </Link>
            </li>
            <li>
              <Link href="/lecturas" className="transition hover:text-dk-oro">
                Las lecturas
              </Link>
            </li>
            <li>
              <Link href="/equipo" className="transition hover:text-dk-oro">
                Equipo
              </Link>
            </li>
          </ul>
        </div>

        {/* Contacto */}
        <div>
          <h4 className="mb-5 text-[10px] uppercase tracking-[.3em] text-dk-oro">Contacto</h4>
          <dl className="text-[13px]">
            <dt className="text-[10px] uppercase tracking-[.18em] opacity-65">Correo</dt>
            <dd className="mb-[14px]">
              <a href="mailto:hola@dharmakadabra.mx" className="transition hover:text-dk-oro">
                hola@dharmakadabra.mx
              </a>
            </dd>
            <dt className="text-[10px] uppercase tracking-[.18em] opacity-65">Estudio</dt>
            <dd className="mb-[14px]">Tijuana, Baja California · México</dd>
            <dt className="text-[10px] uppercase tracking-[.18em] opacity-65">Horario</dt>
            <dd>Lunes a sábado · 09:00–18:00</dd>
          </dl>
        </div>

        {/* Newsletter */}
        <div>
          <h4 className="mb-5 text-[10px] uppercase tracking-[.3em] text-dk-oro">Carta lunar</h4>
          <p className="mb-4 text-[13px] leading-relaxed opacity-85">
            Rituales, fases lunares y nuevas piezas. Sin ruido.
          </p>
          <form
            className="flex overflow-hidden rounded-[14px] border border-dk-linea"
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
              className="min-w-0 flex-1 border-0 bg-transparent px-[14px] py-3 text-[13px] text-[#e9ded0] placeholder:text-[#e9ded0]/40 focus:outline-none"
            />
            <button
              type="submit"
              className="grid w-[50px] place-items-center bg-dk-oro text-dk-cafe transition hover:brightness-110"
              aria-label="Suscribirme a la carta lunar"
            >
              <DkIcon name="menu" className="rotate-90" />
            </button>
          </form>
          <p className="mt-3 text-[10px] uppercase tracking-[.18em] opacity-50">
            Muy pronto · sin envíos todavía
          </p>
        </div>
      </div>

      <div className="mx-auto mt-11 flex w-full max-w-[1240px] flex-wrap justify-between gap-[14px] border-t border-dk-linea pt-[26px] text-[11px] uppercase tracking-[.14em]">
        <p>© {new Date().getFullYear()} Dharma Kadabra · Todos los derechos reservados</p>
        <ul className="flex flex-wrap gap-5">
          {LEGAL.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="text-dk-oro transition hover:brightness-125">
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
