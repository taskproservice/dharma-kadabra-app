/**
 * Danilo Contreras · contenido de su landing y de su tarjeta en la Home.
 *
 * El texto sale de la documentación que entregó el Ingeniero, archivada en
 * `docs/references/colaboradores/danilo-contreras.md`. No añadir aquí datos,
 * servicios ni precios que no estén en ella.
 */

import { BRAND_EMAIL, mailtoUrl } from "@/lib/brand";
import { whatsappUrl } from "@/lib/format";

/** Solo dígitos con lada, p. ej. 5216641234567. Vacío: los botones escriben al correo. */
// TODO: falta el número de Danilo.
const WHATSAPP: string = "";

// TODO: la documentación lo marca como provisional; hoy es el correo general de la marca.
const CORREO = BRAND_EMAIL;

/**
 * Su acompañamiento no está entre los servicios de `/agenda`
 * (`AGENDABLE_SERVICES`), así que se agenda escribiéndole.
 */
export const contacto = {
  correo: CORREO,
  href: WHATSAPP
    ? whatsappUrl(WHATSAPP, "Hola, me gustaría agendar un acompañamiento espiritual.")
    : mailtoUrl("Acompañamiento espiritual · Danilo Contreras"),
  accion: WHATSAPP ? "Escribir por WhatsApp" : "Escribir un correo",
};

export const danilo = {
  nombre: "Danilo Contreras",
  ruta: "/colaboradores/danilo-contreras",
  especialidad: "Acompañamiento espiritual y desarrollo de la conciencia",
  entrada:
    "Conecta con tu esencia, eleva tu nivel de conciencia y descubre el propósito que da sentido a tu vida.",
  foto: {
    src: "/media/colaboradores/danilo-contreras.jpg",
    width: 992,
    height: 995,
    alt: "Danilo Contreras, con traje de lino claro y camisa blanca, camina por un sendero arbolado.",
  },

  /* Texto del cliente: se copia sin cambios. */
  intro:
    "Acompaño a personas en procesos de evolución espiritual, autoconocimiento y transformación energética, ayudándolas a conectar con su esencia, elevar su nivel de conciencia y descubrir el propósito que da sentido a sus vidas.",
  enfoque:
    "Mi enfoque integra conocimientos ancestrales, sabiduría espiritual y trabajo energético, creando espacios de exploración interior que permiten reconocer bloqueos, armonizar la energía personal y desarrollar una conexión más profunda con uno mismo y con el entorno.",
  personalizado:
    "A través de un acompañamiento personalizado, facilito procesos orientados a fortalecer el equilibrio interior, expandir la conciencia, despertar el potencial individual y alinear la dimensión espiritual con los objetivos y aspiraciones de cada persona.",
  creencia:
    "Creo que el verdadero crecimiento no consiste únicamente en alcanzar el éxito exterior, sino también en desarrollar",
  creenciaPalabras: ["claridad", "plenitud", "equilibrio", "propósito"],
  mision:
    "Mi misión es acompañar a las personas a recorrer su propio camino espiritual, transformar su energía y descubrir las herramientas interiores necesarias para vivir con mayor conciencia, dirección y plenitud.",

  /* Textos de apoyo de la documentación, derivados de los anteriores. */
  pilares: [
    { titulo: "Conocimientos ancestrales", texto: "La raíz de cada proceso." },
    { titulo: "Sabiduría espiritual", texto: "La guía para mirar hacia adentro." },
    { titulo: "Trabajo energético", texto: "La práctica que armoniza y libera." },
  ],
  etiquetas: ["Reconocer bloqueos", "Armonizar tu energía", "Conectar contigo y tu entorno"],
  areas: [
    {
      id: "equilibrio",
      titulo: "Equilibrio interior",
      texto: "Fortalecer tu centro para sostenerte con calma.",
    },
    {
      id: "conciencia",
      titulo: "Conciencia expandida",
      texto: "Ampliar la mirada sobre ti y sobre tu entorno.",
    },
    {
      id: "potencial",
      titulo: "Potencial individual",
      texto: "Despertar lo que ya vive en ti.",
    },
    {
      id: "dimension",
      titulo: "Dimensión espiritual alineada",
      texto: "Con los objetivos y aspiraciones de cada persona.",
    },
  ],
} as const;
