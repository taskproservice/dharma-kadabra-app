// Utilidades compartidas de formato y marca (lib/format.ts, lib/brand.ts):
// una sola fuente para moneda, fecha civil y enlaces; estos tests fijan su contrato.
import test from "node:test";
import assert from "node:assert/strict";
import {
  STUDIO_TIME_ZONE,
  civilDateKey,
  formatCurrencyMXN,
  formatMXN,
  whatsappUrl,
} from "../lib/format.ts";
import { BRAND_EMAIL, BRAND_NAME, mailtoUrl } from "../lib/brand.ts";
import { formatSessionPrice } from "../lib/data/services.ts";

test("formatMXN: precio de sesión con la moneda explícita", () => {
  assert.equal(formatMXN(1333), "$1,333 MXN");
  assert.equal(formatMXN(1111), "$1,111 MXN");
  assert.equal(formatMXN(0), "$0 MXN");
});

test("formatCurrencyMXN: importe con estilo de moneda y sin centavos", () => {
  assert.equal(formatCurrencyMXN(1600), "$1,600");
  assert.equal(formatCurrencyMXN(99.9), "$100");
});

test("formatSessionPrice es el mismo formateador compartido", () => {
  assert.equal(formatSessionPrice(1333), formatMXN(1333));
});

test("civilDateKey: fecha civil de Tijuana, igual en servidor y navegador", () => {
  assert.equal(STUDIO_TIME_ZONE, "America/Tijuana");
  // 2026-12-24T05:00Z son las 21:00 del 23 en Tijuana (UTC-8 en diciembre).
  assert.equal(civilDateKey(new Date("2026-12-24T05:00:00Z")), "2026-12-23");
  // 2026-12-24T08:30Z son las 00:30 del 24 local: ya es otro día civil.
  assert.equal(civilDateKey(new Date("2026-12-24T08:30:00Z")), "2026-12-24");
  assert.match(civilDateKey(new Date("2026-03-05T12:00:00Z")), /^\d{4}-\d{2}-\d{2}$/);
});

test("whatsappUrl: wa.me con y sin mensaje", () => {
  assert.equal(
    whatsappUrl("5216641234567", "Hola, me interesa una pieza"),
    "https://wa.me/5216641234567?text=Hola%2C%20me%20interesa%20una%20pieza",
  );
  assert.equal(whatsappUrl("5216641234567"), "https://wa.me/5216641234567");
});

test("brand: correo y mailto con asunto y cuerpo codificados", () => {
  assert.equal(BRAND_NAME, "Dharma Kadabra");
  assert.equal(BRAND_EMAIL, "hola@dharmakadabra.mx");
  assert.equal(
    mailtoUrl("Quiero mi runa", "Línea 1\nLínea 2"),
    "mailto:hola@dharmakadabra.mx?subject=Quiero%20mi%20runa&body=L%C3%ADnea%201%0AL%C3%ADnea%202",
  );
  assert.equal(mailtoUrl(), "mailto:hola@dharmakadabra.mx");
  assert.equal(mailtoUrl(undefined, undefined, "otro@ejemplo.mx"), "mailto:otro@ejemplo.mx");
});
