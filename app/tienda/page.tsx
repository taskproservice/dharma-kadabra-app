/**
 * Tienda · Dharma Kadabra 2027
 *
 * Rediseño maestro (`docs/STORE_2027_MASTER.md`) sobre el catálogo REAL:
 * `getStorefrontCatalog()` lee de Prisma las piezas publicadas y visibles y, si
 * la base de datos falla, devuelve el respaldo con un error normalizado para
 * que la tienda nunca se caiga.
 *
 * El carrito es el del sitio (`stores/cart.ts` + `DkCartDrawer`), que cierra el
 * pedido por WhatsApp con el número comercial (`NEXT_PUBLIC_STORE_WHATSAPP`).
 * No hay un segundo carrito aquí: el contador de la cabecera, el cajón y la
 * compra siempre hablan del mismo estado.
 */

import type { Metadata } from "next";
import { SiteFooter } from "@/components/dk/site-footer";
import { SiteHeader } from "@/components/dk/site-header";
import { DkToastProvider } from "@/components/dk/ui";
import { TiendaReal } from "@/components/store/tienda-real";
import type { EscenaId } from "@/components/store/escenas";
import { isMaintenanceMode } from "@/lib/maintenance";
import { getStorefrontCatalog, recordStoreVisit } from "@/modules/holistic-store/data";
import "../fase3.css";
// Rediseño 2027: hero ritual, rejilla editorial y tarjetas. Paleta cerrada.
import "../tienda-2027.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "La Tienda Holística · Dharma Kadabra",
  description:
    "Pulseras, cadenas, runas y piedras elegidas con intención. Piezas auténticas para tu bienestar y equilibrio.",
  alternates: { canonical: "/tienda" },
};

export default async function TiendaPage() {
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
            {/* Los tres compromisos que ya tenía la tienda se conservan: son
                texto de la casa, no adornos del prototipo. */}
            <section className="border-t border-dk-linea bg-dk-crema">
              <div className="mx-auto grid w-full max-w-[1240px] gap-6 px-[clamp(20px,6vw,104px)] py-[clamp(48px,7vw,90px)] sm:grid-cols-3">
                {[
                  { title: "Hecho a mano", text: "Cada pieza se arma en el taller, una por una." },
                  { title: "Materiales nobles", text: "Piedras naturales y metales elegidos con cuidado." },
                  { title: "Envío con intención", text: "Empaque ritual y guía de cuidado en cada pedido." },
                ].map((item) => (
                  <div key={item.title}>
                    <h2 className="font-serif text-[22px] text-dk-oro-tinta">{item.title}</h2>
                    <p className="mt-1 text-[13px] leading-relaxed text-dk-humo">{item.text}</p>
                  </div>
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
  const { products, error, isFallback } = await getStorefrontCatalog();

  // El aviso es honesto y breve: no disfrazamos un respaldo de catálogo real,
  // pero tampoco dejamos la tienda vacía si la base de datos no responde.
  const aviso = error
    ? "Estamos actualizando el catálogo; algunas piezas pueden no estar disponibles."
    : isFallback
      ? "Catálogo de muestra mientras conectamos el inventario."
      : undefined;

  return <TiendaReal productos={products} aviso={aviso} videos={videos} />;
}
