import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {
  DEFAULT_READING_PAYMENT_OPTION,
  parseReadingPaymentOption,
  readingPayment,
  readingPaymentChoices,
  readingPaymentLabel,
  readingPaymentNote,
  services,
} from "../lib/data/services.ts";
import { AGENDABLE_SERVICES } from "../types/api.ts";

const expected = {
  "lectura-de-runas": { price: 1111, deposit: 333, remainder: 778, full: 944, discount: 167 },
  "registros-akashicos": { price: 1333, deposit: 400, remainder: 933, full: 1133, discount: 200 },
};

test("ambas lecturas calculan anticipo, saldo y pago total desde el mismo catálogo", () => {
  assert.equal(AGENDABLE_SERVICES, services);
  assert.equal(DEFAULT_READING_PAYMENT_OPTION, "deposit");
  for (const [id, amounts] of Object.entries(expected)) {
    const service = services.find((item) => item.id === id);
    assert.equal(service.price, amounts.price);
    assert.deepEqual(readingPayment(service.price), {
      option: "deposit", price: amounts.price, depositAmount: amounts.deposit,
      depositRemaining: amounts.remainder, fullAmount: amounts.full, discountAmount: amounts.discount,
      amount: amounts.deposit, remainingAmount: amounts.remainder,
    });
    const full = readingPayment(service.price, "full");
    assert.equal(full.amount, amounts.full);
    assert.equal(full.remainingAmount, 0);
    assert.equal(full.amount + full.discountAmount, service.price);
    assert.equal(readingPayment(service.price, "deposit").amount + amounts.remainder, service.price);
  }
});

test("las dos opciones anuncian montos y condiciones, y no aceptan valores arbitrarios", () => {
  assert.deepEqual(readingPaymentChoices(1111).map(({ value, amount }) => [value, amount]), [["deposit", 333], ["full", 944]]);
  assert.deepEqual(readingPaymentChoices(1333).map(({ value, amount }) => [value, amount]), [["deposit", 400], ["full", 1133]]);
  assert.match(readingPaymentChoices(1111)[0].detail, /\$778 MXN \(70%\) después, en sesión/);
  assert.match(readingPaymentChoices(1333)[1].detail, /15% de descuento; ahorras \$200 MXN/);
  assert.match(readingPaymentNote(1111), /\$333 MXN.*\$778 MXN.*\$944 MXN con 15% de descuento/);
  assert.equal(readingPaymentLabel("full"), "Pago total con 15% de descuento");
  assert.equal(readingPaymentLabel(null), "Anticipo");
  assert.equal(parseReadingPaymentOption("full"), "full");
  assert.equal(parseReadingPaymentOption("deposit"), "deposit");
  for (const invalid of [null, "20", "FULL", ["full"], {}, 15]) assert.equal(parseReadingPaymentOption(invalid), null);
});

test("agenda y diálogo muestran las dos opciones y envían la selección, no un monto del cliente", async () => {
  const agenda = await readFile("components/dk/agenda/booking-agenda.tsx", "utf8");
  assert.match(agenda, /paymentOption: snapshot\.paymentOption/);
  assert.match(agenda, /initialPaymentOption \?\? DEFAULT_READING_PAYMENT_OPTION/);
  assert.match(agenda, /pago: paymentOption/);
  assert.doesNotMatch(agenda, /Math\.round|0\.2/);
  const summary = await readFile("components/dk/agenda/booking-summary.tsx", "utf8");
  assert.match(summary, /readingPaymentChoices\(service\.price\)/);
  assert.match(summary, /name="agenda-pago"/);
  assert.match(summary, /formatMXN\(choice\.amount\)/);
  assert.match(summary, /choice\.detail/);
  assert.match(summary, /onPaymentOptionChange\(choice\.value\)/);
  const dialog = await readFile("components/landing/booking-dialog.tsx", "utf8");
  assert.match(dialog, /readingPaymentChoices\(service\.price\)/);
  assert.match(dialog, /name="lectura-pago"/);
  assert.match(dialog, /paymentOption,/);
  assert.match(dialog, /appointmentsApi\.payDeposit\(bookingId\)/);
  assert.doesNotMatch(dialog, /Math\.round|0\.2|20%/);
});

test("las landings muestran la nota desde la misma fuente y conservan la ruta de reserva", async () => {
  const runas = await readFile("app/lecturas/runas/page.tsx", "utf8");
  assert.match(runas, /readingPaymentNote\(servicio\.price\)/);
  const runasSummary = await readFile("app/lecturas/runas/pedir.tsx", "utf8");
  assert.match(runasSummary, /lectura\.pago/);
  assert.match(runasSummary, /agendarRunaHref/);
  for (const file of ["app/lecturas/akashicos/page.tsx", "app/lecturas/[slug]/page.tsx"]) {
    const route = await readFile(file, "utf8");
    assert.match(route, /<AkashicLanding \/>/, file);
  }
  const content = await readFile("data/akashic-content.ts", "utf8");
  assert.match(content, /readingPaymentNote\(lectura\.price\)/);
  const long = await readFile("components/akashic/akashic-hero.tsx", "utf8");
  assert.match(long, /hero\.paymentNote/);
});

test("la opción y el saldo se persisten sin alterar citas antiguas ni el campo del webhook", async () => {
  const schema = await readFile("prisma/schema.prisma", "utf8");
  const migration = await readFile("prisma/migrations/20261224010000_lectura_pago/migration.sql", "utf8");
  assert.match(schema, /paymentOption\s+String\?/);
  assert.match(schema, /remainingAmount\s+Int\?/);
  assert.match(migration, /ADD COLUMN IF NOT EXISTS "paymentOption" TEXT/);
  assert.match(migration, /ADD COLUMN IF NOT EXISTS "remainingAmount" INTEGER/);
  assert.doesNotMatch(migration, /UPDATE|DROP|ALTER COLUMN/i);
});
