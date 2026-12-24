// Regresión: toda reserva válida respondía 500 porque el candado de la agenda se
// tomaba con `$queryRaw`, que no puede leer el `void` de `pg_advisory_xact_lock`.
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";

// `lib/booking.ts` importa sin extensión y abre Prisma: aquí se sustituye la base.
registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "./prisma" && context.parentURL?.includes("/lib/booking.ts")) {
      return { url: "data:text/javascript,export const prisma = globalThis.__fakePrisma;", shortCircuit: true };
    }
    return next(specifier === "./agenda-availability" ? `${specifier}.ts` : specifier, context);
  },
});

/** Imita a Prisma: `$queryRaw` lee las columnas del resultado; `$executeRaw` solo cuenta filas. */
function fakePrisma(appointments = []) {
  const locks = [];
  const tx = {
    async $queryRaw(strings) {
      if (/pg_advisory_xact_lock/.test(strings.join("?"))) {
        throw Object.assign(new Error("Raw query failed. Failed to deserialize column of type 'void'."), { code: "P2010" });
      }
      return [];
    },
    async $executeRaw(strings, key) {
      locks.push([strings.join("?").includes("_shared") ? "compartido" : "exclusivo", key]);
      return 1;
    },
    appointment: {
      async findFirst({ where }) {
        const { gt, gte, lt } = where.date;
        return appointments.find(({ date, assigneeId }) =>
          (!where.assigneeId || assigneeId === where.assigneeId) &&
          (gt ? date > gt : date >= gte) && date < lt) ?? null;
      },
      async create({ data }) {
        appointments.push(data);
        return data;
      },
    },
  };
  return { appointments, locks, $transaction: (run) => run(tx) };
}

globalThis.__fakePrisma = {};
const { SlotUnavailableError, withSlotLock } = await import("../lib/booking.ts");
const use = (db) => {
  Object.assign(globalThis.__fakePrisma, db);
  return db;
};
const at = (time) => new Date(`2027-01-05T${time}:00-08:00`);
const book = (time, assigneeId) =>
  withSlotLock(at(time), { assigneeId }, (tx) => tx.appointment.create({ data: { date: at(time), assigneeId } }));

test("una reserva válida se guarda, con guía y sin guía", async () => {
  for (const assigneeId of ["paola", null]) {
    const db = use(fakePrisma());
    await book("12:00", assigneeId);
    assert.equal(db.appointments.length, 1);
  }
});

test("la escritura final rechaza un horario que se encima con otra cita de la guía", async () => {
  const db = use(fakePrisma([{ date: at("10:00"), assigneeId: "paola" }]));
  await assert.rejects(book("10:30", "paola"), SlotUnavailableError);
  await book("10:30", "mateo");
  await book("12:00", "paola");
  assert.equal(db.appointments.length, 3);
});

test("el candado de la casa se pide exclusivo de entrada, sin subir desde compartido", async () => {
  const house = use(fakePrisma());
  await book("12:00", null);
  assert.deepEqual(house.locks, [["exclusivo", "agenda-house"]]);
  const guide = use(fakePrisma());
  await book("12:00", "paola");
  assert.deepEqual(guide.locks, [["compartido", "agenda-house"], ["exclusivo", "agenda:paola"]]);
});

test("un choque entre transacciones se informa como horario ocupado, no como error", async () => {
  for (const error of [{ code: "P2034" }, new Error("TransactionWriteConflict")]) {
    use({ $transaction: async () => { throw error; } });
    await assert.rejects(book("12:00", "paola"), SlotUnavailableError);
  }
  use({ $transaction: async () => { throw new Error("otro fallo"); } });
  await assert.rejects(book("12:00", "paola"), /otro fallo/);
});
