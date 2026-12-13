"use client";

import { useEffect, useMemo, useState } from "react";
import { Pieza } from "@/components/store/pieza";
import { STORE_CATEGORIES, type StoreProduct } from "@/modules/holistic-store/types";
import { useCartStore } from "@/stores/cart";
import { formatMoney } from "@/lib/whatsapp-order";
import { CHAKRAS } from "@/lib/chakras";

/**
 * Tienda real · diseño de la Fase 3 sobre el catálogo de verdad.
 *
 * Los productos llegan del servidor (`getStorefrontCatalog`, publicado y
 * visible en Prisma) y el carrito es el MISMO de todo el sitio: el de
 * `stores/cart.ts`, que sobrevive a la recarga y termina en el pedido asistido
 * por WhatsApp del `DkCartDrawer`. No hay un segundo carrito en esta pantalla:
 * «Agregar» y «Carrito (n)» abren el cajón real, para que el contador de la
 * cabecera y lo que se cobra sean siempre lo mismo.
 */

type ProductoConChakra = StoreProduct & { chakra?: string };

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

  const add = useCartStore((state) => state.add);
  const openCart = useCartStore((state) => state.openCart);
  const items = useCartStore((state) => state.items);

  const total = items.reduce((suma, item) => suma + item.quantity, 0);

  // El filtro por chakra solo existe si el catálogo trae el dato: la tabla
  // `Product` todavía no lo guarda, así que con datos reales no se muestra.
  const hayChakras = useMemo(() => productos.some((p) => p.chakra), [productos]);

  const tipos = useMemo(() => {
    const presentes = new Set(productos.map((p) => p.category));
    return ["Todo", ...STORE_CATEGORIES.filter((c) => presentes.has(c))];
  }, [productos]);

  // Si la categoría elegida desaparece (otro catálogo), se vuelve a «Todo».
  useEffect(() => {
    if (tipo !== "Todo" && !tipos.includes(tipo as (typeof tipos)[number])) setTipo("Todo");
  }, [tipo, tipos]);

  const ver = productos.filter(
    (p) =>
      (tipo === "Todo" || p.category === tipo) &&
      (!chakra || p.chakra === chakra) &&
      (p.name.toLowerCase().includes(busca.toLowerCase()) ||
        p.sku.toLowerCase().includes(busca.toLowerCase())),
  );

  const agregar = (p: ProductoConChakra) => {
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
    openCart();
  };

  return (
    <section className="dk dk-tienda" id="tienda">
      <header className="dk-cab">
        <h1>Tienda holística</h1>
        <p>Pulseras, cadenas, runas, piedras y talismanes con envío a todo México.</p>
        {aviso && <p className="dk-ejemplo">{aviso}</p>}
      </header>

      <div className="dk-barra">
        <div className="dk-filtros" role="group" aria-label="Filtrar por tipo">
          {tipos.map((t) => (
            <button key={t} type="button" aria-pressed={t === tipo} onClick={() => setTipo(t)}>
              {t}
            </button>
          ))}
        </div>

        <input
          type="search"
          placeholder="Buscar por nombre o SKU"
          aria-label="Buscar producto"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />

        <button type="button" className="dk-btn oro" onClick={openCart}>
          Carrito ({total})
        </button>
      </div>

      {hayChakras && (
        <div className="dk-filtros chak" role="group" aria-label="Filtrar por chakra">
          <button type="button" aria-pressed={!chakra} onClick={() => setChakra("")}>
            Todos los chakras
          </button>
          {CHAKRAS.map((c) => (
            <button
              key={c.slug}
              type="button"
              aria-pressed={chakra === c.slug}
              onClick={() => setChakra(c.slug)}
            >
              <i style={{ background: c.c[1] }} />
              {c.chakra}
            </button>
          ))}
        </div>
      )}

      <div className="dk-productos">
        {ver.map((p) => {
          const agotada = p.availability === "out_of_stock";
          return (
            <article key={p.id} className={"dk-producto" + (agotada ? " agotada" : "")}>
              <div className="dk-vitrina">
                <Pieza p={{ src: p.imageUrl, nombre: p.name }} />
                {agotada && <span className="dk-agotada">Agotado</span>}
              </div>
              <h3>{p.name}</h3>
              <p>{formatMoney(p.price, p.currency)}</p>
              <button
                type="button"
                className="dk-btn"
                disabled={agotada}
                aria-label={agotada ? `${p.name} agotado` : `Agregar ${p.name} al carrito`}
                onClick={() => agregar(p)}
              >
                {agotada ? "Agotado" : "Agregar al carrito"}
              </button>
            </article>
          );
        })}
      </div>

      {!ver.length && (
        <p className="dk-vacio">
          {productos.length === 0
            ? "Estamos preparando la colección. Vuelve pronto."
            : "No hay piezas con ese filtro. Prueba con “Todo”."}
        </p>
      )}
    </section>
  );
}
