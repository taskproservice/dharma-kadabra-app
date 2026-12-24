/**
 * Lógica de negocio y utilidades de fechas/horarios para la Agenda Digital.
 *
 * Única fuente de las reglas de horario, para el navegador y el servidor: la
 * parrilla de inicios, la duración de la sesión y cuándo dos citas se enciman.
 * Todo se calcula en la hora del estudio (Tijuana), esté donde esté quien
 * reserva. Las funciones son puras: reciben los inicios ocupados (instantes en
 * ISO) y no hablan con la base de datos; la consulta vive en `lib/availability.ts`.
 */

import type { AvailabilitySlot } from "./availability-settings";
import { STUDIO_TIME_ZONE } from "./format.ts";

export const AGENDA_WEEKDAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"] as const;
export const WEEKDAYS = AGENDA_WEEKDAYS;

/** Horario del estudio: ninguna sesión empieza antes ni termina después. */
export const WORK_TEMPLATE_START_HOUR = 9;
export const WORK_TEMPLATE_END_HOUR = 18;

/** Duración real de una sesión. Debe coincidir con `duration` en `lib/data/services.ts`. */
export const SESSION_MINUTES = 77;
/** Separación entre inicios: la sesión más 13 minutos de descanso. */
export const SLOT_STEP_MINUTES = 90;

const MINUTE_MS = 60 * 1000;
const SESSION_MS = SESSION_MINUTES * MINUTE_MS;

export function pad(value: number) {
  return String(value).padStart(2, "0");
}

export function dateFromKey(dateKey: string) {
  const [year, month, day] = dateKey.split("-").map(Number);
  // Mediodía UTC evita desfases al representar una fecha de calendario.
  return new Date(Date.UTC(year, month - 1, day, 12));
}

