import Link from "next/link";
import { redirect } from "next/navigation";
import { BadgeCheck } from "lucide-react";
import { EmptyState } from "../../../components/dashboard/empty-state";
import { MembershipActions } from "../../../components/dashboard/membership-actions";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../../components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../../components/ui/table";
import { planesContent } from "../../../data/planes-content";
import { membershipState, type MembershipState } from "../../../lib/data/membership";
import { paymentsReady } from "../../../lib/payments";
import { prisma } from "../../../lib/prisma";
import { DASHBOARD_HOME_BY_ROLE, getStaffPrincipal } from "../../../lib/rbac";
import { isRouteAllowedForRole } from "../../../lib/rbac-config";

export const dynamic = "force-dynamic";

const STATE: Record<MembershipState, { label: string; className: string }> = {
  PENDING: { label: "Por cobrar", className: "bg-dk-arena text-dk-oro-tinta" },
  ACTIVE: { label: "Activa", className: "bg-[#e2f0e4] text-[#22603a]" },
  EXPIRED: { label: "Vencida", className: "bg-dk-arena text-dk-humo" },
  CANCELED: { label: "Dada de baja", className: "bg-[#f7e6e0] text-[#8a3522]" },
};

const shortDate = (date: Date | null) =>
  date
    ? new Intl.DateTimeFormat("es-MX", { day: "2-digit", month: "short", year: "numeric", timeZone: "America/Tijuana" }).format(date)
    : "—";

const loadMemberships = () =>
  prisma.membership.findMany({
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    take: 200,
    include: { customer: { select: { name: true, email: true, phone: true } } },
  });

/** Planes · membresías pedidas desde /planes y precios publicados. */
export default async function PlanesDashboardPage() {
  const staff = await getStaffPrincipal();
  if (!staff) redirect("/login?callbackUrl=/dashboard/planes");
  if (!isRouteAllowedForRole(staff.role, "/dashboard/planes")) redirect(DASHBOARD_HOME_BY_ROLE[staff.role]);

  let rows: Awaited<ReturnType<typeof loadMemberships>> = [];
  let failed = false;
  try {
    rows = await loadMemberships();
  } catch (error) {
    console.error("No se pudieron leer las membresías:", error);
    failed = true;
  }

  const count = (state: MembershipState) => rows.filter((row) => membershipState(row) === state).length;

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      <header>
        <p className="text-[11px] font-semibold uppercase tracking-[.22em] text-dk-oro-tinta">Membresías · Planes</p>
        <h1 className="mt-1 font-display text-3xl font-normal text-dk-cafe">Planes</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-dk-humo">
          Quién pidió su membresía, quién la tiene activa y qué precios se publican en{" "}
          <Link href="/planes" className="font-medium text-dk-oro-tinta underline underline-offset-2">/planes</Link>.
        </p>
      </header>

      {failed ? (
        <div role="alert" className="rounded-[26px] border border-[#c8694b]/40 bg-[#f9ece8] px-5 py-4 text-sm text-[#8a3522]">
          No se pudieron leer las membresías. Si acabas de desplegar esta sección, falta aplicar la migración{" "}
          <code>20261224000000_membresias_anticipo</code>.
        </div>
      ) : null}

      {paymentsReady() ? null : (
        <div className="rounded-[26px] border border-dk-oro/50 bg-dk-oro/10 px-5 py-4 text-sm leading-6 text-dk-cafe">
          <strong className="font-semibold">Pendiente: conectar Stripe.</strong> Las solicitudes se guardan sin cobrar.
          Cuando recibas el pago por otro medio, usa «Registrar pago». Para cobrar en línea, el ingeniero debe definir{" "}
          <code>STRIPE_SECRET_KEY</code> y <code>STRIPE_WEBHOOK_SECRET</code> en Vercel.
        </div>
      )}

      <Card>
        <CardHeader className="flex-row flex-wrap items-end justify-between gap-3">
          <div>
            <CardTitle>Membresías</CardTitle>
            <CardDescription>Con Stripe, el pago las activa solo.</CardDescription>
          </div>
          <span className="rounded-full border border-dk-linea bg-white px-3 py-1 text-xs text-dk-humo">
            {count("PENDING")} por cobrar · {count("ACTIVE")} activas
          </span>
        </CardHeader>
        <CardContent>
          {rows.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Clienta</TableHead>
                  <TableHead>Pedida</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Vence</TableHead>
                  <TableHead className="text-right">Precio</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row) => {
                  const state = membershipState(row);
                  return (
                    <TableRow key={row.id}>
                      <TableCell>
                        <span className="block font-medium">{row.customer.name}</span>
                        <span className="block text-xs text-dk-humo">
                          {row.customer.email}
                          {row.customer.phone ? ` · ${row.customer.phone}` : ""}
                        </span>
                      </TableCell>
                      <TableCell className="whitespace-nowrap">{shortDate(row.createdAt)}</TableCell>
                      <TableCell>
                        <span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${STATE[state].className}`}>
                          {STATE[state].label}
                        </span>
                      </TableCell>
                      <TableCell className="whitespace-nowrap">{shortDate(row.endsAt)}</TableCell>
                      <TableCell className="whitespace-nowrap text-right font-semibold">
                        ${row.price} {row.currency}
                      </TableCell>
                      <TableCell>
                        {state === "PENDING" || state === "ACTIVE" ? (
                          <MembershipActions id={row.id} customer={row.customer.name} pending={state === "PENDING"} />
                        ) : null}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          ) : failed ? null : (
            <EmptyState
              icon={BadgeCheck}
              eyebrow="Sin solicitudes"
              title="Todavía nadie ha pedido su membresía"
              description="Cuando una clienta la pida desde la página de planes, aparecerá aquí."
              action={{ label: "Ver la página de planes", href: "/planes" }}
            />
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Precios publicados</CardTitle>
          <CardDescription>Son los que ve el público. Para cambiarlos, pídeselo al ingeniero.</CardDescription>
        </CardHeader>
        <CardContent>
          <dl className="divide-y divide-dk-linea text-sm">
            {planesContent.planes.items.map((plan) => (
              <div key={plan.name} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3">
                <dt className="text-dk-cafe">{plan.name}</dt>
                <dd className="font-semibold text-dk-cafe">
                  {plan.price} <span className="font-normal text-dk-humo">{plan.unit}</span>
                </dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>
    </div>
  );
}
