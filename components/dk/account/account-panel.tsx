/**
 * Mi Cuenta · Dharma Kadabra 2027
 *
 * Panel del cliente con la sesión ya validada en el servidor.
 * Datos reales vía `/api/appointments` (el servidor devuelve SOLO las citas de
 * la persona autenticada) y `/api/customer-auth` para cerrar sesión.
 *
 * Estados de cita: PENDING / CONFIRMED / COMPLETED. La cancelación reutiliza
 * COMPLETED para liberar el horario sin borrar el historial; la UI la marca
 * como "Cancelada" durante la sesión en curso.
 */

"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { appointmentsApi, customerApi } from "@/lib/api-client";
import { EDITORIAL_AGENDA_TIME_ZONE, getEditorialAgendaDateKey, slotToISO } from "@/lib/agenda-availability";
import { useDaySlots } from "@/lib/use-agenda";
import { readingPaymentLabel } from "@/lib/data/services";
import { formatMXN } from "@/lib/format";
import type { Appointment } from "@/types/api";
import { DkButton, cx } from "@/components/dk/ui";
import { ErrorState, Skeleton } from "@/components/dk/states";

type StatusMeta = { label: string; className: string };

const STATUS_META: Record<Appointment["status"], StatusMeta> = {
  PENDING: { label: "Por confirmar", className: "border-dk-linea bg-dk-arena text-dk-humo" },
  CONFIRMED: { label: "Confirmada", className: "border-dk-oro bg-dk-oro/14 text-dk-oro-tinta" },
  COMPLETED: { label: "Completada", className: "border-dk-linea bg-white/60 text-dk-humo" },
};

const MODALITY_LABEL: Record<Appointment["modality"], string> = {
  IN_PERSON: "Presencial · Estudio",
  VIDEO_CALL: "Videollamada",
};

