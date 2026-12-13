"use client";

/**
 * Tarjeta editorial de pieza · Dharma Kadabra 2027
 *
 * Rediseño del director de arte (`docs/STORE_2027_MASTER.md` §3): sin caja, sin
 * sombra y sin fondo blanco. La foto (radio 2 px) y el texto flotan sobre el
 * crema; el nombre en Playfair a 15–18 px; la categoría en versalitas y el
 * precio en tabular-nums. Nada de etiqueta «Disponible»: solo se marca la
 * excepción, «Agotado».
 *
 * Interacción:
 *  · Reposo: foto quieta y texto debajo.
 *  · Hover / foco de teclado: la foto escala 1.045 en 900 ms y aparece
 *    «Agregar a la bolsa» con una línea que se dibuja de izquierda a derecha.
 *  · Táctil: no hay hover, así que el botón **+** de 44 × 44 queda siempre
 *    visible sobre la foto.
 *  · Agregado: «En tu bolsa ✓» durante 1.6 s, anunciado con `aria-live`.
 *  · Agotado: foto al 60 % y sin botón.
 *
 * El precio y la disponibilidad son los del servidor (`getStorefrontCatalog`).
 */

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { formatMoney } from "@/lib/whatsapp-order";
import type { StoreProduct } from "@/modules/holistic-store/types";

export type PiezaCardProps = {
  producto: StoreProduct;
  onAdd: (producto: StoreProduct) => void;
  /** Imágenes del primer viewport cargan sin diferir. */
  prioridad?: boolean;
  /** Proporción de la foto: retrato 4:5 (por defecto) o cuadrado. */
  formato?: "retrato" | "cuadrado";
};

export function PiezaCard({ producto, onAdd, prioridad = false, formato = "retrato" }: PiezaCardProps) {
  const [agregado, setAgregado] = useState(false);
  const reloj = useRef<ReturnType<typeof setTimeout> | null>(null);

  const agotada = producto.availability === "out_of_stock";
  const href = `/tienda/${producto.sku.toLowerCase()}`;

  useEffect(
    () => () => {
      if (reloj.current) clearTimeout(reloj.current);
    },
    [],
  );

  const agregar = () => {
    if (agotada) return;
    onAdd(producto);
    setAgregado(true);
    if (reloj.current) clearTimeout(reloj.current);
    reloj.current = setTimeout(() => setAgregado(false), 1600);
  };

  return (
    <article className="tarjeta" data-agotada={agotada || undefined}>
      <div className={`tarjeta__marco tarjeta__marco--${formato}`}>
        <Link href={href} className="tarjeta__foto" tabIndex={-1} aria-hidden="true">
          <img
            src={producto.imageUrl}
            alt=""
            loading={prioridad ? "eager" : "lazy"}
            decoding="async"
          />
        </Link>

        {agotada ? (
          <span className="tarjeta__agotada">Agotado</span>
        ) : (
          <button
            type="button"
            className="tarjeta__mas"
            onClick={agregar}
            aria-label={`Agregar ${producto.name} a la bolsa`}
          >
            {agregado ? "✓" : "+"}
          </button>
        )}
      </div>

      <div className="tarjeta__meta">
        <p className="tarjeta__categoria">{producto.category}</p>
        <h3 className="tarjeta__nombre">
          <Link href={href}>{producto.name}</Link>
        </h3>
        <p className="tarjeta__precio">{formatMoney(producto.price, producto.currency)}</p>

        {agotada ? null : (
          <button type="button" className="tarjeta__agregar" onClick={agregar}>
            {agregado ? "En tu bolsa ✓" : "Agregar a la bolsa"}
          </button>
        )}
        <span aria-live="polite" className="sr-only">
          {agregado ? `${producto.name} agregada a la bolsa` : ""}
        </span>
      </div>
    </article>
  );
}
