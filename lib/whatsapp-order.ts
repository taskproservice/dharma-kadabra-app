/**
 * Pedido por WhatsApp · Dharma Kadabra
 *
 * Lógica pura del carrito: arma el mensaje del pedido y la URL de wa.me.
 * Se separa del componente para poder probarla sin navegador (`npm test`).
 *
 * El número debe ir con código de país y SIN el signo «+» ni espacios:
 *   52 1 664 123 4567 → "5216641234567"
 * México cambió a 10 dígitos: WhatsApp espera `52` + los 10 del número.
 */

/** Normaliza lo que el usuario escribe en la variable de entorno. */
export function normalizeWhatsAppDigits(raw: string | undefined | null): string {
  return (raw ?? "").replace(/\D/g, "");
}

/**
 * ¿El número sirve para armar un enlace?
 *
 * Exige al menos 10 dígitos y descarta los marcadores de ejemplo que trae
 * `.env.example` (`5216641234567`), para no abrir un chat con un número
 * inexistente pensando que está configurado.
 */
export function isWhatsAppReady(raw: string | undefined | null): boolean {
  const digits = normalizeWhatsAppDigits(raw);
  if (digits.length < 10) return false;
  if (digits.endsWith("1234567") || digits.endsWith("12345678")) return false;
  return true;
}

/**
 * Precio con moneda EXPLÍCITA: `MXN 1,600` / `USD 40`.
 *
 * Con el símbolo por defecto, `Intl` devuelve «$1,600» para MXN — y en un
 * carrito que admite las dos monedas eso es ambiguo: quien empaca no sabe si
 * son pesos o dólares. `currencyDisplay: "code"` lo deja sin lugar a duda.
 */
export function formatMoney(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat("es-MX", {
      style: "currency",
      currency,
      currencyDisplay: "code",
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    // Moneda desconocida: se muestra el número con el código tal cual.
    return `${currency} ${amount.toLocaleString("es-MX")}`;
  }
}

export type OrderLine = {
  id: string;
  name: string;
  price: number;
  quantity: number;
  currency?: string;
};

/** Totales por moneda (el carrito admite MXN y USD a la vez). */
export function orderTotals(lines: readonly OrderLine[]): Array<[string, number]> {
  const map = new Map<string, number>();
  for (const line of lines) {
    const currency = line.currency ?? "MXN";
    map.set(currency, (map.get(currency) ?? 0) + line.price * line.quantity);
  }
  return [...map.entries()];
}

/**
 * Mensaje que recibe la tienda. Incluye folio interno de cada pieza para que
 * la persona sepa exactamente qué empacar.
 */
export function buildOrderMessage(lines: readonly OrderLine[]): string {
  if (lines.length === 0) return "";

  const items = lines.map(
    (line) =>
      `• ${line.quantity}× ${line.name} (#${line.id}) — ${formatMoney(
        line.price * line.quantity,
        line.currency ?? "MXN",
      )}`,
  );

  const total = orderTotals(lines)
    .map(([currency, amount]) => formatMoney(amount, currency))
    .join(" + ");

  return [
    "Hola, me gustaría completar mi pedido en la tienda de Dharma Kadabra:",
    items.join("\n"),
    "",
    `Total estimado: ${total}`,
  ].join("\n");
}

/** URL de wa.me lista para abrir. Cadena vacía si falta número o pedido. */
export function buildOrderWhatsAppUrl(
  rawPhone: string | undefined | null,
  lines: readonly OrderLine[],
): string {
  if (!isWhatsAppReady(rawPhone)) return "";
  const message = buildOrderMessage(lines);
  if (!message) return "";
  return `https://wa.me/${normalizeWhatsAppDigits(rawPhone)}?text=${encodeURIComponent(message)}`;
}

/**
 * Presenta el número para leerlo en pantalla: `52 664 123 4567` → `+52 664 123 4567`.
 * Si no reconoce el patrón devuelve `+<dígitos>` para no ocultar nunca el número real.
 */
export function formatWhatsAppDisplay(raw: string | undefined): string {
  const digits = normalizeWhatsAppDigits(raw);
  if (!digits) return "";
  // México: 52 + 10 dígitos nacionales (formato vigente desde 2019).
  if (digits.length === 12 && digits.startsWith("52")) {
    return `+52 ${digits.slice(2, 5)} ${digits.slice(5, 8)} ${digits.slice(8)}`;
  }
  return `+${digits}`;
}
