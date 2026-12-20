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
