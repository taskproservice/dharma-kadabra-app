/**
 * Densidad de los lienzos del probador y del anillo de runas: al menos 2×
 * (supermuestreo en pantallas 1×) y como máximo 2.5× para no disparar la GPU
 * en teléfonos 3×–4×.
 */
export const densidadLienzo = () => Math.min(2.5, Math.max(2, window.devicePixelRatio || 1));
