// La agenda pública usa estas mismas funciones a través de lib/use-agenda.ts.
import {
  getAvailableSlotsForDate as available,
  getEditorialAgendaDateKey,
  getWorkTemplateSlots as slots,
  slotToISO,
} from "../lib/agenda-availability.ts";

let pass = 0, fail = 0;
const t = (name, cond, extra = "") => { if (cond) { pass++; console.log(`ok  ${name}`); } else { fail++; console.log(`FAIL ${name} ${extra}`); } };

// Un día futuro: todos los slots menos el ocupado
const future = "2027-06-15";
const blockedISO = [slotToISO(future, "10:30"), slotToISO(future, "15:00")];
const free = available(future, blockedISO);
t("6 slots base (09:00–16:30)", slots().length === 6);
t("día futuro: 4 libres de 6", free.length === 4, `→ ${free.length}`);
t("excluye 10:30", !free.includes("10:30"));
t("excluye 15:00", !free.includes("15:00"));
t("incluye 09:00 y 16:30", free.includes("09:00") && free.includes("16:30"));

// Hoy: las horas pasadas no cuentan
const now = new Date(slotToISO(future, "12:30"));
const freeToday = available(getEditorialAgendaDateKey(now), [], now);
t("hoy 12:30: solo 13:30–16:30", freeToday[0] === "13:30" && freeToday.at(-1) === "16:30", `→ ${freeToday}`);
t("hoy excluye 12:00", !freeToday.includes("12:00"));

// slotToISO es hora de Tijuana, esté donde esté el proceso
const iso = slotToISO("2027-01-15", "10:30");
t("slotToISO usa la hora de Tijuana", iso === "2027-01-15T18:30:00.000Z", iso);

// Un bloqueo de otra fecha no contamina
const cross = available("2027-06-16", blockedISO);
t("otro día no contamina", cross.length === 6, `→ ${cross.length}`);

console.log(`\n${pass} pass · ${fail} fail`);
process.exit(fail ? 1 : 0);
