import { NextResponse } from "next/server";
import { parseReadingPaymentOption, readingPaymentLabel } from "../../../../../lib/data/services";
import { openCheckout, paymentsReady } from "../../../../../lib/payments";
import { prisma } from "../../../../../lib/prisma";
import { getCustomerPrincipal } from "../../../../../lib/rbac";

export const dynamic = "force-dynamic";

/** POST /api/appointments/:id/checkout · pagar el monto pactado de una cita propia. */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const customer = await getCustomerPrincipal();
  if (!customer) return NextResponse.json({ error: "Inicia sesión para pagar tu sesión.", loginUrl: "/mi-cuenta" }, { status: 401 });
  if (!paymentsReady()) {
    return NextResponse.json({ error: "El pago en línea todavía no está disponible.", code: "PAYMENTS_UNCONFIGURED" }, { status: 503 });
  }
  const { id } = await params;

  try {
    const appointment = await prisma.appointment.findFirst({
      where: { id, OR: [{ customerId: customer.id }, { clientEmail: customer.email.toLowerCase() }] },
    });
    if (!appointment) return NextResponse.json({ error: "No encontramos esa cita." }, { status: 404 });
    if (appointment.depositPaid || appointment.status === "COMPLETED" || !appointment.depositAmount || !appointment.depositCurrency) {
      return NextResponse.json({ error: "Esta cita no tiene un pago pendiente." }, { status: 409 });
    }

    const session = await openCheckout({
      // El webhook sigue usando `deposit` para ambos: es el cargo pactado al reservar.
      kind: "deposit",
      id: appointment.id,
      amount: appointment.depositAmount,
      currency: appointment.depositCurrency,
      description: `${readingPaymentLabel(parseReadingPaymentOption(appointment.paymentOption))} · ${appointment.service}`,
      email: customer.email,
      previousSessionId: appointment.stripeSessionId,
      origin: new URL(request.url).origin,
      returnPath: "/mi-cuenta",
    });
    if (!session) return NextResponse.json({ error: "Estamos confirmando tu pago. Recarga en unos minutos." }, { status: 409 });
    await prisma.appointment.update({ where: { id }, data: { stripeSessionId: session.id } });
    return NextResponse.json({ checkoutUrl: session.url });
  } catch (error) {
    console.error("Error al abrir el pago de la cita:", error);
    return NextResponse.json({ error: "No pudimos abrir el pago. Inténtalo de nuevo." }, { status: 502 });
  }
}
