"use client";

/**
 * Tarjeta de catálogo · Dharma Kadabra 2027
 *
 * Corrección técnica (`docs/STORE_2027_FIX.md` §1.2–1.3): **anatomía fija**.
 * Cada renglón reserva su alto exacto, así que 20 o 40 tarjetas miden lo
 * mismo aunque el nombre tenga una palabra o noventa caracteres:
 *
 *   foto 4:5 · mt-3 · categoría h-4 · título mt-1 h-10 (md:h-11) · precio mt-1 h-5 · acción h-11
 *
 * El título va con `line-clamp-2` **y** altura fija: el clamp recorta y la
 * altura reserva las dos líneas aunque el nombre ocupe una. Sin caja, sin
 * sombra y sin `col-span`: la tarjeta solo ocupa su celda.
 *
 * El sello de runa vive dentro de la foto en `position:absolute`, de modo que
 * no altera ninguna medida.
 */

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SelloRuna } from "@/components/store/sello-runa";
import { runaDeProducto } from "@/lib/runas-productos";
import { formatMoney } from "@/lib/whatsapp-order";
import type { StoreProduct } from "@/modules/holistic-store/types";

export function PiezaCard({
  producto,
  onAdd,
  prioridad = false,
}: {
  producto: StoreProduct;
  onAdd: (producto: StoreProduct) => void;
  /** Imágenes del primer viewport cargan sin diferir. */
  prioridad?: boolean;
}) {
  const [agregado, setAgregado] = useState(false);
  const reloj = useRef<ReturnType<typeof setTimeout> | null>(null);

  const agotada = producto.availability === "out_of_stock";
  const href = `/tienda/${producto.sku.toLowerCase()}`;
  const runa = runaDeProducto(producto);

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

  const foto = producto.imageUrl ? (
    <Image
      src={producto.imageUrl}
      alt={producto.name}
      fill
      sizes="(min-width:1200px) 266px, (min-width:1024px) 23vw, (min-width:768px) 30vw, 45vw"
      priority={prioridad}
      className={`object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.045] motion-reduce:transition-none ${
        agotada ? "opacity-60" : ""
      }`}
    />
  ) : (
    <span className="grid h-full w-full place-items-center font-serif text-3xl text-dk-oro/60">
      ◈
    </span>
  );

  return (
    <article data-tarjeta className="group flex min-w-0 flex-col">
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[2px] bg-dk-oro/10">
        <Link href={href} className="absolute inset-0" aria-hidden="true" tabIndex={-1}>
          {foto}
        </Link>

        {runa ? <SelloRuna id={runa} className="absolute left-2 top-2" /> : null}

        {agotada ? (
          <span className="absolute bottom-2 right-2 bg-dk-crema/90 px-2 py-1 text-[10px] uppercase tracking-[0.2em] text-dk-cafe">
            Agotado
          </span>
        ) : null}
      </div>

      <p className="mt-3 h-4 truncate text-[10px] uppercase leading-4 tracking-[0.24em] text-dk-cafe/70">
        {producto.category}
      </p>

      <h3 title={producto.name} className="mt-1 h-10 md:h-11">
        <Link
          href={href}
          className="line-clamp-2 break-words font-serif text-[15px] leading-5 text-dk-cafe md:text-[17px] md:leading-[22px]"
        >
          {producto.name}
        </Link>
      </h3>

      <p className="mt-1 h-5 truncate text-[13px] leading-5 tabular-nums text-dk-cafe/80">
        {formatMoney(producto.price, producto.currency)}
      </p>

      <div className="h-11">
        {!agotada ? (
          <button
            type="button"
            onClick={agregar}
            aria-label={`Agregar ${producto.name} a la bolsa`}
            className="dk-enlace h-11 max-w-full whitespace-nowrap text-[11px] uppercase tracking-[0.12em] text-dk-cafe transition-opacity duration-500 group-focus-within:opacity-100 group-hover:opacity-100 md:tracking-[0.18em] [@media(hover:hover)]:opacity-0"
          >
            {agregado ? (
              "En tu bolsa ✓"
            ) : (
              <>
                Agregar<span className="hidden md:inline"> a la bolsa</span>
              </>
            )}
          </button>
        ) : null}
        <span aria-live="polite" className="sr-only">
          {agregado ? `${producto.name} agregada a la bolsa` : ""}
        </span>
      </div>
    </article>
  );
}
