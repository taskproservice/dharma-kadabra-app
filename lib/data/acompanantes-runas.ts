/**
 * Quiénes acompañan una lectura o la creación de una runa.
 *
 * Los datos salen del equipo del sitio; aquí solo se decide QUIÉN aparece.
 *
 * PENDIENTE de confirmar con Paola:
 * - Que esta sea la lista completa de quienes leen o crean runas.
 * - Que Mateo Sánchez siga en el equipo. La portada retiró su tarjeta porque su
 *   retrato era un marcador de posición; por eso aquí va con monograma.
 */
import { portraitForGuide } from "@/components/dk/agenda/guide-portraits";
import { collaborators, getInitials } from "@/lib/data/collaborators";
import { ACOMPANANTE_CUALQUIERA, type Acompanante } from "@/lib/runas-pedido";

const paola = portraitForGuide("Paola Hernández")!;
const mateo = collaborators.find((persona) => persona.id === "mateo-sanchez")!;

export const ACOMPANANTES_RUNAS: Acompanante[] = [
  {
    slug: "paola-hernandez",
    nombre: paola.name,
    rol: "CEO y fundadora",
    especialidad: "Experta en creación de runas",
    iniciales: getInitials(paola.name),
    foto: { src: paola.src, encuadre: paola.focus, zoom: paola.thumbZoom },
  },
  {
    slug: mateo.id,
    nombre: mateo.name,
    rol: mateo.specialty,
    especialidad: "Lectura e interpretación",
    iniciales: getInitials(mateo.name),
    foto: null,
  },
  {
    slug: ACOMPANANTE_CUALQUIERA,
    nombre: "Quien esté disponible",
    rol: "Equipo Dharma Kadabra",
    especialidad: "Te asignamos a quien tenga lugar",
    iniciales: "✦",
    foto: null,
  },
];
