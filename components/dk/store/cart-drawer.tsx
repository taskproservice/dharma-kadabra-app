/**
 * Carrito · Dharma Kadabra 2027
 *
 * Reutiliza el estado de `stores/cart.ts` y el cierre de pedido asistido por
 * WhatsApp (lo único que existe hoy: no hay pasarela de pago). Solo reemplaza
 * la capa visual por el sistema `dk-*` del prototipo.
 *
 * Se monta una sola vez por página de tienda. Se abre desde la cabecera.
 */

"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { cx } from "@/components/dk/ui";
import { useCartStore } from "@/stores/cart";

function formatPrice(amount: number, currency: string) {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function DkCartDrawer() {
  const items = useCartStore((state) => state.items);
  const isOpen = useCartStore((state) => state.isOpen);
  const setOpen = useCartStore((state) => state.setOpen);
  const addToCart = useCartStore((state) => state.addToCart);
  const decrement = useCartStore((state) => state.decrement);
  const remove = useCartStore((state) => state.remove);
  const clear = useCartStore((state) => state.clear);
  const [failed, setFailed] = useState<Record<string, boolean>>({});

  const count = items.reduce((sum, item) => sum + item.quantity, 0);

  const totals = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of items) {
      const currency = item.currency ?? "MXN";
      map.set(currency, (map.get(currency) ?? 0) + item.price * item.quantity);
    }
    return [...map.entries()];
  }, [items]);

  const whatsappDigits = (process.env.NEXT_PUBLIC_STORE_WHATSAPP ?? "").replace(/\D/g, "");
  const whatsappReady =
    whatsappDigits.length >= 10 &&
    !whatsappDigits.endsWith("1234567") &&
    !whatsappDigits.endsWith("12345678");

  const orderText = useMemo(() => {
    if (!items.length) return "";
    const lines = items.map(
      (item) =>
        `• ${item.quantity}× ${item.name} (#${item.id}) — ${formatPrice(
          item.price * item.quantity,
          item.currency ?? "MXN",
        )}`,
    );
    const total = totals.map(([currency, amount]) => formatPrice(amount, currency)).join(" + ");
    return `Hola, me gustaría completar mi pedido en la tienda de Dharma Kadabra:\n${lines.join(
      "\n",
    )}\n\nTotal estimado: ${total}`;
  }, [items, totals]);

  const whatsappUrl = whatsappReady && orderText
    ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(orderText)}`
    : "";

  return (
    <Drawer direction="right" open={isOpen} onOpenChange={setOpen}>
      <DrawerContent closeLabel="Cerrar carrito">
        <DrawerHeader>
          <p className="text-[10px] font-semibold uppercase tracking-[.32em] text-dk-oro-tinta">
            La tienda holística
          </p>
          <div className="mt-3 flex items-baseline gap-3">
            <DrawerTitle className="font-serif text-3xl font-normal leading-none text-dk-cafe">
              Tu selección
            </DrawerTitle>
            <span className="rounded-full border border-dk-linea bg-dk-oro/12 px-2.5 py-0.5 text-[11px] font-semibold text-dk-oro-tinta">
              {count} {count === 1 ? "pieza" : "piezas"}
            </span>
          </div>
          <DrawerDescription className="mt-2 text-xs leading-6 text-dk-humo">
            Piezas elegidas con intención, listas para acompañarte.
          </DrawerDescription>
        </DrawerHeader>

        <div className="flex-1 overflow-y-auto px-6 py-6 sm:px-8">
          {items.length === 0 ? (
            <div className="grid h-full min-h-[240px] place-items-center text-center">
              <div className="max-w-xs">
                <span
                  aria-hidden="true"
                  className="mx-auto grid size-14 place-items-center rounded-full border border-dk-linea bg-dk-oro/12 font-serif text-2xl text-dk-oro-tinta"
                >
                  ◈
                </span>
                <p className="mt-5 font-serif text-2xl text-dk-cafe">Tu selección está vacía</p>
                <p className="mt-2 text-xs leading-6 text-dk-humo">
                  Explora la colección y agrega tus piezas favoritas para continuar.
                </p>
              </div>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map((item) => {
                const currency = item.currency ?? "MXN";
                const showImage = Boolean(item.imageUrl) && !failed[item.id];
                return (
                  <li
                    key={item.id}
                    className="flex gap-4 rounded-[20px] border border-dk-linea bg-white/70 p-3.5"
                  >
                    <div className="relative size-16 shrink-0 overflow-hidden rounded-xl border border-dk-linea bg-dk-arena">
                      {showImage && item.imageUrl ? (
                        <Image
                          src={item.imageUrl}
                          alt={item.name}
                          fill
                          sizes="64px"
                          onError={() => setFailed((prev) => ({ ...prev, [item.id]: true }))}
                          className="object-cover"
                        />
                      ) : (
                        <span className="grid h-full w-full place-items-center font-serif text-2xl text-dk-oro/60">
                          {item.emoji || "◈"}
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[9px] font-semibold uppercase tracking-[.2em] text-dk-oro-tinta">
                            {item.category}
                          </p>
                          <h3 className="truncate font-serif text-base text-dk-cafe">{item.name}</h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => remove(item.id)}
                          aria-label={`Quitar ${item.name} de la selección`}
                          className="grid size-7 place-items-center rounded-lg text-dk-humo/60 transition hover:bg-dk-arena hover:text-[#9B3A2A]"
                        >
                          <svg
                            viewBox="0 0 24 24"
                            aria-hidden="true"
                            className="h-3.5 w-3.5 fill-none stroke-current stroke-[1.6] [stroke-linecap:round]"
                          >
                            <path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13" />
                          </svg>
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-2">
                        <div className="inline-flex items-center rounded-lg border border-dk-linea bg-dk-crema">
                          <button
                            type="button"
                            onClick={() => decrement(item.id)}
                            aria-label={`Disminuir cantidad de ${item.name}`}
                            className="grid size-7 place-items-center text-dk-humo transition hover:text-dk-oro-tinta"
                          >
                            −
                          </button>
                          <span className="min-w-7 text-center text-xs font-semibold text-dk-cafe">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => addToCart(item)}
                            aria-label={`Aumentar cantidad de ${item.name}`}
                            className="grid size-7 place-items-center text-dk-humo transition hover:text-dk-oro-tinta"
                          >
                            +
                          </button>
                        </div>

                        <p className="text-xs font-semibold text-dk-cafe">
                          {formatPrice(item.price * item.quantity, currency)}
                        </p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {items.length > 0 ? (
          <div className="border-t border-dk-linea bg-white/80 px-6 py-5 sm:px-8">
            <div className="space-y-1.5">
              {totals.map(([currency, amount]) => (
                <div key={currency} className="flex items-baseline justify-between gap-3">
                  <span className="text-[10px] uppercase tracking-[.22em] text-dk-humo">Total</span>
                  <span className="font-serif text-2xl text-dk-cafe">
                    {formatPrice(amount, currency)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-2">
              {whatsappUrl ? (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cx(
                    "flex min-h-[46px] w-full items-center justify-center gap-3 rounded-full border border-dk-oro bg-dk-oro px-6",
                    "text-[11px] font-semibold uppercase tracking-[.22em] text-dk-cafe transition hover:brightness-[1.06]",
                  )}
                >
                  Completar pedido por WhatsApp
                </a>
              ) : (
                <p className="rounded-xl border border-dk-linea bg-dk-arena/60 px-4 py-3 text-[11px] leading-relaxed text-dk-humo">
                  El pedido asistido por WhatsApp se activará en cuanto definamos el número
                  comercial. Tu selección se conserva en este dispositivo.
                </p>
              )}

              <button
                type="button"
                disabled
                title="El cobro con tarjeta llegará con la pasarela de pagos."
                className="flex min-h-[42px] w-full cursor-not-allowed items-center justify-center rounded-full border border-dk-linea bg-white/50 px-6 text-[10px] font-semibold uppercase tracking-[.2em] text-dk-humo/70"
              >
                Pago con tarjeta · Próximamente
              </button>

              <button
                type="button"
                onClick={clear}
                className="w-full py-2 text-[10px] uppercase tracking-[.2em] text-dk-humo/70 transition hover:text-dk-oro-tinta"
              >
                Vaciar selección
              </button>
            </div>
          </div>
        ) : null}
      </DrawerContent>
    </Drawer>
  );
}
