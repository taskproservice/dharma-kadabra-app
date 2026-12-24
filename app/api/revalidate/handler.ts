import { timingSafeEqual } from "node:crypto";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * POST /api/revalidate · regenera a demanda el HTML de las rutas críticas.
 *
 * Existe por el incidente de «versión anterior» en Registros Akáshicos: aunque
 * `/registros-akashicos` y `/lecturas/akashicos` ya se renderizan por
 * solicitud, el HTML/RSC que Vercel guardó de un despliegue previo puede
 * sobrevivir a una purga de CDN. Este endpoint obliga a Next a reconstruir esas
 * rutas sin esperar al siguiente despliegue.
 *
 * Autorización: cabecera `Authorization: Bearer $REVALIDATE_SECRET`
 * (o `?secret=…`). Sin secreto configurado responde 503: falla cerrado.
 *
 *   curl -X POST https://dharma-kadabra.vercel.app/api/revalidate \
 *     -H "Authorization: Bearer $REVALIDATE_SECRET"
 *
 * 200 → { revalidated: true, paths: [...], build: {...} }
 * 401 → falta el secreto o no coincide (respuesta indistinguible en ambos casos)
 * 503 → REVALIDATE_SECRET no está definido en el entorno
 *
 * Cuerpo opcional: { "paths": ["/planes"], "type": "page" | "layout" }.
 * Solo se aceptan rutas internas que empiecen con "/".
 */

/** Rutas que este endpoint regenera siempre, además de las que pida el cuerpo. */
const DEFAULT_PATHS = ["/", "/registros-akashicos", "/lecturas/akashicos"];

/**
 * Rutas que se pueden revalidar por petición. Mantener la lista cerrada evita
 * que un secreto filtrado sirva para invalidar todo el sitio en bucle.
 */
const ALLOWED_PATHS = new Set([
  ...DEFAULT_PATHS,
  "/lecturas",
  "/lecturas/runas",
  "/servicios/runas",
  "/planes",
  "/agenda",
]);

function secretOf(request: Request) {
  const header = request.headers.get("authorization") ?? "";
  const bearer = header.toLowerCase().startsWith("bearer ") ? header.slice(7).trim() : "";
  const query = new URL(request.url).searchParams.get("secret") ?? "";
  return bearer || query;
}

function safeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

function buildStamp() {
  const sha = (process.env.VERCEL_GIT_COMMIT_SHA ?? "").trim();
  return {
    commit: sha ? sha.slice(0, 7) : null,
    environment: (process.env.VERCEL_ENV ?? "").trim() || null,
  };
}

function parseBody(body: unknown): { paths: string[]; type: "page" | "layout" } {
  if (!body || typeof body !== "object") return { paths: DEFAULT_PATHS, type: "page" };
  const raw = (body as { paths?: unknown }).paths;
  const type = (body as { type?: unknown }).type === "layout" ? "layout" : "page";
  if (typeof raw !== "string" && !Array.isArray(raw)) return { paths: DEFAULT_PATHS, type };
  const list = (Array.isArray(raw) ? raw : [raw])
    .filter((value): value is string => typeof value === "string")
    .map((value) => value.trim())
    .filter((value) => value.startsWith("/"));

  const unknown = list.filter((value) => !ALLOWED_PATHS.has(value));
  if (unknown.length > 0) {
    throw Object.assign(new Error(`Rutas no permitidas: ${unknown.join(", ")}`), { status: 400 });
  }

  // Las rutas por defecto siempre entran: si el cuerpo solo pide una ruta
  // extra (`/planes`), el incidente original también queda cubierto.
  return { paths: [...new Set([...DEFAULT_PATHS, ...list])], type };
}

export async function POST(request: Request) {
  const secret = (process.env.REVALIDATE_SECRET ?? "").trim();
  if (!secret) {
    return NextResponse.json(
      {
        revalidated: false,
        error: "REVALIDATE_SECRET no está configurado en este entorno.",
        hint: "Añádelo en Vercel → Settings → Environment Variables y vuelve a desplegar.",
        build: buildStamp(),
      },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  if (!safeEqual(secretOf(request), secret)) {
    return NextResponse.json(
      { revalidated: false, error: "No autorizado." },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  let parsed: { paths: string[]; type: "page" | "layout" };
  try {
    const body = await request.json().catch(() => null);
    parsed = parseBody(body);
  } catch (error) {
    const status = (error as { status?: number }).status ?? 400;
    return NextResponse.json(
      { revalidated: false, error: error instanceof Error ? error.message : "Solicitud inválida." },
      { status, headers: { "Cache-Control": "no-store" } },
    );
  }

  for (const path of parsed.paths) {
    revalidatePath(path, parsed.type);
  }

  console.info("[revalidate] rutas regeneradas:", parsed.paths.join(", "));

  return NextResponse.json(
    {
      revalidated: true,
      paths: parsed.paths,
      type: parsed.type,
      build: buildStamp(),
      at: new Date().toISOString(),
    },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}

/** GET devuelve la lista de rutas permitidas sin regenerar nada. */
export async function GET() {
  return NextResponse.json(
    {
      endpoint: "/api/revalidate",
      method: "POST",
      authorization: "Authorization: Bearer $REVALIDATE_SECRET",
      revalidates: [...ALLOWED_PATHS],
      defaultPaths: DEFAULT_PATHS,
      build: buildStamp(),
    },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}
