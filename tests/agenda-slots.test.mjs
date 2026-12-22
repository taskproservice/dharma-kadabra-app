// La agenda pública usa estas mismas funciones a través de lib/use-agenda.ts.
import {
  getAvailableSlotsForDate as available,
  getWorkTemplateSlots as slots,
  slotToISO,
  toLocalDateKey,
} from "../lib/agenda-availability.ts";

let pass = 0, fail = 0;
const t = (name, cond, extra = "") => { if (cond) { pass++; console.log(`ok  ${name}`); } else { fail++; console.log(`FAIL ${name} ${extra}`); } };

// Un día futuro: todos los slots menos el ocupado
const future = "2027-06-15";
const blockedISO = [slotToISO(future, "10:00"), slotToISO(future, "16:00")];
const free = available(future, blockedISO);
t("9 slots base (09–17)", slots().length === 9);
t("día futuro: 7 libres de 9", free.length === 7, `→ ${free.length}`);
t("excluye 10:00", !free.includes("10:00"));
t("excluye 16:00", !free.includes("16:00"));
t("incluye 09:00 y 17:00", free.includes("09:00") && free.includes("17:00"));

// Hoy: las horas pasadas no cuentan
const now = new Date(2027, 5, 15, 12, 30);
const todayKey = toLocalDateKey(now);
const freeToday = available(todayKey, [], now);
t("hoy 12:30: solo 13:00–17:00", freeToday[0] === "13:00" && freeToday.at(-1) === "17:00", `→ ${freeToday}`);
t("hoy excluye 12:00", !freeToday.includes("12:00"));

// slotToISO respeta la hora local (no UTC)
const iso = slotToISO("2027-01-15", "10:00");
t("slotToISO es ISO válido", !Number.isNaN(new Date(iso).getTime()), iso);
t("slotToISO conserva la hora local", new Date(iso).getHours() === 10, iso);

// Un bloqueo de otra fecha no contamina
const cross = available("2027-06-16", blockedISO);
t("otro día no contamina", cross.length === 9, `→ ${cross.length}`);

console.log(`\n${pass} pass · ${fail} fail`);
process.exit(fail ? 1 : 0);
