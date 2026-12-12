/**
 * Piezas de muestra · Dharma Kadabra 2027
 *
 * SOLO para cuando no hay base de datos conectada (error `DB_UNAVAILABLE`).
 * El catálogo real vive en `GET /api/store/products`; esto permite ver la
 * tienda terminada y validar el diseño sin inventar que hay stock.
 *
 * Cada pieza se deriva del catálogo editorial de `lib/data/products.ts`, que ya
 * existía en el proyecto (incluye sus imágenes reales), para no duplicar datos.
 * La UI marca estas piezas como muestra y desactiva la compra.
 */

import { products as editorialProducts } from "@/lib/data/products";
import type { StoreCategory, StoreProduct } from "@/types/api";

/** Categorías editoriales → categorías de la tienda. */
const CATEGORY_MAP: Record<string, StoreCategory> = {
  Talismanes: "Cadenas",
  Cristales: "Piedras",
  Ritual: "Pulseras",
};

export const SAMPLE_PRODUCTS: StoreProduct[] = editorialProducts.map((product, index) => ({
  id: `muestra-${product.id}`,
  sku: product.sku,
  name: product.name,
  description: product.description,
  // El catálogo editorial está en USD; se presenta en MXN redondeado.
  price: Math.round(product.price * 18),
  currency: "MXN",
  imageUrl: product.imageUrl,
  category: CATEGORY_MAP[product.category] ?? "Piedras",
  availability: index === 3 ? "out_of_stock" : "available",
}));

export function sampleProductsFor(category: StoreCategory): StoreProduct[] {
  return SAMPLE_PRODUCTS.filter((product) => product.category === category);
}
