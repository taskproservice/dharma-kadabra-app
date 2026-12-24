/**
 * Landing de lectura · hoy solo `/lecturas/akashicos`.
 *
 * `/lecturas/runas` tiene su propia página (`app/lecturas/runas`), que gana a
 * esta ruta dinámica; aquí se conserva como «la otra lectura» del cierre.
 *
 * Diseño del prototipo de la Fase 2, alimentado
 * con la fuente de verdad del sitio: `lib/data/services.ts`. Los slugs públicos
 * son los que pide el documento maestro (`/lecturas/akashicos`,
 * `/lecturas/runas`) y el `id` real se usa para reservar en `/agenda`.
 *
 * La experiencia larga que ya existía en el sitio (`/registros-akashicos` y
 * `/servicios/runas`) se conserva y se enlaza desde aquí: nada queda huérfano.
 */

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/dk/site-header";
import { SiteFooter } from "@/components/dk/site-footer";
import { DkToastProvider } from "@/components/dk/ui";
import { PrepararIntencion } from "@/components/lecturas/juegos";
import { formatSessionPrice, services } from "@/lib/data/services";
import { pageMetadata } from "@/lib/seo";

// Sin prerender estático: esta landing es el destino del enlace «REGISTROS
// AKÁSHICOS» de la cabecera y de las tarjetas de Home. Como SSG
// (`generateStaticParams`) se servía desde la caché CDN de Vercel
// (`X-Vercel-Cache: PRERENDER`, `s-maxage=31536000`) y el router del cliente
// la reutilizaba hasta 30 s, mostrando la versión anterior tras cada deploy.
// `force-dynamic` la renderiza por solicitud (`Cache-Control: no-store`),
// igual que `/registros-akashicos`. El contenido es local (sin fetch), así
// que el costo por solicitud es despreciable y LCP/CLS no cambian.
// `generateStaticParams` se retiró a propósito: mientras exista, Next marca
// la ruta como SSG (●) y el `force-dynamic` no evita el prerender. Hoy el
// único slug de esta ruta es `akashicos` (`/lecturas/runas` tiene su propia
// página) y los slugs desconocidos siguen respondiendo 404 con `notFound()`.
export const dynamic = "force-dynamic";

type Slug = "akashicos" | "runas";

/** Ruta pública → servicio del sitio + página larga equivalente. */
const LECTURAS: Record<Slug, { serviceId: string; detalle: string; detalleLabel: string }> = {
  akashicos: {
    serviceId: "registros-akashicos",
    detalle: "/registros-akashicos",
    detalleLabel: "Conoce el método completo",
  },
  runas: {
    serviceId: "lectura-de-runas",
    detalle: "/servicios/runas",
    detalleLabel: "Explora las veinticinco runas",
  },
};

const ORDEN: Slug[] = ["akashicos", "runas"];

function lecturaDe(slug: string) {
  const meta = LECTURAS[slug as Slug];
  const service = meta && services.find((s) => s.id === meta.serviceId);
  return meta && service ? { meta, service } : null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = lecturaDe(slug);
  if (!data) return {};
  return pageMetadata({
    title: `${data.service.name} · Dharma Kadabra`,
    description: data.service.description.slice(0, 155),
    path: `/lecturas/${slug}`,
    image: slug.includes("runas") ? "runas" : slug.includes("akashicos") ? "akashicos" : "lecturas",
  });
}

export default async function LecturaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = lecturaDe(slug);
  if (!data) notFound();

  const { meta, service } = data;
  const otraSlug = ORDEN.find((s) => s !== slug)!;
  const otra = lecturaDe(otraSlug)!;

  return (
    <DkToastProvider>
      <SiteHeader />
      <main className="min-h-svh bg-dk-crema text-dk-cafe">
        {/* Portada + juego sobre la superficie clara de la Fase 3. */}
        <section className="dk-claro relative overflow-hidden px-[clamp(20px,6vw,104px)] pb-[clamp(56px,7vw,96px)] pt-[clamp(124px,13vw,180px)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_80%_0%,rgba(197,155,95,.16),transparent_70%)]"
          />
          <div className="relative mx-auto grid w-full max-w-[1180px] items-center gap-[clamp(34px,6vw,80px)] lg:grid-cols-[1.05fr_.95fr]">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[.28em] text-dk-oro-tinta">
                Lectura · {service.duration}
              </p>
              <h1 className="mt-3 font-serif text-[clamp(34px,5vw,62px)] leading-[1.06] text-dk-cafe">
                {service.name}
              </h1>
              <p className="mt-3 font-serif text-[clamp(19px,2.4vw,25px)] italic text-dk-oro-tinta">
                {service.essence}.
              </p>
              <p className="mt-5 max-w-[54ch] text-[15px] leading-[1.78] text-dk-humo">
                {service.description}
              </p>

              <p className="mt-6 font-serif text-[22px] text-dk-cafe">
                {formatSessionPrice(service.price)}
                <span className="ml-2 text-[12px] uppercase tracking-[.18em] text-dk-humo">
                  · {service.duration}
                </span>
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href={`/agenda?servicio=${service.id}`}
                  className="inline-flex min-h-[48px] items-center rounded-full bg-dk-oro px-7 text-[11px] font-semibold uppercase tracking-[.22em] text-dk-cafe transition hover:brightness-105"
                >
                  Reserva tu sesión
                </Link>
                <Link
                  href={meta.detalle}
                  // Sin prefetch: `meta.detalle` es `/registros-akashicos`; el
                  // router debe pedirla al servidor, no servirla de su caché.
                  prefetch={false}
                  className="inline-flex min-h-[48px] items-center rounded-full border border-dk-oro/45 bg-white/70 px-6 text-[11px] font-semibold uppercase tracking-[.2em] text-dk-oro-tinta transition hover:bg-white"
                >
                  {meta.detalleLabel} →
                </Link>
              </div>
            </div>

            <div className="border-t border-dk-linea pt-9 lg:border-l lg:border-t-0 lg:pl-[clamp(24px,4vw,56px)] lg:pt-0">
              <h2 className="mb-6 text-center font-serif text-[clamp(22px,2.6vw,30px)] text-dk-cafe">
                Prepara tu pregunta
              </h2>
              <PrepararIntencion />
            </div>
          </div>
        </section>

        {/* Otra lectura: sin inventar quién la imparte, solo el enlace. */}
        <section className="px-[clamp(20px,6vw,104px)] py-[clamp(48px,6vw,84px)]">
          <div className="mx-auto flex w-full max-w-[1180px] flex-col items-start justify-between gap-5 rounded-[28px] border border-dk-linea bg-white/60 px-[clamp(22px,4vw,44px)] py-8 sm:flex-row sm:items-center">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[.24em] text-dk-humo">
                También puede acompañarte
              </p>
              <p className="mt-1 font-serif text-[clamp(20px,2.4vw,27px)] text-dk-cafe">
                {otra.service.name}
              </p>
              <p className="mt-1 text-[13px] text-dk-humo">
                {otra.service.essence} · {otra.service.duration}
              </p>
            </div>
            <Link
              href={`/lecturas/${otraSlug}`}
              // Sin prefetch: desde Runas este enlace lleva a `/lecturas/akashicos`.
              prefetch={false}
              className="inline-flex min-h-[46px] items-center rounded-full border border-dk-oro/50 px-6 text-[11px] font-semibold uppercase tracking-[.2em] text-dk-oro-tinta transition hover:bg-dk-oro/12"
            >
              Ver esta lectura →
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </DkToastProvider>
  );
}
