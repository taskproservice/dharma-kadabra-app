import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";

const asModule = (source) => ({ url: `data:text/javascript,${encodeURIComponent(source)}`, shortCircuit: true });

// Cargamos los handlers reales con base, auth, correo y Stripe de prueba; no se
// requiere PostgreSQL ni credenciales y se ejercitan sus contratos HTTP.
registerHooks({
  resolve(specifier, context, next) {
    const parent = context.parentURL ?? "";
    if (!parent.includes("/app/api/appointments/")) return next(specifier, context);
    if (specifier === "next/server") return asModule(`export const NextResponse = { json(body, init = {}) { return new Response(JSON.stringify(body), { ...init, headers: { "Content-Type": "application/json", ...init.headers } }); } };`);
    if (specifier.endsWith("/emails/AppointmentConfirmation")) return asModule("export function AppointmentConfirmation() { return null; }");
    if (specifier.endsWith("/data/runas.json")) return asModule("export default [];");
    if (specifier.endsWith("/lib/prisma")) return asModule("export const prisma = globalThis.__readingApiDb;");
    if (specifier.endsWith("/lib/payments")) return asModule(`export const paymentsReady = () => globalThis.__readingApiOnline; export const openCheckout = async (charge) => { globalThis.__readingApiCharges.push(charge); return { id: "cs_test", url: "https://checkout.test/session" }; }; export const expireCheckout = async () => {};`);
    if (specifier.endsWith("/lib/rbac")) return asModule(`export const authorize = async () => ({ ok: true, principal: globalThis.__readingApiPrincipal }); export const getCustomerPrincipal = async () => globalThis.__readingApiPrincipal;`);
    if (specifier.endsWith("/lib/booking")) return asModule(`export class SlotUnavailableError extends Error {} export const OUTSIDE_AVAILABILITY_ERROR = { error: "fuera", code: "OUTSIDE_AVAILABILITY" }; export const OUTSIDE_HOURS_ERROR = { error: "fuera", code: "OUTSIDE_HOURS" }; export const findSlotConflict = async () => null; export const withSlotLock = async (_date, _scope, write) => write(globalThis.__readingApiDb);`);
    if (specifier.endsWith("/lib/therapists")) return asModule("export const isTherapistRole = () => true;");
    if (specifier.endsWith("/lib/resend")) return asModule(`export const appBaseUrl = (origin) => origin; export const sendEmail = async (email) => { globalThis.__readingApiEmails.push(email); };`);
    if (specifier.endsWith("/lib/availability")) return asModule("export const getWeeklyAvailability = async () => [];");
    if (specifier === "@/lib/format") return next(new URL("../lib/format.ts", import.meta.url).href, context);
    if (specifier.startsWith(".") && /\/lib\//.test(specifier) && !specifier.endsWith(".ts")) return next(`${specifier}.ts`, context);
    return next(specifier, context);
  },
});

const rows = [];
const emails = [];
const charges = [];
globalThis.__readingApiDb = {
  appointment: {
    async create({ data }) {
      const row = { id: `cita-${rows.length + 1}`, assigneeId: null, ...data };
      rows.push(row);
      return row;
    },
    async findFirst({ where }) {
      return rows.find((row) => row.id === where.id && (!where.OR || where.OR.some((part) => Object.entries(part).every(([key, value]) => row[key] === value)))) ?? null;
    },
    async findMany() { return rows; },
    async findUnique({ where }) { return rows.find((row) => row.id === where.id) ?? null; },
    async update({ where, data }) { const row = rows.find((item) => item.id === where.id); Object.assign(row, data); return row; },
  },
};
globalThis.__readingApiOnline = true;
globalThis.__readingApiPrincipal = { kind: "customer", id: "cliente", email: "cliente@example.test" };
globalThis.__readingApiEmails = emails;
globalThis.__readingApiCharges = charges;

const { POST } = await import("../app/api/appointments/handler.ts");
const checkout = await import("../app/api/appointments/[id]/checkout/handler.ts");
const detail = await import("../app/api/appointments/[id]/handler.ts");

function dateTime() {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + 8);
  if (date.getUTCDay() === 0) date.setUTCDate(date.getUTCDate() + 1);
  date.setUTCHours(17, 0, 0, 0);
  return date.toISOString();
}

