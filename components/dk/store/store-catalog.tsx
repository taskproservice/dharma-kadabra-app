/**
 * Catálogo de la tienda · Dharma Kadabra 2027
 *
 * Consume `GET /api/store/products?category=…` por categoría (el endpoint es
 * público y devuelve SOLO piezas publicadas y visibles). Replica el lenguaje
 * visual del prototipo: tarjetas marfil sobre crema con borde dorado fino,
 * precio en serif y un chip de plantilla por categoría (`oro`/`papiro`/`fuego`).
 *
 * Estados cubiertos: carga, error con reintento, categoría vacía y
 * mantenimiento (503 MAINTENANCE).
 */

"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { useStoreProducts, useStoreTemplates } from "@/lib/api-hooks";
import { useCartStore } from "@/stores/cart";
import {
  DEFAULT_CATEGORY_TEMPLATES,
  STORE_CATEGORIES,
  type StoreCategory,
  type StoreProduct,
  type StoreTemplate,
} from "@/types/api";
import { DkButton, DkPill, cx } from "@/components/dk/ui";
import { ErrorState, ProductGridSkeleton } from "@/components/dk/states";
import { sampleProductsFor } from "@/components/dk/store/sample-products";

/** Acento visual por plantilla (solo color del chip y del precio). */
const TEMPLATE_ACCENT: Record<StoreTemplate, { chip: string; price: string; label: string }> = {
  oro: { chip: "bg-dk-cafe text-dk-oro", price: "text-dk-oro-tinta", label: "Oro clásico" },
  papiro: { chip: "bg-dk-arena text-dk-oro-tinta", price: "text-dk-cafe", label: "Papiro" },
  fuego: { chip: "bg-[#1A0F0B] text-[#D96538]", price: "text-[#B4542B]", label: "Fuego ritual" },
};

export function StoreCatalog({ initialCategory = "Pulseras" }: { initialCategory?: StoreCategory }) {
  const [category, setCategory] = useState<StoreCategory>(initialCategory);
  const [query, setQuery] = useState("");

  const { data, error, loading, refetch } = useStoreProducts(category);
  const { styles } = useStoreTemplates();

  const template = styles[category] ?? DEFAULT_CATEGORY_TEMPLATES[category];
  const accent = TEMPLATE_ACCENT[template];

  const isMaintenance = error?.code === "MAINTENANCE";
  // Sin base de datos (o si el catálogo real está vacío) se enseña la muestra.
  // Modo muestra SOLO si el servidor confirma que no hay base de datos. Un
  // error de conexión (contraseña mala, Supabase pausado) NO debe parecer
  // "aún no conectado": eso escondería el problema y dejaría la tienda
  // enseñando piezas de ejemplo como si fuera el catálogo.
  const demoMode = error?.code === "DB_UNCONFIGURED";

  const source = useMemo<StoreProduct[]>(() => {
    if (demoMode) return sampleProductsFor(category);
    return data?.products ?? [];
  }, [demoMode, category, data]);

  const products = useMemo(() => {
    const list = source;
    const term = query.trim().toLowerCase();
    if (!term) return list;
    return list.filter(
      (product) =>
        product.name.toLowerCase().includes(term) ||
        product.description.toLowerCase().includes(term) ||
        product.sku.toLowerCase().includes(term),
    );
  }, [source, query]);

  const total = demoMode ? source.length : data?.total ?? 0;

  return (
    <section id="coleccion" className="scroll-mt-24 bg-dk-crema">
      <div className="mx-auto w-full max-w-[1240px] px-[clamp(20px,6vw,104px)] py-[clamp(56px,8vw,110px)]">
        {/* Cabecera de la colección */}
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="mb-[18px] flex items-center gap-[14px] text-[11px] font-semibold uppercase tracking-[.28em] text-dk-oro-tinta">
              <span aria-hidden="true" className="h-px w-[34px] shrink-0 bg-dk-oro" />
              La colección
            </p>
            <h2 className="font-serif text-[clamp(2.125rem,4.6vw,4.25rem)] font-normal leading-[1.08] text-dk-cafe">
              Piezas con<em className="italic text-dk-oro-tinta"> intención.</em>
            </h2>
          </div>

          <label className="flex w-full max-w-[320px] items-center gap-3 rounded-full border border-dk-linea bg-white/60 px-5 py-3">
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="h-4 w-4 shrink-0 stroke-dk-oro-tinta [fill:none] [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.5]"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m16 16 4 4" />
            </svg>
            <span className="sr-only">Buscar en la colección</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar una pieza…"
              className="w-full border-0 bg-transparent text-sm text-dk-cafe placeholder:text-dk-humo/60 focus:outline-none"
            />
          </label>
        </div>

        {/* Filtros por categoría */}
        <div className="mb-4 flex flex-wrap items-center gap-2" role="group" aria-label="Filtrar por categoría">
          {STORE_CATEGORIES.map((item) => (
            <DkPill
              key={item}
              active={item === category}
              onClick={() => {
                setCategory(item);
                setQuery("");
              }}
            >
              {item}
            </DkPill>
          ))}
          <span className="ml-auto hidden items-center gap-2 text-[10px] uppercase tracking-[.2em] text-dk-humo sm:flex">
            <span aria-hidden="true" className={cx("h-2 w-2 rounded-full", accent.chip)} />
            Plantilla {accent.label}
          </span>
        </div>

        {total > 0 ? (
          <p className="mb-8 text-[11px] uppercase tracking-[.18em] text-dk-humo">
            {total} {total === 1 ? "pieza disponible" : "piezas disponibles"}
            {query ? ` · ${products.length} coincidencias` : ""}
          </p>
        ) : (
          <div className="mb-8" />
        )}

        {/* Estados */}
        {isMaintenance ? (
          <div className="rounded-[28px] border border-dk-linea bg-white/60 px-6 py-14 text-center">
            <p className="font-serif text-2xl text-dk-cafe">La tienda está en mantenimiento</p>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-dk-humo">
              Estamos ajustando detalles para cuidar tu experiencia. Vuelve en unos minutos o
              escríbenos por WhatsApp y te atendemos con gusto.
            </p>
          </div>
        ) : loading ? (
          <ProductGridSkeleton count={8} />
        ) : error && !demoMode ? (
          <ErrorState message={error.error} code={error.code} onRetry={refetch} />
        ) : products.length === 0 ? (
          <div className="rounded-[28px] border border-dk-linea bg-white/60 px-6 py-14 text-center">
            <p className="font-serif text-2xl text-dk-cafe">
              {query ? "Sin coincidencias" : "Aún no hay piezas publicadas"}
            </p>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-dk-humo">
              {query
                ? `No encontramos nada para «${query}» en ${category}. Prueba con otra palabra o categoría.`
                : `La colección de ${category} está en preparación. Mientras tanto, explora las demás categorías.`}
            </p>
          </div>
        ) : (
          <>
          {demoMode ? (
            <div
              role="note"
              className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-dk-oro bg-dk-oro/10 px-4 py-3 text-[12px] leading-relaxed text-dk-oro-tinta"
            >
              <span className="font-semibold uppercase tracking-[.16em]">Vista de muestra</span>
              <span className="text-dk-humo">
                La tienda aún no está conectada a inventario. Estas piezas son de ejemplo y no se
                pueden comprar.
              </span>
            </div>
          ) : null}
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => (
              <li key={product.id}>
                <ProductCard product={product} template={template} demo={demoMode} />
              </li>
            ))}
          </ul>
          </>
        )}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Tarjeta de producto                                                       */
