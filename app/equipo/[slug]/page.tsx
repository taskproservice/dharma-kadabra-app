/**
 * Perfil público de un colaborador.
 *
 * Portado del prototipo de la Fase 2. Solo se muestran los
 * bloques que tienen contenido real: frase y sesiones impartidas se omiten
 * mientras no existan en los datos (`LEEME.md` §6, no inventar). El CTA va a
 * `/agenda`, que es el flujo de reserva real con Prisma y correo.
 */

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/dk/site-header";
import { SiteFooter } from "@/components/dk/site-footer";
import { DkToastProvider } from "@/components/dk/ui";
import { collaborators } from "@/lib/data/collaborators";
import { portraitFor } from "@/lib/data/portraits";
import { pageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return collaborators.map((person) => ({ slug: person.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const person = collaborators.find((p) => p.id === slug);
  if (!person) return {};
  return pageMetadata({
    title: `${person.name} · Dharma Kadabra`,
    description: `${person.name}, ${person.specialty.toLowerCase()} en Dharma Kadabra.`,
    path: `/equipo/${person.id}`,
    image: "equipo",
  });
}

export default async function ColaboradorPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const person = collaborators.find((p) => p.id === slug);
  if (!person) notFound();

  const nombre = person.name.split(" ")[0];
  const otros = collaborators.filter((p) => p.id !== person.id);

  return (
    <DkToastProvider>
      <SiteHeader />
      <main className="min-h-svh bg-dk-crema text-dk-cafe">
        <section className="dk-claro relative overflow-hidden px-[clamp(20px,6vw,104px)] pb-[clamp(56px,7vw,96px)] pt-[clamp(120px,13vw,176px)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_20%_0%,rgba(197,155,95,.14),transparent_70%)]"
          />
          <div className="relative mx-auto grid w-full max-w-[1180px] items-center gap-[clamp(32px,6vw,84px)] lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
            <div className="mx-auto w-full max-w-[380px]">
              <div className="overflow-hidden rounded-[999px_999px_28px_28px] bg-[radial-gradient(circle_at_50%_20%,#fbf5ea,#e8dcc6_70%)] shadow-[0_0_0_1px_rgba(197,155,95,.55),0_0_0_12px_rgba(197,155,95,.12),0_28px_50px_-30px_rgba(70,45,20,.55)]">
                <Image
                  src={portraitFor(person)}
                  alt={`Retrato de ${person.name}`}
                  width={760}
                  height={950}
                  priority
                  className="h-auto w-full object-cover object-top"
                />
              </div>
            </div>

            <div>
              <Link
                href="/equipo"
                className="text-[10px] font-semibold uppercase tracking-[.26em] text-dk-oro-tinta transition hover:text-dk-cafe"
              >
                ← Todo el equipo
              </Link>
              <h1 className="mt-4 font-serif text-[clamp(34px,5vw,58px)] leading-[1.05] text-dk-cafe">
                {person.name}
              </h1>
              <p className="mt-2 font-serif text-[clamp(18px,2.2vw,23px)] italic text-dk-oro-tinta">
                {person.specialty}
              </p>
              <p className="mt-5 max-w-[58ch] text-[15px] leading-[1.8] text-dk-humo">
                {person.bio}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/agenda"
                  className="inline-flex min-h-[48px] items-center rounded-full bg-dk-oro px-7 text-[11px] font-semibold uppercase tracking-[.22em] text-dk-cafe transition hover:brightness-105"
                >
                  Reservar con {nombre}
                </Link>
                <Link
                  href="/lecturas"
                  className="inline-flex min-h-[48px] items-center rounded-full border border-dk-oro/45 bg-white/70 px-6 text-[11px] font-semibold uppercase tracking-[.2em] text-dk-oro-tinta transition hover:bg-white"
                >
                  Conocer las lecturas →
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-dk-crema px-[clamp(20px,6vw,104px)] py-[clamp(44px,6vw,76px)] text-dk-cafe">
          <div className="mx-auto w-full max-w-[1180px]">
            <h2 className="font-serif text-[clamp(22px,2.8vw,32px)]">El resto del equipo</h2>
            <ul className="mt-5 grid list-none gap-4 sm:grid-cols-2">
              {otros.map((otro) => (
                <li key={otro.id}>
                  <Link
                    href={`/equipo/${otro.id}`}
                    className="flex items-center gap-4 rounded-[999px_28px_28px_999px] border border-dk-linea bg-white/60 p-3 pr-6 transition hover:border-dk-oro/60 hover:bg-white/85"
                  >
                    <span className="h-16 w-16 shrink-0 overflow-hidden rounded-full bg-dk-arena">
                      <Image
                        src={portraitFor(otro)}
                        alt=""
                        width={160}
                        height={160}
                        className="h-full w-full object-cover object-top"
                      />
                    </span>
                    <span>
                      <b className="block font-serif text-[20px] font-normal text-dk-cafe">
                        {otro.name}
                      </b>
                      <small className="text-[10px] uppercase tracking-[.18em] text-dk-humo">
                        {otro.specialty}
                      </small>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <SiteFooter />
    </DkToastProvider>
  );
}
