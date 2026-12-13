import { redirect } from "next/navigation";
import { AiAgentDashboard, type AgentLead } from "../../../components/ai-agent-dashboard";
import { prisma } from "../../../lib/prisma";
import { getStaffPrincipal } from "../../../lib/rbac";
import { isRouteAllowedForRole } from "../../../lib/rbac-config";

export const dynamic = "force-dynamic";

/**
 * Agente de ventas · leads reales.
 * Cada cuenta de cliente es un lead; su interés sale de la última cita o compra
 * registrada. Las campañas siguen siendo borradores locales (no hay modelo).
 */
export default async function AgenteVentasPage() {
  const staff = await getStaffPrincipal();
  if (!staff) redirect("/login?callbackUrl=/dashboard/agente-ventas");
  if (!isRouteAllowedForRole(staff.role, "/dashboard/agente-ventas")) redirect("/dashboard/perfil");

  let leads: AgentLead[] = [];
  try {
    const customers = await prisma.customer.findMany({
      orderBy: { createdAt: "desc" },
      take: 200,
      include: {
        appointments: { orderBy: { date: "desc" }, take: 1, select: { service: true, date: true } },
        purchases: { orderBy: { purchasedAt: "desc" }, take: 1, select: { title: true, purchasedAt: true } },
      },
    });

    leads = customers.map((customer) => {
      const lastAppointment = customer.appointments[0];
      const lastPurchase = customer.purchases[0];
      const interest = lastAppointment?.service ?? lastPurchase?.title ?? "Sin actividad todavía";
      const lastActivity = Math.max(
        lastAppointment ? lastAppointment.date.getTime() : 0,
        lastPurchase ? lastPurchase.purchasedAt.getTime() : 0,
      );
      const days = lastActivity === 0 ? Number.POSITIVE_INFINITY : (Date.now() - lastActivity) / 86_400_000;
      const initials = customer.name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? "")
        .join("");
      return {
        name: customer.name,
        interest,
        source: lastPurchase ? "Tienda" : lastAppointment ? "Cita" : "Cuenta",
        status: days <= 7 && lastActivity > 0 ? "Calificado" : lastActivity > 0 ? "Contactado" : "Nuevo",
        initials: initials || "DK",
      } satisfies AgentLead;
    });
  } catch (error) {
    console.error("No se pudieron leer los leads:", error);
  }

  return <AiAgentDashboard mode="sales" leads={leads} />;
}
