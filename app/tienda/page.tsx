/**
 * Tienda · Dharma Kadabra 2027
 *
 * Página del catálogo con el sistema visual del prototipo de Claude.
 * El catálogo lo sirve `GET /api/store/products` desde el cliente (el endpoint
 * es público), de modo que cambiar de categoría NO recarga la página.
 *
 * Nota de arquitectura: antes esta página hacía SSR con Prisma directo. Ahora
 * usa la MISMA API pública que consumirá cualquier frontend, lo que permite
 * validar el contrato de extremo a extremo desde el propio sitio.
 */

import type { Metadata } from "next";
import Image from "next/image";
import { SiteFooter } from "@/components/dk/site-footer";
import { PublicSiteHeader } from "@/components/dk/public-site-header";
import { DK_IMAGES } from "@/components/dk/media";
import { DkCartDrawer } from "@/components/dk/store/cart-drawer";
import { StoreCatalog } from "@/components/dk/store/store-catalog";
import {
  DkButtonLink,
  DkContainer,
  DkToastProvider,
  Kicker,
  SectionTitle,
} from "@/components/dk/ui";

export const metadata: Metadata = {
  title: "La Tienda Holística · Dharma Kadabra",
  description:
    "Pulseras, cadenas, runas y piedras elegidas con intención. Piezas auténticas para tu bienestar y equilibrio.",
};

const CATEGORY_STORY = [
  { category: "Pulseras", text: "Tejidas a mano, cargadas de intención.", image: DK_IMAGES.flor },
  { category: "Cadenas", text: "Medallas y amuletos en dorado.", image: DK_IMAGES.moneda },
  { category: "Runas", text: "Símbolos ancestrales para tu lectura.", image: DK_IMAGES.rombo },
  { category: "Piedras", text: "Cristales y guardianes minerales.", image: DK_IMAGES.ovalo },
] as const;

export default function TiendaPage() {
  return (
    <DkToastProvider>
      <PublicSiteHeader />
      <main className="overflow-x-clip bg-dk-crema text-dk-cafe">
        {/* Hero */}
        <section className="relative overflow-hidden px-[clamp(20px,6vw,104px)] pb-[clamp(40px,6vw,72px)] pt-[118px]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-32 -top-40 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(197,155,95,.28),transparent_68%)] blur-2xl"
          />
          <DkContainer className="relative grid items-center gap-10 lg:grid-cols-[1.1fr_.9fr]">
            <div>
              <Kicker>La tienda holística</Kicker>
              <SectionTitle as="h1">
                Objetos que<em className="italic text-dk-oro-tinta"> acompañan.</em>
              </SectionTitle>
              <p className="mt-5 max-w-[46ch] text-[15px] leading-[1.75] text-dk-humo">
                Cada pieza se elige por su historia, su energía y su oficio. No vendemos accesorios:
                compartimos objetos con intención, hechos a mano en nuestro taller.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <DkButtonLink href="#coleccion" variant="gold">
                  Ver la colección
                </DkButtonLink>
                <DkButtonLink href="/agenda" variant="ghost">
                  Reservar una sesión
                </DkButtonLink>
              </div>
            </div>

            <div className="relative mx-auto grid max-w-[420px] grid-cols-2 gap-3">
              {CATEGORY_STORY.map((item, index) => (
                <div
                  key={item.category}
                  className={
                    "overflow-hidden rounded-[24px] border border-dk-linea bg-white/50 " +
                    (index % 2 === 1 ? "translate-y-4" : "")
                  }
                >
                  <div className="relative aspect-square">
                    <Image
                      src={item.image}
                      alt=""
                      fill
                      sizes="200px"
                      className="object-contain p-4"
                      priority={index === 0}
                    />
                  </div>
                  <div className="px-3 pb-3">
                    <p className="text-[9px] font-semibold uppercase tracking-[.2em] text-dk-oro-tinta">
                      {item.category}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-snug text-dk-humo">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </DkContainer>
        </section>

        {/* Catálogo vivo */}
        <StoreCatalog />

        {/* Compromisos */}
        <section className="bg-dk-arena">
          <DkContainer className="grid gap-6 px-[clamp(20px,6vw,104px)] py-[clamp(48px,7vw,90px)] sm:grid-cols-3">
            {[
              { title: "Hecho a mano", text: "Cada pieza se arma en el taller, una por una." },
              { title: "Materiales nobles", text: "Piedras naturales y metales elegidos con cuidado." },
              { title: "Envío con intención", text: "Empaque ritual y guía de cuidado en cada pedido." },
            ].map((item) => (
              <div key={item.title}>
                <h3 className="font-serif text-[22px] text-dk-oro-tinta">{item.title}</h3>
                <p className="mt-1 text-[13px] leading-relaxed text-dk-humo">{item.text}</p>
              </div>
            ))}
          </DkContainer>
        </section>
      </main>
      <SiteFooter />
      <DkCartDrawer />
    </DkToastProvider>
  );
}
