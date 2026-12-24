/**
 * Índice de lecturas · puerta de entrada a `/lecturas/akashicos` y
 * `/lecturas/runas`.
 *
 * Existe para que ninguna tarjeta de la home ni enlace externo caiga en un 404
 * y para presentar los dos caminos sin atribuirlos a una guía concreta: quién
 * imparte cada lectura es un dato que todavía no tenemos (`LEEME.md` §6).
 */

import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/dk/site-header";
import { SiteFooter } from "@/components/dk/site-footer";
import { DkToastProvider, Kicker } from "@/components/dk/ui";
import { formatSessionPrice, lecturaHref, services } from "@/lib/data/services";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Lecturas · Dharma Kadabra",
  description:
    "Dos caminos de lectura: los Registros Akáshicos, memoria del alma, y las runas, brújula terrenal. Conoce cada uno y reserva tu sesión.",
  path: "/lecturas",
  image: "lecturas",
});

export default function LecturasPage() {
  return (
    <DkToastProvider>
      <SiteHeader />
      <main className="min-h-svh bg-dk-crema text-dk-cafe">
        <section className="px-[clamp(20px,6vw,104px)] pt-[clamp(120px,13vw,176px)]">
          <div className="mx-auto w-full max-w-[1180px]">
            <Kicker>Encuentros para tu camino</Kicker>
            <h1 className="mt-3 max-w-[20ch] font-serif text-[clamp(34px,5.2vw,62px)] leading-[1.05]">
              Sabiduría para <em className="italic text-dk-oro-tinta">escucharte.</em>
            </h1>
            <p className="mt-5 max-w-[56ch] text-[15px] leading-[1.78] text-dk-humo">
              Dos caminos de encuentro para escuchar tu intuición y recibir guía en el momento
              presente.
            </p>
          </div>
        </section>

        <section className="px-[clamp(20px,6vw,104px)] py-[clamp(40px,6vw,72px)]">
          <div className="mx-auto grid w-full max-w-[1180px] gap-7 md:grid-cols-2">
            {services.map((service, index) => (
              <article
                key={service.id}
                className="flex flex-col rounded-[28px] border border-dk-linea bg-[linear-gradient(180deg,rgba(255,253,248,.95),rgba(255,250,240,.55))] px-[clamp(24px,3vw,40px)] py-[clamp(30px,4vw,44px)]"
              >
                <span
                  aria-hidden="true"
                  className="grid h-14 w-14 place-items-center rounded-full bg-dk-oro/16 font-serif text-[24px] text-dk-oro-tinta"
                >
                  {service.symbol}
                </span>
                <p className="mt-6 text-[10px] font-semibold uppercase tracking-[.22em] text-dk-oro-tinta">
                  {String(index + 1).padStart(2, "0")} · {service.duration} · {service.essence}
                </p>
                <h2 className="mt-2 font-serif text-[clamp(24px,2.8vw,32px)] leading-tight text-dk-oro-tinta">
                  {service.name}
                </h2>
                <p className="mt-4 text-sm leading-[1.75] text-dk-humo">{service.description}</p>
                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-dk-linea pt-5">
                  <b className="font-serif text-[21px] font-normal text-dk-cafe">
                    {formatSessionPrice(service.price)}
                  </b>
                  <Link
                    href={lecturaHref(service.id)}
                    // Sin prefetch: evita que la caché del router sirva una
                    // versión anterior de la lectura tras un deploy.
                    prefetch={false}
                    className="inline-flex min-h-[44px] items-center rounded-full border border-dk-oro/50 px-5 text-[11px] font-semibold uppercase tracking-[.2em] text-dk-oro-tinta transition hover:bg-dk-oro/12"
                  >
                    Conocer la lectura →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </DkToastProvider>
  );
}
