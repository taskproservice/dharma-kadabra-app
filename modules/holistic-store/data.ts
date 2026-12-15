/**
 * Holistic Store · Acceso a datos del catálogo público.
 *
 * La tienda pública usa exclusivamente el catálogo publicado en Prisma.
 * Si falla la base de datos, comunica el estado sin inventar productos.
 */
import { prisma } from "../../lib/prisma";
import { MAX_PRODUCTS_PER_CATEGORY, MAX_PUBLIC_CATALOG_PRODUCTS } from "./constants";
import { normalizeStoreImageUrl } from "../../lib/whatsapp-order";
import type {
  CategoryTemplateMap,
  StoreAvailability,
  StoreCategory,
  StoreCurrency,
  StoreProduct,
} from "./types";

/** Campos públicos: costo, margen y stock interno jamás salen a la web. */
const PUBLIC_SELECT = {
  id: true,
  sku: true,
  name: true,
  description: true,
  price: true,
  currency: true,
  imageUrl: true,
  category: true,
  availability: true,
} as const;

type PublicRow = {
  id: string;
  sku: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  imageUrl: string;
  category: string;
  availability: string;
};

export type StoreDataError = {
  /** Código corto para logs y para el mensaje de la UI. */
  code: string;
  /** Mensaje listo para mostrarse al visitante. */
  message: string;
  /** Pista técnica (solo se usa en el servidor / en desarrollo). */
  detail?: string;
};

export type CatalogStorefrontData = {
  products: StoreProduct[];
  error: StoreDataError | null;
  /** Plantillas visuales por categoría asignadas por el Admin. */
  templates: CategoryTemplateMap;
};

function toStoreProduct(row: PublicRow): StoreProduct {
  return {
    id: row.id,
    sku: row.sku,
    name: row.name,
    description: row.description,
    price: row.price,
    currency: (row.currency === "USD" ? "USD" : "MXN") as StoreCurrency,
    imageUrl: normalizeStoreImageUrl(row.imageUrl) ?? "",
    category: row.category as StoreCategory,
    availability: (row.availability === "out_of_stock" ? "out_of_stock" : "available") as StoreAvailability,
  };
}

/** Códigos de error de Prisma que merecen un mensaje distinto al genérico. */
const PRISMA_ERRORS: Record<string, { code: string; message: string }> = {
  P1001: {
    code: "DB_UNREACHABLE",
    message: "No pudimos conectar con el catálogo en este momento. Inténtalo de nuevo en unos segundos.",
  },
  P1002: {
    code: "DB_TIMEOUT",
    message: "El catálogo tardó demasiado en responder. Vuelve a intentarlo.",
  },
  P2021: {
    code: "DB_SCHEMA_MISSING",
    message: "El catálogo aún no está inicializado. Ejecuta el seed de productos para publicarlo.",
  },
  P2022: {
    code: "DB_SCHEMA_MISMATCH",
    message: "El catálogo necesita una actualización. Contacta al equipo técnico.",
  },
};

/**
 * Traduce cualquier excepción a un `StoreDataError` legible.
 * En servidor se registra el detalle completo; al cliente solo le llega
 * un mensaje claro (nunca la cadena de conexión ni el stack).
 */
