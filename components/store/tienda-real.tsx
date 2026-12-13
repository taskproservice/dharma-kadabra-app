"use client";

/**
 * Catálogo de la tienda · Dharma Kadabra 2027
 *
 * Estructura del documento del Ingeniero (`docs/STORE_REDESIGN_2027.md`):
 *
 *   StoreCatalog
 *   ├── StoreToolbar      filtros, búsqueda con debounce, orden, bolsa
 *   ├── FeaturedRail      selección horizontal con scroll-snap + flechas
 *   └── AllProductsGrid   «Ver todas las piezas»
 *
 * Lo que NO cambia respecto a la tienda anterior: los productos vienen del
 * servidor (`getStorefrontCatalog()`), el carrito es el mismo de todo el sitio
 * (`stores/cart.ts`) y la compra sigue cerrándose por WhatsApp en el
 * `DkCartDrawer`. Aquí no hay precios ni stock inventados: la tarjeta lee
 * `availability` y `price` del catálogo tal como llegan.
 *
 * Decisiones de interacción:
 *  · Agregar NO abre el cajón; confirma en el botón y ofrece «Ver bolsa» en un
 *    aviso `aria-live`. Abrir el panel solo cuando se pide respeta el
 *    descubrimiento y el documento lo exige explícitamente.
 *  · El rail nunca secuestra el scroll de la página: es horizontal, con
 *    `scroll-snap`, flechas accesibles y un botón real para ver toda la grilla.
 */

import { useEffect, useMemo, useRef, useState } from "react";
import { PiezaCard } from "@/components/store/pieza-card";
import { STORE_CATEGORIES, type StoreProduct } from "@/modules/holistic-store/types";
import { useCartStore } from "@/stores/cart";
import { CHAKRAS } from "@/lib/chakras";
import { DkButton } from "@/components/dk/ui";

type ProductoConChakra = StoreProduct & { chakra?: string };

type Orden = "destacados" | "precio-asc" | "precio-desc" | "nombre";

const ORDENES: Array<{ id: Orden; label: string }> = [
  { id: "destacados", label: "Selección de la casa" },
  { id: "precio-asc", label: "Precio: de menor a mayor" },
  { id: "precio-desc", label: "Precio: de mayor a menor" },
  { id: "nombre", label: "Nombre: A–Z" },
];

