"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "../ui/button";
import { membershipsApi } from "../../lib/api-client";

/** Registrar un pago recibido fuera de Stripe, o dar de baja la membresía. */
export function MembershipActions({ id, customer, pending }: { id: string; customer: string; pending: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(action: "activate" | "cancel") {
    const question =
      action === "activate"
        ? `¿Ya recibiste el pago de ${customer}? La membresía se activa hoy por un año.`
        : `¿Dar de baja la membresía de ${customer}? Esto no devuelve ningún pago.`;
    if (!window.confirm(question)) return;
    setBusy(true);
    setError(null);
    const result = await membershipsApi.update(id, action);
    setBusy(false);
    if (result.ok) router.refresh();
    else setError(result.error.error);
  }

  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      {pending ? (
        <Button size="sm" variant="gold" disabled={busy} onClick={() => void run("activate")}>
          Registrar pago
        </Button>
      ) : null}
      <Button size="sm" variant="danger" disabled={busy} onClick={() => void run("cancel")}>
        Dar de baja
      </Button>
      {error ? <p role="alert" className="w-full text-right text-xs text-[#8a3522]">{error}</p> : null}
    </div>
  );
}
