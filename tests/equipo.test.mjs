import test from "node:test";
import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import sharp from "sharp";
import { equipoContent, postulacionMailto } from "../data/equipo-content.ts";
import { collaborators } from "../lib/data/collaborators.ts";

const leer = (ruta) => readFile(ruta, "utf8");

test("equipo conserva el texto del previo y las ocho secciones", () => {
  assert.deepEqual(Object.keys(equipoContent), ["hero", "comunidad", "historia", "beneficios", "pasos", "postulacion", "faq", "cierre"]);
  assert.equal(`${equipoContent.hero.title} ${equipoContent.hero.accent}`, "Únete a quienes acompañan.");
  assert.equal(`${equipoContent.comunidad.title} ${equipoContent.comunidad.accent}`, "Personas que acompañan.");
  assert.equal(equipoContent.historia.frases.length, 4);
  assert.equal(equipoContent.beneficios.items.length, 4);
  assert.equal(equipoContent.pasos.items.length, 4);
  assert.equal(equipoContent.faq.items.length, 4);
  assert.equal(equipoContent.postulacion.correo, "hola@dharmakadabra.mx");
  assert.equal(equipoContent.postulacion.especialidades.length, 8);
});

test("los tres perfiles, roles y retratos originales salen del directorio real", async () => {
  assert.deepEqual(collaborators.map(({ id, name, specialty }) => [id, name, specialty]), [
    ["lucia-moreno", "Lucía Moreno", "Terapeuta holística"],
    ["mateo-sanchez", "Mateo Sánchez", "Lector de runas"],
    ["isabel-vega", "Isabel Vega", "Guía de meditación"],
  ]);
  for (const persona of collaborators) {
    const foto = await sharp(await readFile(`public${persona.photoUrl}`)).metadata();
    assert.ok(foto.width >= 768 && foto.height >= 1376, persona.id);
    assert.equal(persona.photoUrl.startsWith("/images/equipo/"), true);
  }
  const pagina = await leer("app/equipo/page.tsx");
  assert.match(pagina, /equipo=\{collaborators\.map/);
  assert.match(pagina, /nombre: persona\.name/);
  assert.match(pagina, /rol: persona\.specialty/);
  assert.match(pagina, /foto: persona\.photoUrl/);
  assert.match(pagina, /hrefEspacio: `\/equipo\/\$\{persona\.id\}`/);
  assert.match(pagina, /GUIDE_PORTRAITS\.find/);
  assert.match(pagina, /nombre: paola\.name, rol: paola\.specialty/);
  assert.match(pagina, /href: "\/#paola"/);
  assert.doesNotMatch(pagina, /Paola Hernández|Mateo Sánchez|Lucía Moreno|Isabel Vega/);
  await access("app/equipo/[slug]/page.tsx");
});

test("los enlaces del previo usan rutas existentes y las anclas de la página", async () => {
  const componente = await leer("components/equipo/Equipo.tsx");
  const pagina = await leer("app/equipo/page.tsx");
  for (const ruta of ["/lecturas", "/agenda", "/tienda", "/planes", "/colaboradores/elena-naranjo", "/colaboradores/danilo-contreras"]) {
    await access(`app${ruta}/page.tsx`);
  }
  for (const ancla of ["#contenido-equipo", "#equipo", "#postula"]) assert.ok(componente.includes(ancla) || pagina.includes(ancla), ancla);
  assert.match(pagina, /hrefLecturas="\/lecturas"/);
  assert.doesNotMatch(componente, /href=\{m\.hrefEspacio \|\| ['"]#['"]\}/);
});

test("el formulario prepara un mailto con datos escapados y no finge que hay backend", () => {
  const href = postulacionMailto(equipoContent.postulacion.correo, { nombre: "Ana & María", correo: "ana@example.com", whatsapp: "+52 664", especialidad: "Otra", mensaje: "Línea 1\n¿Línea 2?" });
  const url = new URL(href);
  assert.equal(url.pathname, equipoContent.postulacion.correo);
  assert.equal(url.searchParams.get("subject"), "Quiero ser colaborador/a · Ana & María");
  assert.equal(url.searchParams.get("body"), "Nombre: Ana & María\nCorreo: ana@example.com\nWhatsApp: +52 664\nEspecialidad: Otra\n\nLínea 1\n¿Línea 2?");
  assert.match(equipoContent.postulacion.correoAbierto, /Envíala desde allí/);
});

test("equipo usa foco visible, movimiento reducido, FAQ accesible y la cabecera real", async () => {
  const css = await leer("components/equipo/equipo.css");
  const componente = await leer("components/equipo/Equipo.tsx");
  const pagina = await leer("app/equipo/page.tsx");
  assert.match(css, /--site-header-h: 76px/);
  assert.match(css, /--site-header-h: 84px/);
  assert.match(css, /focus-visible/);
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(css, /\.eq-hist-estatico \{ display: block/);
  assert.match(css, /position: sticky; top: var\(--site-header-h\)/);
  assert.match(componente, /aria-expanded=\{faq === i\}/);
  assert.match(componente, /aria-controls=\{`eq-faq-respuesta-\$\{i\}`\}/);
  assert.match(componente, /role="region"\s+aria-labelledby=\{`eq-faq-pregunta-\$\{i\}`\}/);
  assert.match(componente, /role="status" aria-live="polite"/);
  assert.match(pagina, /<SiteHeader marcaAccesible \/>/);
  assert.match(pagina, /<SiteFooter nivelTitulos=\{2\} \/>/);
  assert.doesNotMatch(pagina, /className=["'](?:site-h|pv-nav)|\.site-h|pv-nav/);
});

test("el hero carga eager en above-the-fold (LCP), la barra no tapa el header y sticky no tiene ancestros con overflow hidden", async () => {
  const componente = await leer("components/equipo/Equipo.tsx");
  const css = await leer("components/equipo/equipo.css");
  const globals = await leer("app/globals.css");
  const pagina = await leer("app/equipo/page.tsx");

  // LCP (Task 4): imágenes visibles de ambas columnas del hero cargan eager, mientras tarjetas y órbita siguen lazy
  assert.match(componente, /loading=\{cargarEager \? "eager" : "lazy"\}/);
  assert.match(componente, /fetchPriority=\{prioridad \? "high" : undefined\}/);
  assert.match(componente, /variante="hero" eager=\{eager\} prioridad=\{prioridad\}/);
  assert.match(componente, /const inicioEager = columnaId === "b" \? 1 : 0/);

  // Barra de progreso (Task 5): z-index 49 (< SiteHeader z-50) y en el borde superior (top: 0)
  assert.match(css, /\.eq-progreso\s*\{[^}]*position:\s*fixed;[^}]*z-index:\s*49;/);

  // Sticky (Task 6): ningún ancestro de .eq-hist-pega ni .eq-fijo usa overflow: hidden/auto/scroll
  assert.match(globals, /overflow-x:\s*clip/);
  assert.doesNotMatch(globals, /body\s*\{[^}]*overflow(?:-x)?:\s*(?:hidden|auto|scroll)/);
  assert.match(css, /\.eq\s*\{[^}]*overflow-x:\s*clip/);
  assert.doesNotMatch(css, /\.eq\s*\{[^}]*overflow(?:-x)?:\s*(?:hidden|auto|scroll)/);
  assert.doesNotMatch(css, /\.eq-hist\s*\{[^}]*overflow(?:-x)?:/);

  // Movimiento reducido y órbita móvil sin recorte a 360px
  assert.match(css, /prefers-reduced-motion:\s*reduce\)[\s\S]*?\.eq-orbita\s*\{\s*display:\s*none;\s*\}/);
  assert.match(css, /--o:\s*min\(80vw,\s*calc\(100vw - 76px\)\)/);

  // Contrato de props (Tasks 2 y 3): correo real explícito, sin onPostular, compatible con fundadora={{ nombre }} y hrefEspacio opcional
  assert.match(pagina, /correo=\{BRAND_EMAIL\}/);
  assert.doesNotMatch(pagina, /onPostular/);
  assert.match(componente, /equipo\?:\s*Miembro\[\]/);
  assert.match(componente, /hrefEspacio\?:\s*string/);
  assert.match(componente, /rol\?:\s*string/);
  assert.match(componente, /href\?:\s*string/);
});

test("las capturas de equipo y registros cubren los cuatro anchos exigidos", async () => {
  for (const ancho of [360, 768, 1440, 2560]) {
    for (const archivo of [`docs/reviews/equipo/equipo-${ancho}.webp`, `docs/reviews/registros-akashicos/registros-akashicos-${ancho}.webp`]) {
      const metadata = await sharp(await readFile(archivo)).metadata();
      assert.equal(metadata.width, ancho, archivo);
      assert.ok(metadata.height > 700, archivo);
    }
  }
});
