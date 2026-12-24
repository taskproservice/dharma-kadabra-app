/**
 * Cobros con Stripe Checkout: anticipo de una cita y membresía anual.
 *
 * TODO(producción): definir `STRIPE_SECRET_KEY` y `STRIPE_WEBHOOK_SECRET` en
 * Vercel. Hasta entonces `paymentsReady()` es `false`: las solicitudes se
 * guardan sin cobrar y ningún botón de pago se muestra.
 *
 * La vuelta del navegador nunca prueba un pago. Lo único que marca algo como
 * pagado es el webhook firmado (`settleCheckout`).
 */
import Stripe from "stripe";
import { MEMBERSHIP, membershipPeriod } from "./data/membership";
import { prisma } from "./prisma";

const env = (name: "STRIPE_SECRET_KEY" | "STRIPE_WEBHOOK_SECRET") => (process.env[name] ?? "").trim();

/** Se exigen las dos claves: cobrar sin webhook dejaría pagos sin registrar. */
export function paymentsReady() {
  return Boolean(env("STRIPE_SECRET_KEY") && env("STRIPE_WEBHOOK_SECRET"));
}

let client: Stripe | null = null;
function stripe() {
  client ??= new Stripe(env("STRIPE_SECRET_KEY"));
  return client;
}

type Charge = {
  kind: "membership" | "deposit";
  /** Id de la membresía o de la cita. */
  id: string;
  /** En unidades enteras de la moneda. */
  amount: number;
  currency: string;
  description: string;
  email: string;
  /** Sesión anterior: si sigue abierta se reutiliza, para no cobrar dos veces. */
  previousSessionId: string | null;
  /** Origen del sitio y ruta a la que vuelve la persona. */
  origin: string;
  returnPath: string;
};

export async function openCheckout(charge: Charge): Promise<{ id: string; url: string } | null> {
  if (charge.previousSessionId) {
    const previous = await stripe().checkout.sessions.retrieve(charge.previousSessionId).catch((error: unknown) => {
      // Solo «no existe» (p. ej. al pasar de claves de prueba a reales) permite abrir otra;
      // ante cualquier otro fallo podría haber un pago en curso.
      if (error instanceof Stripe.errors.StripeError && error.code === "resource_missing") return null;
      throw error;
    });
    if (previous?.status === "open" && previous.url) return { id: previous.id, url: previous.url };
    // Ya se completó: el webhook está por llegar. No se abre un segundo cobro.
    if (previous?.status === "complete") return null;
  }

  const back = (state: string) => `${charge.origin}${charge.returnPath}?pago=${state}`;
  const session = await stripe().checkout.sessions.create(
    {
      mode: "payment",
      locale: "es-419",
      customer_email: charge.email,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: charge.currency.toLowerCase(),
            unit_amount: charge.amount * 100,
            product_data: { name: charge.description },
          },
        },
      ],
      metadata: { kind: charge.kind, id: charge.id },
      success_url: back("ok"),
      cancel_url: back("cancelado"),
    },
    // Dos clics simultáneos obtienen la misma sesión.
    { idempotencyKey: `${charge.kind}-${charge.id}-${charge.previousSessionId ?? "0"}` },
  );
  return session.url ? { id: session.id, url: session.url } : null;
}

/** Cierra un cobro que ya no procede. Si falla (o ya se cerró), no detiene la operación. */
export async function expireCheckout(sessionId: string | null | undefined) {
  if (!sessionId || !paymentsReady()) return;
  await stripe()
    .checkout.sessions.expire(sessionId)
    .catch((error: unknown) => console.warn("No se pudo cerrar la sesión de Stripe:", sessionId, error));
}

/** Evento verificado con la firma de Stripe; lanza si la firma no coincide. */
export function readStripeEvent(rawBody: string, signature: string) {
  return stripe().webhooks.constructEvent(rawBody, signature, env("STRIPE_WEBHOOK_SECRET"));
}

type PaidSession = Pick<
  Stripe.Checkout.Session,
  "id" | "payment_status" | "amount_total" | "currency" | "metadata"
>;

const matches = (session: PaidSession, amount: number | null, currency: string | null) =>
  amount !== null && session.amount_total === amount * 100 && session.currency === currency?.toLowerCase();

/**
 * Registra un cobro confirmado. Stripe reintenta los avisos: repetirlo no cambia
 * nada, porque solo se escribe sobre lo que aún no estaba pagado.
 */
export async function settleCheckout(session: PaidSession, now = new Date()) {
  // Métodos diferidos (OXXO, transferencia): completa la sesión antes de pagar.
  if (session.payment_status !== "paid") return "unpaid" as const;
  const { kind, id } = session.metadata ?? {};
  if (!id || (kind !== "membership" && kind !== "deposit")) return "ignored" as const;

  if (kind === "membership") {
    const membership = await prisma.membership.findUnique({ where: { id } });
    if (!membership || !matches(session, membership.price, membership.currency)) return "mismatch" as const;
    const { count } = await prisma.membership.updateMany({
      where: { id, paidAt: null },
      data: { status: "ACTIVE", paidAt: now, ...membershipPeriod(now), stripeSessionId: session.id },
    });
    return count > 0 ? ("settled" as const) : ("already" as const);
  }

  const appointment = await prisma.appointment.findUnique({ where: { id } });
  if (!appointment || !matches(session, appointment.depositAmount, appointment.depositCurrency)) return "mismatch" as const;
  const { count } = await prisma.appointment.updateMany({
    where: { id, depositPaid: false },
    data: { depositPaid: true, stripeSessionId: session.id },
  });
  // Pagada la reserva, queda confirmada; una cita cerrada conserva su estado.
  if (count > 0) await prisma.appointment.updateMany({ where: { id, status: "PENDING" }, data: { status: "CONFIRMED" } });
  return count > 0 ? ("settled" as const) : ("already" as const);
}

/**
 * Pide la membresía: reutiliza la que ya está pendiente. El candado por clienta
 * evita dos filas si llegan dos peticiones a la vez.
 */
export async function requestMembership(customerId: string, now = new Date()) {
  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`membership:${customerId}`})::bigint)`;
    const current = await tx.membership.findFirst({
      where: { customerId, OR: [{ status: "PENDING" }, { status: "ACTIVE", endsAt: { gt: now } }] },
      orderBy: { createdAt: "desc" },
    });
    return (
      current ??
      tx.membership.create({
        data: { customerId, plan: MEMBERSHIP.id, price: MEMBERSHIP.price, currency: MEMBERSHIP.currency },
      })
    );
  });
}
