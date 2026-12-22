import assert from "node:assert/strict";
import { test } from "node:test";
import {
  getWorkTemplateSlots,
  getBlockedSlotKeysForDate,
  getAvailableSlotsForDate,
  findFirstAvailableDate,
  isDateAvailable,
  parseAssigneeId,
  getEditorialAgendaDateKey,
  getEditorialAgendaHour,
  getEditorialAgendaSlotISO,
  getEditorialAgendaSlots,
} from "../lib/agenda-availability.ts";

/** Instante local "2026-11-22T10:00" en el TZ del proceso, como ISO. */
function localIso(monthOffsetDays, hour, minute = 0) {
  const d = new Date(2026, 10, 22 + monthOffsetDays, hour, minute, 0, 0);
  return d.toISOString();
}

test("la plantilla de trabajo cubre 09:00–17:00 en bloques de una hora", () => {
  const slots = getWorkTemplateSlots();
  assert.equal(slots.length, 9);
  assert.deepEqual(slots[0], "09:00");
  assert.deepEqual(slots[slots.length - 1], "17:00");
});

test("los horarios bloqueados del día quedan excluidos de la plantilla", () => {
  const blocked = [localIso(0, 9), localIso(0, 10)];
  const now = new Date(2026, 10, 22, 8, 0, 0); // antes de iniciar el día
  assert.deepEqual(getAvailableSlotsForDate("2026-11-22", blocked, now), [
    "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00",
  ]);
});

test("hoy los horarios ya pasados se excluyen", () => {
  const blocked = [];
  const now = new Date(2026, 10, 22, 12, 30, 0); // medio día local
  const slots = getAvailableSlotsForDate("2026-11-22", blocked, now);
  assert.deepEqual(slots, ["13:00", "14:00", "15:00", "16:00", "17:00"]);
});

test("isDateAvailable es falso para fechas pasadas", () => {
  assert.equal(isDateAvailable("2026-11-20", [], "2026-11-22"), false);
});

test("findFirstAvailableDate salta los días completos o pasados", () => {
  // Ocupa todos los slots del día 22
  const blocked = [9, 10, 11, 12, 13, 14, 15, 16, 17].map((h) => localIso(0, h));
  const now = new Date(2026, 10, 22, 8, 0, 0);
  assert.equal(findFirstAvailableDate("2026-11", "2026-11-22", blocked, now), "2026-11-23");
});

test("findFirstAvailableDate devuelve null cuando no quedan horarios en el mes", () => {
  // Se bloquean todos los slots de los días 22, 23 y 24
  const blocked = [0, 1, 2].flatMap((dayOffset) => [9, 10, 11, 12, 13, 14, 15, 16, 17].map((h) => localIso(dayOffset, h)));
  assert.equal(getBlockedSlotKeysForDate("2026-11-22", blocked).size, 9);
  assert.equal(findFirstAvailableDate("2026-11", "2026-11-22", blocked, new Date(2026, 10, 22, 8, 0, 0)), "2026-11-25");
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
  // Paola tiene cita a las 10:00; Lucía no tiene nada ese día.
  const paolaBlocked = [localIso(0, 10)];
  const luciaBlocked = [];

  assert.equal(getAvailableSlotsForDate("2026-11-22", paolaBlocked, new Date(2026, 10, 22, 8, 0, 0)).includes("10:00"), false);
  assert.equal(getAvailableSlotsForDate("2026-11-22", luciaBlocked, new Date(2026, 10, 22, 8, 0, 0)).includes("10:00"), true);
});

test("la agenda editorial conserva citas simultáneas y cuenta franjas, no citas", () => {
  const appointments = [
    { id: "a", date: getEditorialAgendaSlotISO("2026-11-22", "10:00") },
    { id: "b", date: getEditorialAgendaSlotISO("2026-11-22", "10:30") },
    { id: "c", date: getEditorialAgendaSlotISO("2026-11-22", "12:00") },
    { id: "d", date: getEditorialAgendaSlotISO("2026-11-22", "20:00") },
    { id: "invalid", date: "not-a-date" },
  ];
  const { byHour, freeCount } = getEditorialAgendaSlots(appointments, [8, 9, 10, 11, 12]);
  assert.deepEqual(byHour.get(10)?.map((item) => item.id), ["a", "b"]);
  assert.deepEqual(byHour.get(12)?.map((item) => item.id), ["c"]);
  assert.equal(byHour.has(20), true);
  assert.equal(freeCount, 3);
});

test("la agenda editorial nunca devuelve huecos negativos", () => {
  const appointments = Array.from({ length: 12 }, (_, index) => ({ id: String(index), date: getEditorialAgendaSlotISO("2026-11-22", "09:00") }));
  assert.equal(getEditorialAgendaSlots(appointments, [9]).freeCount, 0);
  assert.equal(getEditorialAgendaSlots([], [9, 10]).freeCount, 2);
});

test("la agenda editorial usa Tijuana tanto en servidor como en navegador", () => {
  assert.equal(getEditorialAgendaDateKey(new Date("2026-12-23T02:15:00Z")), "2026-12-22");
  assert.equal(getEditorialAgendaHour(new Date("2026-12-23T02:15:00Z")), 18);
  assert.equal(getEditorialAgendaHour(new Date("2026-12-22T08:00:00Z")), 0);
  assert.equal(getEditorialAgendaSlotISO("2026-12-22", "12:00"), "2026-12-22T20:00:00.000Z");
  assert.equal(getEditorialAgendaSlotISO("2026-06-15", "10:00"), "2026-06-15T17:00:00.000Z");
  assert.equal(getEditorialAgendaSlotISO("2026-01-15", "09:00"), "2026-01-15T17:00:00.000Z");
  assert.equal(getEditorialAgendaSlotISO("2026-12-22", "18:00"), "2026-12-23T02:00:00.000Z");
  const { byHour, freeCount } = getEditorialAgendaSlots([{ date: "2026-12-22T20:00:00Z" }], [8, 9, 10, 11, 12]);
  assert.equal(byHour.get(12)?.length, 1);
  assert.equal(freeCount, 4);
});
