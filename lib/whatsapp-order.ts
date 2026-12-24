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

import { whatsappUrl } from "./format.ts";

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

const LOCAL_IMAGE_ORIGIN = "https://storefront-image.invalid";

/** Normaliza las rutas de foto admitidas por la tienda pública. */
export function normalizeStoreImageUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const imageUrl = value.trim();
  if (!imageUrl || /[\u0000-\u001f\\]/.test(imageUrl)) return null;

  if (imageUrl.startsWith("/") && !imageUrl.startsWith("//")) {
    if (imageUrl === "/") return null;
    try {
      const parsed = new URL(imageUrl, LOCAL_IMAGE_ORIGIN);
      return parsed.origin === LOCAL_IMAGE_ORIGIN ? imageUrl : null;
    } catch {
      return null;
    }
  }

  try {
    const parsed = new URL(imageUrl);
    if (
      (parsed.protocol !== "https:" && parsed.protocol !== "http:") ||
      !parsed.hostname ||
      parsed.username ||
      parsed.password
    ) {
      return null;
    }
    return parsed.href;
  } catch {
    return null;
  }
}

export function isValidStoreImageUrl(value: unknown): value is string {
  return normalizeStoreImageUrl(value) !== null;
}

export type OrderLine = {
  id: string;
  name: string;
  price: number;
  quantity: number;
  currency?: string;
  imageUrl?: string;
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

function absoluteImageUrl(imageUrl: string | undefined, baseUrl?: string): string {
  if (!imageUrl?.trim()) return "";

  try {
    const url = new URL(imageUrl.trim(), baseUrl);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : "";
  } catch {
    return "";
  }
}

/**
 * Mensaje que recibe la tienda. Incluye folio interno y, si hay base pública,
 * un enlace directo a la foto real de cada pieza.
 */
export function buildOrderMessage(lines: readonly OrderLine[], baseUrl?: string): string {
  if (lines.length === 0) return "";

  const items = lines.map((line) => {
    const detalle = `• ${line.quantity}× ${line.name} (#${line.id}) — ${formatMoney(
      line.price * line.quantity,
      line.currency ?? "MXN",
    )}`;
    const foto = absoluteImageUrl(line.imageUrl, baseUrl);
    return foto ? `${detalle}\n  Foto: ${foto}` : detalle;
  });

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
  baseUrl?: string,
): string {
  if (!isWhatsAppReady(rawPhone)) return "";
  const message = buildOrderMessage(lines, baseUrl);
  if (!message) return "";
  return whatsappUrl(normalizeWhatsAppDigits(rawPhone), message);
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
