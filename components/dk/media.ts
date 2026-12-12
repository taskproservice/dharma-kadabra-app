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
  /** Aro y cuadro: piezas del altar 3D que faltaban en el set. */
  aro: "/images/dk/aro.webp",
  cuadro: "/images/dk/cuadro.webp",
  /** Ambientes: bosque y calma. */
  bosque: "/images/dk/bosque.webp",
  calma: "/images/dk/calma.webp",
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
 * Ambientes del prototipo. Antes apuntaban a «taller» y «yantra» porque las
 * imágenes no estaban en el repositorio; ya llegaron, así que se usan las
 * reales.
 */
export const ATMOSPHERE = {
  bosque: "bosque",
  calma: "calma",
} as const satisfies Record<string, DkImageKey>;

/**
 * Las ocho piezas que flotan en el altar 3D del hero. El orden importa: el
 * shader usa el índice como semilla (`seed`), así que cambiarlo altera el
 * barrido de luz de cada talismán.
 */
export const ALTAR_PIECES = [
  "flor",
  "yantra",
  "cuadro",
  "ovalo",
  "gota",
  "rombo",
  "aro",
  "moneda",
] as const satisfies readonly DkImageKey[];
