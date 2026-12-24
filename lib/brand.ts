/**
 * Constantes de marca · Dharma Kadabra
 *
 * Datos de contacto que antes se repetían en landings, tienda, pies de página
 * y datos editoriales. Un solo lugar para cambiarlos cuando la casa actualice
 * su correo o su nombre comercial.
 */

/** Nombre comercial que se muestra en la UI. */
export const BRAND_NAME = "Dharma Kadabra";

/** Correo general de contacto (soporte, colaboradores, legales). */
export const BRAND_EMAIL = "hola@dharmakadabra.mx";

/** `mailto:` con asunto y cuerpo opcionales, listo para un `href`. */
export function mailtoUrl(
  subject?: string,
  body?: string,
  email: string = BRAND_EMAIL,
): string {
  const parts: string[] = [];
  if (subject) parts.push(`subject=${encodeURIComponent(subject)}`);
  if (body) parts.push(`body=${encodeURIComponent(body)}`);
  return parts.length > 0 ? `mailto:${email}?${parts.join("&")}` : `mailto:${email}`;
}
