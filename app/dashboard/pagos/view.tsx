import { redirect } from "next/navigation";
import { CreditCard, Landmark, Receipt } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../../components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../../components/ui/table";
import { EmptyState } from "../../../components/dashboard/empty-state";
import { prisma } from "../../../lib/prisma";
import { DASHBOARD_HOME_BY_ROLE, getStaffPrincipal } from "../../../lib/rbac";
import { isRouteAllowedForRole } from "../../../lib/rbac-config";

export const dynamic = "force-dynamic";

/**
 * Pasarela de pagos · conciliación manual sobre datos reales.
 *
 * No hay procesador conectado (el cobro es manual: Zelle, BBVA o terminal), así
 * que esta vista NO inventa transacciones: lista los cobros que ya están en la
 * base y deja los métodos como configuración pendiente.
 */

const METHODS = [
  { name: "Zelle", detail: "Transferencia internacional", icon: Landmark },
  { name: "BBVA", detail: "Transferencia bancaria", icon: Landmark },
  { name: "Tarjeta", detail: "Terminal física o link manual", icon: CreditCard },
];

const money = (value: number) =>
  new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 }).format(value);

export default async function PagosPage() {
  const staff = await getStaffPrincipal();
  if (!staff) redirect("/login?callbackUrl=/dashboard/pagos");
  // Mismo criterio que el menú y el middleware: `lib/rbac-config.ts` manda.
  if (!isRouteAllowedForRole(staff.role, "/dashboard/pagos")) redirect(DASHBOARD_HOME_BY_ROLE[staff.role]);

  let rows: {
    id: string;
    ref: string;
    customer: string;
    concept: string;
    date: string;
    amount: number | null;
  }[] = [];
  let total = 0;
  let fallo = false;

  try {
    const purchases = await prisma.purchase.findMany({
      orderBy: { purchasedAt: "desc" },
      take: 50,
      include: {
        customer: { select: { name: true } },
        product: { select: { name: true, price: true } },
      },
    });

    rows = purchases.map((purchase) => {
      const amount = purchase.product ? Math.round(purchase.product.price) : null;
      total += amount ?? 0;
      return {
        id: purchase.id,
        ref: `PG-${purchase.id.slice(-6).toUpperCase()}`,
        customer: purchase.customer.name,
        concept: purchase.product?.name ?? purchase.title,
        date: new Intl.DateTimeFormat("es-MX", {
          day: "2-digit",
          month: "short",
          year: "numeric",
          timeZone: "America/Tijuana",
        }).format(purchase.purchasedAt),
        amount,
      };
    });
  } catch (error) {
    console.error("No se pudo leer la actividad de pagos:", error);
    fallo = true;
  }

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      <header>
        <p className="text-[11px] font-semibold uppercase tracking-[.22em] text-dk-oro-tinta">Cobros · Conciliación</p>
        <h1 className="mt-1 font-display text-3xl font-normal text-dk-cafe">Pasarela de pagos</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-dk-humo">
          Los cobros se registran a mano (transferencia o terminal). Aquí ves lo que ya entró; la conexión automática con
          un procesador sigue pendiente.
        </p>
      </header>

      {fallo && (
        <div className="rounded-[26px] border border-[#c8694b]/40 bg-[#f9ece8] px-5 py-4 text-sm text-[#8a3522]">
          No se pudo consultar la base de datos. Revisa <code>DATABASE_URL</code> en Vercel.
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        {METHODS.map(({ name, detail, icon: Icon }) => (
          <Card key={name}>
            <CardHeader className="flex-row items-start justify-between">
              <span className="rounded-xl bg-dk-oro/12 p-3 text-dk-oro-tinta"><Icon size={21} /></span>
              <span className="rounded-full bg-dk-arena px-2.5 py-1 text-xs font-medium text-dk-oro-tinta">Conciliación manual</span>
            </CardHeader>
            <CardContent>
              <CardTitle>{name}</CardTitle>
              <p className="mt-1 text-sm text-dk-humo">{detail}</p>
              <p className="mt-4 text-sm font-medium text-dk-humo">Datos de cobro · Próximamente</p>
              <p className="mt-1 text-xs leading-5 text-dk-humo">
                Los datos bancarios no viven en la app: se comparten por WhatsApp para no exponerlos en el panel.
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="flex-row flex-wrap items-end justify-between gap-3">
          <div>
            <CardTitle>Actividad de pagos</CardTitle>
            <CardDescription>Últimos cobros registrados en la base de datos.</CardDescription>
          </div>
          <span className="rounded-full border border-dk-linea bg-white px-3 py-1 text-xs text-dk-humo">
            {rows.length} registros · {money(total)} en total
          </span>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Referencia</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>Concepto</TableHead>
                <TableHead>Fecha</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="text-right">Importe</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="font-mono text-xs font-medium">{row.ref}</TableCell>
                  <TableCell>{row.customer}</TableCell>
                  <TableCell>{row.concept}</TableCell>
                  <TableCell className="whitespace-nowrap">{row.date}</TableCell>
                  <TableCell>
                    <span className="rounded-full bg-[#e2f0e4] px-2.5 py-1 text-xs font-medium text-[#22603a]">Registrado</span>
                  </TableCell>
                  <TableCell className="text-right font-semibold">
                    {row.amount === null ? <span className="text-xs text-dk-humo">Sin precio</span> : money(row.amount)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {rows.length === 0 && !fallo && (
            <div className="pt-6">
              <EmptyState
                icon={Receipt}
                eyebrow="Sin cobros registrados"
                title="Aún no hay pagos registrados"
                description="Cada venta cobrada en Venta rápida se refleja aquí el mismo día. Todavía no hay ninguna."
                action={{ label: "Ir a Venta rápida", href: "/dashboard/inventario?tab=venta" }}
                secondary={{ label: "Ver la tienda", href: "/tienda" }}
              />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
