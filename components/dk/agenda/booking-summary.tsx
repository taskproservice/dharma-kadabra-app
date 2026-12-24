/** Paso 4: resumen de la reserva, datos de contacto y resultado del envío. */

"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { DkButton, DkButtonLink, cx } from "@/components/dk/ui";
import { CheckIcon, ChoiceOption, FOCUS, Notice } from "@/components/dk/agenda/booking-ui";
import { formatMXN } from "@/components/dk/agenda/service-guide-pickers";
import { appointmentsApi } from "@/lib/api-client";
import { validateContact, type ContactErrors, type ContactForm } from "@/lib/agenda-booking";
import { readingPaymentChoices, readingPaymentLabel, type ReadingPaymentOption } from "@/lib/data/services";

export type BookingFeedback =
  | { kind: "idle" }
  | { kind: "pending"; when: string }
  | { kind: "success"; when: string; service: string; guide: string | null; amount: number; option: ReadingPaymentOption; remainingAmount: number; payId: string | null }
  | { kind: "error"; message: string; code?: string }
  | { kind: "auth" };

type Props = {
  service: { name: string; price: number; duration: string };
  guideName: string | null;
  /** Runa que la persona eligió en `/lecturas/runas`. */
  rune: string | null;
  dayLabel: string | null;
  slot: string | null;
  /** Equivalencia en su hora local cuando la persona está en otra zona. */
  localTime: string | null;
  demoMode: boolean;
  submitting: boolean;
  feedback: BookingFeedback;
  form: ContactForm;
  paymentOption: ReadingPaymentOption;
  loginHref: string;
  onPaymentOptionChange: (option: ReadingPaymentOption) => void;
  onFormChange: (form: ContactForm) => void;
  onSubmit: () => void;
  onMissingSlot: () => void;
  onReset: () => void;
};

const FIELDS = [
  { key: "name", label: "Nombre completo", type: "text", autoComplete: "name", inputMode: "text" },
  { key: "email", label: "Correo electrónico", type: "email", autoComplete: "email", inputMode: "email" },
  { key: "phone", label: "Teléfono", type: "tel", autoComplete: "tel", inputMode: "tel" },
] as const;

function Row({ term, children, muted }: { term: string; children: React.ReactNode; muted?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-5 py-2.5">
      <dt className="shrink-0 text-dk-humo">{term}</dt>
      <dd className={cx("text-right", muted ? "text-dk-humo" : "font-medium text-dk-cafe")}>{children}</dd>
    </div>
  );
}

function PayDeposit({ id, option }: { id: string; option: ReadingPaymentOption }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function pay() {
    setBusy(true);
    setError(null);
    const result = await appointmentsApi.payDeposit(id);
    if (result.ok) {
      window.location.assign(result.data.checkoutUrl);
      return;
    }
    setBusy(false);
    setError(result.error.error);
  }

  return (
    <>
      <DkButton variant="gold" className="mt-6 w-full" disabled={busy} onClick={() => void pay()}>
        {busy ? "Un momento…" : option === "full" ? "Pagar total con descuento" : "Pagar anticipo"}
      </DkButton>
      {error ? <p role="alert" className="mt-2 text-[14px] text-[#8A3F22]">{error}</p> : null}
    </>
  );
}

