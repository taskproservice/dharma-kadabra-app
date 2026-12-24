// Frontera Runas ⇄ Registros Akáshicos (decisión del Ingeniero).
//
// La regla, fijada aquí para que no se pierda por accidente:
//   1. La landing pública de Runas (`/lecturas/runas`) SÍ conserva su tarjeta
//      de cross-sell «También puede acompañarte · Lectura de Registros
//      Akáshicos», al final de la página y enlazando a la ruta canónica
//      `/registros-akashicos` (la página larga, diseño nuevo, sin runas).
//   2. Dentro del dashboard operativo de Runas (`/dashboard/runas`) y del
//      flujo de reserva (`/agenda?servicio=runas`) NO hay tarjeta, mención
//      cruzada ni enlace a Registros Akáshicos: nada de upsell tras elegir
//      runas. La agenda es compartida por diseño (el paso 1 lista ambas
//      lecturas vía `AGENDABLE_SERVICES`); el selector de servicio no es
//      cross-sell y se conserva, porque `/agenda?servicio=akashicos` reserva
//      la otra lectura en el mismo flujo.
//   3. La landing heredada `/servicios/runas` tampoco enlaza a Akáshicos.
//
// La página de Registros Akáshicos y su regla «sin runas» se verifican en
// `tests/akashic-page.test.mjs`; aquí solo se fija el lado Runas de la frontera.
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { services } from "../lib/data/services.ts";

test("la landing de runas conserva la tarjeta hacia /registros-akashicos", async () => {
  const landing = await readFile("app/lecturas/runas/runas-landing.tsx", "utf8");
  assert.match(landing, /TAMBIÉN PUEDE ACOMPAÑARTE/);
  assert.match(landing, /<h3>Lectura de Registros Akáshicos<\/h3>/);
  assert.match(landing, /La memoria del alma · 77 min/);
  // Ruta canónica: la página larga `/registros-akashicos` (77 min, $1,333 MXN,
  // sin runas), no la landing corta `/lecturas/akashicos`.
  assert.match(landing, /<Link[^>]*href="\/registros-akashicos"[^>]*prefetch=\{false\}/);
  assert.doesNotMatch(landing, /href="\/lecturas\/akashicos"/);
});

test("la ruta /lecturas/runas la sirve la landing propia con la tarjeta", async () => {
  const page = await readFile("app/lecturas/runas/page.tsx", "utf8");
  assert.match(page, /from "\.\/runas-landing"/);
  assert.match(page, /path: "\/lecturas\/runas"/);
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
