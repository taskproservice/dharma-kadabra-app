import test from "node:test";
import assert from "node:assert/strict";
import { consultarClima, leerClima } from "../lib/clima.ts";
import { pageMetadata, siteUrl } from "../lib/seo.ts";

const memoria = new Map();
let lleno = false;
globalThis.localStorage = {
  getItem: (k) => memoria.get(k) ?? null,
  removeItem: (k) => void memoria.delete(k),
  setItem: (k, v) => {
    if (lleno) throw new Error("QuotaExceededError");
    memoria.set(k, v);
  },
};
const { useCartStore } = await import("../stores/cart.ts");

const pieza = (id) => ({ id, name: id, category: "Pulseras", price: 100, emoji: "◈", description: "" });

test("la bolsa revierte a lo guardado y avisa si no puede persistir", () => {
  useCartStore.getState().add(pieza("a"));
  lleno = true;
  useCartStore.getState().add(pieza("b"));
  assert.deepEqual(useCartStore.getState().items.map((i) => i.id), ["a"]);
  assert.match(useCartStore.getState().saveError, /deshicimos/);

  lleno = false;
  useCartStore.getState().add(pieza("b"));
  assert.deepEqual(useCartStore.getState().items.map((i) => i.id), ["a", "b"]);
  assert.equal(useCartStore.getState().saveError, null);
});

test("clima: interpreta la respuesta y falla sin inventar datos", async (t) => {
  assert.deepEqual(leerClima({ current: { temperature_2m: 18.6, weather_code: 0 } }), {
    temperatura: 19,
    descripcion: "cielo despejado",
  });
  assert.throws(() => leerClima({}));
  t.mock.method(globalThis, "fetch", async () => new Response("", { status: 503 }));
  await assert.rejects(consultarClima(), /503/);
});

test("Open Graph: imagen 1200×630, canónica y origen del despliegue", () => {
  const meta = pageMetadata({ title: "T", description: "D", path: "/tienda", image: "tienda" });
  assert.equal(meta.openGraph.url, "/tienda");
  assert.equal(meta.openGraph.type, "website");
  assert.deepEqual(meta.openGraph.images, [{ url: "/og/tienda.jpg", alt: "T", width: 1200, height: 630 }]);
  assert.equal(meta.twitter.card, "summary_large_image");
  assert.equal(
    siteUrl({ VERCEL_ENV: "preview", VERCEL_BRANCH_URL: "rama.vercel.app", NEXT_PUBLIC_APP_URL: "https://prod.mx" }).host,
    "rama.vercel.app",
  );
  assert.equal(siteUrl({ NEXT_PUBLIC_APP_URL: "https://prod.mx" }).host, "prod.mx");
  assert.equal(siteUrl({}).host, "localhost:3000");
});
