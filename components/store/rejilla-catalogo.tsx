"use client";

/**
 * Rejilla de catálogo · Dharma Kadabra 2027
 *
 * Rejilla **uniforme** de 2 / 3 / 4 columnas (`docs/STORE_2027_FIX.md` §1.4).
 * Sin `col-span`, sin desfases y sin proporciones alternadas: todas las
 * celdas miden lo mismo, que era el problema de la versión anterior.
 *
 * Se revela de 12 en 12, no con scroll infinito: el 12 se divide entre 2, 3 y
 * 4 columnas, así que cada tanda cierra con filas completas y el pie de
 * página nunca queda inalcanzable. Al cambiar el filtro, la tanda se reinicia.
 */

import { useEffect, useState } from "react";
import { PiezaCard } from "@/components/store/pieza-card";
import type { StoreProduct } from "@/modules/holistic-store/types";

const TANDA = 12;

export function RejillaCatalogo({
  piezas,
  onAdd,
  claveFiltro,
}: {
  piezas: StoreProduct[];
  onAdd: (producto: StoreProduct) => void;
  /** Cambia con filtro + búsqueda + orden para reiniciar la tanda. */
  claveFiltro: string;
}) {
  const [visibles, setVisibles] = useState(TANDA);

  useEffect(() => setVisibles(TANDA), [claveFiltro]);

  const restantes = Math.max(0, piezas.length - visibles);

  return (
    <>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 md:gap-x-6 md:gap-y-14 lg:grid-cols-4">
        {piezas.slice(0, visibles).map((pieza, i) => (
          <li
            key={pieza.id}
            className="dk-aparece min-w-0"
            style={{ animationDelay: `${(i % 4) * 60}ms` }}
          >
            <PiezaCard producto={pieza} onAdd={onAdd} prioridad={i < 4} />
          </li>
        ))}
      </ul>

      {restantes > 0 ? (
        <div className="mt-16 flex justify-center">
          <button
            type="button"
            onClick={() => setVisibles((valor) => valor + TANDA)}
            className="dk-enlace py-3 text-xs uppercase tracking-[0.24em] text-dk-cafe"
          >
            Mostrar más ({restantes})
          </button>
        </div>
      ) : null}
    </>
  );
}