function formatDate(iso: string) {
  const text = new Intl.DateTimeFormat("es-MX", {
    timeZone: EDITORIAL_AGENDA_TIME_ZONE,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(iso));
  return `${text} (Tijuana)`;
}

const FIELD =
  "w-full rounded-lg border border-dk-linea bg-white/90 px-3 py-2 text-sm text-dk-cafe focus:border-dk-oro focus:outline-none";

/** Mover una cita: fecha y uno de los horarios libres de su guía. */
function RescheduleForm({
  item,
  busy,
  onConfirm,
}: {
  item: Appointment;
  busy: boolean;
  onConfirm: (dateTime: string) => Promise<void>;
}) {
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const { slots, placeholder, error, refetch } = useDaySlots(date, item.assigneeId, item.date);
  const label = "mb-1 block text-[10px] uppercase tracking-[.18em] text-dk-humo";

  return (
    <div className="mt-3 flex flex-wrap items-end gap-2 rounded-xl bg-dk-arena/60 p-3">
      <div className="min-w-[140px] flex-1">
        <label htmlFor={`reschedule-date-${item.id}`} className={label}>Nueva fecha</label>
        <input
          id={`reschedule-date-${item.id}`}
          type="date"
          min={getEditorialAgendaDateKey()}
          value={date}
          onChange={(event) => {
            setDate(event.target.value);
            setTime("");
          }}
          className={FIELD}
        />
      </div>
      <div className="min-w-[140px] flex-1">
        <label htmlFor={`reschedule-time-${item.id}`} className={label}>Hora de Tijuana</label>
        <select
          id={`reschedule-time-${item.id}`}
          value={slots.includes(time) ? time : ""}
          onChange={(event) => setTime(event.target.value)}
          className={FIELD}
        >
          <option value="" disabled>{placeholder}</option>
          {slots.map((slot) => <option key={slot} value={slot}>{slot}</option>)}
        </select>
      </div>
      <DkButton
        variant="gold"
        className="min-h-[38px] px-4 text-[10px]"
        disabled={!slots.includes(time) || busy}
        onClick={() => void onConfirm(slotToISO(date, time)).then(refetch)}
      >
        {busy ? "Moviendo…" : "Confirmar cambio"}
      </DkButton>
      {error ? (
        <p role="alert" className="w-full text-[13px] text-dk-cafe">
          No pudimos consultar los horarios.{" "}
          <button type="button" onClick={refetch} className="underline">Reintentar</button>
        </p>
      ) : null}
    </div>
  );
}

export function AccountPanel({
  customer,
  initialAppointments,
  membershipUntil,
  canPay,
  paidNotice,
}: {
  customer: { name: string; email: string };
  initialAppointments: Appointment[];
  /** Fin de la membresía vigente (ISO), o `null`. */
  membershipUntil: string | null;
  /** Stripe conectado: se puede pagar el monto pactado en línea. */
  canPay: boolean;
  /** Vuelve de pagar en Stripe; la confirmación puede tardar unos segundos. */
  paidNotice: boolean;
}) {
  const [appointments, setAppointments] = useState<Appointment[]>(initialAppointments);
  const [canceled, setCanceled] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<{ error: string; code?: string } | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [rescheduling, setRescheduling] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(
    paidNotice ? "Recibimos tu pago. Si aún aparece pendiente, recarga en un minuto." : null,
  );

  const load = useCallback(async () => {
    setLoading(true);
    const result = await appointmentsApi.list();
    setLoading(false);
    if (result.ok) {
      setAppointments(result.data.appointments);
      setError(null);
    } else {
      setError(result.error);
    }
  }, []);

  // Las citas iniciales vienen del servidor; no hace falta recargar al montar.
  useEffect(() => {
    if (initialAppointments.length === 0) void load();
  }, [initialAppointments.length, load]);

  async function cancel(id: string) {
    setBusyId(id);
    setFeedback(null);
    const result = await appointmentsApi.cancel(id);
    setBusyId(null);

    if (result.ok) {
      // El servidor libera el horario marcando la cita como COMPLETED (así lo
      // define el contrato). La UI la recuerda como cancelada para no mostrar
      // "Completada" y no perder el matiz.
      setCanceled((current) => ({ ...current, [id]: true }));
      setAppointments((current) =>
        current.map((item) => (item.id === id ? { ...item, status: "COMPLETED" } : item)),
      );
      setFeedback("Tu cita fue cancelada y el horario quedó libre.");
      return;
    }
    setFeedback(result.error.error);
  }

  async function payDeposit(id: string) {
    setBusyId(id);
    setFeedback(null);
    const result = await appointmentsApi.payDeposit(id);
    if (result.ok) {
      window.location.assign(result.data.checkoutUrl);
      return;
    }
    setBusyId(null);
    setFeedback(result.error.error);
  }

  async function reschedule(id: string, dateTime: string) {
    setBusyId(id);
    setFeedback(null);
    const result = await appointmentsApi.reschedule(id, { dateTime });
    setBusyId(null);

    if (result.ok) {
      setRescheduling(null);
      setFeedback("Tu cita se movió. Queda por confirmar con el equipo.");
      await load();
      return;
    }
    setFeedback(result.error.error);
  }

  const upcoming = appointments.filter((item) => !canceled[item.id] && item.status !== "COMPLETED");
  const history = appointments.filter((item) => canceled[item.id] || item.status === "COMPLETED");

  return (
    <div className="mx-auto w-full max-w-[1000px]">
      {/* Saludo */}
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[.26em] text-dk-oro-tinta">
            <span aria-hidden="true" className="h-px w-7 bg-dk-oro" />
            Tu espacio
          </p>
          <h1 className="font-serif text-[clamp(2rem,4vw,3.4rem)] leading-tight text-dk-cafe">
            Hola, <em className="italic text-dk-oro-tinta">{customer.name.split(" ")[0]}.</em>
          </h1>
          <p className="mt-1 text-[13px] text-dk-humo">{customer.email}</p>
          <p className="mt-2 text-[13px] text-dk-humo">
            {membershipUntil ? (
              `Membresía activa hasta el ${new Intl.DateTimeFormat("es-MX", { dateStyle: "long", timeZone: EDITORIAL_AGENDA_TIME_ZONE }).format(new Date(membershipUntil))}`
            ) : (
              <Link href="/planes/membresia" className="text-dk-oro-tinta underline underline-offset-4">
                Conoce la membresía anual
              </Link>
            )}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/agenda"
            className="inline-flex min-h-[42px] items-center justify-center rounded-full border border-dk-oro bg-dk-oro px-5 text-[10px] font-semibold uppercase tracking-[.18em] text-dk-cafe transition hover:brightness-105"
          >
            Reservar otra sesión
          </Link>
          <button
            type="button"
            onClick={async () => {
              await customerApi.logout();
              window.location.assign("/mi-cuenta");
            }}
            className="inline-flex min-h-[42px] items-center justify-center rounded-full border border-dk-linea bg-white/60 px-5 text-[10px] font-semibold uppercase tracking-[.18em] text-dk-humo transition hover:border-dk-oro hover:text-dk-oro-tinta"
          >
            Cerrar sesión
          </button>
        </div>
      </div>

      {feedback ? (
        <p
          role="status"
          className="mb-6 rounded-xl border border-dk-oro bg-dk-oro/12 px-4 py-3 text-[12px] leading-relaxed text-dk-oro-tinta"
        >
          {feedback}
        </p>
      ) : null}

      {error ? (
        <ErrorState message={error.error} code={error.code} onRetry={() => void load()} />
      ) : loading && appointments.length === 0 ? (
        <div className="space-y-3">
          <Skeleton className="h-28 w-full rounded-[22px]" />
          <Skeleton className="h-28 w-full rounded-[22px]" />
        </div>
      ) : (
        <>
          {/* Próximas citas */}
          <section aria-labelledby="dk-upcoming" className="mb-10">
            <h2 id="dk-upcoming" className="mb-4 font-serif text-2xl text-dk-cafe">
              Tus próximas citas
            </h2>

            {upcoming.length === 0 ? (
              <div className="rounded-[22px] border border-dk-linea bg-white/60 px-6 py-10 text-center">
                <p className="font-serif text-xl text-dk-cafe">Todavía no tienes citas apartadas</p>
                <p className="mx-auto mt-2 max-w-md text-[13px] leading-relaxed text-dk-humo">
                  Cuando reserves una sesión aparecerá aquí, con su folio y la opción de reagendar o
                  cancelar.
                </p>
                <Link
                  href="/agenda"
                  className="mt-5 inline-flex min-h-[42px] items-center justify-center rounded-full border border-dk-oro bg-dk-oro px-6 text-[10px] font-semibold uppercase tracking-[.18em] text-dk-cafe"
                >
                  Ver horarios
                </Link>
              </div>
            ) : (
              <ul className="space-y-3">
                {upcoming.map((item) => (
                  <li
                    key={item.id}
                    className="rounded-[22px] border border-dk-linea bg-white/70 p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[10px] uppercase tracking-[.2em] text-dk-humo/70">
                          Folio {item.id.slice(-8).toUpperCase()}
                        </p>
                        <h3 className="mt-0.5 font-serif text-xl leading-snug text-dk-cafe">
                          {item.service}
                        </h3>
                        <p className="mt-1 text-[13px] capitalize text-dk-humo">
                          {formatDate(item.date)}
                        </p>
                        <p className="mt-0.5 text-[11px] uppercase tracking-[.16em] text-dk-oro-tinta">
                          {MODALITY_LABEL[item.modality]}
                          {item.assigneeName ? ` · ${item.assigneeName}` : ""}
                        </p>
                      </div>

                      <span
                        className={cx(
                          "rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-[.18em]",
                          STATUS_META[item.status].className,
                        )}
                      >
                        {STATUS_META[item.status].label}
                      </span>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-dk-linea pt-4">
                      <DkButton
                        variant="ghost"
                        className="min-h-[38px] px-4 text-[10px]"
                        onClick={() => {
                          setRescheduling(rescheduling === item.id ? null : item.id);
                        }}
                        aria-expanded={rescheduling === item.id}
                      >
                        {rescheduling === item.id ? "Cancelar cambio" : "Reagendar"}
                      </DkButton>

                      <DkButton
                        variant="ghost"
                        className="min-h-[38px] px-4 text-[10px] text-[#8A4A2F]"
                        disabled={busyId === item.id}
                        onClick={() => void cancel(item.id)}
                      >
                        {busyId === item.id ? "Cancelando…" : "Cancelar cita"}
                      </DkButton>

                      {item.paymentOption || item.depositAmount ? (
                        <span className="ml-auto text-[13px] text-dk-humo">
                          {item.paymentOption ? readingPaymentLabel(item.paymentOption) : "Anticipo"}{item.depositPaid ? " · Pagado" : " · Pendiente"}
                          {item.depositAmount ? ` · ${formatMXN(item.depositAmount)}` : ""}
                          {item.paymentOption === "deposit" && typeof item.remainingAmount === "number" ? ` · Resto en sesión: ${formatMXN(item.remainingAmount)}` : null}
                          {item.paymentOption === "full" ? " · Sin saldo después del pago" : null}
                        </span>
                      ) : null}
                      {canPay && !item.depositPaid && item.depositAmount ? (
                        <DkButton
                          variant="gold"
                          className="min-h-[38px] px-4 text-[10px]"
                          disabled={busyId === item.id}
                          onClick={() => void payDeposit(item.id)}
                        >
                          {item.paymentOption === "full" ? "Pagar total con descuento" : "Pagar anticipo"}
                        </DkButton>
                      ) : null}
                    </div>

                    {rescheduling === item.id ? (
                      <RescheduleForm
                        item={item}
                        busy={busyId === item.id}
                        onConfirm={(dateTime) => reschedule(item.id, dateTime)}
                      />
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Historial */}
          {history.length > 0 ? (
            <section aria-labelledby="dk-history">
              <h2 id="dk-history" className="mb-4 font-serif text-2xl text-dk-cafe">
                Historial
              </h2>
              <ul className="space-y-2">
                {history.map((item) => (
                  <li
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-[18px] border border-dk-linea bg-white/40 px-5 py-3.5"
                  >
                    <div>
                      <p
                        className={cx(
                          "font-serif text-lg text-dk-cafe",
                          canceled[item.id] && "line-through decoration-dk-humo/40",
                        )}
                      >
                        {item.service}
                      </p>
                      <p className="text-[12px] capitalize text-dk-humo">{formatDate(item.date)}</p>
                      {item.paymentOption ? <p className="text-[12px] text-dk-humo">{readingPaymentLabel(item.paymentOption)}{item.depositPaid ? " · Pagado" : ""}</p> : null}
                    </div>
                    <span className="text-[10px] font-semibold uppercase tracking-[.18em] text-dk-humo">
                      {canceled[item.id] ? "Cancelada" : STATUS_META[item.status].label}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </>
      )}
    </div>
  );
}
