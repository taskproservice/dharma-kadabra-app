/**
 * Formato y enlaces compartidos · Dharma Kadabra
 *
 * Una sola fuente para lo que antes se repetía en dashboards, tienda,
 * agenda y landings: moneda, zona horaria del estudio, clave de fecha
 * civil y URLs de WhatsApp. Todo es puro (sin React ni red), así que se
 * puede probar con `node --test`.
 */

/** Zona horaria del estudio (Tijuana): igual en servidor y navegador. */
export const STUDIO_TIME_ZONE = "America/Tijuana";

/**
 * Precio de sesión o pieza en pesos con el símbolo de la casa: `$1,333 MXN`.
 * Se usa en tarjetas, agenda y landings de lectura.
 */
export function formatMXN(amount: number): string {
  return `$${new Intl.NumberFormat("es-MX").format(amount)} MXN`;
}

/**
 * Importe monetario con estilo de moneda y sin centavos: `$1,333`.
 * Se usa en las tablas y KPIs del dashboard, donde la columna ya indica MXN.
 */
export function formatCurrencyMXN(amount: number): string {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Fecha civil `YYYY-MM-DD` en la zona del estudio.
 * `en-CA` produce el orden ISO sin depender del locale del navegador.
 */
export function civilDateKey(date: Date, timeZone: string = STUDIO_TIME_ZONE): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

/**
 * URL de wa.me lista para abrir. `digits` solo lleva números
 * (código de país incluido, sin «+»); `message` se codifica entero.
 * Sin mensaje se abre el chat a secas (`https://wa.me/<digits>`).
 */
export function whatsappUrl(digits: string, message = ""): string {
  return message
    ? `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
    : `https://wa.me/${digits}`;
}