export function keyFromDate(date: Date) {
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

export function getMonthKey(date: Date) {
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}`;
}

export function shiftMonth(monthKey: string, amount: number) {
  const [year, month] = monthKey.split("-").map(Number);
  return getMonthKey(new Date(Date.UTC(year, month - 1 + amount, 1, 12)));
}

export function getDaysInMonth(monthKey: string) {
  const [year, month] = monthKey.split("-").map(Number);
  return new Date(Date.UTC(year, month, 0, 12)).getUTCDate();
}

export function getCalendarDates(monthKey: string) {
  const [year, month] = monthKey.split("-").map(Number);
  const firstWeekday = new Date(Date.UTC(year, month - 1, 1, 12)).getUTCDay();
  const mondayOffset = (firstWeekday + 6) % 7;
  const dayCount = getDaysInMonth(monthKey);
  const cellCount = Math.ceil((mondayOffset + dayCount) / 7) * 7;

  return Array.from({ length: cellCount }, (_, index) =>
    keyFromDate(new Date(Date.UTC(year, month - 1, 1 - mondayOffset + index, 12))),
  );
}

/* -------------------------------------------------------------------------- */
/* FASE 1 · Agenda editorial del equipo (hora del estudio)                    */
/* -------------------------------------------------------------------------- */

export const EDITORIAL_AGENDA_TIME_ZONE = STUDIO_TIME_ZONE;
const editorialDateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: EDITORIAL_AGENDA_TIME_ZONE,
  year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});

function editorialDateParts(date: Date) {
  const parts = Object.fromEntries(editorialDateFormatter.formatToParts(date).map(({ type, value }) => [type, value]));
  return { year: Number(parts.year), month: Number(parts.month), day: Number(parts.day), hour: Number(parts.hour), minute: Number(parts.minute) };
}

/** Fecha civil del estudio; igual en servidor y navegador, aunque estén en zonas distintas. */
export function getEditorialAgendaDateKey(date: Date = new Date()) {
  const { year, month, day } = editorialDateParts(date);
  return `${year}-${pad(month)}-${pad(day)}`;
}

/** Hora del estudio "HH:MM" de un instante. */
export function getEditorialAgendaTime(date: Date) {
  const { hour, minute } = editorialDateParts(date);
  return `${pad(hour)}:${pad(minute)}`;
}

/** Convierte una fecha y hora del estudio a un instante ISO (incluye cambios de UTC offset). */
export function getEditorialAgendaSlotISO(dateKey: string, time: string) {
  const [year, month, day] = dateKey.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  const wallTime = Date.UTC(year, month - 1, day, hour, minute || 0);
  let instant = wallTime;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const parts = editorialDateParts(new Date(instant));
    const represented = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute);
    const correction = wallTime - represented;
    if (correction === 0) break;
    instant += correction;
  }
  return new Date(instant).toISOString();
}

/* -------------------------------------------------------------------------- */
/* FASE 1 · Agenda por terapeuta                                               */
/* -------------------------------------------------------------------------- */

/** Límite razonable de longitud para un id de Prisma (cuid/uuid) recibido por query. */
const ASSIGNEE_ID_RE = /^[A-Za-z0-9_-]{1,64}$/;

/**
 * Normaliza el `assigneeId` de una query string:
 * - ausente, vacío o `all` → `null` (disponibilidad de toda la casa).
 * - con formato inválido → `undefined` (la ruta responde 400).
 */
export function parseAssigneeId(raw: string | null | undefined): string | null | undefined {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed === "all") return null;
  return ASSIGNEE_ID_RE.test(trimmed) ? trimmed : undefined;
}

/* -------------------------------------------------------------------------- */
/* Disponibilidad real desde la plantilla de trabajo                           */
/* -------------------------------------------------------------------------- */

const toMinutes = (time: string) => {
  const [hour, minute] = time.split(":").map(Number);
  return hour * 60 + (minute || 0);
};
const toTime = (minutes: number) => `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;

/** Inicios que ofrece la agenda: 09:00, 10:30, 12:00, 13:30, 15:00 y 16:30. */
export function getWorkTemplateSlots() {
  const slots: string[] = [];
  const lastStart = WORK_TEMPLATE_END_HOUR * 60 - SESSION_MINUTES;
  for (let start = WORK_TEMPLATE_START_HOUR * 60; start <= lastStart; start += SLOT_STEP_MINUTES) {
    slots.push(toTime(start));
  }
  return slots;
}

/** Inicio y fin de una sesión: "09:00 - 10:17". */
export function sessionRangeLabel(time: string) {
  return `${time} - ${toTime(toMinutes(time) + SESSION_MINUTES)}`;
}

/** Fin de la sesión que empieza en `start`. */
export function sessionEnd(start: Date) {
  return new Date(start.getTime() + SESSION_MS);
}

/** ¿La sesión completa cabe en el horario del estudio (09:00–18:00, Tijuana)? */
export function isWithinStudioHours(start: Date) {
  const { hour, minute } = editorialDateParts(start);
  // Los segundos cuentan: 16:43:30 terminaría después de las 18:00.
  const startMs = (hour * 60 + minute) * MINUTE_MS + (start.getTime() % MINUTE_MS);
  return (
    startMs >= WORK_TEMPLATE_START_HOUR * 60 * MINUTE_MS &&
    startMs + SESSION_MS <= WORK_TEMPLATE_END_HOUR * 60 * MINUTE_MS
  );
}

/**
 * ¿La guía atiende durante toda la sesión? Cada hora que toca la sesión debe
 * estar marcada en su disponibilidad semanal: la de 10:30 a 11:47 necesita las
 * 10:00 y las 11:00. Sin nada marcado, atiende en el horario completo.
 */
export function fitsWeeklyAvailability(start: Date, weekly: readonly AvailabilitySlot[]) {
  if (weekly.length === 0) return true;
  const { hour, minute } = editorialDateParts(start);
  const weekday = (dateFromKey(getEditorialAgendaDateKey(start)).getUTCDay() + 6) % 7;
  const lastHour = Math.floor((hour * 60 + minute + SESSION_MINUTES - 1) / 60);
  for (let current = hour; current <= lastHour; current += 1) {
    if (!weekly.some((slot) => slot.weekday === weekday && slot.hour === current)) return false;
  }
  return true;
}

/**
 * Inicios (exclusivos) que chocan con una sesión que empieza en `start`. La base
 * no guarda duración, así que toda cita cuenta como una sesión de 77 minutos,
 * también las reservadas cuando se anunciaban 60.
 */
export function overlapWindow(start: Date) {
  return { gt: new Date(start.getTime() - SESSION_MS), lt: sessionEnd(start) };
}

/** ¿Una sesión que empieza en `instant` se encima con alguna de las ocupadas? */
export function overlapsAny(instant: string, blocked: readonly string[]) {
  const { gt, lt } = overlapWindow(new Date(instant));
  return blocked.some((other) => {
    const time = new Date(other).getTime();
    return time > gt.getTime() && time < lt.getTime();
  });
}

/**
 * Filas de un día para la agenda del equipo, en orden: cada inicio con sus citas
 * (también las que no caen en la parrilla actual) y los inicios de la parrilla
 * que no se enciman con ninguna.
 */
export function getEditorialAgendaRows<T extends { date: string }>(dateKey: string, appointments: readonly T[]) {
  const rows = new Map<string, T[]>();
  const valid = appointments.filter((item) => !Number.isNaN(new Date(item.date).getTime()));
  for (const appointment of valid) {
    const time = getEditorialAgendaTime(new Date(appointment.date));
    rows.set(time, [...(rows.get(time) ?? []), appointment]);
  }
  const occupied = valid.map((item) => item.date);
  const free = getWorkTemplateSlots().filter((time) => !overlapsAny(slotToISO(dateKey, time), occupied));
  for (const time of free) rows.set(time, []);
  return {
    rows: [...rows].sort(([a], [b]) => a.localeCompare(b)).map(([time, items]) => ({ time, appointments: items })),
    freeCount: free.length,
  };
}

/**
 * Horarios libres de un día: la parrilla menos los que se enciman con una cita
 * (`blocked`) y los que ya pasaron. `now` es inyectable para pruebas.
 */
export function getAvailableSlotsForDate(dateKey: string, blocked: readonly string[], now: Date = new Date()) {
  return getWorkTemplateSlots().filter((slot) => {
    const instant = slotToISO(dateKey, slot);
    return new Date(instant).getTime() > now.getTime() && !overlapsAny(instant, blocked);
  });
}

/** Instante ISO de una fecha y hora del estudio. */
export const slotToISO = getEditorialAgendaSlotISO;

/** ¿El día tiene al menos un horario disponible? (ignora días pasados) */
export function isDateAvailable(dateKey: string, blocked: readonly string[], todayKey: string, now: Date = new Date()) {
  if (dateKey < todayKey) return false;
  return getAvailableSlotsForDate(dateKey, blocked, now).length > 0;
}

/** Primer día disponible del mes (>= todayKey), o `null` si no hay ninguno. */
export function findFirstAvailableDate(monthKey: string, todayKey: string, blocked: readonly string[], now: Date = new Date()) {
  const dayCount = getDaysInMonth(monthKey);
  for (let day = 1; day <= dayCount; day += 1) {
    const dateKey = `${monthKey}-${pad(day)}`;
    if (isDateAvailable(dateKey, blocked, todayKey, now)) return dateKey;
  }
  return null;
}

export function formatAgendaDate(dateKey: string, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("es-MX", { ...options, timeZone: "UTC" }).format(dateFromKey(dateKey));
}

export function capitalizeEs(value: string) {
  return value.charAt(0).toLocaleUpperCase("es-MX") + value.slice(1);
}

export function formatSlotTime(time: string) {
  const [hourText, minute] = time.split(":");
  const hour = Number(hourText);
  return `${hour % 12 || 12}:${minute} ${hour < 12 ? "AM" : "PM"}`;
}
export const formatTime = formatSlotTime;

export function getLunarPhaseGuidance(phase: string) {
  if (phase === "Luna llena") return "Un momento simbólico para agradecer, soltar y limpiar.";
  if (phase === "Luna nueva") return "Ideal para sembrar intenciones y comenzar un nuevo ciclo.";
  return "Una pausa para escuchar tu intuición y elegir con calma.";
}
