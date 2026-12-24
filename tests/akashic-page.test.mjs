import test from "node:test";
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import sharp from "sharp";
import { akashicAgendaHref, akashicContent } from "../data/akashic-content.ts";
import { readingPayment, readingPaymentNote, services } from "../lib/data/services.ts";

test("el título y los cuatro pasos del método son los aprobados", () => {
  assert.equal(akashicContent.seo.title, "Lectura de Registros Akáshicos · Dharma Kadabra");
  assert.equal(
    `${akashicContent.hero.titleLead} ${akashicContent.hero.titleAccent}`,
    "Lectura de Registros Akáshicos",
  );
  assert.deepEqual(akashicContent.method.steps.map(({ number, title }) => [number, title]), [
    ["01", "Intención"],
    ["02", "Meditación guiada"],
    ["03", "Escucha y lectura"],
    ["04", "Integración"],
  ]);
});

test("precio, anticipo y reserva de registros coinciden con el servicio de la agenda", () => {
  const service = services.find((item) => item.id === "registros-akashicos");
  const price = `$${service.price.toLocaleString("es-MX")} MXN`;
  const payment = readingPayment(service.price);
  const deposit = `$${payment.depositAmount.toLocaleString("es-MX")} MXN`;
  assert.equal(akashicContent.hero.price, price);
  assert.equal(akashicContent.hero.paymentNote, readingPaymentNote(service.price));
  assert.equal(akashicContent.booking.paymentNote, readingPaymentNote(service.price));
  assert.ok(akashicContent.faq.items[1].answer.includes(price));
  assert.ok(akashicContent.faq.items[1].answer.includes(deposit));
  assert.match(akashicContent.faq.items[1].answer, /\$1,133 MXN con 15% de descuento/);
  assert.match(akashicContent.process.steps[1].text, /30%/);
  // Forma canónica del botón de reserva (y del previo DK_AKASHICOS_PREVIO):
  // `?servicio=akashicos`. La agenda resuelve ese slug a `registros-akashicos`
  // en `safeService`, así que la preselección es la misma lectura.
  assert.equal(akashicAgendaHref, "/agenda?servicio=akashicos");
});

test("las imágenes de registros son decodificables y la social mide 1200×630", async () => {
  const photo = await sharp(await readFile(`public${akashicContent.guide.photo}`)).metadata();
  assert.ok(photo.width && photo.height);
  const og = await sharp(await readFile("public/og/akashicos.jpg")).metadata();
  assert.deepEqual([og.width, og.height], [1200, 630]);
});

test("registros respeta movimiento reducido e impresión, sin HTML serializado ni base64", async () => {
  const css = await readFile("app/registros-akashicos/akashic.css", "utf8");
  for (const query of ["prefers-reduced-motion: reduce", "print"]) {
    const block = css.split(query === "print" ? "@media print" : `@media (${query})`)[1] ?? "";
    assert.match(block, /\.ak-rv, \.ak-hi \{ opacity: 1/, query);
    assert.match(block, /\.ak-hist-estatico \{ display: block/, query);
  }
  const files = (await readdir("components/akashic")).map((file) => `components/akashic/${file}`);
  for (const file of [...files, "app/registros-akashicos/page.tsx", "app/registros-akashicos/akashic.css"]) {
    assert.doesNotMatch(await readFile(file, "utf8"), /dangerouslySetInnerHTML|base64,/, file);
  }
});

test("registros akáshicos no menciona ni enlaza runas", async () => {
  assert.doesNotMatch(JSON.stringify(akashicContent), /\bruna|[\u16A0-\u16FF]/i);
  const page = await readFile("app/registros-akashicos/page.tsx", "utf8");
  const landing = await readFile("components/akashic/akashic-landing.tsx", "utf8");
  assert.match(page, /<AkashicLanding sinRunas \/>/);
  assert.match(landing, /<SiteHeader sinRunas=\{sinRunas\} \/>/);
  assert.match(landing, /<SiteFooter sinRunas=\{sinRunas\} \/>/);
});

test("registros evita ISR y se renderiza por solicitud sin depender de un token", async () => {
  const page = await readFile("app/registros-akashicos/page.tsx", "utf8");
  assert.match(page, /export const dynamic = ["']force-dynamic["']/);
  assert.doesNotMatch(page, /export const revalidate\s*=|fetch\(|cookies\(|headers\(/);
  assert.match(page, /from ["']@\/data\/akashic-content["']/);
});
