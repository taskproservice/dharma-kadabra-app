/**
 * Contrato entre `/lecturas/runas`, la tienda y la agenda.
 *
 * La página arma los enlaces y las otras dos leen los mismos parámetros
 * (`runa`, `acompanante`). Módulo puro y sin imports: se prueba con `node --test`.
 */

export type Runa = {
  id: string;
  glifo: string;
  nombre: string;
  palabra: string;
  significado: string;
};

export type Acompanante = {
  slug: string;
  nombre: string;
  rol: string;
  especialidad: string;
  /** Se muestran cuando no hay foto confirmada. */
  iniciales: string;
  foto: { src: string; encuadre: string; zoom: number } | null;
};

/** `runa=elige-por-mi`: la runa la elige el acompañante. */
export const RUNA_ELIGE_POR_MI = "elige-por-mi";
/** `acompanante=cualquiera`: la primera persona con lugar. */
export const ACOMPANANTE_CUALQUIERA = "cualquiera";

type Parametro = string | string[] | undefined;
const primero = (valor: Parametro) => (Array.isArray(valor) ? valor[0] : valor)?.trim().toLowerCase();

/** Id de runa reconocido, `elige-por-mi`, o `null` si el enlace no trae una válida. */
export function leerRuna(valor: Parametro, runas: readonly Pick<Runa, "id">[]): string | null {
  const id = primero(valor);
  if (!id) return null;
  return id === RUNA_ELIGE_POR_MI || runas.some((runa) => runa.id === id) ? id : null;
}

/** Slug de acompañante reconocido o `null`. */
export function leerAcompanante(valor: Parametro, equipo: readonly Pick<Acompanante, "slug">[]): string | null {
  const slug = primero(valor);
  return slug && equipo.some((persona) => persona.slug === slug) ? slug : null;
}

export const tiendaRunaHref = (runaId: string) => `/tienda?runa=${runaId}`;

export const comprarRunaHref = (runaId: string | null, acompanante: string) =>
  `/tienda?runa=${runaId ?? RUNA_ELIGE_POR_MI}&acompanante=${acompanante}#personalizado`;

export const agendarRunaHref = (runaId: string | null, acompanante: string) =>
  `/agenda?servicio=runas&acompanante=${acompanante}&runa=${runaId ?? RUNA_ELIGE_POR_MI}`;

export function informesRunaHref(runa: Runa | null, acompanante: Pick<Acompanante, "nombre">) {
  const cuerpo = [
    "Hola, quiero pedir una runa.",
    `Runa: ${runa?.nombre ?? "que me elijan"}`,
    `Acompañante: ${acompanante.nombre}`,
    "",
    "Mi nombre:",
    "Mi teléfono:",
  ].join("\n");
  return `mailto:hola@dharmakadabra.mx?subject=${encodeURIComponent("Quiero mi runa")}&body=${encodeURIComponent(cuerpo)}`;
}

/**
 * Nombre del servicio con la runa incluida.
 *
 * `Appointment.service` es texto libre: guardarla ahí la lleva al panel, al
 * correo y a «Mi cuenta» sin migrar la base de datos.
 */
export function servicioConRuna(servicio: string, runaId: string | null, runas: readonly Runa[]) {
  if (!runaId) return servicio;
  const runa = runas.find((item) => item.id === runaId);
  if (runa) return `${servicio} · Runa: ${runa.nombre}`;
  return runaId === RUNA_ELIGE_POR_MI ? `${servicio} · Runa: la elige su guía` : servicio;
}
