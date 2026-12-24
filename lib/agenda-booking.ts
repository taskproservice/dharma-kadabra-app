/**
 * Reglas y utilidades puras del flujo público de reserva (`/agenda`).
 *
 * Sin React ni red: se prueban con `node --test`. La parrilla y el cálculo de
 * horarios encimados viven en `lib/agenda-availability.ts`; aquí solo está lo
 * que necesita la vista.
 */

import { fitsWeeklyAvailability, getAvailableSlotsForDate, overlapsAny, slotToISO } from "./agenda-availability.ts";
import type { AvailabilitySlot } from "./availability-settings.ts";
import type { ReadingPaymentOption } from "./data/services.ts";

export const MONTHS = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
] as const;

const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/;
const pad = (value: number) => String(value).padStart(2, "0");

const toKey = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const fromKey = (dateKey: string) => {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, month - 1, day);
};

export function monthKeyOf(date: Date) {
  return toKey(date).slice(0, 7);
}

export function shiftMonthKey(monthKey: string, amount: number) {
  const [year, month] = monthKey.split("-").map(Number);
  return monthKeyOf(new Date(year, month - 1 + amount, 1));
}

export function monthLabel(monthKey: string) {
  const [year, month] = monthKey.split("-");
  return `${MONTHS[Number(month) - 1]} ${year}`;
}

export function shiftDateKey(dateKey: string, amount: number) {
  const date = fromKey(dateKey);
  date.setDate(date.getDate() + amount);
  return toKey(date);
}

/** Posición en la semana que inicia en lunes: lunes = 0 … domingo = 6. */
export function weekdayIndex(dateKey: string) {
  return (fromKey(dateKey).getDay() + 6) % 7;
}

/** Semanas del mes (lunes a domingo) con `null` en las celdas vacías. */
export function calendarWeeks(monthKey: string) {
  const [year, month] = monthKey.split("-").map(Number);
  const days = new Date(year, month, 0).getDate();
  const cells: Array<string | null> = Array.from(
    { length: weekdayIndex(`${monthKey}-01`) },
    () => null,
  );
  for (let day = 1; day <= days; day += 1) cells.push(`${monthKey}-${pad(day)}`);
  while (cells.length % 7 !== 0) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, week) => cells.slice(week * 7, week * 7 + 7));
}

/** Regla de fechas del estudio: ni días pasados ni domingos. */
export function isBookableDay(dateKey: string, todayKey: string) {
  return dateKey >= todayKey && weekdayIndex(dateKey) !== 6;
}

/**
 * `?fecha=YYYY-MM-DD` es solo una preferencia: devuelve la fecha si existe y es
 * reservable, o `null`. La disponibilidad se sigue consultando a la API.
 */
export function parseRequestedDay(raw: string | undefined, todayKey: string) {
  if (!raw || !DATE_KEY.test(raw)) return null;
  // `2026-02-31` se desborda a marzo: la clave deja de coincidir.
  return toKey(fromKey(raw)) === raw && isBookableDay(raw, todayKey) ? raw : null;
}

export function groupSlots(slots: readonly string[]) {
  return [
    { label: "Mañana", slots: slots.filter((slot) => Number(slot.slice(0, 2)) < 12) },
    { label: "Tarde", slots: slots.filter((slot) => Number(slot.slice(0, 2)) >= 12) },
  ].filter((group) => group.slots.length > 0);
}

export type ContactForm = { name: string; email: string; phone: string };
export type ContactErrors = Partial<Record<keyof ContactForm, string>>;

/** Mismos mínimos que `customerBookingSchema` en `POST /api/appointments`. */
export function validateContact(form: ContactForm): ContactErrors {
  const errors: ContactErrors = {};
  if (form.name.trim().length < 2) errors.name = "Escribe tu nombre completo.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim()))
    errors.email = "Escribe un correo válido, por ejemplo nombre@correo.com.";
  if (form.phone.trim().length < 8) errors.phone = "Escribe un teléfono de al menos 8 dígitos.";
  return errors;
}

/** Enlace a la agenda con los mismos parámetros que ya acepta la página. */
export function agendaHref(
  serviceId: string,
  dateKey: string | null,
  extra: { acompanante?: string | null; runa?: string | null; guia?: string | null; pago?: ReadingPaymentOption | null } = {},
) {
  const { acompanante, runa, guia, pago } = extra;
  return [
    `/agenda?servicio=${serviceId}`,
    dateKey && `fecha=${dateKey}`,
    acompanante && `acompanante=${acompanante}`,
    runa && `runa=${runa}`,
    guia && `guia=${guia}`,
    pago && `pago=${pago}`,
  ]
    .filter(Boolean)
    .join("&");
}

/** Opción «Quien esté disponible» del selector de guía. */
export const ANY_GUIDE = "cualquiera";

/**
 * ¿La cuenta `name` corresponde al slug de un acompañante? Tolera cuentas con
 * nombre corto o segundo apellido («Paola», «Paola Hernández Ruiz»).
 */
export function matchesGuideSlug(name: string, slug: string) {
  const own = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");
  return own !== "" && (own === slug || own.startsWith(`${slug}-`) || slug.startsWith(`${own}-`));
}

export type GuideAgenda = {
  assigneeId: string | null;
  blocked: readonly string[];
  /** Horas que marcó la guía; vacío o ausente = horario completo. */
  weekly?: readonly AvailabilitySlot[];
};

const attends = (agenda: GuideAgenda, instant: string) =>
  fitsWeeklyAvailability(new Date(instant), agenda.weekly ?? []);

/** Horarios del día en los que al menos una de las agendas tiene lugar. */
export function freeSlotsForDate(dateKey: string, agendas: readonly GuideAgenda[], now: Date = new Date()) {
  const free = new Set(
    agendas.flatMap((agenda) =>
      getAvailableSlotsForDate(dateKey, agenda.blocked, now).filter((slot) => attends(agenda, slotToISO(dateKey, slot))),
    ),
  );
  return [...free].sort();
}

/** Primera guía con ese horario libre, en el orden recibido. */
export function firstFreeGuide(agendas: readonly GuideAgenda[], instant: string) {
  return agendas.find((agenda) => attends(agenda, instant) && !overlapsAny(instant, agenda.blocked))?.assigneeId ?? null;
}
