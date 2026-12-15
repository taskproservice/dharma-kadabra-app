/**
 * Ficha de producto · Dharma Kadabra 2027
 *
 * Fase 2 del documento (`docs/STORE_REDESIGN_2027.md`): la pieza se cuenta por
 * módulos —vitrina + compra, historia, materiales, cuidado y envío— y la
 * destacada suma el pedestal de la fase 3.
 *
 * La URL usa el **SKU** (`/tienda/pul-001`) porque el esquema de Prisma no
 * tiene columna `slug` y no se toca: el SKU ya es único, estable y es el
 * identificador que Meta Commerce Manager sincroniza.
 *
 * Todo el texto de la ficha sale de la base (nombre, descripción, precio,
 * disponibilidad, categoría). Los módulos editoriales usan copy de la casa y
 * no prometen propiedades médicas ni energéticas.
 */

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/dk/site-footer";
import { SiteHeader } from "@/components/dk/site-header";
import { DkToastProvider } from "@/components/dk/ui";
import { FichaPieza } from "@/components/store/ficha-pieza";
import { Relacionadas } from "@/components/store/relacionadas";
import {
  getStorefrontCatalog,
  getStorefrontProduct,
  recordProductView,
} from "@/modules/holistic-store/data";
import type { StoreCategory } from "@/modules/holistic-store/types";
import "../../fase3.css";
import "../../tienda-2027.css";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }> };

/** La pieza con pedestal: el SKU que el dueño indique o la más reciente. */
function esDestacada(sku: string, primeroDelCatalogo?: string) {
  const configurada = (process.env.NEXT_PUBLIC_STORE_FEATURED_SKU ?? "").trim().toLowerCase();
  if (configurada) return configurada === sku.toLowerCase();
  return Boolean(primeroDelCatalogo) && primeroDelCatalogo === sku;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const { product, error } = await getStorefrontProduct(slug);

  if (!product) {
    return {
      title: error ? "La tienda no está disponible · Dharma Kadabra" : "Pieza no encontrada · Dharma Kadabra",
      robots: { index: false },
    };
  }

  const descripcion = product.description.replace(/\s+/g, " ").trim().slice(0, 155);

  return {
    title: `${product.name} · Dharma Kadabra`,
    description: descripcion || `${product.name}, pieza de ${product.category.toLowerCase()} hecha a mano.`,
    alternates: { canonical: `/tienda/${product.sku.toLowerCase()}` },
    openGraph: {
      title: `${product.name} · Dharma Kadabra`,
      description: descripcion,
      type: "website",
      images: product.imageUrl ? [{ url: product.imageUrl, alt: product.name }] : undefined,
    },
  };
}

/** Copy de la casa por categoría. Sin propiedades curativas ni promesas. */
const MATERIALES: Record<StoreCategory, string> = {
  Pulseras:
    "Piedras naturales ensartadas a mano y metales elegidos por su peso y su color. Cada combinación se arma en el taller, así que ninguna pulsera sale idéntica a otra.",
  Cadenas:
    "Cadena y dije se eligen por separado para que la pieza caiga bien y dure. Los metales se pulen a mano antes de armar cada unidad.",
  Runas:
    "Runas grabadas y terminadas una por una. El trazo se revisa a mano para que la lectura sea clara y el borde quede suave al tacto.",
  Piedras:
    "Piedra natural sin teñir: el color, las vetas y el tamaño varían de una pieza a otra. Esa diferencia es parte del material, no un defecto.",
};

const CUIDADO = [
  "Guarda la pieza en su bolsa de tela, lejos del sol directo.",
  "Evita perfume, cloro y agua de mar sobre los metales y los hilos.",
  "Limpia con un paño suave y seco; nunca con abrasivos.",
];

