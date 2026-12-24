import { NextResponse } from "next/server";
import { MEMBERSHIP } from "../../../lib/data/membership";
import { openCheckout, paymentsReady, requestMembership } from "../../../lib/payments";
import { prisma } from "../../../lib/prisma";
import { getCustomerPrincipal } from "../../../lib/rbac";
import { canPerform } from "../../../lib/rbac-config";

export const dynamic = "force-dynamic";

/**
 * POST /api/memberships · la clienta pide su membresía anual.
 *
 * Con Stripe conectado devuelve `checkoutUrl`. Sin él, la solicitud queda
 * PENDING y se activa desde /dashboard/planes al recibir el pago.
 */
export async function POST(request: Request) {
  // Se lee la sesión de clienta directamente: `authorize` da prioridad a la del
  // equipo, y una administradora con cuenta propia también puede contratarla.
  const customer = await getCustomerPrincipal();
  if (!customer || !canPerform(customer.role, "memberships", "POST")) {
    return NextResponse.json({ error: "Inicia sesión o crea tu cuenta para pedir tu membresía.", loginUrl: "/mi-cuenta" }, { status: 401 });
  }

  let membership;
  try {
    membership = await requestMembership(customer.id);
  } catch (error) {
    console.error("Error al guardar la membresía:", error);
    return NextResponse.json({ error: "No pudimos guardar tu solicitud. Inténtalo de nuevo." }, { status: 500 });
  }
  if (membership.status === "ACTIVE") {
    return NextResponse.json({ error: "Tu membresía ya está activa.", code: "ALREADY_ACTIVE" }, { status: 409 });
  }

  const saved = { id: membership.id, status: membership.status };
  if (!paymentsReady()) return NextResponse.json({ membership: saved, checkoutUrl: null }, { status: 201 });

  try {
    const session = await openCheckout({
      kind: "membership",
      id: membership.id,
      amount: membership.price,
      currency: membership.currency,
      description: `Membresía anual «${MEMBERSHIP.name}» · Dharma Kadabra`,
      email: customer.email,
      previousSessionId: membership.stripeSessionId,
      origin: new URL(request.url).origin,
      returnPath: "/planes/membresia",
    });
    if (session) await prisma.membership.update({ where: { id: membership.id }, data: { stripeSessionId: session.id } });
    return NextResponse.json({ membership: saved, checkoutUrl: session?.url ?? null }, { status: 201 });
  } catch (error) {
    console.error("Error al abrir el pago de la membresía:", error);
    return NextResponse.json(
      { error: "Tu solicitud quedó guardada, pero no pudimos abrir el pago. Inténtalo de nuevo.", code: "CHECKOUT_FAILED" },
      { status: 502 },
    );
  }
}
