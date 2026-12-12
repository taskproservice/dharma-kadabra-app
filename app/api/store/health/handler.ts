import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";

export const dynamic = "force-dynamic";

/**
 * GET /api/store/health · ¿La tienda ya está conectada de verdad?
 *
 * Responde la pregunta que importa al conectar la base de datos:
 * «¿se apagó el modo muestra?». No expone credenciales ni datos personales.
 *
 * 200 → { connected: true,  mode: "live",    products, categories }
 * 503 → { connected: false, mode: "demo",    code: "DB_UNCONFIGURED" }   falta DATABASE_URL
 * 503 → { connected: false, mode: "error",   code: "DB_UNREACHABLE" }    configurada pero caída
 * 503 → { connected: false, mode: "error",   code: "DB_SCHEMA_MISSING" } faltan tablas (db push)
 *
 * Es público a propósito: sirve para comprobar el despliegue desde el
 * navegador. Solo devuelve conteos y nombres de categoría.
 */
/**
 * Sello del despliegue que está respondiendo. Sirve para zanjar de una vez la
 * pregunta «¿esta URL ya tiene mi código?» sin abrir el panel de Vercel:
 * basta comparar `build.commit` con el HEAD de la rama.
 */
function buildStamp() {
  const sha = (process.env.VERCEL_GIT_COMMIT_SHA ?? "").trim();
  return {
    commit: sha ? sha.slice(0, 7) : null,
    ref: (process.env.VERCEL_GIT_COMMIT_REF ?? "").trim() || null,
    environment: (process.env.VERCEL_ENV ?? "").trim() || null,
  };
}

export async function GET() {
  const hasUrl = Boolean((process.env.DATABASE_URL ?? "").trim());
  const build = buildStamp();

  if (!hasUrl) {
    return NextResponse.json(
      {
        connected: false,
        mode: "demo",
        code: "DB_UNCONFIGURED",
        hint: "Falta DATABASE_URL. La tienda está enseñando piezas de muestra.",
        build,
      },
      { status: 503 },
    );
  }

  try {
    const [total, published, grouped] = await Promise.all([
      prisma.product.count(),
      prisma.product.count({ where: { published: true, isVisible: true } }),
      prisma.product.groupBy({
        by: ["category"],
        where: { published: true, isVisible: true },
        _count: { _all: true },
      }),
    ]);

    const categories = Object.fromEntries(
      grouped.map((row) => [row.category, row._count._all]),
    ) as Record<string, number>;

    return NextResponse.json(
      {
        connected: true,
        mode: "live",
        build,
        products: { total, published },
        categories,
        hint:
          published > 0
            ? "La tienda está sirviendo el catálogo real."
            : "La base responde pero no hay piezas publicadas: corre `npm run seed` o publica desde /dashboard/inventario.",
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const missingTable = /does not exist|P2021|relation .* does not exist/i.test(message);

    console.error("[store/health] la base no respondió:", error);

    return NextResponse.json(
      {
        connected: false,
        mode: "error",
        code: missingTable ? "DB_SCHEMA_MISSING" : "DB_UNREACHABLE",
        hint: missingTable
          ? "La base responde pero faltan las tablas. Corre `npm run db:push`."
          : "No se pudo consultar la base. Revisa DATABASE_URL y que el proyecto de Supabase esté activo.",
        build,
      },
      { status: 503 },
    );
  }
}
