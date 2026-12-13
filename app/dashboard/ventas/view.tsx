import { redirect } from "next/navigation";
import { VentasClient, type VentaRow } from "../../../components/dashboard/ventas-client";
import { prisma } from "../../../lib/prisma";
import { DASHBOARD_HOME_BY_ROLE, getStaffPrincipal } from "../../../lib/rbac";
import { isRouteAllowedForRole } from "../../../lib/rbac-config";

export const dynamic = "force-dynamic";

/**
 * Módulo de ventas · datos reales.
 *
 * Fuente: `prisma.purchase` (cada unidad cobrada en el POS crea una fila) y
 * `prisma.audioPurchase` (audios vendidos desde Mi Cuenta). Antes esta vista
 * mostraba cinco transacciones inventadas; ahora, si no hay ventas, se dice.
 *
 * `Purchase` no guarda importe ni método de cobro: el importe se toma del
 * precio actual de la pieza y, si la pieza ya no existe, se muestra «Sin
 * precio» en lugar de inventar una cifra.
 */
async function loadVentas(): Promise<VentaRow[]> {
  const [purchases, audioPurchases] = await Promise.all([
    prisma.purchase.findMany({
      orderBy: { purchasedAt: "desc" },
      take: 200,
      include: {
        customer: { select: { name: true, email: true } },
        product: { select: { name: true, price: true } },
      },
    }),
    prisma.audioPurchase.findMany({
      orderBy: { purchasedAt: "desc" },
      take: 100,
      include: { customer: { select: { name: true, email: true } } },
    }),
  ]);

  const toDay = (date: Date) =>
    new Intl.DateTimeFormat("en-CA", { timeZone: "America/Tijuana", year: "numeric", month: "2-digit", day: "2-digit" }).format(date);

  const rows: VentaRow[] = [
    ...purchases.map((purchase) => ({
      id: `pos-${purchase.id}`,
      ref: `POS-${purchase.id.slice(-6).toUpperCase()}`,
      date: toDay(purchase.purchasedAt),
      customer: purchase.customer.name,
      email: purchase.customer.email,
      title: purchase.product?.name ?? purchase.title,
      amount: purchase.product ? Math.round(purchase.product.price) : null,
      channel: "POS" as const,
    })),
    ...audioPurchases.map((purchase) => ({
      id: `audio-${purchase.id}`,
      ref: `AUD-${purchase.id.slice(-6).toUpperCase()}`,
      date: toDay(purchase.purchasedAt),
      customer: purchase.customer.name,
      email: purchase.customer.email,
      title: purchase.title,
      amount: null,
      channel: "Audio" as const,
    })),
  ];

  return rows.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export default async function VentasPage() {
  const staff = await getStaffPrincipal();
  if (!staff) redirect("/login?callbackUrl=/dashboard/ventas");
  // Mismo criterio que el menú y el middleware: `lib/rbac-config.ts` manda.
  if (!isRouteAllowedForRole(staff.role, "/dashboard/ventas")) redirect(DASHBOARD_HOME_BY_ROLE[staff.role]);

  let rows: VentaRow[] = [];
  let fallo = false;
  try {
    rows = await loadVentas();
  } catch (error) {
    console.error("No se pudieron leer las ventas:", error);
    fallo = true;
  }

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      <header>
        <p className="text-[11px] font-semibold uppercase tracking-[.22em] text-dk-oro-tinta">Caja · Base de datos</p>
        <h1 className="mt-1 font-display text-3xl font-normal text-dk-cafe">Módulo de ventas</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-dk-humo">
          Todo lo cobrado desde Venta rápida y los audios comprados en Mi Cuenta. Se lee en vivo de la base de datos.
        </p>
      </header>

      {fallo ? (
        <div className="rounded-[26px] border border-[#c8694b]/40 bg-[#f9ece8] px-5 py-4 text-sm text-[#8a3522]">
          No se pudo consultar la base de datos. Revisa <code>DATABASE_URL</code> en Vercel y vuelve a cargar la página.
        </div>
      ) : (
        <VentasClient rows={rows} />
      )}
    </div>
  );
}
