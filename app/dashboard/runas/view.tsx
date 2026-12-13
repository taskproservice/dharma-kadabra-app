import { redirect } from "next/navigation";
import { Flame, Users } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../../components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../../components/ui/table";
import { EmptyState } from "../../../components/dashboard/empty-state";
import { prisma } from "../../../lib/prisma";
import { DASHBOARD_HOME_BY_ROLE, getStaffPrincipal } from "../../../lib/rbac";
import { isRouteAllowedForRole } from "../../../lib/rbac-config";

export const dynamic = "force-dynamic";

/**
 * Runas · Clientes de la comunidad.
 *
 * Antes esta vista inventaba clientes y «runas acumuladas». El programa de
 * recompensas no existe en el esquema, así que aquí se muestra lo que sí hay:
 * las cuentas de cliente registradas (`prisma.customer`), sus compras y su
 * gasto. La recompensa se anuncia como «Próximamente» en vez de simularse.
 */

const money = (value: number) =>
  new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 }).format(value);

export default async function RunasPage() {
  const staff = await getStaffPrincipal();
  if (!staff) redirect("/login?callbackUrl=/dashboard/runas");
  // Mismo criterio que el menú y el middleware: `lib/rbac-config.ts` manda.
  if (!isRouteAllowedForRole(staff.role, "/dashboard/runas")) redirect(DASHBOARD_HOME_BY_ROLE[staff.role]);

  let clients: {
    id: string;
    name: string;
    email: string;
    purchases: number;
    spent: number;
    lastPurchase: string | null;
    appointments: number;
  }[] = [];
  let fallo = false;

  try {
    const rows = await prisma.customer.findMany({
      orderBy: { createdAt: "desc" },
      take: 200,
      include: {
        purchases: {
          select: { purchasedAt: true, product: { select: { price: true } } },
          orderBy: { purchasedAt: "desc" },
        },
        _count: { select: { appointments: true } },
      },
    });

    clients = rows.map((customer) => ({
      id: customer.id,
      name: customer.name,
      email: customer.email,
      purchases: customer.purchases.length,
      spent: customer.purchases.reduce((sum, purchase) => sum + Math.round(purchase.product?.price ?? 0), 0),
      lastPurchase: customer.purchases[0]
        ? new Intl.DateTimeFormat("es-MX", { day: "2-digit", month: "short", year: "numeric", timeZone: "America/Tijuana" }).format(
            customer.purchases[0].purchasedAt,
          )
        : null,
      appointments: customer._count.appointments,
    }));
  } catch (error) {
    console.error("No se pudieron leer los clientes:", error);
    fallo = true;
  }

  const conCompra = clients.filter((client) => client.purchases > 0).length;
  const gastoTotal = clients.reduce((sum, client) => sum + client.spent, 0);

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      <header>
        <p className="text-[11px] font-semibold uppercase tracking-[.22em] text-dk-oro-tinta">Comunidad · Base de datos</p>
        <h1 className="mt-1 font-display text-3xl font-normal text-dk-cafe">Runas · Clientes</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-dk-humo">
          Las cuentas reales de la tienda con su historial de compras y citas.
        </p>
      </header>

      {fallo && (
        <div className="rounded-[26px] border border-[#c8694b]/40 bg-[#f9ece8] px-5 py-4 text-sm text-[#8a3522]">
          No se pudo consultar la base de datos. Revisa <code>DATABASE_URL</code> en Vercel.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Clientes registrados", value: clients.length, icon: Users, tone: "gold" },
          { label: "Con al menos una compra", value: conCompra, icon: Flame, tone: "green" },
          { label: "Gasto acumulado", value: money(gastoTotal), icon: Flame, tone: "gold" },
        ].map(({ label, value, icon: Icon, tone }) => (
          <Card key={label}>
            <CardHeader className="flex-row items-center gap-4">
              <span className={`rounded-xl p-3 ${tone === "green" ? "bg-[#e2f0e4] text-[#22603a]" : "bg-dk-oro/12 text-dk-oro-tinta"}`}>
                <Icon size={20} />
              </span>
              <div>
                <p className="text-sm text-dk-humo">{label}</p>
                <CardTitle className="mt-1 text-2xl">{value}</CardTitle>
              </div>
            </CardHeader>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Clientes de la comunidad</CardTitle>
          <CardDescription>
            El programa de recompensas (runas acumuladas y entregas) todavía no existe en la base de datos.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Cliente</TableHead>
                <TableHead>Compras</TableHead>
                <TableHead>Gasto</TableHead>
                <TableHead>Citas</TableHead>
                <TableHead>Última compra</TableHead>
                <TableHead className="text-right">Recompensa</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {clients.map((client) => (
                <TableRow key={client.id}>
                  <TableCell>
                    <div className="font-medium">{client.name}</div>
                    <div className="text-xs text-dk-humo">{client.email}</div>
                  </TableCell>
                  <TableCell>{client.purchases}</TableCell>
                  <TableCell className="font-semibold text-dk-oro-tinta">{money(client.spent)}</TableCell>
                  <TableCell>{client.appointments}</TableCell>
                  <TableCell className="whitespace-nowrap text-dk-humo">{client.lastPurchase ?? "—"}</TableCell>
                  <TableCell className="text-right">
                    <span className="rounded-full border border-dashed border-dk-oro/50 px-2.5 py-1 text-[11px] text-dk-oro-tinta">
                      Próximamente
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {clients.length === 0 && !fallo && (
            <div className="pt-6">
              <EmptyState
                icon={Users}
                eyebrow="Comunidad en ciernes"
                title="Aún no hay clientes registrados"
                description="Las cuentas se crean solas cuando alguien reserva una cita o compra en la tienda. Comparte el enlace y empezarán a llegar."
                action={{ label: "Ver la tienda", href: "/tienda" }}
                secondary={{ label: "Compartir la agenda", href: "/agenda" }}
              />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
