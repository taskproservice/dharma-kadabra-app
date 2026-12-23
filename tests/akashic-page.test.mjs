import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import sharp from "sharp";
import { akashicContent, akashicImages } from "../data/akashic-content.ts";

test("el título y los cuatro pasos del método son los aprobados", () => {
  assert.equal(`${akashicContent.hero.titleTop} ${akashicContent.hero.titleBottom}`, "REGISTROS AKÁSHICOS");
  assert.deepEqual(akashicContent.method.steps.map(({ number, title }) => [number, title]), [
    ["01", "Intención"],
    ["02", "Meditación guiada"],
    ["03", "Escucha y lectura"],
    ["04", "Integración"],
  ]);
});

test("las imágenes locales de registros son archivos decodificables", async () => {
  const images = new Set([
    ...Object.values(akashicImages),
    "/media/mh-dorada.webp",
    "/media/mh-noche.webp",
    "/images/logo.png",
    "/images/dk/logo.webp",
  ]);
  for (const path of images) {
    const data = await readFile(`public${path}`);
    const metadata = await sharp(data).metadata();
    assert.ok(metadata.width && metadata.height, `${path} no es una imagen válida`);
  }
});

test("el método usa grid por filas y la impresión muestra las tarjetas y el hero", async () => {
  const [method, css, hero] = await Promise.all([
    readFile("components/akashic/akashic-method.tsx", "utf8"),
    readFile("app/registros-akashicos/akashic.css", "utf8"),
    readFile("components/akashic/akashic-hero.tsx", "utf8"),
  ]);
  assert.match(method, /akashic-method-steps/);
  assert.match(css, /\.akashic-method-steps,\s*\.akashic-benefits-grid\s*\{[^}]*display:\s*grid/s);
  assert.match(css, /@media print\s*\{[\s\S]*?\.sanctuary-card\s*\{[^}]*overflow:\s*visible/s);
  assert.match(css, /\.mh-plate img\s*\{\s*opacity:\s*1\s*!important/s);
  assert.match(hero, /id="mh-track"/);
});