const request = (body, path = "/api/appointments") => new Request(`https://example.test${path}`, {
  method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body),
});
const base = { clientName: "Cliente Prueba", clientEmail: "cliente@example.test", clientPhone: "6641234567", modality: "IN_PERSON" };

for (const [serviceId, option, amount, remaining] of [
  ["lectura-de-runas", "deposit", 333, 778], ["lectura-de-runas", "full", 944, 0],
  ["registros-akashicos", "deposit", 400, 933], ["registros-akashicos", "full", 1133, 0],
]) {
  test(`la API guarda y cobra ${option} de ${serviceId} según el catálogo`, async () => {
    const response = await POST(request({ ...base, serviceId, paymentOption: option, dateTime: dateTime(), amount: 1, depositAmount: 1 }));
    assert.equal(response.status, 201);
    const result = await response.json();
    assert.deepEqual(result.payment, { required: true, amount, currency: "MXN", online: true, option, remainingAmount: remaining });
    assert.equal(result.appointment.paymentOption, option);
    assert.equal(result.appointment.depositAmount, amount);
    assert.equal(result.appointment.remainingAmount, remaining);
    const row = rows.find((item) => item.id === result.appointment.id);
    assert.deepEqual([row.paymentOption, row.depositAmount, row.remainingAmount, row.depositCurrency, row.depositPaid], [option, amount, remaining, "MXN", false]);
    assert.equal(emails.at(-1).react.props.paymentOption, option);
    assert.equal(emails.at(-1).react.props.remainingAmount, remaining);

    const checkoutResponse = await checkout.POST(request({ amount: 1 }, `/api/appointments/${row.id}/checkout`), { params: Promise.resolve({ id: row.id }) });
    assert.equal(checkoutResponse.status, 200);
    assert.equal((await checkoutResponse.json()).checkoutUrl, "https://checkout.test/session");
    const charge = charges.at(-1);
    assert.equal(charge.kind, "deposit", "el webhook sigue usando el mismo discriminador");
    assert.equal(charge.amount, amount);
    assert.equal(charge.currency, "MXN");
    assert.match(charge.description, option === "full" ? /15% de descuento/ : /30%/);
    assert.equal(row.stripeSessionId, "cs_test");

    const get = await detail.GET(new Request(`https://example.test/api/appointments/${row.id}`), { params: Promise.resolve({ id: row.id }) });
    assert.equal(get.status, 200);
    const appointment = (await get.json()).appointment;
    assert.deepEqual([appointment.paymentOption, appointment.remainingAmount, appointment.depositAmount], [option, remaining, amount]);
  });
}

test("omitir la opción conserva compatibilidad con el anticipo del 30%; opciones inválidas se rechazan", async () => {
  const response = await POST(request({ ...base, serviceId: "lectura-de-runas", dateTime: dateTime() }));
  assert.equal(response.status, 201);
  assert.equal((await response.json()).payment.option, "deposit");
  const invalid = await POST(request({ ...base, serviceId: "lectura-de-runas", dateTime: dateTime(), paymentOption: "20" }));
  assert.equal(invalid.status, 400);
});

test("una cita histórica conserva su monto y el checkout no cambia el contrato del webhook", async () => {
  rows.push({ id: "historica", customerId: "cliente", clientEmail: "cliente@example.test", service: "Lectura de Runas", depositPaid: false, status: "PENDING", depositAmount: 222, depositCurrency: "MXN", paymentOption: null, stripeSessionId: null });
  const response = await checkout.POST(request({}, "/api/appointments/historica/checkout"), { params: Promise.resolve({ id: "historica" }) });
  assert.equal(response.status, 200);
  assert.equal(charges.at(-1).amount, 222);
  assert.equal(charges.at(-1).description, "Anticipo · Lectura de Runas");
});
