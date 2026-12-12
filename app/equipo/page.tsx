/**
 * Equipo · rejilla de colaboradores.
 *
 * Diseño de `docs/fase-2/componentes/Colaborador.jsx` (`<Equipo />`) pero con
 * la fuente de verdad del sitio: `lib/data/collaborators.ts`. Las biografías ya
 * existen ahí, así que aquí no se inventa nada; la fundadora tiene su propio
 * bloque en la home y se enlaza, no se duplica.
 */

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PublicSiteHeader } from "@/components/dk/public-site-header";
import { SiteFooter } from "@/components/dk/site-footer";
import { DkCartDrawer } from "@/components/dk/store/cart-drawer";
import { DkToastProvider, Kicker } from "@/components/dk/ui";
import { collaborators } from "@/lib/data/collaborators";
import { portraitFor } from "@/lib/data/portraits";

export const metadata: Metadata = {
  title: "Equipo · Dharma Kadabra",
  description:
    "Un equipo diverso de profesionales unidos por una vocación: ofrecerte un espacio cálido para crecer. Conoce a quienes acompañan en Dharma Kadabra.",
  alternates: { canonical: "/equipo" },
};

export default function EquipoPage() {
  return (
    <DkToastProvider>
      <PublicSiteHeader tone="arena" />
      <main className="min-h-svh bg-dk-crema text-dk-cafe">
        <section className="px-[clamp(20px,6vw,104px)] pt-[clamp(120px,13vw,176px)]">
          <div className="mx-auto w-full max-w-[1180px]">
            <Kicker>Nuestra comunidad</Kicker>
            <h1 className="mt-3 max-w-[18ch] font-serif text-[clamp(34px,5.2vw,62px)] leading-[1.05]">
              Personas que <em className="italic text-dk-oro-tinta">acompañan.</em>
            </h1>
            <p className="mt-5 max-w-[56ch] text-[15px] leading-[1.78] text-dk-humo">
              Un equipo diverso de profesionales, unidos por una vocación: ofrecerte un espacio cálido
              para crecer.
            </p>
          </div>
        </section>

        <section className="px-[clamp(20px,6vw,104px)] py-[clamp(40px,6vw,80px)]">
          <ul className="mx-auto grid w-full max-w-[1180px] list-none gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {collaborators.map((person) => (
              <li key={person.id}>
                <Link
                  href={`/equipo/${person.id}`}
                  className="group flex h-full flex-col items-center rounded-[200px_200px_28px_28px] border border-dk-linea bg-[linear-gradient(180deg,rgba(255,253,248,.85),rgba(255,250,240,.4))] px-5 pb-7 pt-9 text-center transition duration-500 hover:-translate-y-1.5 hover:shadow-[0_34px_54px_-34px_rgba(70,48,24,.55)]"
                >
                  <div className="mb-5 aspect-square w-[min(196px,100%)] overflow-hidden rounded-full bg-[radial-gradient(circle_at_50%_30%,#f1e7d7,#e2d3bd)] shadow-[0_22px_38px_-24px_rgba(70,48,24,.55)]">
                    <Image
                      src={portraitFor(person)}
                      alt={`Retrato de ${person.name}`}
                      width={420}
                      height={420}
                      sizes="(max-width: 640px) 60vw, 200px"
                      className="h-full w-full object-cover object-top transition duration-700 group-hover:scale-105"
                    />
                  </div>
                  <h2 className="font-serif text-[clamp(22px,2.4vw,27px)] leading-tight text-dk-oro-tinta">
                    {person.name}
                  </h2>
                  <p className="mt-1.5 text-[10px] uppercase tracking-[.2em] text-dk-humo">
                    {person.specialty}
                  </p>
                  <span className="mt-5 inline-flex min-h-[40px] items-center rounded-full border border-dk-oro/45 px-5 text-[10px] font-semibold uppercase tracking-[.2em] text-dk-oro-tinta transition group-hover:bg-dk-oro/12">
                    Ver su espacio
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <div className="mx-auto mt-10 flex w-full max-w-[1180px] flex-col items-start justify-between gap-4 rounded-[26px] border border-dk-linea bg-white/55 px-[clamp(20px,4vw,36px)] py-6 sm:flex-row sm:items-center">
            <p className="text-sm text-dk-humo">
              Dharma Kadabra nació del acompañamiento de{" "}
              <Link href="/#paola" className="font-semibold text-dk-oro-tinta underline-offset-4 hover:underline">
                Paola Hernández
              </Link>
              , fundadora y guía del espacio.
            </p>
            <Link
              href="/lecturas"
              className="inline-flex min-h-[44px] items-center rounded-full border border-dk-oro/50 px-5 text-[11px] font-semibold uppercase tracking-[.2em] text-dk-oro-tinta transition hover:bg-dk-oro/12"
            >
              Ver las lecturas →
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
      <DkCartDrawer />
    </DkToastProvider>
  );
}
