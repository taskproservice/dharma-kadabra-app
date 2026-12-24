import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";
import { fitsWeeklyAvailability } from "../lib/agenda-availability.ts";
import { firstFreeGuide, freeSlotsForDate } from "../lib/agenda-booking.ts";
import { membershipPeriod, membershipState } from "../lib/data/membership.ts";
import { canPerform, isRouteAllowedForRole } from "../lib/rbac-config.ts";

// `lib/payments.ts` abre Prisma: aquí se sustituye la base.
registerHooks({
  resolve(specifier, context, next) {
    if (context.parentURL?.includes("/lib/payments.ts")) {
      if (specifier === "./prisma") return { url: "data:text/javascript,export const prisma = globalThis.__planesPrisma;", shortCircuit: true };
      if (specifier.startsWith("./")) return next(`${specifier}.ts`, context);
    }
    return next(specifier, context);
  },
});

/** Tabla en memoria con el subconjunto de `updateMany` que usa el cobro. */
const table = (rows) => ({
  rows,
  findUnique: async ({ where }) => rows.find((row) => row.id === where.id) ?? null,
  updateMany: async ({ where, data }) => {
    const found = rows.filter((row) => Object.entries(where).every(([key, value]) => row[key] === value));
    found.forEach((row) => Object.assign(row, data));
    return { count: found.length };
  },
});
globalThis.__planesPrisma = {
  membership: table([{ id: "m1", price: 139, currency: "USD", status: "PENDING", paidAt: null }]),
  appointment: table([
    { id: "a1", depositAmount: 222, depositCurrency: "MXN", depositPaid: false, status: "PENDING" },
    { id: "a2", depositAmount: 267, depositCurrency: "MXN", depositPaid: false, status: "COMPLETED" },
    { id: "a3", depositAmount: null, depositCurrency: null, depositPaid: false, status: "PENDING" },
    { id: "r-deposit", depositAmount: 333, depositCurrency: "MXN", depositPaid: false, status: "PENDING", paymentOption: "deposit" },
    { id: "r-full", depositAmount: 944, depositCurrency: "MXN", depositPaid: false, status: "PENDING", paymentOption: "full" },
    { id: "a-deposit", depositAmount: 400, depositCurrency: "MXN", depositPaid: false, status: "PENDING", paymentOption: "deposit" },
    { id: "a-full", depositAmount: 1133, depositCurrency: "MXN", depositPaid: false, status: "PENDING", paymentOption: "full" },
  ]),
};
const { paymentsReady, readStripeEvent, settleCheckout } = await import("../lib/payments.ts");
const { default: Stripe } = await import("stripe");
const { membership, appointment } = globalThis.__planesPrisma;

const paid = (kind, id, amount, currency, extra = {}) => ({
  id: `cs_${id}`, payment_status: "paid", amount_total: amount, currency, metadata: { kind, id }, ...extra,
});

test("la membresía solo se activa con un pago completo del monto exacto, y una sola vez", async () => {
  const now = new Date("2027-01-10T18:00:00Z");
  assert.equal(await settleCheckout(paid("membership", "m1", 13900, "usd", { payment_status: "unpaid" }), now), "unpaid");
  assert.equal(await settleCheckout(paid("membership", "m1", 13900, "mxn"), now), "mismatch");
  assert.equal(await settleCheckout(paid("membership", "m1", 100, "usd"), now), "mismatch");
  assert.equal(membership.rows[0].status, "PENDING");

  assert.equal(await settleCheckout(paid("membership", "m1", 13900, "usd"), now), "settled");
  assert.equal(membership.rows[0].status, "ACTIVE");
  assert.equal(membership.rows[0].endsAt.toISOString(), "2028-01-10T18:00:00.000Z");
  // Stripe reintenta: el año no se corre.
  assert.equal(await settleCheckout(paid("membership", "m1", 13900, "usd"), new Date("2027-03-01")), "already");
  assert.equal(membership.rows[0].endsAt.toISOString(), "2028-01-10T18:00:00.000Z");
});

test("el anticipo pagado confirma la cita, sin reabrir una cerrada", async () => {
  assert.equal(await settleCheckout(paid("deposit", "a1", 22200, "mxn")), "settled");
  assert.deepEqual([appointment.rows[0].depositPaid, appointment.rows[0].status], [true, "CONFIRMED"]);
  assert.equal(await settleCheckout(paid("deposit", "a2", 26700, "mxn")), "settled");
  assert.deepEqual([appointment.rows[1].depositPaid, appointment.rows[1].status], [true, "COMPLETED"]);
  assert.equal(await settleCheckout(paid("deposit", "a3", 0, "mxn")), "mismatch");
  assert.equal(await settleCheckout(paid("otra", "a1", 22200, "mxn")), "ignored");
});