export function normalizeStoreError(error: unknown, context: string): StoreDataError {
  const rawCode =
    typeof error === "object" && error !== null && "code" in error && typeof error.code === "string"
      ? error.code
      : "";
  const errorName = error instanceof Error ? error.name : "";
  const detail = error instanceof Error ? error.message : String(error);

  // Prisma lanza `PrismaClientInitializationError` SIN `code` tanto si falta
  // DATABASE_URL como si la base no responde. Son dos casos distintos y la UI
  // reacciona distinto, así que se separan aquí:
  //   · sin la variable  → DB_UNCONFIGURED (configuración incompleta)
  //   · configurada pero caída/credenciales malas → DB_UNREACHABLE (error real)
  // Mezclarlos hacía que una conexión rota se mostrara como una tienda vacía.
  // Prueba POSITIVA: ¿hay cadena de conexión configurada? No se adivina por el
  // texto del error (frágil entre versiones de Prisma); se mira la variable.
  const hasDatabaseUrl = Boolean((process.env.DATABASE_URL ?? "").trim());

  const missingEnv = !hasDatabaseUrl;

  // P6001/P1000 = la URL de Prisma no es válida para el esquema; P1001 = no se
  // alcanza el servidor. Todo eso es «configurada pero inservible».
  const isInitialization =
    errorName === "PrismaClientInitializationError" ||
    /Can't reach database server|Authentication failed|ECONNREFUSED|ENOTFOUND|P6001|P1000|P1001/i.test(
      detail,
    );

  const unreachableRawCode = ["P6001", "P1000", "P1001", "P1002"].includes(rawCode);

  const mapped = missingEnv
    ? {
        code: "DB_UNCONFIGURED",
        message:
          "El catálogo no está conectado todavía. Muy pronto estará disponible; mientras tanto puedes escribirnos.",
      }
    : isInitialization || unreachableRawCode
      ? {
          code: "DB_UNREACHABLE",
          message:
            "No pudimos conectar con el catálogo. Revisa la conexión de la base de datos e inténtalo de nuevo.",
        }
      : rawCode
        ? PRISMA_ERRORS[rawCode]
        : undefined;

  console.error(`[Holistic Store] ${context}:`, error);

  return {
    code: mapped?.code ?? (rawCode || "STORE_UNAVAILABLE"),
    message:
      mapped?.message ??
      "No pudimos cargar la tienda en este momento. Vuelve a intentarlo en unos segundos.",
    detail: process.env.NODE_ENV === "production" ? undefined : detail,
  };
}

/**
 * Catálogo completo de la tienda pública (todas las categorías): productos
 * publicados, visibles y con una imagen asignada en Prisma, más la plantilla
 * visual por categoría. Ante un error devuelve una lista vacía y `error`
 * normalizado, sin sustituir el inventario publicado por otro catálogo.
 */
export async function getStorefrontCatalog(
  limit = MAX_PUBLIC_CATALOG_PRODUCTS,
): Promise<CatalogStorefrontData> {
  try {
    const [rows, styles] = await Promise.all([
      prisma.product.findMany({
        where: { published: true, isVisible: true, imageUrl: { not: "" } },
        select: PUBLIC_SELECT,
        orderBy: [{ createdAt: "desc" }],
        take: limit,
      }),
      prisma.storeCategoryStyle.findMany().catch(() => []),
    ]);

    const templates: CategoryTemplateMap = {};
    for (const style of styles) {
      if (style.template === "oro" || style.template === "papiro" || style.template === "fuego") {
        templates[style.category] = style.template;
      }
    }

    const products = rows.map(toStoreProduct).filter((product) => Boolean(product.imageUrl));
    return { products, error: null, templates };
  } catch (error) {
    const normalized = normalizeStoreError(
      error,
      "no se pudo leer el catálogo completo de la tienda",
    );
    return { products: [], error: normalized, templates: {} };
  }
}

/** Productos publicados de una categoría (usado por la API pública). */
export async function getPublishedProducts(category: StoreCategory, limit = MAX_PRODUCTS_PER_CATEGORY) {
  const rows = await prisma.product.findMany({
    where: { published: true, isVisible: true, category, imageUrl: { not: "" } },
    select: PUBLIC_SELECT,
    orderBy: [{ availability: "asc" }, { name: "asc" }],
  });

  // El total refleja también el filtro de URLs malformadas que Prisma no puede
  // expresar en el `where`; los inventarios de tienda son deliberadamente acotados.
  const elegibles = rows.map(toStoreProduct).filter((product) => Boolean(product.imageUrl));
  return { products: elegibles.slice(0, Math.max(0, limit)), total: elegibles.length };
}

