import assert from "node:assert/strict";
import { test } from "node:test";
import {
  SESSION_MINUTES,
  findFirstAvailableDate,
  getAvailableSlotsForDate,
  getEditorialAgendaDateKey,
  getEditorialAgendaRows,
  getEditorialAgendaTime,
  getWorkTemplateSlots,
  isDateAvailable,
  isWithinStudioHours,
  overlapWindow,
  overlapsAny,
  parseAssigneeId,
  sessionEnd,
  sessionRangeLabel,
  slotToISO,
} from "../lib/agenda-availability.ts";
import { readingPayment, services } from "../lib/data/services.ts";
import { AGENDABLE_SERVICES } from "../types/api.ts";

const DAY = "2026-11-22";
/** Instante de una hora del estudio, `offset` días después del 22 de noviembre. */
const at = (time, offset = 0) => slotToISO(`2026-11-${22 + offset}`, time);
const EARLY = new Date(at("08:00"));
const GRID = ["09:00", "10:30", "12:00", "13:30", "15:00", "16:30"];

test("la parrilla ofrece un inicio cada 90 minutos y la última sesión termina 17:47", () => {
  assert.deepEqual(getWorkTemplateSlots(), GRID);
  assert.equal(sessionRangeLabel("16:30"), "16:30 - 17:47");
  assert.equal(getEditorialAgendaTime(sessionEnd(new Date(at("16:30")))), "17:47");
});

test("los dos catálogos anuncian la duración real y los precios vigentes", () => {
  for (const catalog of [services, AGENDABLE_SERVICES]) {
    assert.ok(catalog.every((service) => service.duration === `${SESSION_MINUTES} min`));
    assert.deepEqual(catalog.map((service) => service.price), [1333, 1111]);
    assert.deepEqual(catalog.map((service) => readingPayment(service.price).depositAmount), [400, 333]);
    assert.deepEqual(catalog.map((service) => readingPayment(service.price).fullAmount), [1133, 944]);
  }
});

test("se rechaza una sesión que empieza antes de las 9:00 o termina después de las 18:00", () => {
  for (const time of [...GRID, "16:43"]) assert.equal(isWithinStudioHours(new Date(at(time))), true, time);
  for (const time of ["08:59", "16:44", "17:00", "18:00", "23:30", "00:00"]) {
    assert.equal(isWithinStudioHours(new Date(at(time))), false, time);
  }
  // 16:43:30 terminaría 18:00:30.
  assert.equal(isWithinStudioHours(new Date(new Date(at("16:43")).getTime() + 30_000)), false);
  // En verano el estudio está en UTC−7: 09:00 = 16:00Z.
  assert.equal(isWithinStudioHours(new Date("2026-07-15T16:00:00Z")), true);
  assert.equal(isWithinStudioHours(new Date("2026-07-15T15:59:00Z")), false);
});

test("se rechaza una sesión que se encima con otra de la misma guía", () => {
  const taken = [at("12:00")];
  for (const time of ["10:44", "11:00", "12:00", "12:30", "13:16"]) assert.equal(overlapsAny(at(time), taken), true, time);
  // Termina justo cuando empieza la otra, o empieza justo cuando termina.
  for (const time of ["10:43", "13:17", "13:30"]) assert.equal(overlapsAny(at(time), taken), false, time);
  assert.equal(overlapsAny(at("12:00"), []), false);
  // El filtro de la base usa el mismo intervalo.
  const { gt, lt } = overlapWindow(new Date(at("12:00")));
  assert.deepEqual([gt, lt].map(getEditorialAgendaTime), ["10:43", "13:17"]);
});

test("una cita anterior en punto oculta todos los inicios con los que se encima", () => {
  assert.deepEqual(getAvailableSlotsForDate(DAY, [at("10:00")], EARLY), ["12:00", "13:30", "15:00", "16:30"]);
  assert.deepEqual(getAvailableSlotsForDate(DAY, [at("17:00")], EARLY), ["09:00", "10:30", "12:00", "13:30", "15:00"]);
  assert.deepEqual(getAvailableSlotsForDate(DAY, [at("12:00", 1)], EARLY), GRID);
});

