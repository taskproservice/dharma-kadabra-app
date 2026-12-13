"use client";

/**
 * Tarjeta de pieza · Dharma Kadabra 2027
 *
 * Reglas que vienen del documento y se respetan aquí:
 *  · El precio y el CTA NUNCA dependen del hover: están siempre en el DOM y
 *    a la vista (en táctil no hay hover que valga).
 *  · La imagen escala 1 → 1.025 en ~550 ms y el reflejo diagonal pasa una sola
 *    vez; el botón se eleva 6 px. Todo con `transform`/`opacity`.
 *  · Agregar no abre el cajón: el botón confirma «Agregado» y el aviso
 *    (`aria-live`) ofrece «Ver bolsa». Abrir el panel solo cuando se pide es
 *    menos invasivo y no interrumpe el descubrimiento.
 *  · El estado de la pieza sale del catálogo del servidor
 *    (`availability`); el color nunca es la única señal: hay texto.
 */

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Pieza } from "@/components/store/pieza";
import { formatMoney } from "@/lib/whatsapp-order";
import type { StoreProduct } from "@/modules/holistic-store/types";

export type PiezaCardProps = {
  producto: StoreProduct;
  onAdd: (producto: StoreProduct) => void;
  /** Índice para el `loading` de la imagen (las primeras cargan de inmediato). */
  prioridad?: boolean;
};

export function PiezaCard({ producto, onAdd, prioridad = false }: PiezaCardProps) {
  const [estado, setEstado] = useState<"idle" | "agregado">("idle");
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);

  const agotada = producto.availability === "out_of_stock";
  // El catálogo no tiene `slug`: la URL estable de la ficha es el SKU.
  const href = `/tienda/${producto.sku.toLowerCase()}`;

  useEffect(
    () => () => {
      if (temporizador.current) clearTimeout(temporizador.current);
    },
    [],
  );

  const agregar = () => {
    if (agotada) return;
    onAdd(producto);
    setEstado("agregado");
    if (temporizador.current) clearTimeout(temporizador.current);
    temporizador.current = setTimeout(() => setEstado("idle"), 2200);
  };

  return (
    <article className="product-card">
      <Link
        href={href}
        className="product-card__media"
        aria-label={`Ver la ficha de ${producto.name}`}
        tabIndex={-1}
      >
        {producto.imageUrl ? (
          // La miniatura usa <img> con `loading` explícito: el catálogo puede
          // traer rutas muy distintas y no todas pasan por el optimizador.
          <img
            src={producto.imageUrl}
            alt={producto.name}
            loading={prioridad ? "eager" : "lazy"}
            decoding="async"
          />
        ) : (
          <Pieza p={{ nombre: producto.name }} />
        )}
        <span className="product-card__sheen" aria-hidden="true" />
        <span className="product-card__label" data-tone={agotada ? "agotado" : "disponible"}>
          {agotada ? "Agotada" : "Disponible"}
        </span>
      </Link>

      <div className="product-card__meta">
        <p className="product-card__category">{producto.category}</p>
        <h3 className="product-card__name">
          <Link href={href} className="product-card__enlace">
            {producto.name}
          </Link>
        </h3>
        <p className="product-card__price">{formatMoney(producto.price, producto.currency)}</p>

        <button
          type="button"
          className="product-card__add"
          data-state={estado}
          disabled={agotada}
          aria-label={agotada ? `${producto.name}, agotada` : `Agregar ${producto.name} a la bolsa`}
          onClick={agregar}
        >
          {agotada ? "Sin existencias" : estado === "agregado" ? "Agregado ✓" : "Agregar a la bolsa"}
        </button>
      </div>
    </article>
  );
}
