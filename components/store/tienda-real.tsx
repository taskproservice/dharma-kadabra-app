"use client";

/**
 * Tienda · Dharma Kadabra 2027 (rediseño maestro)
 *
 * Ritmo de la página (`docs/STORE_2027_MASTER.md` §1):
 *   1. Hero ritual      → cinco escenas a sangre, scroll horizontal pegado
 *   2. La colección     → encabezado editorial, filtros de texto y rejilla
 *   3. Estados          → vacío real, vacío de filtro y aviso de catálogo
 *
 * Lo que NO cambia: los productos llegan del servidor
 * (`getStorefrontCatalog()`), el carrito es el mismo de todo el sitio
 * (`stores/cart.ts`) y la compra se cierra por WhatsApp con el `DkCartDrawer`.
 * Filtros, búsqueda, orden y bolsa se conservan; solo cambia su piel.
 */

import { useEffect, useMemo, useRef, useState } from "react";
import { HeroRitual } from "@/components/store/hero-ritual";
import { RejillaEditorial } from "@/components/store/rejilla-editorial";
import { STORE_CATEGORIES, type StoreProduct } from "@/modules/holistic-store/types";
import { useCartStore } from "@/stores/cart";
import { CHAKRAS } from "@/lib/chakras";
import { DkButton } from "@/components/dk/ui";
import type { EscenaId } from "@/components/store/escenas";

type ProductoConChakra = StoreProduct & { chakra?: string };

type Orden = "destacados" | "precio-asc" | "precio-desc" | "nombre";

const ORDENES: Array<{ id: Orden; label: string }> = [
  { id: "destacados", label: "Selección de la casa" },
  { id: "precio-asc", label: "Precio: de menor a mayor" },
  { id: "precio-desc", label: "Precio: de mayor a menor" },
  { id: "nombre", label: "Nombre: A–Z" },
];

/** Piezas que se muestran al entrar; «Ver todas» revela el resto. */
const VISIBLES = 12;

export function TiendaReal({
  productos,
  aviso,
  videos,
}: {
  productos: ProductoConChakra[];
  /** Mensaje discreto cuando el catálogo viene del respaldo o hay un fallo. */
  aviso?: string;
  /** Clips opcionales del hero, por escena. */
  videos?: Partial<Record<EscenaId, string>>;
}) {
  const [tipo, setTipo] = useState("Todo");
  const [chakra, setChakra] = useState("");
  const [busca, setBusca] = useState("");
  const [buscaAplicada, setBuscaAplicada] = useState("");
  const [orden, setOrden] = useState<Orden>("destacados");
  const [verTodas, setVerTodas] = useState(false);
  const [avisoBolsa, setAvisoBolsa] = useState<string | null>(null);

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
  const visibles = verTodas ? filtradas : filtradas.slice(0, VISIBLES);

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

  /** Escena del hero con filtro: activa la categoría y baja a la colección. */
  const alFiltrar = (filtro: "Pulseras" | "Cadenas") => {
    setTipo(filtro);
    setVerTodas(false);
    const destino = document.getElementById("coleccion");
    if (!destino) return;
    const suave = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    destino.scrollIntoView({ behavior: suave ? "smooth" : "auto", block: "start" });
  };

  return (
    <>
      <HeroRitual videos={videos} onFiltrar={alFiltrar} />

      <section className="coleccion" id="coleccion" aria-labelledby="coleccion-titulo">
        <header className="coleccion__cabecera">
          <div>
            <p className="coleccion__eyebrow">La colección</p>
            <h2 className="coleccion__titulo" id="coleccion-titulo">
              Piezas para rituales cotidianos
            </h2>
          </div>
          <p className="coleccion__intro">
            Cada pieza se elige por su material, su peso y su historia. Filtra por tipo o busca la
            que ya tienes en mente.
          </p>
        </header>

        {aviso ? (
          <p className="coleccion__aviso" role="status">
            <span aria-hidden="true" />
            {aviso}
          </p>
        ) : null}

        <div className="coleccion__barra" role="search" aria-label="Buscar y filtrar piezas">
          <div className="coleccion__filtros" role="group" aria-label="Filtrar por tipo">
            {tipos.map((t) => (
              <button
                key={t}
                type="button"
                className="coleccion__filtro"
                data-activo={t === tipo || undefined}
                aria-pressed={t === tipo}
                onClick={() => setTipo(t)}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="coleccion__buscador">
            <input
              type="search"
              placeholder="Buscar una pieza…"
              aria-label="Buscar una pieza por nombre o SKU"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </div>

          <select
            className="coleccion__orden"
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

          <button type="button" className="coleccion__bolsa" onClick={openCart}>
            Bolsa <span>({total})</span>
          </button>
        </div>

        {hayChakras ? (
          <div className="coleccion__chakras" role="group" aria-label="Filtrar por chakra">
            <button
              type="button"
              className="coleccion__filtro"
              data-activo={!chakra || undefined}
              aria-pressed={!chakra}
              onClick={() => setChakra("")}
            >
              Todos los chakras
            </button>
            {CHAKRAS.map((c) => (
              <button
                key={c.slug}
                type="button"
                className="coleccion__filtro"
                data-activo={chakra === c.slug || undefined}
                aria-pressed={chakra === c.slug}
                onClick={() => setChakra(c.slug)}
              >
                <i
                  aria-hidden="true"
                  style={{ background: c.c[1] }}
                  className="coleccion__punto"
                />
                {c.chakra}
              </button>
            ))}
          </div>
        ) : null}

        {filtradas.length === 0 ? (
          <div className="coleccion__vacio">
            <p className="coleccion__vacio-titulo">
              {productos.length === 0
                ? "Estamos preparando la colección"
                : "No encontramos piezas con esos términos"}
            </p>
            <p className="coleccion__vacio-texto">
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
        ) : (
          <>
            <RejillaEditorial productos={visibles} onAdd={agregar} />

            <div className="coleccion__pie">
              <p>
                {visibles.length} de {filtradas.length}{" "}
                {filtradas.length === 1 ? "pieza" : "piezas"}
                {hayFiltro ? " con tu filtro" : " en la colección"}
              </p>
              {!verTodas && filtradas.length > VISIBLES ? (
                <button type="button" className="coleccion__ver-todas" onClick={() => setVerTodas(true)}>
                  Ver todas las piezas
                </button>
              ) : null}
              {verTodas && filtradas.length > VISIBLES ? (
                <button type="button" className="coleccion__ver-todas" onClick={() => setVerTodas(false)}>
                  Ver solo la selección
                </button>
              ) : null}
            </div>
          </>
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