/**
 * Ficha pública de UNA pieza, por su «handle» de URL.
 *
 * El catálogo no tiene columna `slug` (no se toca el esquema), así que la URL
 * usa el **SKU**, que ya es único y estable: `/tienda/pul-001`. La comparación
 * es sin distinguir mayúsculas para que el enlace se pueda escribir a mano.
 *
 * Mismas reglas que el catálogo: solo piezas publicadas y visibles con imagen
 * asignada. Si la base falla, no se presenta una pieza inventada.
 */
export async function getStorefrontProduct(handle: string): Promise<{
  product: StoreProduct | null;
  error: StoreDataError | null;
}> {
  const limpio = (handle ?? "").trim();
  if (!limpio) return { product: null, error: null };

  try {
    const row = await prisma.product.findFirst({
      where: {
        published: true,
        isVisible: true,
        imageUrl: { not: "" },
        sku: { equals: limpio, mode: "insensitive" },
      },
      select: PUBLIC_SELECT,
    });
    const product = row ? toStoreProduct(row) : null;
    return { product: product?.imageUrl ? product : null, error: null };
  } catch (error) {
    const normalized = normalizeStoreError(error, "no se pudo leer la ficha de la pieza");
    return { product: null, error: normalized };
  }
}

/* -------------------------------------------------------------------------- */
/*  Analítica de Marketing · visitas y productos más vistos                    */
/* -------------------------------------------------------------------------- */

/** Registra una visita a la tienda pública. Nunca debe romper la página. */
export async function recordStoreVisit(path = "/tienda"): Promise<boolean> {
  try {
    await prisma.storeVisit.create({ data: { path } });
    return true;
  } catch (error) {
    console.error("[Holistic Store] no se pudo registrar la visita:", error);
    return false;
  }
}

/** Registra la vista de una ficha de producto (desde la tienda pública). */
export async function recordProductView(productId: string): Promise<boolean> {
  if (!productId) return false;
  try {
    await prisma.productView.create({ data: { productId } });
    return true;
  } catch (error) {
    console.error("[Holistic Store] no se pudo registrar la vista del producto:", error);
    return false;
  }
}

export type AnalyticsSummary = {
  totalVisits: number;
  visitsLast7Days: number;
  topProducts: { id: string; name: string; views: number }[];
};

/**
 * Resumen para el Panel de Marketing: visitas acumuladas y las 5 piezas más
 * vistas. Si la base de datos falla, devuelve ceros (nunca cifras inventadas).
 */
export async function getAnalyticsSummary(): Promise<AnalyticsSummary> {
  const empty: AnalyticsSummary = { totalVisits: 0, visitsLast7Days: 0, topProducts: [] };
  try {
    const since = new Date(Date.now() - 6 * 24 * 60 * 60 * 1000);
    const [totalVisits, visitsLast7Days, grouped] = await Promise.all([
      prisma.storeVisit.count(),
      prisma.storeVisit.count({ where: { visitedAt: { gte: since } } }),
      prisma.productView.groupBy({
        by: ["productId"],
        _count: { productId: true },
        orderBy: { _count: { productId: "desc" } },
        take: 5,
      }),
    ]);

    const ids = grouped.map((row) => row.productId);
    const products = ids.length
      ? await prisma.product.findMany({ where: { id: { in: ids } }, select: { id: true, name: true } })
      : [];
    const nameById = new Map(products.map((product) => [product.id, product.name]));
    const topProducts = grouped.map((row) => ({
      id: row.productId,
      name: nameById.get(row.productId) ?? "Producto eliminado",
      views: row._count.productId,
    }));

    return { totalVisits, visitsLast7Days, topProducts };
  } catch (error) {
    console.error("[Holistic Store] no se pudo calcular la analítica:", error);
    return empty;
  }
}
