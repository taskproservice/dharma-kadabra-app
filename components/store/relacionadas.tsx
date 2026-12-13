"use client";

/**
 * Piezas relacionadas de la ficha · Dharma Kadabra 2027
 *
 * Reutiliza exactamente la tarjeta del catálogo y el mismo carrito, para que
 * la ficha no tenga un segundo comportamiento de compra. El aviso de «Ver
 * bolsa» también es el mismo patrón `aria-live` de la tienda.
 */

import { useEffect, useRef, useState } from "react";
import { PiezaCard } from "@/components/store/pieza-card";
import { useCartStore } from "@/stores/cart";
import type { StoreProduct } from "@/modules/holistic-store/types";

export function Relacionadas({ productos }: { productos: StoreProduct[] }) {
  const [aviso, setAviso] = useState<string | null>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);

  const add = useCartStore((state) => state.add);
  const openCart = useCartStore((state) => state.openCart);

  useEffect(
    () => () => {
      if (temporizador.current) clearTimeout(temporizador.current);
    },
    [],
  );

  if (productos.length === 0) return null;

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
    setAviso(`«${p.name}» se añadió a tu bolsa.`);
    if (temporizador.current) clearTimeout(temporizador.current);
    temporizador.current = setTimeout(() => setAviso(null), 5000);
  };

  const moverRail = (direccion: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;
    const primera = track.querySelector("li");
    const paso = (primera?.clientWidth ?? track.clientWidth * 0.8) + 20;
    track.scrollBy({ left: direccion * paso, behavior: "smooth" });
  };

  return (
    <section className="store-section" aria-labelledby="relacionadas-titulo">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="store-heading">
          <p className="store-heading__eyebrow">Sigue descubriendo</p>
          <h2 className="store-heading__title" id="relacionadas-titulo">
            Piezas que conversan con esta
          </h2>
        </div>
        <div className="hidden gap-2 lg:flex">
          <button
            type="button"
            className="product-rail__nav"
            style={{ position: "static", display: "grid" }}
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
            style={{ position: "static", display: "grid" }}
            aria-label="Ver más piezas"
            onClick={() => moverRail(1)}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M9.5 5.5 16 12l-6.5 6.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>

      <div className="product-rail">
        <ul className="product-rail__track" ref={trackRef} aria-label="Piezas relacionadas">
          {productos.map((p, i) => (
            <li key={p.id}>
              <PiezaCard producto={p} onAdd={agregar} prioridad={i < 2} />
            </li>
          ))}
        </ul>
      </div>

      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {aviso ?? ""}
      </div>
      {aviso ? (
        <div className="store-toast">
          <span>{aviso}</span>
          <button
            type="button"
            onClick={() => {
              setAviso(null);
              openCart();
            }}
          >
            Ver bolsa
          </button>
        </div>
      ) : null}
    </section>
  );
}
