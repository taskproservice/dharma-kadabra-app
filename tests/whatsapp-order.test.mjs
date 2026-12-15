import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildOrderMessage,
  buildOrderWhatsAppUrl,
  formatMoney,
  formatWhatsAppDisplay,
  isValidStoreImageUrl,
  isWhatsAppReady,
  normalizeStoreImageUrl,
  normalizeWhatsAppDigits,
  orderTotals,
} from "../lib/whatsapp-order.ts";

const pulsera = { id: "pulsera-ojo-de-tigre", name: "Pulsera Ojo de Tigre", price: 850, quantity: 2 };
const cadena = { id: "cadena-luna", name: "Cadena Luna", price: 1200, quantity: 1 };

/* ── Normalización del número ───────────────────────────────────────────── */

test("limpia espacios, guiones y el signo +", () => {
  assert.equal(normalizeWhatsAppDigits("+52 664-123-4567"), "526641234567");
  assert.equal(normalizeWhatsAppDigits("52 (664) 123 4567"), "526641234567");
});

test("un número vacío o nulo queda en cadena vacía", () => {
  assert.equal(normalizeWhatsAppDigits(undefined), "");
  assert.equal(normalizeWhatsAppDigits(null), "");
  assert.equal(normalizeWhatsAppDigits(""), "");
});

/* ── ¿Está configurado? ─────────────────────────────────────────────────── */

test("acepta un número real de México", () => {
  assert.equal(isWhatsAppReady("5216649876543"), true);
  assert.equal(isWhatsAppReady("+52 664 987 6543"), true);
});

test("rechaza números demasiado cortos", () => {
  assert.equal(isWhatsAppReady("123456"), false);
  assert.equal(isWhatsAppReady(""), false);
  assert.equal(isWhatsAppReady(undefined), false);
});

test("rechaza los marcadores de ejemplo de .env.example", () => {
  // Si alguien deja el valor de ejemplo, NO debe abrirse un chat falso.
  assert.equal(isWhatsAppReady("5216641234567"), false);
  assert.equal(isWhatsAppReady("52166412345678"), false);
});

/* ── Formato de dinero ──────────────────────────────────────────────────── */

test("formatea pesos con separador de miles", () => {
  assert.match(formatMoney(1600, "MXN"), /1[,.]600/);
  assert.match(formatMoney(1600, "MXN"), /MXN/);
});

/* ── Totales ────────────────────────────────────────────────────────────── */

test("suma por moneda y no mezcla MXN con USD", () => {
  const totals = orderTotals([
    pulsera,
    cadena,
    { id: "amuleto", name: "Amuleto", price: 40, quantity: 1, currency: "USD" },
  ]);
  const mxn = totals.find(([currency]) => currency === "MXN");
  const usd = totals.find(([currency]) => currency === "USD");
  assert.equal(mxn[1], 850 * 2 + 1200); // 2900
  assert.equal(usd[1], 40);
});

test("un carrito vacío no produce totales", () => {
  assert.deepEqual(orderTotals([]), []);
});

/* ── Mensaje ────────────────────────────────────────────────────────────── */

test("el mensaje incluye cantidad, nombre, folio y total", () => {
  const message = buildOrderMessage([pulsera, cadena]);
  assert.match(message, /Dharma Kadabra/);
  assert.match(message, /2× Pulsera Ojo de Tigre/);
  assert.match(message, /#pulsera-ojo-de-tigre/);
  assert.match(message, /1× Cadena Luna/);
  assert.match(message, /Total estimado:/);
  assert.match(message, /2[,.]900/);
});

test("incluye un enlace absoluto a la foto real cuando conoce el origen público", () => {
  const line = { ...pulsera, imageUrl: "/images/products/pulsera-1.jpg" };
  const message = buildOrderMessage([line], "https://tienda.example/");
  assert.match(message, /Foto: https:\/\/tienda\.example\/images\/products\/pulsera-1\.jpg/);
});

test("conserva el enlace de una foto remota aunque no reciba origen público", () => {
  const line = { ...pulsera, imageUrl: "https://cdn.example/pulsera.jpg" };
  assert.match(buildOrderMessage([line]), /Foto: https:\/\/cdn\.example\/pulsera\.jpg/);
});

test("normaliza rutas locales y URLs remotas HTTP(S) para fotos de tienda", () => {
  assert.equal(normalizeStoreImageUrl("  /images/products/pulsera.jpg  "), "/images/products/pulsera.jpg");
  assert.equal(normalizeStoreImageUrl("https://cdn.example/pieza.jpg"), "https://cdn.example/pieza.jpg");
  assert.equal(normalizeStoreImageUrl("http://cdn.example/pieza.png"), "http://cdn.example/pieza.png");
});

test("descarta rutas sin imagen o con un esquema no admitido", () => {
  for (const value of ["", "   ", null, undefined, "/", "//cdn.example/pieza.jpg", "../pieza.jpg", "javascript:alert(1)", "data:image/png;base64,AA==", "ftp://cdn.example/pieza.jpg"]) {
    assert.equal(isValidStoreImageUrl(value), false, `debió rechazar ${String(value)}`);
  }
  assert.equal(isValidStoreImageUrl("/uploads/productos/foto.webp"), true);
  assert.equal(isValidStoreImageUrl("https://usuario:clave@cdn.example/pieza.jpg"), false);
  assert.equal(isValidStoreImageUrl("/images/foto.jpg\\nmalicioso"), false);
});

test("un carrito vacío no genera mensaje", () => {
  assert.equal(buildOrderMessage([]), "");
});

/* ── URL final ──────────────────────────────────────────────────────────── */

test("genera una URL de wa.me válida y codificada", () => {
  const url = buildOrderWhatsAppUrl("5216649876543", [pulsera]);
  assert.ok(url.startsWith("https://wa.me/5216649876543?text="));
  // El mensaje viaja codificado: no debe haber saltos de línea crudos.
  const encoded = url.split("?text=")[1];
  assert.ok(!encoded.includes("\n"));
  assert.match(decodeURIComponent(encoded), /Pulsera Ojo de Tigre/);
});

test("codifica también la foto real en el enlace de checkout", () => {
  const line = { ...pulsera, imageUrl: "/images/products/pulsera-1.jpg" };
  const url = buildOrderWhatsAppUrl("5216649876543", [line], "https://tienda.example");
  assert.match(decodeURIComponent(url.split("?text=")[1]), /Foto: https:\/\/tienda\.example\/images\/products\/pulsera-1\.jpg/);
});

test("sin número configurado no hay URL", () => {
  assert.equal(buildOrderWhatsAppUrl("", [pulsera]), "");
  assert.equal(buildOrderWhatsAppUrl(undefined, [pulsera]), "");
});

test("con el número de ejemplo no hay URL (evita chat falso)", () => {
  assert.equal(buildOrderWhatsAppUrl("5216641234567", [pulsera]), "");
});

test("sin productos no hay URL aunque haya número", () => {
  assert.equal(buildOrderWhatsAppUrl("5216649876543", []), "");
});

test("muestra el número mexicano con formato legible", () => {
  assert.equal(formatWhatsAppDisplay("526641234567"), "+52 664 123 4567");
  assert.equal(formatWhatsAppDisplay("+52 664 123 4567"), "+52 664 123 4567");
  assert.equal(formatWhatsAppDisplay(""), "");
  // Un número que no sea mexicano no se reformatea: se muestra completo.
  assert.equal(formatWhatsAppDisplay("34600123456"), "+34600123456");
});
