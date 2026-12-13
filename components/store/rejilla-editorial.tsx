"use client";

/**
 * Rejilla editorial de la colección · Dharma Kadabra 2027
 *
 * Composición asimétrica sobre 12 columnas en escritorio (ciclo de 6 piezas con
 * huecos y desfases verticales), 3 columnas en tablet y 2 en móvil. Se usa
 * `grid` y no `columns` para que el orden de lectura y el orden del selector
 * sean el mismo.
 *
 * El tamaño de la tarjeta lo decide el contenedor: aquí solo se coloca.
 */

import { PiezaCard } from "@/components/store/pieza-card";
import type { StoreProduct } from "@/modules/holistic-store/types";

/** Ciclo de 6: [posición en escritorio, proporción de la foto]. */
const RITMO = [
  ["lg:col-start-1 lg:col-span-3", "retrato"],
  ["lg:col-start-4 lg:col-span-3 lg:mt-20", "cuadrado"],
  ["lg:col-start-8 lg:col-span-3 lg:mt-6", "retrato"],
  ["lg:col-start-2 lg:col-span-3 lg:mt-4", "cuadrado"],
  ["lg:col-start-6 lg:col-span-3 lg:mt-16", "retrato"],
  ["lg:col-start-10 lg:col-span-3 lg:mt-2", "cuadrado"],
] as const;

export function RejillaEditorial({
  productos,
  onAdd,
}: {
  productos: StoreProduct[];
  onAdd: (producto: StoreProduct) => void;
}) {
  return (
    <ul className="rejilla">
      {productos.map((producto, i) => {
        const [posicion, formato] = RITMO[i % RITMO.length];
        return (
          <li key={producto.id} className={posicion}>
            <PiezaCard
              producto={producto}
              onAdd={onAdd}
              formato={formato}
              prioridad={i < 3}
            />
          </li>
        );
      })}
    </ul>
  );
}
