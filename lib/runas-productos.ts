/**
 * Asignación de runas a piezas · Dharma Kadabra
 *
 * El documento de corrección es explícito: **no se adivina la runa** a partir
 * de la foto ni del nombre. Una pieza lleva sello solo si aquí se le asigna
 * una, y esa asignación la aprueba la casa (es parte del significado del
 * producto, no un adorno).
 *
 * Hay dos vías:
 *  1. Pieza con runa propia → se añade su SKU a `RUNA_POR_SKU`.
 *  2. Set de runas completo (categoría «Runas») → recibe el sello `futhark`,
 *     que representa las 24 piedras sin inventar una runa suelta.
 *
 * El SKU se normaliza a mayúsculas porque la base lo guarda así (`PUL-001`).
 */

import { RUNAS, type RunaId } from "@/lib/runas";

/**
 * Pieza → runa. Vacío a propósito hasta que la casa lo apruebe.
 * Ejemplo de una línea: `"PUL-001": "algiz",`
 */
export const RUNA_POR_SKU: Record<string, RunaId> = {};

/** ¿Qué sello corresponde a esta pieza? `undefined` = sin sello. */
export function runaDeProducto(pieza: { sku: string; category: string }): RunaId | undefined {
  const asignada = RUNA_POR_SKU[pieza.sku?.toUpperCase?.() ?? ""];
  if (asignada && RUNAS[asignada]) return asignada;
  if (pieza.category === "Runas") return "futhark";
  return undefined;
}
