"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { DkButton } from "@/components/dk/ui";
import { membershipsApi } from "@/lib/api-client";

/** Pide la membresía. Con Stripe conectado lleva al pago; sin él, la deja guardada. */
export function MembershipRequest({ label }: { label: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setBusy(true);
    setError(null);
    const result = await membershipsApi.request();
    if (result.ok && result.data.checkoutUrl) {
      window.location.assign(result.data.checkoutUrl);
      return;
    }
    setBusy(false);
    if (result.ok || result.error.code === "ALREADY_ACTIVE") router.refresh();
    else if (result.status === 401) window.location.assign("/mi-cuenta?callbackUrl=/planes/membresia");
    else setError(result.error.error);
  }

  return (
    <>
      <DkButton variant="gold" className="w-full" disabled={busy} onClick={() => void submit()}>
        {busy ? "Un momento…" : label}
      </DkButton>
      {error ? (
        <p role="alert" className="mt-3 text-[14px] leading-relaxed text-[#8A3522]">
          {error}
        </p>
      ) : null}
    </>
  );
}
