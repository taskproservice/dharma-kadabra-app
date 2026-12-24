// Lectura de Runas: datos, enlaces y su lectura en tienda, agenda y API.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  agendarRunaHref,
  comprarRunaHref,
  informesRunaHref,
  leerAcompanante,
  leerRuna,
  servicioConRuna,
  tiendaRunaHref,
} from "../lib/runas-pedido.ts";
import { slotToISO } from "../lib/agenda-availability.ts";
import { agendaHref, firstFreeGuide, freeSlotsForDate, matchesGuideSlug } from "../lib/agenda-booking.ts";

const runas = JSON.parse(readFileSync(new URL("../data/runas.json", import.meta.url), "utf8"));
const equipo = [{ slug: "paola-hernandez" }, { slug: "mateo-sanchez" }, { slug: "cualquiera" }];
const fehu = runas[0];

test("runas.json: 25 runas únicas y completas, con la runa en blanco al final", () => {
  assert.equal(runas.length, 25);
  assert.equal(new Set(runas.map((r) => r.id)).size, 25);
  assert.equal(new Set(runas.map((r) => r.glifo)).size, 25);
  for (const r of runas) for (const campo of ["id", "glifo", "nombre", "palabra", "significado"]) assert.ok(r[campo], `${r.id}.${campo}`);
  assert.equal(runas.at(-1).id, "wyrd");
});

test("los tres enlaces del resumen llevan runa y acompañante", () => {
  assert.equal(comprarRunaHref("fehu", "mateo-sanchez"), "/tienda?runa=fehu&acompanante=mateo-sanchez#personalizado");
  assert.equal(agendarRunaHref("fehu", "mateo-sanchez"), "/agenda?servicio=runas&acompanante=mateo-sanchez&runa=fehu");
  const correo = new URL(informesRunaHref(fehu, { nombre: "Mateo Sánchez" }));
  assert.equal(correo.pathname, "hola@dharmakadabra.mx");
  assert.match(correo.searchParams.get("body"), /Runa: Fehu\nAcompañante: Mateo Sánchez/);
  assert.equal(tiendaRunaHref("wyrd"), "/tienda?runa=wyrd");
});

test("sin runa elegida viaja elige-por-mi", () => {
  assert.equal(comprarRunaHref(null, "cualquiera"), "/tienda?runa=elige-por-mi&acompanante=cualquiera#personalizado");
  assert.equal(agendarRunaHref(null, "cualquiera"), "/agenda?servicio=runas&acompanante=cualquiera&runa=elige-por-mi");
  assert.match(new URL(informesRunaHref(null, { nombre: "X" })).searchParams.get("body"), /Runa: que me elijan/);
});

test("tienda y agenda aceptan lo que la página genera y descartan lo demás", () => {
  for (const { id } of runas) assert.equal(leerRuna(id, runas), id);
  assert.equal(leerRuna("elige-por-mi", runas), "elige-por-mi");
  assert.equal(leerRuna(["FEHU", "isa"], runas), "fehu");
  for (const raro of [undefined, "", "futhark", "<script>"]) assert.equal(leerRuna(raro, runas), null);
  assert.equal(leerAcompanante("cualquiera", equipo), "cualquiera");
  assert.equal(leerAcompanante("lucia-moreno", equipo), null);
});

test("la runa queda escrita en el servicio de la reserva", () => {
  assert.equal(servicioConRuna("Lectura de Runas", "fehu", runas), "Lectura de Runas · Runa: Fehu");
  assert.equal(servicioConRuna("Lectura de Runas", "elige-por-mi", runas), "Lectura de Runas · Runa: la elige su guía");
  assert.equal(servicioConRuna("Lectura de Runas", null, runas), "Lectura de Runas");
});

test("el slug del acompañante encuentra su cuenta en la agenda", () => {
  assert.ok(matchesGuideSlug("Paola Hernández", "paola-hernandez"));
  assert.ok(matchesGuideSlug("Paola", "paola-hernandez"));
  assert.ok(matchesGuideSlug("Mateo Sánchez Ruiz", "mateo-sanchez"));
  assert.ok(!matchesGuideSlug("Paola Ruiz", "paola-hernandez"));
  assert.ok(!matchesGuideSlug("", "paola-hernandez"));
});

test("cualquiera = primera persona con lugar", () => {
  const day = "2027-01-04";
  const now = new Date("2027-01-01T00:00:00Z");
  const at = (time) => slotToISO(day, time);
  const agendas = [
    { assigneeId: "paola", blocked: [at("09:00"), at("10:30")] },
    // Cita anterior en punto: se encima con 10:30 y con 12:00.
    { assigneeId: "mateo", blocked: [at("11:30")] },
  ];
  assert.deepEqual(freeSlotsForDate(day, agendas, now), ["09:00", "12:00", "13:30", "15:00", "16:30"]);
  assert.deepEqual(freeSlotsForDate(day, [agendas[0]], now), ["12:00", "13:30", "15:00", "16:30"]);
  assert.deepEqual(freeSlotsForDate(day, [], now), []);
  assert.equal(firstFreeGuide(agendas, at("09:00")), "mateo");
  assert.equal(firstFreeGuide(agendas, at("12:00")), "paola");
  assert.equal(firstFreeGuide(agendas, at("10:30")), null);
});

test("iniciar sesión no pierde la runa ni el acompañante", () => {
  assert.equal(
    agendaHref("lectura-de-runas", "2027-01-05", { acompanante: "paola-hernandez", runa: "isa" }),
    "/agenda?servicio=lectura-de-runas&fecha=2027-01-05&acompanante=paola-hernandez&runa=isa",
  );
});

test("los escenarios sticky no tienen ancestros que los rompan", () => {
  const css = readFileSync(new URL("../app/lecturas/runas/runas.css", import.meta.url), "utf8");
  for (const pista of ["rh-track", "rn-track", "pr-track"]) {
    const regla = css.match(new RegExp(`\\.${pista} \\{([^}]*)\\}`))[1];
    assert.doesNotMatch(regla, /overflow/);
  }
  assert.doesNotMatch(css.match(/\.pd, \.xl \{([^}]*)\}/)[1], /overflow: (hidden|auto|scroll)/);
});
