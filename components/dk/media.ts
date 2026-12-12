/**
 * Imágenes del sistema visual 2027.
 *
 * Las piezas del prototipo de Claude viven en `public/images/dk/*.webp`.
 * Se consumen con `<img>` nativo (no `next/image`) porque son imágenes
 * pequeñas ya optimizadas en WebP y porque el prototipo las usa como
 * `background-image` en varios lugares. Con `<img>` el navegador las
 * cachea sin pasar por el optimizador de Next.
 */

export const DK_IMAGES = {
  logo: "/images/dk/logo.webp",
  flor: "/images/dk/flor.webp",
  gota: "/images/dk/gota.webp",
  moneda: "/images/dk/moneda.webp",
  ovalo: "/images/dk/ovalo.webp",
  rombo: "/images/dk/rombo.webp",
  yantra: "/images/dk/yantra.webp",
  /** Retrato de la fundadora. */
  paola: "/images/dk/paola.webp",
  /** Taller: manos trabajando con cuentas y piedras. */
  taller: "/images/dk/taller.webp",
  /** Equipo / guías. */
  isabel: "/images/dk/isabel.webp",
  lucia: "/images/dk/lucia.webp",
  mateo: "/images/dk/mateo.webp",
} as const;

export type DkImageKey = keyof typeof DK_IMAGES;

/** Símbolos de servicio → sello visual. */
export const SERVICE_SYMBOL_IMAGE: Record<string, DkImageKey> = {
  "✧": "flor",
  "ᚱ": "rombo",
};

/**
 * El prototipo nombraba las imágenes por clave ("bosque", "calma"). Esas dos
 * no existen en el set entregado; se usan las más cercanas en tono para que
 * la sección de pilares y el cierre sigan teniendo fotografía.
 */
export const ATMOSPHERE = {
  bosque: "taller",
  calma: "yantra",
} as const satisfies Record<string, DkImageKey>;
