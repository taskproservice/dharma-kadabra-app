/**
 * Servicios agendables de la casa (sesiones con guía).
 *
 * Misma idea que `products.ts` / `collaborators.ts`: estructura lista para
 * migrar a un modelo `Service` de Prisma y conectar con la Agenda.
 */

import { formatMXN } from "../format.ts";
export type ServiceId = "registros-akashicos" | "lectura-de-runas";

export type Service = {
  id: ServiceId;
  name: string;
  /** Frase editorial que resume la esencia del servicio. */
  essence: string;
  description: string;
  /** Variante de la landing cuando la descripción global compara las lecturas. */
  landingDescription?: string;
  duration: string;
  price: number;
  /** Símbolo decorativo mostrado en la tarjeta. */
  symbol: string;
};

export const services: Service[] = [
  {
    id: "registros-akashicos",
    name: "Lectura de Registros Akáshicos",
    essence: "La memoria del alma",
    description:
      "Todo lo que tu alma ha vivido y aprendido habita en una memoria sutil. En esta sesión abrimos ese espacio para escuchar sus respuestas, traer luz a tus encrucijadas y reconectar con tu verdad interior.",
    duration: "77 min",
    price: 1333,
    symbol: "✧",
  },
  {
    id: "lectura-de-runas",
    name: "Lectura de Runas",
    essence: "La brújula terrenal",
    description:
      "Las runas son una brújula terrenal: símbolos antiguos que leen tu momento presente y orientan tus próximos pasos con claridad. Donde los Registros guardan la memoria del alma, las runas iluminan el camino concreto que caminas hoy.",
    landingDescription:
      "Las runas son una brújula terrenal: símbolos antiguos que leen tu momento presente y orientan tus próximos pasos con claridad. Iluminan el camino concreto que caminas hoy.",
    duration: "77 min",
    price: 1111,
    symbol: "ᚱ",
  },
];

/** Precio de sesión en MXN: `$1,333 MXN`. */
export const formatSessionPrice = formatMXN;

export type ReadingPaymentOption = "deposit" | "full";
export const READING_DEPOSIT_PERCENT = 30;
export const READING_FULL_DISCOUNT_PERCENT = 15;
export const DEFAULT_READING_PAYMENT_OPTION: ReadingPaymentOption = "deposit";

export function parseReadingPaymentOption(value: unknown): ReadingPaymentOption | null {
  return value === "deposit" || value === "full" ? value : null;
}

/**
 * La reserva y Stripe pactan pesos enteros de MXN (como el anticipo histórico).
 * Se redondea el cargo al peso más cercano; el 70% es el saldo exacto restante.
 * El monto de pago total incluye el descuento y no deja saldo.
 */
export function readingPayment(price: number, option: ReadingPaymentOption = DEFAULT_READING_PAYMENT_OPTION) {
  const depositAmount = Math.round((price * READING_DEPOSIT_PERCENT) / 100);
  const fullAmount = Math.round((price * (100 - READING_FULL_DISCOUNT_PERCENT)) / 100);
  const depositRemaining = price - depositAmount;
  return {
    option,
    price,
    depositAmount,
    depositRemaining,
    fullAmount,
    discountAmount: price - fullAmount,
    amount: option === "deposit" ? depositAmount : fullAmount,
    remainingAmount: option === "deposit" ? depositRemaining : 0,
  };
}

/** Misma etiqueta y detalle en agenda y diálogo de reserva. */
export function readingPaymentChoices(price: number) {
  const payment = readingPayment(price);
  return [
    {
      value: "deposit" as const,
      label: `Anticipo del ${READING_DEPOSIT_PERCENT}%`,
      amount: payment.depositAmount,
      detail: `Para apartar tu sesión; pagas ${formatMXN(payment.depositRemaining)} (${100 - READING_DEPOSIT_PERCENT}%) después, en sesión.`,
    },
    {
      value: "full" as const,
      label: "Pago total por adelantado",
      amount: payment.fullAmount,
      detail: `${READING_FULL_DISCOUNT_PERCENT}% de descuento; ahorras ${formatMXN(payment.discountAmount)}. No queda saldo.`,
    },
  ];
}

/** Nota breve para los resúmenes de las landings. */
export function readingPaymentNote(price: number) {
  const payment = readingPayment(price);
  return `Anticipo del ${READING_DEPOSIT_PERCENT}%: ${formatMXN(payment.depositAmount)} (restan ${formatMXN(payment.depositRemaining)}); pago total por adelantado: ${formatMXN(payment.fullAmount)} con ${READING_FULL_DISCOUNT_PERCENT}% de descuento.`;
}

export function readingPaymentLabel(option: ReadingPaymentOption | null | undefined) {
  if (option === "full") return `Pago total con ${READING_FULL_DISCOUNT_PERCENT}% de descuento`;
  if (option === "deposit") return `Anticipo del ${READING_DEPOSIT_PERCENT}%`;
  return "Anticipo";
}

/**
 * Landing pública de cada lectura (Fase 2).
 *
 * El slug legible (`akashicos`, `runas`) es el de la URL; el `id` sigue siendo
 * el que valida `POST /api/appointments`, así que no se mezclan.
 */
export const LECTURA_SLUG: Record<string, string> = {
  "registros-akashicos": "akashicos",
  "lectura-de-runas": "runas",
};

/** `/lecturas/akashicos` · `/lecturas/runas` · `/lecturas` como respaldo. */
export const lecturaHref = (serviceId: string) => {
  const slug = LECTURA_SLUG[serviceId];
  return slug ? `/lecturas/${slug}` : "/lecturas";
};
