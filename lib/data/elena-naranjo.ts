/**
 * Psic. Elena Naranjo · contenido compartido de su landing y de su tarjeta.
 *
 * El texto sale de la referencia que entregó el cliente
 * (`docs/references/colaboradores/elena-naranjo.md`, portada de
 * `DK_LANDING_ELENA.html`). No añadir datos, precios ni credenciales que no
 * estén ahí.
 */

import { BRAND_EMAIL, mailtoUrl } from "@/lib/brand";
import { whatsappUrl } from "@/lib/format";

/** Solo dígitos con lada, p. ej. 5216641234567. Vacío: los botones escriben al correo. */
// TODO: falta el número de la Psic. Elena.
const WHATSAPP: string = "";

// TODO: la referencia lo marca como provisional; hoy es el correo general de la marca.
const CORREO = BRAND_EMAIL;

/**
 * La cita se pide en `/agenda`, como el resto del sitio. La psicoterapia no está
 * entre los servicios agendables (`AGENDABLE_SERVICES`), así que va sin
 * `?servicio=`; el correo queda como canal secundario por escrito.
 */
export const contacto = {
  correo: CORREO,
  href: "/agenda",
  accion: "Agendar mi primera cita",
  correoHref:
    WHATSAPP
      ? whatsappUrl(WHATSAPP, "Hola Psic. Elena, me gustaría agendar una primera cita.")
      : mailtoUrl("Primera cita · Psic. Elena Naranjo"),
};

export const elena = {
  nombre: "Psic. Elena Naranjo",
  ruta: "/colaboradores/elena-naranjo",
  especialidad: "Psicoterapia cognitivo conductual",
  foto: {
    src: "/media/colaboradores/elena-naranjo.jpg",
    width: 864,
    height: 1152,
    alt: "Psic. Elena Naranjo sonriendo, sentada en su consultorio",
  },
} as const;
