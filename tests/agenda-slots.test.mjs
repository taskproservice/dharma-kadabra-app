// Verifica la lógica de agenda de lib/use-agenda.ts (portada a JS puro).
const pad = (v) => String(v).padStart(2, "0");
const START = 9, END = 18;
const toLocalDateKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const toLocalTimeKey = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
const slots = () => { const r = []; for (let h = START; h < END; h++) r.push(`${pad(h)}:00`); return r; };
const blockedKeys = (dateKey, blocked) => {
  const s = new Set();
  for (const i of blocked) { const d = new Date(i); if (!Number.isNaN(d.getTime()) && toLocalDateKey(d) === dateKey) s.add(toLocalTimeKey(d)); }
  return s;
};
const available = (dateKey, blocked, now = new Date()) => {
  const isToday = dateKey === toLocalDateKey(now);
  const b = blockedKeys(dateKey, blocked);
  return slots().filter((slot) => {
    if (b.has(slot)) return false;
    if (!isToday) return true;
    const [h, m] = slot.split(":").map(Number);
    return h * 60 + m > now.getHours() * 60 + now.getMinutes();
  });
};
const slotToISO = (dateKey, time) => {
  const [y, mo, d] = dateKey.split("-").map(Number);
  const [h, mi] = time.split(":").map(Number);
  return new Date(y, mo - 1, d, h, mi, 0, 0).toISOString();
};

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
