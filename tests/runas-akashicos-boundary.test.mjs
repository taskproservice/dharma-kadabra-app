// Frontera Runas ⇄ Registros Akáshicos: las landings son independientes.
// El contenido propio no menciona ni enlaza a la otra lectura; Home y la
// navegación global siguen ofreciendo ambos caminos. La agenda compartida
// conserva el selector de servicios, no como cross-sell.
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { services } from "../lib/data/services.ts";

test("la landing propia de runas no menciona ni enlaza a la otra lectura", async () => {
  const files = ["app/lecturas/runas/runas-landing.tsx", "app/lecturas/runas/hero.tsx", "app/lecturas/runas/pedir.tsx", "app/lecturas/runas/page.tsx"];
  for (const file of files) {
    const source = await readFile(file, "utf8");
    assert.doesNotMatch(source, /también puede acompañarte|ver esta lectura|otra lectura|lectura de registros akáshicos|\/registros-akashicos|\/lecturas\/akashicos/i, file);
  }
  const runas = services.find(({ id }) => id === "lectura-de-runas");
  assert.doesNotMatch(runas.landingDescription, /registros|ak[aá]shic/i);
  assert.match(runas.description, /Registros/, "el texto de descubrimiento de Home se conserva");
  const page = await readFile("app/lecturas/runas/page.tsx", "utf8");
  assert.match(page, /from "\.\/runas-landing"/);
  assert.match(page, /path: "\/lecturas\/runas"/);
  assert.match(page, /landingDescription/);
});

test("las dos landings de akáshicos no ofrecen runas como cross-sell", async () => {
  for (const file of ["app/lecturas/akashicos/page.tsx", "app/lecturas/[slug]/page.tsx"]) {
    const source = await readFile(file, "utf8");
    assert.doesNotMatch(source, /también puede acompañarte|ver esta lectura|otra lectura|otraSlug|ORDEN|\brunas\b|\/servicios\/runas/i, file);
  }
  const larga = await readFile("app/registros-akashicos/page.tsx", "utf8");
  assert.doesNotMatch(larga, /también puede acompañarte|ver esta lectura|otra lectura|lectura de runas/i);
});

test("Home y la navegación global conservan los dos servicios", async () => {
  const home = await readFile("app/page.tsx", "utf8");
  assert.match(home, /services\.map/);
  assert.match(home, /href=\{lecturaHref\(service\.id\)\}/);
  const header = await readFile("components/dk/site-header.tsx", "utf8");
  assert.match(header, /href: "\/lecturas\/akashicos"/);
  assert.match(header, /href: "\/lecturas\/runas"/);
  const footer = await readFile("components/dk/site-footer.tsx", "utf8");
  assert.match(footer, /href="\/servicios\/runas"/);
  assert.match(footer, /href="\/registros-akashicos"/);
});

test("el dashboard operativo de runas no menciona registros akáshicos", async () => {
  const view = await readFile("app/dashboard/runas/view.tsx", "utf8");
  assert.doesNotMatch(view, /ak[aá]shic|registros-akashicos|\/lecturas\/akashicos/i);
});

test("el flujo de reserva no vende la otra lectura (sin tarjeta ni enlace cruzado)", async () => {
  const files = [
    "components/dk/agenda/booking-agenda.tsx",
    "components/dk/agenda/booking-summary.tsx",
    "components/dk/agenda/agenda-hero.tsx",
    "components/dk/agenda/service-guide-pickers.tsx",
    "app/agenda/page.tsx",
  ];
  for (const file of files) {
    const source = await readFile(file, "utf8");
    assert.doesNotMatch(source, /también puede acompañarte/i, file);
    assert.doesNotMatch(source, /href=["'][^"']*\/(registros-akashicos|lecturas\/akashicos)/, file);
  }
});

test("la agenda compartida conserva ambas lecturas como servicios reservables", async () => {
  // Borrar Akáshicos de aquí rompería `/agenda?servicio=akashicos` y la
  // reserva desde su propia landing; por eso se fija que sigue estando.
  assert.deepEqual(
    services.map((service) => service.id).sort(),
    ["lectura-de-runas", "registros-akashicos"],
  );
});

test("la landing heredada /servicios/runas no enlaza a registros akáshicos", async () => {
  const files = [
    "app/servicios/runas/page.tsx",
    "components/runes/rune-experience.tsx",
    "components/runes/booking-cta.tsx",
    "components/runes/rune-drawer.tsx",
    "components/runes/three-rune-spread.tsx",
  ];
  for (const file of files) {
    const source = await readFile(file, "utf8");
    assert.doesNotMatch(source, /Registros Akáshicos|registros-akashicos|\/lecturas\/akashicos/, file);
  }
});