test("el webhook confirma exactamente el anticipo del 30% o el total con descuento de ambas lecturas", async () => {
  for (const [id, amount] of [["r-deposit", 333], ["r-full", 944], ["a-deposit", 400], ["a-full", 1133]]) {
    assert.equal(await settleCheckout(paid("deposit", id, (amount - 1) * 100, "mxn")), "mismatch");
    assert.equal(await settleCheckout(paid("deposit", id, amount * 100, "mxn")), "settled");
    assert.equal(await settleCheckout(paid("deposit", id, amount * 100, "mxn")), "already");
    const row = appointment.rows.find((item) => item.id === id);
    assert.deepEqual([row.depositPaid, row.status], [true, "CONFIRMED"]);
  }
});

test("Stripe exige las dos claves y rechaza una firma ajena", () => {
  process.env.STRIPE_SECRET_KEY = "sk_test_x";
  process.env.STRIPE_WEBHOOK_SECRET = "";
  assert.equal(paymentsReady(), false);
  process.env.STRIPE_WEBHOOK_SECRET = "whsec_bueno";
  assert.equal(paymentsReady(), true);

  const payload = JSON.stringify({ id: "evt_1", object: "event", type: "checkout.session.completed", data: { object: {} } });
  const sign = (secret) => new Stripe("sk_test_x").webhooks.generateTestHeaderString({ payload, secret });
  assert.equal(readStripeEvent(payload, sign("whsec_bueno")).id, "evt_1");
  assert.throws(() => readStripeEvent(payload, sign("whsec_malo")));
  assert.throws(() => readStripeEvent(payload, ""));
});

test("una membresía activa vence al terminar su año", () => {
  const { endsAt } = membershipPeriod(new Date("2027-01-10T00:00:00Z"));
  assert.equal(membershipState({ status: "ACTIVE", endsAt }, new Date("2028-01-09T00:00:00Z")), "ACTIVE");
  assert.equal(membershipState({ status: "ACTIVE", endsAt }, new Date("2028-01-10T00:00:00Z")), "EXPIRED");
  assert.equal(membershipState({ status: "CANCELED", endsAt }, new Date("2030-01-01")), "CANCELED");
});

// 2027-01-04 es lunes.
const lunes = (time) => new Date(`2027-01-04T${time}:00-08:00`);
const hours = (...list) => list.map((hour) => ({ weekday: 0, hour }));

test("la sesión completa debe caber en las horas marcadas por la guía", () => {
  assert.equal(fitsWeeklyAvailability(lunes("10:30"), hours(10, 11)), true);
  assert.equal(fitsWeeklyAvailability(lunes("10:30"), hours(10)), false);
  assert.equal(fitsWeeklyAvailability(lunes("10:30"), hours(11, 12)), false);
  assert.equal(fitsWeeklyAvailability(lunes("10:30"), [{ weekday: 1, hour: 10 }, { weekday: 1, hour: 11 }]), false);
  assert.equal(fitsWeeklyAvailability(lunes("10:30"), []), true);
});

test("la agenda pública solo ofrece los horarios que la guía atiende", () => {
  const now = new Date("2027-01-01T00:00:00Z");
  const ana = { assigneeId: "ana", blocked: [], weekly: hours(9, 10, 11) };
  const luz = { assigneeId: "luz", blocked: [], weekly: hours(15, 16) };
  assert.deepEqual(freeSlotsForDate("2027-01-04", [ana], now), ["09:00", "10:30"]);
  assert.deepEqual(freeSlotsForDate("2027-01-05", [ana], now), []);
  assert.deepEqual(freeSlotsForDate("2027-01-04", [ana, luz], now), ["09:00", "10:30", "15:00"]);
  assert.equal(firstFreeGuide([ana, luz], lunes("15:00").toISOString()), "luz");
  assert.equal(freeSlotsForDate("2027-01-04", [{ assigneeId: "p", blocked: [] }], now).length, 6);
});

test("solo ADMIN abre y administra Planes; la clienta solo puede pedir", () => {
  for (const role of ["ENGINEER", "COLLABORATOR", "MARKETING", "CLIENT"]) {
    assert.equal(isRouteAllowedForRole(role, "/dashboard/planes"), false);
    assert.equal(canPerform(role, "memberships", "PATCH"), false);
  }
  assert.equal(isRouteAllowedForRole("ADMIN", "/dashboard/planes"), true);
  assert.equal(canPerform("ADMIN", "memberships", "PATCH"), true);
  assert.equal(canPerform("CLIENT", "memberships", "POST"), true);
});
