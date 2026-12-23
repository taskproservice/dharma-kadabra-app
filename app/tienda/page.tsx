/**
 * Tienda · Dharma Kadabra 2027
 *
 * Rediseño maestro (`docs/STORE_2027_MASTER.md`) sobre el catálogo REAL:
 * `getStorefrontCatalog()` lee de Prisma solo las piezas publicadas, visibles
 * y con foto asignada; un fallo de base de datos no se disfraza con un catálogo
 * estático.
 *
 * El carrito es el del sitio (`stores/cart.ts` + `DkCartDrawer`), que cierra el
 * pedido por WhatsApp con el número comercial (`NEXT_PUBLIC_STORE_WHATSAPP`).
 * No hay un segundo carrito aquí: el contador de la cabecera, el cajón y la
 * compra siempre hablan del mismo estado.
 */

import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { AMedida } from "@/components/boutique/AMedida";
import { Amuletos } from "@/components/boutique/Amuletos";
import { LecturaTarot, LimpiezaEnergetica } from "@/components/boutique/LimpiezaTarot";
import { SiteFooter } from "@/components/dk/site-footer";
import { SiteHeader } from "@/components/dk/site-header";
import { DkToastProvider } from "@/components/dk/ui";
import { ClimaRespaldo, ClimaTienda } from "@/components/store/clima-tienda";
import { TiendaReal } from "@/components/store/tienda-real";
import type { EscenaId } from "@/components/store/escenas";
import runas from "@/data/runas.json";
import { ACOMPANANTES_RUNAS } from "@/lib/data/acompanantes-runas";
import { isMaintenanceMode } from "@/lib/maintenance";
import { ACOMPANANTE_CUALQUIERA, RUNA_ELIGE_POR_MI, leerAcompanante, leerRuna } from "@/lib/runas-pedido";
import { getStorefrontCatalog, recordStoreVisit } from "@/modules/holistic-store/data";
import "../fase3.css";
// Rediseño 2027: hero ritual, rejilla editorial y tarjetas. Paleta cerrada.
import "../tienda-2027.css";
import { pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
  title: "La Tienda Holística · Dharma Kadabra",
  description:
    "Pulseras, cadenas, runas y piedras elegidas con intención. Piezas auténticas para tu bienestar y equilibrio.",
  path: "/tienda",
  image: "tienda",
});

