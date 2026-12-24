import { NextResponse } from "next/server";
import { z } from "zod";
import { membershipPeriod } from "../../../../lib/data/membership";
import { expireCheckout } from "../../../../lib/payments";
import { prisma } from "../../../../lib/prisma";
import { authorize } from "../../../../lib/rbac";

export const dynamic = "force-dynamic";

const schema = z.object({ action: z.enum(["activate", "cancel"]) });

/**
 * PATCH /api/memberships/:id · solo ADMIN.
 * - `activate`: registra un pago recibido fuera de Stripe e inicia el año.
 * - `cancel`: la da de baja. No devuelve dinero: el reembolso se hace en Stripe.
 */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await authorize("memberships", "PATCH");
  if (!auth.ok) return auth.response;

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Acción no válida." }, { status: 400 });
  const { id } = await params;

  try {
    const now = new Date();
    // El estado va en el `where`: si Stripe confirmó mientras tanto, no se pisa.
    const { count } =
      parsed.data.action === "activate"
        ? await prisma.membership.updateMany({
            where: { id, status: "PENDING", paidAt: null },
            data: { status: "ACTIVE", paidAt: now, ...membershipPeriod(now) },
          })
        : await prisma.membership.updateMany({
            where: { id, status: { in: ["PENDING", "ACTIVE"] } },
            data: { status: "CANCELED" },
          });
    const membership = await prisma.membership.findUnique({ where: { id } });
    if (!membership) return NextResponse.json({ error: "No encontramos esa membresía." }, { status: 404 });
    if (count === 0) {
      return NextResponse.json({ error: "La membresía ya cambió de estado. Recarga la página." }, { status: 409 });
    }
    await expireCheckout(membership.stripeSessionId);
    return NextResponse.json({ membership: { id: membership.id, status: membership.status } });
  } catch (error) {
    console.error("Error al actualizar la membresía:", error);
    return NextResponse.json({ error: "No fue posible actualizar la membresía." }, { status: 500 });
  }
}
