import { redirect } from "next/navigation";
import RedesClient, { type RedesMetrics } from "../../../components/dashboard/redes-client";
import { prisma } from "../../../lib/prisma";
import { getStaffPrincipal } from "../../../lib/rbac";
import { isRouteAllowedForRole } from "../../../lib/rbac-config";

export const dynamic = "force-dynamic";

/**
 * Redes Sociales · analítica real + estudio de programación.
 *
 * Lo que se puede medir con lo que hay en la base sí se mide: visitas a la
 * tienda (`StoreVisit`), vistas de producto (`ProductView`) y piezas
 * publicadas. Lo que depende de Meta (seguidores, alcance, engagement) no tiene
 * API conectada, así que se muestra «— · Próximamente» en vez de una cifra
 * inventada. Las publicaciones siguen siendo un borrador local: se copian y se
 * publican a mano.
 */
async function loadMetrics(): Promise<RedesMetrics> {
  const now = Date.now();
  const d30 = new Date(now - 30 * 24 * 60 * 60 * 1000);
  const d7 = new Date(now - 7 * 24 * 60 * 60 * 1000);

  try {
    const [visits30d, visits7d, productViews30d, publishedProducts, topRows] = await Promise.all([
      prisma.storeVisit.count({ where: { visitedAt: { gte: d30 } } }),
      prisma.storeVisit.count({ where: { visitedAt: { gte: d7 } } }),
      prisma.productView.count({ where: { viewedAt: { gte: d30 } } }).catch(() => 0),
      prisma.product.count({ where: { published: true, isVisible: true } }),
      prisma.productView
        .groupBy({ by: ["productId"], _count: { productId: true }, where: { viewedAt: { gte: d30 } }, orderBy: { _count: { productId: "desc" } }, take: 1 })
        .catch(() => []),
    ]);

    let topProduct: string | null = null;
    const topId = topRows[0]?.productId;
    if (topId) {
      const product = await prisma.product.findUnique({ where: { id: topId }, select: { name: true } });
      topProduct = product?.name ?? null;
    }

    return { visits30d, visits7d, productViews30d, publishedProducts, topProduct };
  } catch (error) {
    console.error("No se pudieron leer las métricas de redes:", error);
    return { visits30d: 0, visits7d: 0, productViews30d: 0, publishedProducts: 0, topProduct: null };
  }
}

export default async function RedesPage() {
  const staff = await getStaffPrincipal();
  if (!staff) redirect("/login?callbackUrl=/dashboard/redes");
  if (!isRouteAllowedForRole(staff.role, "/dashboard/redes")) redirect("/dashboard/perfil");

  const metrics = await loadMetrics();
  return <RedesClient metrics={metrics} />;
}
