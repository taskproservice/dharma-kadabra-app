/** Membresía anual. Precio y contenido: `docs/references/planes/DK_PLANES_PREVIO.html`. */
export const MEMBERSHIP = {
  id: "camino-completo",
  name: "Camino completo",
  price: 139,
  currency: "USD",
} as const;

export type MembershipState = "PENDING" | "ACTIVE" | "CANCELED" | "EXPIRED";

/** Estado visible: una membresía activa cuyo año ya terminó está vencida. */
export function membershipState(
  membership: { status: "PENDING" | "ACTIVE" | "CANCELED"; endsAt: Date | null },
  now = new Date(),
): MembershipState {
  const over = membership.status === "ACTIVE" && membership.endsAt !== null && membership.endsAt <= now;
  return over ? "EXPIRED" : membership.status;
}

/** Vigencia de un año a partir del pago. */
export function membershipPeriod(paidAt: Date) {
  const endsAt = new Date(paidAt);
  endsAt.setUTCFullYear(endsAt.getUTCFullYear() + 1);
  return { startsAt: paidAt, endsAt };
}
