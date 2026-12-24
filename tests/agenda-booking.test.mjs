// Reglas del flujo público de reserva (/agenda).
import test from "node:test";
import assert from "node:assert/strict";
import {
  agendaHref,
  calendarWeeks,
  groupSlots,
  isBookableDay,
  monthLabel,
  parseRequestedDay,
  shiftDateKey,
  shiftMonthKey,
  validateContact,
} from "../lib/agenda-booking.ts";

const TODAY = "2026-12-22"; // martes

test("?fecha= acepta hoy y días futuros de lunes a sábado", () => {
  assert.equal(parseRequestedDay("2026-12-22", TODAY), "2026-12-22");
  assert.equal(parseRequestedDay("2026-12-26", TODAY), "2026-12-26"); // sábado
  assert.equal(parseRequestedDay("2027-01-04", TODAY), "2027-01-04");
});

test("?fecha= descarta domingos, pasadas, inexistentes y mal formadas", () => {
  for (const raw of ["2026-12-27", "2026-12-21", "2027-02-31", "2026-13-01", "29/12/2026", "hoy", "", undefined]) {
    assert.equal(parseRequestedDay(raw, TODAY), null, String(raw));
  }
});

test("el calendario aplica la misma regla que el enlace", () => {
  assert.equal(isBookableDay("2026-12-27", TODAY), false);
  assert.equal(isBookableDay("2026-12-21", TODAY), false);
  assert.equal(isBookableDay("2026-12-28", TODAY), true);
});

test("las semanas inician en lunes y cubren el mes completo", () => {
  const weeks = calendarWeeks("2026-12"); // el 1 cae en martes
  assert.deepEqual(weeks[0].slice(0, 2), [null, "2026-12-01"]);
  assert.ok(weeks.every((week) => week.length === 7));
  assert.equal(weeks.flat().filter(Boolean).length, 31);
  assert.equal(calendarWeeks("2027-02").length, 4); // febrero exacto: 4 semanas
});

test("mover días y meses cruza el fin de año", () => {
  assert.equal(shiftDateKey("2026-12-31", 1), "2027-01-01");
  assert.equal(shiftDateKey("2027-01-04", -7), "2026-12-28");
  assert.equal(shiftMonthKey("2026-12", 1), "2027-01");
  assert.equal(shiftMonthKey("2027-01", -1), "2026-12");
  assert.equal(monthLabel("2027-01"), "enero 2027");
});

test("los horarios se agrupan en mañana y tarde sin grupos vacíos", () => {
  assert.deepEqual(groupSlots(["09:00", "11:00", "12:00"]), [
    { label: "Mañana", slots: ["09:00", "11:00"] },
    { label: "Tarde", slots: ["12:00"] },
  ]);
  assert.deepEqual(groupSlots(["17:00"]).map((group) => group.label), ["Tarde"]);
  assert.deepEqual(groupSlots([]), []);
});

test("los datos de contacto usan los mismos mínimos que la API", () => {
  assert.deepEqual(validateContact({ name: "Ana", email: "ana@correo.com", phone: "6641234567" }), {});
  assert.deepEqual(Object.keys(validateContact({ name: " A ", email: "ana@", phone: "123" })), ["name", "email", "phone"]);
});

test("el regreso desde el inicio de sesión conserva los parámetros públicos", () => {
  assert.equal(agendaHref("lectura-de-runas", "2026-12-29"), "/agenda?servicio=lectura-de-runas&fecha=2026-12-29");
  assert.equal(agendaHref("registros-akashicos", null), "/agenda?servicio=registros-akashicos");
  assert.equal(agendaHref("lectura-de-runas", "2026-12-29", { pago: "full" }), "/agenda?servicio=lectura-de-runas&fecha=2026-12-29&pago=full");
});