export default async function TiendaPage({
  searchParams,
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  // `/lecturas/runas` enlaza con `?runa=<id>&acompanante=<slug>#personalizado`:
  // el configurador se abre con ambos elegidos. Sin parámetros válidos no cambia.
  const params = searchParams ? await searchParams : {};
  const runa = leerRuna(params.runa, runas);
  const acompanante = leerAcompanante(params.acompanante, ACOMPANANTES_RUNAS);
  const pedidoRuna =
    runa || acompanante
      ? {
          runa: runa ?? RUNA_ELIGE_POR_MI,
          acompanante: acompanante ?? ACOMPANANTE_CUALQUIERA,
          runas,
          acompanantes: ACOMPANANTES_RUNAS,
        }
      : undefined;

  // Analítica de Marketing: registra la visita sin poder romper la página.
  await recordStoreVisit("/tienda").catch(() => false);

  const mantenimiento = await isMaintenanceMode().catch(() => false);

  // Clips opcionales del hero, uno por escena. Sin variables, cada escena usa
  // su foto real; con ellas, el video sustituye a la foto sin tocar el código.
  const videos: Partial<Record<EscenaId, string>> = {
    runas: process.env.NEXT_PUBLIC_STORE_HERO_VIDEO_RUNAS?.trim() || undefined,
    pulseras: process.env.NEXT_PUBLIC_STORE_HERO_VIDEO_PULSERAS?.trim() || undefined,
    collares: process.env.NEXT_PUBLIC_STORE_HERO_VIDEO_COLLARES?.trim() || undefined,
    tarot: process.env.NEXT_PUBLIC_STORE_HERO_VIDEO_TAROT?.trim() || undefined,
    limpieza: process.env.NEXT_PUBLIC_STORE_HERO_VIDEO_LIMPIEZA?.trim() || undefined,
  };

  return (
    <DkToastProvider>
      <SiteHeader />
      <main className="store min-h-svh bg-dk-crema text-dk-cafe">
        {mantenimiento ? (
          <section className="dk mx-auto max-w-[720px] px-[clamp(20px,6vw,104px)] pb-24 pt-[160px] text-center">
            <h1 className="font-serif text-[clamp(30px,4vw,48px)]">La tienda está en mantenimiento</h1>
            <p className="mt-4 text-[15px] leading-relaxed text-dk-humo">
              Estamos acomodando las piezas. Vuelve en unos minutos o escríbenos por WhatsApp si
              necesitas algo en concreto.
            </p>
          </section>
        ) : (
          <>
            <Tienda videos={videos} />

            <Suspense fallback={<ClimaRespaldo />}>
              <ClimaTienda />
            </Suspense>

            {/* Umbral: el respiro antes de las runas. La sección de Runas vive
                en `/servicios/runas` y no se toca: aquí solo se invita a ella. */}
            <section className="umbral" aria-labelledby="umbral-titulo">
              <span className="umbral__hilo" aria-hidden="true" />
              <p className="umbral__frase" id="umbral-titulo">
                Antes de elegir, escucha.
              </p>
              <a className="umbral__enlace" href="/servicios/runas">
                Consultar las runas
              </a>
            </section>
            <AMedida
              key={pedidoRuna ? `${pedidoRuna.runa}|${pedidoRuna.acompanante}` : "base"}
              pedidoRuna={pedidoRuna}
              runasHref="/servicios/runas"
              whatsapp={process.env.NEXT_PUBLIC_STORE_WHATSAPP?.trim()}
            />
            <Amuletos whatsapp={process.env.NEXT_PUBLIC_STORE_WHATSAPP?.trim()} />
            <LimpiezaEnergetica whatsapp={process.env.NEXT_PUBLIC_STORE_WHATSAPP?.trim()} />
            <LecturaTarot />
            {/* Los tres compromisos que ya tenía la tienda se conservan: son
                texto de la casa, no adornos del prototipo. */}
            <section className="border-t border-dk-linea bg-dk-crema">
              <div className="mx-auto grid w-full max-w-[1240px] gap-6 px-[clamp(20px,6vw,104px)] py-[clamp(48px,7vw,90px)] sm:grid-cols-3">
                {[
                  {
                    title: "Hecho a mano",
                    text: "Cada pieza se arma en el taller, una por una.",
                    image: "/images/dk/taller.webp",
                    alt: "Manos trabajando piezas de joyería en el taller",
                  },
                  {
                    title: "Materiales nobles",
                    text: "Piedras naturales y metales elegidos con cuidado.",
                    image: "/images/dk/bosque.webp",
                    alt: "Bosque iluminado por luz natural, inspiración para elegir materiales nobles",
                  },
                  {
                    title: "Envío con intención",
                    text: "Empaque cuidado y guía de cuidado en cada pedido.",
                    image: "/images/dk/calma.webp",
                    alt: "Espacio de calma con luz suave y elementos naturales",
                  },
                ].map((item) => (
                  <article key={item.title} className="overflow-hidden rounded-2xl border border-dk-linea bg-white/70">
                    <div className="relative aspect-[4/3] overflow-hidden bg-dk-arena">
                      <Image src={item.image} alt={item.alt} fill sizes="(min-width: 640px) 30vw, 100vw" className="object-cover" />
                    </div>
                    <div className="p-5">
                      <h2 className="font-serif text-[22px] text-dk-oro-tinta">{item.title}</h2>
                      <p className="mt-1 text-[13px] leading-relaxed text-dk-humo">{item.text}</p>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </>
        )}
      </main>
      <SiteFooter />
    </DkToastProvider>
  );
}

async function Tienda({ videos }: { videos?: Partial<Record<EscenaId, string>> }) {
  const { products, error } = await getStorefrontCatalog();

  // Si falla Prisma se muestra el estado real; nunca se sustituye por fotos o
  // piezas estáticas que puedan confundirse con el inventario publicado.
  const aviso = error?.message;

  return <TiendaReal productos={products} aviso={aviso} videos={videos} />;
}
