"use client";

/**
 * Ficha de producto · Dharma Kadabra 2027
 *
 * Layout del documento: galería 55–60 % / panel de compra 40–45 %, apilado en
 * móvil. La pieza destacada usa el pedestal (`PedestalPieza`); el resto, una
 * vitrina sobria con la foto real del catálogo. No se inventan materiales,
 * medidas ni stock: lo que no está en Prisma no se escribe.
 *
 * Compra: el carrito es el del sitio (`stores/cart.ts`) y el pedido se cierra
 * por WhatsApp. Agregar confirma en el botón y ofrece «Ver bolsa» en un aviso
 * `aria-live`, sin abrir el cajón a la fuerza.
 */

import { useEffect, useRef, useState } from "react";
import { PedestalPieza } from "@/components/store/pedestal-pieza";
import { SelloRuna } from "@/components/store/sello-runa";
import { runaDeProducto } from "@/lib/runas-productos";
import { useCartStore } from "@/stores/cart";
import { formatMoney } from "@/lib/whatsapp-order";
import type { StoreProduct } from "@/modules/holistic-store/types";

export function FichaPieza({
  producto,
  destacada = false,
}: {
  producto: StoreProduct;
  destacada?: boolean;
}) {
  const [cantidad, setCantidad] = useState(1);
  const [agregado, setAgregado] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);

  const add = useCartStore((state) => state.add);
  const openCart = useCartStore((state) => state.openCart);
  const items = useCartStore((state) => state.items);
  const total = items.reduce((suma, item) => suma + item.quantity, 0);

  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (temporizador.current) clearTimeout(temporizador.current);
    },
    [],
  );

  const agotada = producto.availability === "out_of_stock";
  const runa = runaDeProducto(producto);

  const agregar = () => {
    if (agotada) return;
    for (let i = 0; i < cantidad; i += 1) {
      add({
        id: producto.id,
        name: producto.name,
        category: producto.category,
        price: producto.price,
        currency: producto.currency,
        description: producto.description,
        imageUrl: producto.imageUrl,
        emoji: "◈",
      });
    }
    setAgregado(true);
    setAviso(
      cantidad === 1
        ? `«${producto.name}» se añadió a tu bolsa.`
        : `${cantidad} piezas de «${producto.name}» se añadieron a tu bolsa.`,
    );
    if (temporizador.current) clearTimeout(temporizador.current);
    temporizador.current = setTimeout(() => {
      setAgregado(false);
      setAviso(null);
    }, 5000);
  };

  return (
    <>
      <div className="store-ficha__hero">
        <div className="store-ficha__media">
          {destacada ? (
            <PedestalPieza
              src={producto.imageUrl}
              nombre={producto.name}
              descripcion="La pieza destacada de la colección."
            />
          ) : (
            <figure className="ficha-vitrina">
              {producto.imageUrl ? (
                <img src={producto.imageUrl} alt={producto.name} decoding="async" />
              ) : (
                <span className="ficha-vitrina__glifo" aria-hidden="true">
                  ◈
                </span>
              )}
              <figcaption>{producto.name}</figcaption>
            </figure>
          )}
        </div>

        <div className="store-ficha__panel">
          <p className="store-heading__eyebrow">{producto.category}</p>
          <h1 className="store-ficha__titulo">{producto.name}</h1>

          <div className="store-ficha__meta">
            <span className="store-ficha__precio">
              {formatMoney(producto.price, producto.currency)}
            </span>
            <span
              className="store-ficha__estado"
              data-tone={agotada ? "agotado" : "disponible"}
            >
              {agotada ? "Agotada" : "Disponible"}
            </span>
            <span className="store-ficha__sku">SKU {producto.sku}</span>
          </div>

          <p className="store-ficha__descripcion">{producto.description}</p>

          {/* Sello de runa: solo si la casa asignó la runa de esta pieza
              (`lib/runas-productos.ts`). El significado completo no viaja al
              navegador: se entrega con el pedido. */}
          {runa ? <SelloRuna id={runa} tamano="ficha" className="mt-6" /> : null}

          <div className="store-ficha__compra">
            <div className="store-ficha__cantidad" aria-label="Cantidad">
              <button
                type="button"
                onClick={() => setCantidad((valor) => Math.max(1, valor - 1))}
                aria-label="Disminuir cantidad"
                disabled={agotada || cantidad === 1}
              >
                −
              </button>
              <span aria-live="polite" aria-atomic="true">
                {cantidad}
              </span>
              <button
                type="button"
                onClick={() => setCantidad((valor) => Math.min(9, valor + 1))}
                aria-label="Aumentar cantidad"
                disabled={agotada || cantidad === 9}
              >
                +
              </button>
            </div>

            <button
              type="button"
              className="store-ficha__agregar"
              data-state={agregado ? "agregado" : "idle"}
              disabled={agotada}
              onClick={agregar}
            >
              {agotada
                ? "Sin existencias"
                : agregado
                  ? "Agregado ✓"
                  : `Agregar a la bolsa · ${formatMoney(producto.price * cantidad, producto.currency)}`}
            </button>
          </div>

          <div className="store-ficha__acciones">
            <button
              type="button"
              className="store-ficha__secundario"
              onClick={openCart}
              aria-label={`Ver la bolsa, ${total} piezas`}
            >
              Ver la bolsa ({total})
            </button>
            <p className="store-ficha__nota">
              El pedido se cierra por WhatsApp con la casa: confirmamos disponibilidad, envío y
              forma de pago antes de cobrar.
            </p>
          </div>

          <ul className="store-ficha__sellos">
            <li>Hecho a mano en el taller</li>
            <li>Empaque ritual y guía de cuidado</li>
            <li>Envío a todo México</li>
          </ul>
        </div>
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
    </>
  );
}
