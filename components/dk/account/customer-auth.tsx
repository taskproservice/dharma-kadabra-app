/**
 * Acceso de clientes · Dharma Kadabra 2027
 *
 * Un solo formulario con tres modos, conectado a `/api/customer-auth`:
 * - login    → POST { mode: "login" }
 * - registro → POST { mode: "register" }
 * - recuperar→ POST /api/auth/forgot-password (responde OK exista o no el correo)
 *
 * La sesión es una cookie HttpOnly de 30 días: tras el éxito se recarga la
 * página para que el componente de servidor de `/mi-cuenta` lea la sesión.
 * La contraseña exige mínimo 10 caracteres (validación del servidor).
 */

"use client";

import { useState } from "react";
import { customerApi } from "@/lib/api-client";
import { DkButton, cx } from "@/components/dk/ui";

type Mode = "login" | "register" | "recover";

const TABS: { id: Mode; label: string }[] = [
  { id: "login", label: "Entrar" },
  { id: "register", label: "Crear cuenta" },
  { id: "recover", label: "Recuperar" },
];

export function CustomerAuth({ callbackUrl = "/mi-cuenta" }: { callbackUrl?: string }) {
  const [mode, setMode] = useState<Mode>("login");
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const passwordTooShort = form.password.length > 0 && form.password.length < 10;

  async function submit() {
    setBusy(true);
    setError(null);
    setNotice(null);

    if (mode === "recover") {
      const result = await customerApi.recover(form.email.trim());
      setBusy(false);
      if (result.ok) {
        setNotice(
          "Si ese correo tiene cuenta, te enviamos un enlace para restablecer tu contraseña. Revisa también la carpeta de spam.",
        );
      } else {
        setError(result.error.error);
      }
      return;
    }

    const result =
      mode === "login"
        ? await customerApi.login(form.email.trim(), form.password)
        : await customerApi.register({
            name: form.name.trim(),
            email: form.email.trim(),
            password: form.password,
            phone: form.phone.trim() || undefined,
          });

    setBusy(false);

    if (result.ok) {
      window.location.assign(callbackUrl);
      return;
    }
    setError(result.error.error);
  }

  return (
    <div className="mx-auto w-full max-w-[440px] rounded-[28px] border border-dk-linea bg-white/70 p-[clamp(22px,4vw,36px)] shadow-[0_30px_60px_-50px_rgba(70,48,24,.8)]">
      <div className="mb-6 flex gap-1 rounded-full border border-dk-linea bg-dk-crema/70 p-1">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setMode(tab.id);
              setError(null);
              setNotice(null);
            }}
            aria-pressed={mode === tab.id}
            className={cx(
              "flex-1 rounded-full px-3 py-2 text-[10px] font-semibold uppercase tracking-[.16em] transition",
              mode === tab.id ? "bg-dk-cafe text-dk-crema" : "text-dk-humo hover:text-dk-oro-tinta",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <form
        className="space-y-3"
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
      >
        {mode === "register" ? (
          <Field
            label="Nombre completo"
            value={form.name}
            onChange={(value) => setForm((current) => ({ ...current, name: value }))}
            autoComplete="name"
            required
          />
        ) : null}

        <Field
          label="Correo electrónico"
          type="email"
          value={form.email}
          onChange={(value) => setForm((current) => ({ ...current, email: value }))}
          autoComplete="email"
          required
        />

        {mode === "register" ? (
          <Field
            label="Teléfono (opcional)"
            type="tel"
            value={form.phone}
            onChange={(value) => setForm((current) => ({ ...current, phone: value }))}
            autoComplete="tel"
          />
        ) : null}

        {mode !== "recover" ? (
          <div>
            <Field
              label="Contraseña"
              type="password"
              value={form.password}
              onChange={(value) => setForm((current) => ({ ...current, password: value }))}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              required
              minLength={mode === "register" ? 10 : undefined}
            />
            {mode === "register" ? (
              <p
                className={cx(
                  "mt-1 text-[10px]",
                  passwordTooShort ? "text-[#8A4A2F]" : "text-dk-humo/70",
                )}
              >
                Mínimo 10 caracteres
              </p>
            ) : null}
          </div>
        ) : null}

        {error ? (
          <p
            role="alert"
            className="rounded-xl border border-[#C77B5B] bg-[#C77B5B]/10 px-3.5 py-2.5 text-[12px] leading-relaxed text-[#8A4A2F]"
          >
            {error}
          </p>
        ) : null}

        {notice ? (
          <p
            role="status"
            className="rounded-xl border border-dk-oro bg-dk-oro/12 px-3.5 py-2.5 text-[12px] leading-relaxed text-dk-oro-tinta"
          >
            {notice}
          </p>
        ) : null}

        <DkButton
          type="submit"
          variant="gold"
          className="w-full"
          disabled={busy || (mode === "register" && passwordTooShort)}
        >
          {busy
            ? "Un momento…"
            : mode === "login"
              ? "Entrar a mi cuenta"
              : mode === "register"
                ? "Crear mi cuenta"
                : "Enviarme el enlace"}
        </DkButton>
      </form>

      <p className="mt-5 text-center text-[11px] leading-relaxed text-dk-humo">
        Al continuar aceptas el{" "}
        <a href="/aviso-de-privacidad" className="text-dk-oro-tinta underline underline-offset-2">
          aviso de privacidad
        </a>{" "}
        y los{" "}
        <a href="/terminos-y-condiciones" className="text-dk-oro-tinta underline underline-offset-2">
          términos
        </a>
        .
      </p>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  required,
  autoComplete,
  minLength,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  required?: boolean;
  autoComplete?: string;
  minLength?: number;
}) {
  const id = `dk-auth-${label.toLowerCase().replace(/[^a-z]+/g, "-")}`;
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-[10px] uppercase tracking-[.18em] text-dk-humo">
        {label}
      </label>
      <input
        id={id}
        type={type}
        required={required}
        minLength={minLength}
        autoComplete={autoComplete}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-xl border border-dk-linea bg-white/80 px-3.5 py-2.5 text-sm text-dk-cafe transition placeholder:text-dk-humo/50 focus:border-dk-oro focus:outline-none focus-visible:ring-2 focus-visible:ring-dk-oro/30"
      />
    </div>
  );
}