test("hoy los horarios ya pasados se excluyen", () => {
  assert.deepEqual(getAvailableSlotsForDate(DAY, [], new Date(at("12:30"))), ["13:30", "15:00", "16:30"]);
});

test("isDateAvailable es falso para fechas pasadas", () => {
  assert.equal(isDateAvailable("2026-11-20", [], DAY), false);
});

test("findFirstAvailableDate salta los días completos o pasados", () => {
  const blocked = [0, 1, 2].flatMap((offset) => GRID.map((time) => at(time, offset)));
  assert.equal(findFirstAvailableDate("2026-11", DAY, blocked.slice(0, 6), EARLY), "2026-11-23");
  assert.equal(findFirstAvailableDate("2026-11", DAY, blocked, EARLY), "2026-11-25");
  assert.equal(findFirstAvailableDate("2026-11", "2026-12-01", [], EARLY), null);
});

/* -------------------------------------------------------------------------- */
/* FASE 1 · Disponibilidad por terapeuta                                       */
/* -------------------------------------------------------------------------- */

test("parseAssigneeId: sin parámetro o 'all' = disponibilidad de toda la casa", () => {
  assert.equal(parseAssigneeId(null), null);
  assert.equal(parseAssigneeId(""), null);
  assert.equal(parseAssigneeId("all"), null);
  assert.equal(parseAssigneeId("  all  "), null);
});

test("parseAssigneeId: acepta ids de Prisma y rechaza formatos inválidos", () => {
  assert.equal(parseAssigneeId("clx123abc_-4"), "clx123abc_-4");
  assert.equal(parseAssigneeId("  cmpaw8k9p0000abcd  "), "cmpaw8k9p0000abcd");
  assert.equal(parseAssigneeId("../../etc/passwd"), undefined);
  assert.equal(parseAssigneeId("id con espacios"), undefined);
});

test("cada terapeuta calcula su propia parrilla a partir de sus citas", () => {
  assert.equal(getAvailableSlotsForDate(DAY, [at("10:30")], EARLY).includes("10:30"), false);
  assert.equal(getAvailableSlotsForDate(DAY, [], EARLY).includes("10:30"), true);
});

test("la agenda del equipo muestra cada cita en su hora y solo los huecos reales", () => {
  const { rows, freeCount } = getEditorialAgendaRows(DAY, [
    { id: "a", date: at("10:00") },
    { id: "b", date: at("15:00") },
    { id: "c", date: at("15:00") },
    { id: "d", date: at("20:00") },
    { id: "invalid", date: "not-a-date" },
  ]);
  assert.deepEqual(rows.map(({ time, appointments }) => [time, appointments.map((item) => item.id).join()]), [
    ["10:00", "a"], ["12:00", ""], ["13:30", ""], ["15:00", "b,c"], ["16:30", ""], ["20:00", "d"],
  ]);
  assert.equal(freeCount, 3);
  assert.equal(getEditorialAgendaRows(DAY, []).freeCount, 6);
});

test("las horas son de Tijuana tanto en servidor como en navegador", () => {
  assert.equal(getEditorialAgendaDateKey(new Date("2026-12-23T02:15:00Z")), "2026-12-22");
  assert.equal(getEditorialAgendaTime(new Date("2026-12-23T02:15:00Z")), "18:15");
  assert.equal(getEditorialAgendaTime(new Date("2026-12-22T08:00:00Z")), "00:00");
  assert.equal(slotToISO("2026-12-22", "12:00"), "2026-12-22T20:00:00.000Z");
  assert.equal(slotToISO("2026-06-15", "10:30"), "2026-06-15T17:30:00.000Z");
  assert.equal(slotToISO("2026-01-15", "09:00"), "2026-01-15T17:00:00.000Z");
});