export default async function FichaProductoPage({ params }: PageProps) {
  const { slug } = await params;

  const [{ product, error }, catalogo] = await Promise.all([
    getStorefrontProduct(slug),
    getStorefrontCatalog(),
  ]);

  if (!product && error) {
    return (
      <DkToastProvider>
        <SiteHeader />
        <main className="store min-h-svh bg-dk-crema text-dk-cafe">
          <section className="store-ficha">
            <p className="store-notice" role="status">
              {error.message}
            </p>
            <p className="mt-6">
              <Link href="/tienda" className="store-migas">
                Volver a la tienda
              </Link>
            </p>
          </section>
        </main>
        <SiteFooter />
      </DkToastProvider>
    );
  }

  if (!product) notFound();

  // Analítica de Marketing: registra la vista sin poder romper la ficha.
  await recordProductView(product.id).catch(() => false);

  const otros = catalogo.products.filter((p) => p.id !== product.id);
  const relacionadas = [
    ...otros.filter((p) => p.category === product.category),
    ...otros.filter((p) => p.category !== product.category),
  ].slice(0, 6);

  const destacada = esDestacada(product.sku, catalogo.products[0]?.sku);
  const agotada = product.availability === "out_of_stock";
  const parrafos = product.description
    .split(/\n{2,}|\r\n\r\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  // Datos estructurados para buscadores: precio y disponibilidad reales, sin
  // inventar reseñas ni calificaciones.
  const base = (process.env.NEXT_PUBLIC_APP_URL ?? "").trim().replace(/\/$/, "");
  const absoluta = (ruta: string) => (ruta && base ? `${base}${ruta}` : ruta || undefined);
  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.sku,
    description: product.description,
    image: absoluta(product.imageUrl),
    category: product.category,
    offers: {
      "@type": "Offer",
      price: product.price,
      priceCurrency: product.currency,
      availability: agotada ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
      url: absoluta(`/tienda/${product.sku.toLowerCase()}`),
    },
  }).replace(/</g, "\\u003c");

  return (
    <DkToastProvider>
      <SiteHeader />
      <main className="store min-h-svh bg-dk-crema text-dk-cafe">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
        <div className="store-ficha">
          <nav className="store-migas" aria-label="Ruta de navegación">
            <Link href="/tienda">Tienda</Link>
            <span aria-hidden="true">/</span>
            <span>{product.category}</span>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{product.name}</span>
          </nav>

          <FichaPieza producto={product} destacada={destacada} />

          {/* Scroll-telling: en desktop el índice queda fijo y los módulos pasan. */}
          <section className="store-story" aria-labelledby="historia-titulo">
            <div className="store-story__indice">
              <p className="store-heading__eyebrow">La pieza</p>
              <h2 className="store-heading__title" id="historia-titulo">
                Su historia, sus materiales
              </h2>
              <div className="relative mt-6 aspect-[4/3] overflow-hidden rounded-[2px] bg-dk-arena">
                <Image
                  src="/images/dk/taller.webp"
                  alt="Manos trabajando piezas de joyería y sus materiales en el taller"
                  fill
                  sizes="(min-width: 1024px) 38vw, 100vw"
                  className="object-cover"
                />
              </div>
              <p className="store-heading__copy">
                Lo que se puede contar con certeza: cómo se hace, de qué está hecha y cómo se
                cuida.
              </p>
            </div>

            <div className="store-story__modulos">
              <article className="store-story__modulo">
                <p className="store-story__numero" aria-hidden="true">
                  01
                </p>
                <h3 className="store-story__titulo">La intención</h3>
                {parrafos.length > 0 ? (
                  parrafos.map((texto, i) => (
                    <p key={i} className="store-story__texto">
                      {texto}
                    </p>
                  ))
                ) : (
                  <p className="store-story__texto">
                    Una pieza de {product.category.toLowerCase()} elegida por su material y su
                    proporción, pensada para acompañar el ritual de todos los días.
                  </p>
                )}
              </article>

              <article className="store-story__modulo">
                <p className="store-story__numero" aria-hidden="true">
                  02
                </p>
                <h3 className="store-story__titulo">Materiales y taller</h3>
                <p className="store-story__texto">{MATERIALES[product.category]}</p>
              </article>

              <article className="store-story__modulo">
                <p className="store-story__numero" aria-hidden="true">
                  03
                </p>
                <h3 className="store-story__titulo">Cuidado</h3>
                <ul className="store-story__lista">
                  {CUIDADO.map((linea) => (
                    <li key={linea}>{linea}</li>
                  ))}
                </ul>
              </article>

              <article className="store-story__modulo">
                <p className="store-story__numero" aria-hidden="true">
                  04
                </p>
                <h3 className="store-story__titulo">Envío y empaque</h3>
                <p className="store-story__texto">
                  Cada pieza viaja protegida y con su guía de cuidado. Coordinamos el envío a todo
                  México por WhatsApp al cerrar el pedido, junto con la forma de pago que prefieras.
                </p>
                <div className="store-story__enlaces">
                  <Link href="/politica-de-envios">Política de envíos</Link>
                  <Link href="/terminos-y-condiciones">Términos y condiciones</Link>
                </div>
              </article>
            </div>
          </section>
        </div>

        <Relacionadas productos={relacionadas} />
      </main>
      <SiteFooter />
    </DkToastProvider>
  );
}
