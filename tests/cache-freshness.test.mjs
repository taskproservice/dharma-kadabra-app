import test from "node:test";
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import nextConfig from "../next.config.js";

/**
 * Regresión «versión anterior tras el deploy» en Registros Akáshicos.
 *
 * El incidente se explicaba por dos capas que se sumaban:
 *   1. `/lecturas/akashicos` se prerenderizaba (SSG) y Vercel la servía con
 *      `s-maxage=31536000`, así que el HTML del despliegue anterior sobrevivía.
 *   2. El router del cliente reutilizaba esa entrada estática hasta 30 s
 *      (`experimental.staleTimes.static`).
 *
 * Estos tests fijan las tres defensas para que ninguna se pierda sin querer.
 */

const AKASHIC_SOURCES = /(\/registros-akashicos|\/lecturas\/akashicos|lecturaHref\(|\bREGISTROS\b|meta\.detalle|plan\.cta\.href)/;

/** Extrae las etiquetas de apertura `<Link …>` (y el componente indicado). */
function openingTags(source, components = ["Link"]) {
  const tags = [];
  for (const component of components) {
    const marker = `<${component}`;
    let from = 0;
    for (;;) {
      const start = source.indexOf(marker, from);
      if (start === -1) break;
      const nextChar = source[start + marker.length] ?? "";
      if (!/[\s>{/]/.test(nextChar)) {
        from = start + marker.length;
        continue;
      }
      // Recorre la etiqueta respetando llaves, paréntesis y cadenas.
      let depth = 0;
      let quote = null;
      let end = -1;
      for (let i = start + marker.length; i < source.length; i += 1) {
        const char = source[i];
        if (quote) {
          if (char === quote) quote = null;
          continue;
        }
        if (char === '"' || char === "'" || char === "`") {
          quote = char;
          continue;
        }
        if (char === "{" || char === "(") depth += 1;
        else if (char === "}" || char === ")") depth -= 1;
        else if (char === ">" && depth === 0) {
          end = i;
          break;
        }
      }
      if (end === -1) break;
      tags.push({ text: source.slice(start, end + 1), line: source.slice(0, start).split("\n").length });
      from = end + 1;
    }
  }
  return tags;
}

async function sourceFiles(roots) {
  const files = [];
  for (const root of roots) {
    for (const entry of await readdir(root, { recursive: true, withFileTypes: true })) {
      if (!entry.isFile() || !/\.(tsx|ts)$/.test(entry.name)) continue;
      files.push(`${entry.parentDir ?? entry.parentPath ?? entry.path}/${entry.name}`);
    }
  }
  return files;
}

test("ninguna landing de lecturas se prerenderiza", async () => {
  for (const file of ["app/registros-akashicos/page.tsx", "app/lecturas/[slug]/page.tsx", "app/lecturas/akashicos/page.tsx", "app/lecturas/runas/page.tsx", "app/agenda/page.tsx"]) {
    const source = await readFile(file, "utf8");
    assert.match(source, /export const dynamic = ["']force-dynamic["']/, `${file} debe ser dinámica`);
    assert.doesNotMatch(source, /export const revalidate\s*=\s*\d/, `${file} no debe usar ISR`);
    // Con generateStaticParams presente, Next marca la ruta como SSG aunque
    // haya `force-dynamic`: es la regresión que devolvió el HTML cacheado.
    // (Los comentarios pueden mencionarlo; lo que se prohíbe es exportarlo.)
    assert.doesNotMatch(
      source,
      /export\s+(?:const|async\s+function|function)\s+generateStaticParams|export\s*\{[^}]*\bgenerateStaticParams\b/,
      `${file} no debe exportar generateStaticParams`,
    );
  }
});

test("Akáshicos tiene una ruta explícita y el respaldo usa la misma landing", async () => {
  const explicit = await readFile("app/lecturas/akashicos/page.tsx", "utf8");
  const fallback = await readFile("app/lecturas/[slug]/page.tsx", "utf8");
  const landing = await readFile("components/akashic/akashic-landing.tsx", "utf8");
  for (const source of [explicit, fallback]) {
    assert.match(source, /import \{ AkashicLanding \} from "@\/components\/akashic\/akashic-landing"/);
    assert.match(source, /return <AkashicLanding \/>/);
    assert.match(source, /\.\.\.akashicContent\.seo/);
    assert.match(source, /path: "\/lecturas\/akashicos"/);
    assert.doesNotMatch(source, /export\s+(?:const|async\s+function|function)\s+generateStaticParams/);
  }
  assert.match(fallback, /if \(slug !== "akashicos"\) notFound\(\)/);
  assert.match(landing, /<AkashicHero \/>/);
  assert.match(landing, /<AkashicMethod \/>/);
  assert.match(landing, /<AkashicFAQ \/>/);
  assert.match(landing, /<AkashicBooking \/>/);
});

test("ningún catch-all público ni rewrite interfiere con la ruta de Akáshicos", async () => {
  const publicRoutes = await readdir("app", { withFileTypes: true });
  const lecturaRoutes = await readdir("app/lecturas", { withFileTypes: true });
  const lecturaDirs = lecturaRoutes.filter((entry) => entry.isDirectory()).map((entry) => entry.name);
  for (const route of ["[slug]", "akashicos", "runas"]) assert.ok(lecturaDirs.includes(route), route);
  assert.ok(!lecturaDirs.some((name) => name.includes("...")));
  assert.ok(!publicRoutes.some((entry) => entry.isDirectory() && entry.name.includes("...")));
  assert.equal(nextConfig.rewrites, undefined);
  assert.equal(nextConfig.redirects, undefined);
  const vercel = JSON.parse(await readFile("vercel.json", "utf8"));
  assert.equal(vercel.rewrites, undefined);
  assert.equal(vercel.redirects, undefined);
  const middleware = await readFile("middleware.ts", "utf8");
  assert.match(middleware, /matcher: \["\/dashboard", "\/dashboard\/:path\*"\]/);
});

test("el router del cliente no reutiliza entradas estáticas ni dinámicas", async () => {
  assert.deepEqual(nextConfig.experimental?.staleTimes, { dynamic: 0, static: 0 });
});

test("todo enlace a las rutas de Akáshicos desactiva el prefetch", async () => {
  const offenders = [];
  for (const file of await sourceFiles(["app", "components"])) {
    // La cabecera arma su navegación desde un arreglo (`prefetch: false`).
    const source = await readFile(file, "utf8");
    for (const tag of openingTags(source, ["Link", "DkButtonLink", "FadeToBlackLink"])) {
      const hrefs = tag.text.match(/href=(\{[^}]*\}|"[^"]*")/g) ?? [];
      const targetsAkashic = hrefs.some((href) => AKASHIC_SOURCES.test(href)) || AKASHIC_SOURCES.test(tag.text.replace(/className=[^ >]*/g, ""));
      if (!targetsAkashic) continue;
      const hasPrefetchOff = /prefetch=\{false\}/.test(tag.text) || /prefetch=\{item\.prefetch\}/.test(tag.text);
      if (!hasPrefetchOff) offenders.push(`${file}:${tag.line}`);
    }
  }
  assert.deepEqual(offenders, [], `enlaces a Akáshicos sin prefetch={false}: ${offenders.join(", ")}`);
});

test("la cabecera desactiva el prefetch en su entrada de Registros Akáshicos", async () => {
  const header = await readFile("components/dk/site-header.tsx", "utf8");
  const entry = header.match(/\{[^{}]*href:\s*["']\/lecturas\/akashicos["'][^{}]*\}/);
  assert.ok(entry, "falta la entrada de Registros Akáshicos en la navegación");
  assert.match(entry[0], /prefetch:\s*false/);
});

test("/api/revalidate existe, está protegido y regenera Home y Akáshicos", async () => {
  const handler = await readFile("app/api/revalidate/handler.ts", "utf8");
  assert.match(handler, /REVALIDATE_SECRET/);
  assert.match(handler, /timingSafeEqual/);
  assert.match(handler, /status: 401/);
  assert.match(handler, /status: 503/);
  assert.match(handler, /const DEFAULT_PATHS = \["\/", "\/registros-akashicos", "\/lecturas\/akashicos"\]/);
  assert.match(handler, /revalidatePath\(path, parsed\.type\)/);
  assert.match(handler, /export const dynamic = ["']force-dynamic["']/);

  const router = await readFile("app/api/[...path]/route.ts", "utf8");
  assert.match(router, /from "\.\.\/revalidate\/handler"/);
  assert.match(router, /revalidate: \{ GET: revalidate\.GET, POST: revalidate\.POST \}/);
});