/* -------------------------------------------------------------------------- */

/** Precio con formato Mexicano: `$1,600 MXN`. */
function formatPrice(amount: number, currency: string) {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

function ProductCard({
  product,
  template,
  demo = false,
}: {
  product: StoreProduct;
  template: StoreTemplate;
  demo?: boolean;
}) {
  const accent = TEMPLATE_ACCENT[template];
  const add = useCartStore((state) => state.add);
  const openCart = useCartStore((state) => state.openCart);
  const soldOut = product.availability === "out_of_stock";

  return (
    <article
      className={cx(
        "group flex h-full flex-col overflow-hidden rounded-[22px] border bg-white/70 transition duration-300",
        "hover:-translate-y-1 hover:shadow-[0_30px_50px_-34px_rgba(75,50,22,.55)]",
        "border-dk-linea",
      )}
    >
      <div className="relative aspect-square overflow-hidden bg-dk-arena">
        {product.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition duration-700 group-hover:scale-105"
          />
        ) : (
          <span className="grid h-full place-items-center font-serif text-4xl text-dk-oro/50" aria-hidden="true">
            ◈
          </span>
        )}

        <span
          className={cx(
            "absolute left-3 top-3 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[.18em]",
            accent.chip,
          )}
        >
          {product.category}
        </span>

        {soldOut ? (
          <span className="absolute inset-0 grid place-items-center bg-dk-crema/75">
            <span className="rounded-full border border-dk-oro-tinta px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[.22em] text-dk-oro-tinta">
              Agotado
            </span>
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-[10px] uppercase tracking-[.2em] text-dk-humo/70">SKU {product.sku}</p>
        <h3 className="mt-1 font-serif text-[19px] leading-snug text-dk-cafe">{product.name}</h3>
        <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-dk-humo">{product.description}</p>

        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <p className={cx("font-serif text-xl leading-none", accent.price)}>
            {formatPrice(product.price, product.currency)}
          </p>

          <DkButton
            variant={soldOut ? "ghost" : "gold"}
            disabled={soldOut || demo}
            aria-label={soldOut ? `${product.name} agotado` : `Añadir ${product.name} al carrito`}
            className="min-h-[38px] px-4 text-[10px] tracking-[.18em]"
            onClick={() => {
              if (soldOut || demo) return;
              add({
                id: product.id,
                name: product.name,
                category: product.category,
                price: product.price,
                currency: product.currency,
                description: product.description,
                imageUrl: product.imageUrl,
                emoji: "◈",
              });
              openCart();
            }}
          >
            {soldOut ? "Agotado" : demo ? "Muestra" : "Añadir"}
          </DkButton>
        </div>
      </div>
    </article>
  );
}
