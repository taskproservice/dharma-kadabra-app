"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Eye, EyeOff, LockKeyhole } from "lucide-react";

export function CustomerResetForm({ token }: { token: string }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (password !== confirm) {
      setError("Las contraseñas no coinciden.");
      return;
    }
    setPending(true);
    try {
      const response = await fetch("/api/customer-auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "reset", token, password }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "No fue posible restablecer tu contraseña.");
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Inténtalo de nuevo.");
    } finally {
      setPending(false);
    }
  }

  const field =
    "h-12 w-full rounded-xl border border-dk-linea bg-white/80 px-4 pl-11 pr-11 text-sm font-normal text-dk-cafe placeholder:text-dk-humo/50 transition focus:border-dk-oro focus-visible:outline-none focus:ring-2 focus:ring-dk-oro/25";
  const icon = "pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-dk-humo";

  if (done) {
    return (
      <div className="text-center">
        <CheckCircle2 size={44} className="mx-auto text-dk-oro" aria-hidden="true" />
        <h1 className="mt-4 font-serif text-3xl text-dk-cafe">Contraseña actualizada</h1>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-dk-humo">
          Ya puedes iniciar sesión con tu contraseña nueva.
        </p>
        <Link
          href="/mi-cuenta"
          className="mt-6 inline-flex min-h-[46px] items-center gap-2 rounded-full border border-dk-oro bg-dk-oro px-6 text-[11px] font-semibold uppercase tracking-[.2em] text-dk-cafe transition hover:brightness-105"
        >
          Ir a Mi Cuenta <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    );
  }

  return (
    <div>
      <p className="text-sm leading-6 text-dk-humo">
        Debe tener al menos 10 caracteres. El enlace del correo es válido por 1 hora.
      </p>

      <form onSubmit={submit} className="mt-7 space-y-3.5">
        <div className="relative">
          <LockKeyhole size={16} className={icon} aria-hidden="true" />
          <input
            type={visible ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Contraseña nueva (mínimo 10 caracteres)"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            minLength={10}
            maxLength={128}
            className={field}
          />
          <button
            type="button"
            aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
            onClick={() => setVisible(!visible)}
            className="absolute inset-y-1 right-1.5 grid w-9 cursor-pointer place-items-center rounded-lg text-dk-humo transition hover:bg-dk-arena hover:text-dk-cafe"
          >
            {visible ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
          </button>
        </div>

        <div className="relative">
          <LockKeyhole size={16} className={icon} aria-hidden="true" />
          <input
            type={visible ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Confirma tu contraseña nueva"
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            required
            minLength={10}
            maxLength={128}
            className={field}
          />
        </div>

        {error && (
          <p role="alert" className="rounded-xl border border-[#C77B5B] bg-[#C77B5B]/10 p-3 text-sm text-[#8A4A2F]">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="flex h-12 w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border border-dk-oro bg-dk-oro text-[11px] font-semibold uppercase tracking-[.2em] text-dk-cafe shadow-[0_14px_30px_-16px_rgba(150,105,40,.85)] transition hover:brightness-105 disabled:cursor-wait disabled:opacity-60"
        >
          <span>{pending ? "Un momento…" : "Guardar contraseña nueva"}</span>
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-dk-humo">
        ¿El enlace expiró?{" "}
        <Link href="/mi-cuenta" className="font-semibold text-dk-oro-tinta underline decoration-dk-oro underline-offset-4 transition hover:text-dk-cafe">
          Solicita uno nuevo
        </Link>
      </p>
    </div>
  );
}