export function BookingSummary(props: Props) {
  const { service, guideName, rune, dayLabel, slot, localTime, demoMode, submitting, feedback, form, paymentOption } = props;
  const paymentChoices = readingPaymentChoices(service.price);
  const [errors, setErrors] = useState<ContactErrors>({});
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);

  // La confirmación reemplaza al formulario: el foco la sigue.
  useEffect(() => {
    if (feedback.kind === "success") successRef.current?.focus();
  }, [feedback.kind]);

  if (feedback.kind === "success") {
    return (
      <div className="text-dk-cafe">
        <span aria-hidden="true" className="grid h-12 w-12 place-items-center rounded-full bg-dk-oro text-dk-cafe">
          <CheckIcon className="h-6 w-6" />
        </span>
        <h2 ref={successRef} tabIndex={-1} className="mt-4 scroll-mt-32 font-serif text-[26px] leading-tight outline-none">
          ¡Tu espacio está apartado!
        </h2>
        <p className="mt-2 text-[15px] leading-relaxed text-dk-humo">
          {feedback.payId
            ? `Paga ${feedback.option === "full" ? "el total con descuento" : "tu anticipo"} para confirmarla. También puedes hacerlo después desde Mi Cuenta.`
            : `Te contactamos para confirmar. ${feedback.option === "full" ? "El pago total queda pendiente." : "El anticipo queda pendiente."}`}
        </p>
        <dl className="mt-4 divide-y divide-dk-linea border-y border-dk-linea text-[14px]">
          <Row term="Servicio">{feedback.service}</Row>
          {rune ? <Row term="Tu runa">{rune}</Row> : null}
          <Row term="Guía">{feedback.guide ?? "Por asignar"}</Row>
          <Row term="Fecha"><span className="inline-block first-letter:uppercase">{feedback.when}</span></Row>
          <Row term="Pago elegido">{readingPaymentLabel(feedback.option)}</Row>
          <Row term={feedback.option === "full" ? "Total pendiente" : "Anticipo pendiente"}>{formatMXN(feedback.amount)}</Row>
          {feedback.option === "deposit" ? <Row term="Resto en sesión">{formatMXN(feedback.remainingAmount)}</Row> : <Row term="Saldo">Sin saldo después del pago</Row>}
        </dl>
        {feedback.payId ? <PayDeposit id={feedback.payId} option={feedback.option} /> : null}
        <DkButtonLink href="/mi-cuenta" variant={feedback.payId ? undefined : "gold"} className={cx("w-full", feedback.payId ? "mt-3" : "mt-6")}>
          Ver mis sesiones
        </DkButtonLink>
        <DkButton className="mt-3 w-full" onClick={props.onReset}>
          <span className="text-[11px]">Reservar otra sesión</span>
        </DkButton>
      </div>
    );
  }

  const missing = !dayLabel || !slot;

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (submitting || demoMode) return;
    if (missing) {
      props.onMissingSlot();
      return;
    }
    const found = validateContact(form);
    setErrors(found);
    const first = FIELDS.find((field) => found[field.key]);
    if (first) {
      const input = formRef.current?.querySelector<HTMLInputElement>(`[name="${first.key}"]`);
      // Al centro: la cabecera flotante taparía el campo si solo se enfocara.
      input?.scrollIntoView({ block: "center" });
      input?.focus({ preventScroll: true });
      return;
    }
    props.onSubmit();
  }

  return (
    <>
      <h2 id="paso-datos-titulo" className="flex items-baseline gap-3 font-serif text-[23px] leading-tight text-dk-cafe sm:text-[27px]">
        <span aria-hidden="true" className="text-dk-oro-tinta">4.</span>
        Tu reserva
      </h2>

      {demoMode ? (
        <p role="note" className="mt-4 rounded-2xl bg-dk-arena px-4 py-3 text-[14px] leading-relaxed text-dk-cafe">
          <strong className="font-semibold">Vista de muestra.</strong> La agenda aún no está
          conectada; los horarios son de ejemplo y no se aparta nada.
        </p>
      ) : null}

      <dl className="mt-3 divide-y divide-dk-linea text-[14px]">
        <Row term="Servicio">{service.name}</Row>
        {rune ? <Row term="Tu runa">{rune}</Row> : null}
        <Row term="Guía" muted={!guideName}>{guideName ?? "Por asignar"}</Row>
        <Row term="Fecha" muted={!dayLabel}>
          <span className="inline-block first-letter:uppercase">{dayLabel ?? "Elige un día"}</span>
        </Row>
        <Row term="Hora" muted={!slot}>
          {slot ? `${slot} · ${service.duration}` : "Elige una hora"}
          {localTime ? <span className="block text-[13px] font-normal text-dk-humo">{localTime}</span> : null}
        </Row>
        <Row term="Sesión">{formatMXN(service.price)}</Row>
      </dl>

      <form ref={formRef} noValidate onSubmit={handleSubmit} className="mt-4">
        <fieldset disabled={submitting} className="space-y-2.5">
          <legend className="mb-2 text-[14px] font-semibold text-dk-cafe">Elige cómo pagar</legend>
          {paymentChoices.map((choice) => (
            <ChoiceOption
              key={choice.value}
              name="agenda-pago"
              value={choice.value}
              checked={paymentOption === choice.value}
              onSelect={() => props.onPaymentOptionChange(choice.value)}
              className={cx("flex items-start gap-3 rounded-xl px-3 py-2.5", paymentOption === choice.value ? "border-dk-oro-tinta bg-[#FBF3E4]" : "border-dk-oro/50 bg-white hover:border-dk-oro-tinta")}
            >
              <span aria-hidden="true" className={cx("mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border", paymentOption === choice.value ? "border-dk-oro-tinta bg-dk-oro-tinta text-white" : "border-dk-oro-tinta/60 text-transparent")}>
                <CheckIcon className="h-3 w-3" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1 text-[14px] text-dk-cafe">
                  <span className="font-semibold">{choice.label}</span>
                  <strong className="font-serif text-[18px] font-normal">{formatMXN(choice.amount)}</strong>
                </span>
                <span className="mt-1 block text-[13px] leading-snug text-dk-humo">{choice.detail}</span>
              </span>
            </ChoiceOption>
          ))}
        </fieldset>
        <fieldset disabled={submitting} className="mt-5 space-y-3.5">
          <legend className="sr-only">Tus datos de contacto</legend>
          {FIELDS.map((field) => {
            const id = `agenda-${field.key}`;
            const error = errors[field.key];
            return (
              <div key={field.key}>
                <label htmlFor={id} className="mb-1.5 block text-[14px] text-dk-cafe">{field.label}</label>
                <input
                  id={id}
                  name={field.key}
                  type={field.type}
                  inputMode={field.inputMode}
                  autoComplete={field.autoComplete}
                  required
                  value={form[field.key]}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? `${id}-error` : undefined}
                  onChange={(event) => {
                    props.onFormChange({ ...form, [field.key]: event.target.value });
                    if (error) setErrors((current) => ({ ...current, [field.key]: undefined }));
                  }}
                  className={cx(
                    "h-12 w-full rounded-xl border bg-white px-3.5 text-dk-cafe disabled:opacity-60",
                    error ? "border-[#A9573A]" : "border-dk-oro-tinta/70",
                    FOCUS,
                  )}
                />
                {error ? <p id={`${id}-error`} className="mt-1.5 text-[13px] text-[#8A3F22]">{error}</p> : null}
              </div>
            );
          })}
        </fieldset>

        {/* Junto al botón: la respuesta aparece donde está la mirada. */}
        <div className="mt-4 space-y-3 empty:hidden">
          {feedback.kind === "pending" ? (
            <p role="status" className="rounded-2xl bg-dk-arena/70 px-5 py-4 text-[14px] leading-relaxed text-dk-cafe">
              Apartando {feedback.when}… estamos confirmando tu horario.
            </p>
          ) : null}
          {feedback.kind === "auth" ? (
            <div role="alert" className="rounded-2xl border border-dk-oro bg-white px-5 py-4">
              <p className="text-[14px] leading-relaxed text-dk-cafe">
                Inicia sesión o crea tu cuenta para reservar. Al volver conservamos tu servicio,
                fecha y opción de pago; solo confirma guía y hora.
              </p>
              <DkButtonLink href={props.loginHref} variant="gold" className="mt-3">Iniciar sesión</DkButtonLink>
            </div>
          ) : null}
          {feedback.kind === "error" ? (
            <Notice tone="error" action={feedback.code === "SLOT_TAKEN" ? { label: "Elegir otra hora", onClick: props.onMissingSlot } : undefined}>
              {feedback.message}
            </Notice>
          ) : null}
        </div>

        <DkButton type="submit" variant="gold" className="mt-5 min-h-[52px] w-full" disabled={submitting || demoMode}>
          <span className="block text-[12px] leading-snug tracking-[.1em]">
            {demoMode
              ? "Agenda en preparación"
              : submitting
                ? "Apartando…"
                : missing
                  ? "Elige día y hora"
                  : "Apartar horario · sin cargo ahora"}
          </span>
        </DkButton>
        <p className="mt-4 text-[13px] leading-relaxed text-dk-humo">
          Para apartar necesitas{" "}
          <Link href={props.loginHref} className={cx("rounded-sm text-dk-oro-tinta underline underline-offset-4", FOCUS)}>
            iniciar sesión en tu cuenta
          </Link>
          . El monto elegido se paga después de apartar.
        </p>
      </form>
    </>
  );
}
