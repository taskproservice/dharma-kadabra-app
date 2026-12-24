import { NextResponse } from "next/server";
import { paymentsReady, readStripeEvent, settleCheckout } from "../../../../lib/payments";

export const dynamic = "force-dynamic";

/**
 * POST /api/stripe/webhook · avisos de Stripe.
 *
 * Eventos a registrar en Stripe: `checkout.session.completed` y
 * `checkout.session.async_payment_succeeded`. Un 5xx hace que Stripe reintente.
 */
export async function POST(request: Request) {
  if (!paymentsReady()) return NextResponse.json({ error: "Stripe no está configurado." }, { status: 503 });

  let event;
  try {
    // El cuerpo se lee sin interpretar: la firma se calcula sobre el texto exacto.
    event = readStripeEvent(await request.text(), request.headers.get("stripe-signature") ?? "");
  } catch {
    return NextResponse.json({ error: "Firma no válida." }, { status: 400 });
  }

  if (event.type !== "checkout.session.completed" && event.type !== "checkout.session.async_payment_succeeded") {
    return NextResponse.json({ received: true });
  }

  try {
    const result = await settleCheckout(event.data.object);
    if (result === "mismatch") {
      console.error("Pago de Stripe sin correspondencia; revisar a mano:", event.data.object.id, event.data.object.metadata);
    }
    return NextResponse.json({ received: true, result });
  } catch (error) {
    console.error("Error al registrar el pago de Stripe:", event.data.object.id, error);
    return NextResponse.json({ error: "No fue posible registrar el pago." }, { status: 500 });
  }
}