export function TiendaReal({
  productos,
  aviso,
}: {
  productos: ProductoConChakra[];
  /** Mensaje discreto cuando el catálogo viene del respaldo o hay un fallo. */
  aviso?: string;
}) {
  const [tipo, setTipo] = useState("Todo");
  const [chakra, setChakra] = useState("");
  const [busca, setBusca] = useState("");
  const [buscaAplicada, setBuscaAplicada] = useState("");
  const [orden, setOrden] = useState<Orden>("destacados");
  const [verTodas, setVerTodas] = useState(false);
  const [avisoBolsa, setAvisoBolsa] = useState<string | null>(null);

  const railRef = useRef<HTMLUListElement>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const add = useCartStore((state) => state.add);
  const openCart = useCartStore((state) => state.openCart);
  const items = useCartStore((state) => state.items);
  const total = items.reduce((suma, item) => suma + item.quantity, 0);

  // Búsqueda con debounce de 300 ms: el texto se siente inmediato, el filtrado
  // no se recalcula en cada tecla.
  useEffect(() => {
    const t = setTimeout(() => setBuscaAplicada(busca.trim().toLowerCase()), 300);
    return () => clearTimeout(t);
  }, [busca]);

  useEffect(
    () => () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    },
    [],
  );

  const hayChakras = useMemo(() => productos.some((p) => p.chakra), [productos]);

  const tipos = useMemo(() => {
    const presentes = new Set(productos.map((p) => p.category));
    return ["Todo", ...STORE_CATEGORIES.filter((c) => presentes.has(c))];
  }, [productos]);

  // Si la categoría elegida desaparece (otro catálogo), se vuelve a «Todo».
  useEffect(() => {
    if (tipo !== "Todo" && !tipos.includes(tipo as (typeof tipos)[number])) setTipo("Todo");
  }, [tipo, tipos]);

  const filtradas = useMemo(() => {
    const lista = productos.filter(
      (p) =>
        (tipo === "Todo" || p.category === tipo) &&
        (!chakra || p.chakra === chakra) &&
        (!buscaAplicada ||
          p.name.toLowerCase().includes(buscaAplicada) ||
          p.sku.toLowerCase().includes(buscaAplicada)),
    );

    if (orden === "precio-asc") return [...lista].sort((a, b) => a.price - b.price);
    if (orden === "precio-desc") return [...lista].sort((a, b) => b.price - a.price);
    if (orden === "nombre") return [...lista].sort((a, b) => a.name.localeCompare(b.name, "es"));
    return lista;
  }, [productos, tipo, chakra, buscaAplicada, orden]);

  const hayFiltro = Boolean(buscaAplicada) || tipo !== "Todo" || Boolean(chakra);

  const limpiarFiltros = () => {
    setBusca("");
    setBuscaAplicada("");
    setTipo("Todo");
    setChakra("");
  };

  const agregar = (p: StoreProduct) => {
    if (p.availability === "out_of_stock") return;
    add({
      id: p.id,
      name: p.name,
      category: p.category,
      price: p.price,
      currency: p.currency,
      description: p.description,
      imageUrl: p.imageUrl,
      emoji: "◈",
    });
    setAvisoBolsa(`«${p.name}» se añadió a tu bolsa.`);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setAvisoBolsa(null), 5000);
  };

  // Flechas del rail: avanzan exactamente una tarjeta visible.
  const moverRail = (direccion: -1 | 1) => {
    const track = railRef.current;
    if (!track) return;
    const primera = track.querySelector("li");
    const paso = (primera?.clientWidth ?? track.clientWidth * 0.8) + 20;
    track.scrollBy({ left: direccion * paso, behavior: "smooth" });
  };

  return (
    <>
      <section className="store-section store-section--tight" id="piezas" aria-labelledby="catalogo-titulo">
        <div className="store-heading">
          <p className="store-heading__eyebrow">La colección</p>
          <h2 className="store-heading__title" id="catalogo-titulo">
            Piezas para rituales cotidianos
          </h2>
          <p className="store-heading__copy">
            Cada pieza se elige por su material, su peso y su historia. Filtra por tipo o busca la
            que ya tienes en mente.
          </p>
          {aviso ? (
            <p className="store-notice" role="status">
              <span aria-hidden="true">◈</span>
              {aviso}
            </p>
          ) : null}
        </div>

        <div className="store-toolbar" role="search" aria-label="Buscar y filtrar piezas">
          <div className="store-filters" role="group" aria-label="Filtrar por tipo">
            {tipos.map((t) => (
              <button
                key={t}
                type="button"
                className="store-filter"
                aria-pressed={t === tipo}
                onClick={() => setTipo(t)}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="store-toolbar__search">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.7" />
              <path d="m16 16 4.5 4.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              placeholder="Buscar una pieza…"
              aria-label="Buscar una pieza por nombre o SKU"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </div>

          <select
            className="store-sort"
            aria-label="Ordenar piezas"
            value={orden}
            onChange={(e) => setOrden(e.target.value as Orden)}
          >
            {ORDENES.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>

          <button type="button" className="store-bag" onClick={openCart}>
            Bolsa <span>({total})</span>
          </button>
        </div>

        {hayChakras ? (
          <div className="store-filters store-filters--sub" role="group" aria-label="Filtrar por chakra">
            <button
              type="button"
              className="store-filter"
              aria-pressed={!chakra}
              onClick={() => setChakra("")}
            >
              Todos los chakras
            </button>
            {CHAKRAS.map((c) => (
              <button
                key={c.slug}
                type="button"
                className="store-filter"
                aria-pressed={chakra === c.slug}
                onClick={() => setChakra(c.slug)}
              >
                <i aria-hidden="true" style={{ background: c.c[1], display: "inline-block", width: 8, height: 8, borderRadius: 999, marginRight: 6 }} />
                {c.chakra}
              </button>
            ))}
          </div>
        ) : null}

        {filtradas.length === 0 ? (
          <div className="store-empty">
            <p className="store-empty__title">
              {productos.length === 0
                ? "Estamos preparando la colección"
                : "No encontramos piezas con esos términos"}
            </p>
            <p className="store-empty__copy">
              {productos.length === 0
                ? "Las piezas nuevas se acomodan a mano. Vuelve pronto o escríbenos por WhatsApp si buscas algo en concreto."
                : "Prueba con otro tipo de pieza, revisa la ortografía o vuelve a la colección completa."}
            </p>
            {productos.length > 0 ? (
              <DkButton variant="ghost" className="group mt-6" onClick={limpiarFiltros}>
                Limpiar búsqueda
              </DkButton>
            ) : null}
          </div>
        ) : verTodas ? (
          <>
            <div className="product-grid">
              {filtradas.map((p) => (
                <PiezaCard key={p.id} producto={p} onAdd={agregar} />
              ))}
            </div>
            <div className="mt-8 flex justify-center">
              <DkButton variant="ghost" className="group" onClick={() => setVerTodas(false)}>
                Volver a la selección
              </DkButton>
            </div>
          </>
        ) : (
          <div className="product-rail" id="destacados">
            <ul className="product-rail__track" ref={railRef} aria-label="Selección de piezas">
              {filtradas.map((p, i) => (
                <li key={p.id}>
                  <PiezaCard producto={p} onAdd={agregar} prioridad={i < 3} />
                </li>
              ))}
            </ul>

            <button
              type="button"
              className="product-rail__nav"
              data-dir="prev"
              aria-label="Ver piezas anteriores"
              onClick={() => moverRail(-1)}
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M14.5 5.5 8 12l6.5 6.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button
              type="button"
              className="product-rail__nav"
              data-dir="next"
              aria-label="Ver más piezas"
              onClick={() => moverRail(1)}
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M9.5 5.5 16 12l-6.5 6.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <p className="text-[11px] uppercase tracking-[.22em] text-dk-humo">
                {filtradas.length} {filtradas.length === 1 ? "pieza" : "piezas"}
                {hayFiltro ? " con tu filtro" : " en la colección"}
              </p>
              <DkButton variant="ghost" className="group" onClick={() => setVerTodas(true)}>
                Ver todas las piezas
              </DkButton>
            </div>
          </div>
        )}
      </section>

      {/* Aviso accesible del carrito: no abre el cajón, solo lo ofrece. */}
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {avisoBolsa ?? ""}
      </div>
      {avisoBolsa ? (
        <div className="store-toast">
          <span>{avisoBolsa}</span>
          <button
            type="button"
            onClick={() => {
              setAvisoBolsa(null);
              openCart();
            }}
          >
            Ver bolsa
          </button>
        </div>
      ) : null}
    </>
  );
}
