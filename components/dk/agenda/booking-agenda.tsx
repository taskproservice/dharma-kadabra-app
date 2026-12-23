/**
 * Agenda Digital · Dharma Kadabra 2027
 *
 * Flujo completo con datos REALES:
 *   1. Terapeuta   → GET /api/collaborators
 *   2. Mes visible → GET /api/availability?month=…  (vía `useAgenda`)
 *   3. Slots       → plantilla 09:00–18:00 − ocupados, en hora del navegador
 *   4. Reserva     → POST /api/appointments (requiere sesión de cliente)
 *
 * Reglas que respeta del contrato:
 * - La categoría de error `SLOT_TAKEN` se muestra sin romper la vista.
 * - Sin sesión (401) se ofrece iniciar sesión y volver.
 * - El anticipo se informa como PENDIENTE: el cobro aún no existe.
 * - Un cliente solo ve sus citas; aquí solo creamos nuevas.
 */

"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { appointmentsApi } from "@/lib/api-client";
import { useCollaborators } from "@/lib/api-hooks";
import { DK_IMAGES } from "@/components/dk/media";
import { slotToISO, toLocalDateKey, useAgenda, workTemplateSlots } from "@/lib/use-agenda";
import { AGENDABLE_SERVICES, type PublicCollaborator, type ServiceId } from "@/types/api";
import { DkButton, Kicker, SectionTitle, cx } from "@/components/dk/ui";
import { ErrorState, Skeleton } from "@/components/dk/states";

const MONTHS = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
] as const;

const WEEKDAYS = ["L", "M", "M", "J", "V", "S", "D"] as const;
const WEEKDAY_NAMES = [
  "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo",
] as const;

function monthKeyOf(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function shiftMonthKey(monthKey: string, amount: number) {
  const [year, month] = monthKey.split("-").map(Number);
  const next = new Date(year, month - 1 + amount, 1);
  return monthKeyOf(next);
}

/** Matriz del calendario con celdas vacías al inicio (semana inicia en lunes). */
function calendarCells(monthKey: string) {
  const [year, month] = monthKey.split("-").map(Number);
  const first = new Date(year, month - 1, 1);
  const offset = (first.getDay() + 6) % 7; // domingo=0 → lunes=0
  const daysInMonth = new Date(year, month, 0).getDate();
  const cells: Array<{ dateKey: string; day: number } | null> = Array.from({ length: offset }, () => null);
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push({
      dateKey: `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
      day,
    });
  }
  return cells;
}

type Props = {
  /** Servicio preseleccionado desde `?servicio=…` de la landing. */
  initialServiceId?: ServiceId;
  initialDate?: string;
};

export function BookingAgenda({ initialServiceId, initialDate }: Props) {
  const today = useMemo(() => new Date(), []);
  const todayKey = toLocalDateKey(today);

  const [serviceId, setServiceId] = useState<ServiceId>(initialServiceId ?? "registros-akashicos");
  const [assigneeId, setAssigneeId] = useState<string | null>(null);
  // A deep link is only a preference: availability is still fetched and checked.
  const requestedDay = useMemo(() => {
    if (!initialDate || !/^\d{4}-\d{2}-\d{2}$/.test(initialDate)) return null;
    const [year, month, day] = initialDate.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    return toLocalDateKey(date) === initialDate && initialDate >= todayKey && date.getDay() !== 0
      ? initialDate : null;
  }, [initialDate, todayKey]);
  const [month, setMonth] = useState(() => requestedDay?.slice(0, 7) ?? monthKeyOf(today));
  const [selectedDay, setSelectedDay] = useState<string | null>(requestedDay);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);

  // Formulario de reserva
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<
    | { kind: "idle" }
    | { kind: "pending"; date: string; slot: string }
    | { kind: "success"; date: string; slot: string; amount: number }
    | { kind: "error"; message: string; code?: string }
    | { kind: "auth" }
  >({ kind: "idle" });

  const collaborators = useCollaborators();
  // En modo real se consulta la agenda del terapeuta elegido; los ids de
  // muestra (`muestra-…`) no existen en la base y no deben ir al servidor.
  const realAssigneeId = assigneeId && !assigneeId.startsWith("muestra-") ? assigneeId : null;
  const { slotsByDate: realSlotsByDate, loading: agendaLoading, error: agendaError, refetch } =
    useAgenda(month, realAssigneeId);

  // Sin base de datos se muestra una agenda de MUESTRA para poder validar el
  // diseño. Es determinista (misma fecha → mismos huecos) y nunca reserva.
  // Igual que en la tienda: la muestra exige confirmación explícita del
  // servidor de que NO hay base de datos configurada.
  const demoMode =
    agendaError?.code === "DB_UNCONFIGURED" || collaborators.error?.code === "DB_UNCONFIGURED";

  const slotsByDate = useMemo(() => {
    if (!demoMode) return realSlotsByDate;
    // Muestra determinista y offline: días pares con la plantilla completa,
    // impares sin hueco. No depende de que la API responda.
    const map = new Map<string, string[]>();
    const [year, monthNumber] = month.split("-").map(Number);
    if (!year || !monthNumber) return map;
    const daysInMonth = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
    for (let day = 1; day <= daysInMonth; day += 1) {
      const dateKey = `${year}-${String(monthNumber).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      map.set(dateKey, day % 2 === 0 ? workTemplateSlots() : []);
    }
    return map;
  }, [demoMode, realSlotsByDate, month]);

  const agendaErrorForUi = demoMode ? null : agendaError;
  const agendaLoadingForUi = demoMode ? false : agendaLoading;

  // Equipo visible: el real si cargó; si no, guías de muestra en modo demo
  // (los retratos existen en el set del prototipo).
  const team = useMemo<PublicCollaborator[]>(() => {
    if (!demoMode || collaborators.collaborators.length > 0) return collaborators.collaborators;
    return [
      { id: "muestra-paola", name: "Paola Dharma", role: "ADMIN", avatarUrl: DK_IMAGES.paola },
      { id: "muestra-lucia", name: "Lucía", role: "COLLABORATOR", avatarUrl: DK_IMAGES.lucia },
      { id: "muestra-mateo", name: "Mateo", role: "COLLABORATOR", avatarUrl: DK_IMAGES.mateo },
    ];
  }, [demoMode, collaborators.collaborators]);

  // Si no hay terapeuta elegido, se usa el primero disponible.
  useEffect(() => {
    if (!assigneeId && team.length > 0) {
      setAssigneeId(team[0].id);
    }
  }, [assigneeId, team]);

  const service = AGENDABLE_SERVICES.find((item) => item.id === serviceId) ?? AGENDABLE_SERVICES[0];
  const cells = useMemo(() => calendarCells(month), [month]);
  const slotsForDay = selectedDay ? slotsByDate.get(selectedDay) ?? [] : [];

  const therapist = team.find((person) => person.id === assigneeId) ?? null;

  async function submit() {
    if (!selectedDay || !selectedSlot || submitting) return;
    if (demoMode) return;

    // Optimista: la selección se libera y el apartado se muestra «en curso» al
    // instante. Si el servidor lo rechaza, se restaura lo que había.
    const snapshot = { day: selectedDay, slot: selectedSlot, form };
    const restore = (restoreSlot: boolean) => {
      setForm(snapshot.form);
      if (restoreSlot) {
        setSelectedDay(snapshot.day);
        setSelectedSlot(snapshot.slot);
      }
    };

    setSubmitting(true);
    setFeedback({ kind: "pending", date: snapshot.day, slot: snapshot.slot });
    setSelectedSlot(null);
    setForm({ name: "", email: "", phone: "" });

    const result = await appointmentsApi.createAsCustomer({
      clientName: snapshot.form.name.trim(),
      clientEmail: snapshot.form.email.trim(),
      clientPhone: snapshot.form.phone.trim(),
      modality: "IN_PERSON",
      dateTime: slotToISO(snapshot.day, snapshot.slot),
      serviceId,
      assigneeId: assigneeId && !assigneeId.startsWith("muestra-") ? assigneeId : undefined,
    });

    setSubmitting(false);

    if (result.ok) {
      setFeedback({
        kind: "success",
        date: snapshot.day,
        slot: snapshot.slot,
        amount: result.data.payment?.amount ?? Math.round(service.price * 0.2),
      });
      refetch();
      return;
    }

    if (result.status === 401) {
      restore(true);
      setFeedback({ kind: "auth" });
      return;
    }
    const taken = result.error.code === "SLOT_TAKEN";
    restore(!taken);
    setFeedback({ kind: "error", message: result.error.error, code: result.error.code });
    if (taken) refetch();
  }

  return (
    <section id="agenda" className="scroll-mt-24 bg-dk-crema px-[clamp(20px,6vw,104px)] py-[clamp(48px,7vw,90px)]">
      <div className="mx-auto w-full max-w-[1240px]">
        <div className="mb-10 max-w-2xl">
          <Kicker>Agenda digital</Kicker>
          <SectionTitle>
            Elige tu momento para<em className="italic text-dk-oro-tinta"> reconectar.</em>
          </SectionTitle>
          <p className="mt-4 text-[15px] leading-[1.75] text-dk-humo">
            Selecciona un servicio, a tu guía y un horario libre. Apartar tu espacio no tiene costo
            ahora: el anticipo se confirma contigo después.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)]">
          {/* Columna izquierda: servicio + terapeuta + calendario */}
          <div className="space-y-5">
            {/* Servicios */}
            <div className="rounded-[26px] border border-dk-linea bg-white/60 p-5">
              <p className="mb-3 text-[10px] font-semibold uppercase tracking-[.22em] text-dk-oro-tinta">
                1 · Servicio
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {AGENDABLE_SERVICES.map((item) => {
                  const active = item.id === serviceId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setServiceId(item.id)}
                      aria-pressed={active}
                      className={cx(
                        "rounded-[20px] border p-4 text-left transition",
                        active
                          ? "border-dk-oro bg-dk-oro/10 shadow-[0_18px_30px_-26px_rgba(150,105,40,.9)]"
                          : "border-dk-linea bg-white/50 hover:border-dk-oro/60",
                      )}
                    >
                      <span className="flex items-center justify-between">
                        <span aria-hidden="true" className="font-serif text-2xl text-dk-oro-tinta">
                          {item.symbol}
                        </span>
                        <span className="text-[10px] uppercase tracking-[.16em] text-dk-humo">
                          {item.duration}
                        </span>
                      </span>
                      <span className="mt-2 block font-serif text-lg leading-tight text-dk-cafe">
                        {item.name}
                      </span>
                      <span className="mt-1 block text-[11px] uppercase tracking-[.16em] text-dk-oro-tinta">
                        ${new Intl.NumberFormat("es-MX").format(item.price)} MXN
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Terapeutas */}
            <div className="rounded-[26px] border border-dk-linea bg-white/60 p-5">
              <p className="mb-3 text-[10px] font-semibold uppercase tracking-[.22em] text-dk-oro-tinta">
                2 · ¿Con quién deseas tu sesión?
              </p>

              {collaborators.loading && !demoMode ? (
                <div className="flex gap-3">
                  <Skeleton className="h-14 w-14 rounded-full" />
                  <Skeleton className="h-14 w-14 rounded-full" />
                  <Skeleton className="h-14 w-14 rounded-full" />
                </div>
              ) : collaborators.error && !demoMode ? (
                <p className="text-[13px] text-dk-humo">
                  No pudimos cargar el equipo. Puedes reservar y te asignamos a la guía disponible.
                </p>
              ) : team.length === 0 ? (
                <p className="text-[13px] text-dk-humo">
                  El equipo no está disponible en este momento. Escríbenos y con gusto te acomodamos.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2.5">
                  {team.map((person) => {
                    const active = person.id === assigneeId;
                    return (
                      <button
                        key={person.id}
                        type="button"
                        onClick={() => {
                          setAssigneeId(person.id);
                          setSelectedSlot(null);
                        }}
                        aria-pressed={active}
                        className={cx(
                          "flex items-center gap-3 rounded-full border py-1.5 pl-1.5 pr-4 transition",
                          active
                            ? "border-dk-cafe bg-dk-cafe text-dk-crema"
                            : "border-dk-linea bg-white/60 text-dk-cafe hover:border-dk-oro",
                        )}
                      >
                        <span className="relative h-9 w-9 overflow-hidden rounded-full bg-dk-arena">
                          {person.avatarUrl ? (
                            <Image src={person.avatarUrl} alt="" fill sizes="36px" className="object-cover" />
                          ) : (
                            <span className="grid h-full w-full place-items-center font-serif text-sm">
                              {person.name.slice(0, 1)}
                            </span>
                          )}
                        </span>
                        <span className="text-left leading-tight">
                          <span className="block text-[12px] font-semibold">{person.name}</span>
                          <span
                            className={cx(
                              "block text-[10px] uppercase tracking-[.14em]",
                              active ? "text-dk-oro" : "text-dk-humo",
                            )}
                          >
                            {person.role === "ADMIN" ? "Fundadora · Guía" : "Terapeuta"}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Calendario */}
            <div className="rounded-[26px] border border-dk-linea bg-white/60 p-5">
              <div className="mb-4 flex items-center justify-between gap-3">
                <p className="text-[10px] font-semibold uppercase tracking-[.22em] text-dk-oro-tinta">
                  3 · Fecha
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMonth((current) => shiftMonthKey(current, -1));
                      setSelectedDay(null);
                      setSelectedSlot(null);
                    }}
                    aria-label="Mes anterior"
                    className="grid h-8 w-8 place-items-center rounded-full border border-dk-linea text-dk-humo transition hover:border-dk-oro hover:text-dk-oro-tinta"
                  >
                    ←
                  </button>
                  <span className="min-w-[128px] text-center font-serif text-lg capitalize text-dk-cafe">
                    {MONTHS[Number(month.split("-")[1]) - 1]} {month.split("-")[0]}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setMonth((current) => shiftMonthKey(current, 1));
                      setSelectedDay(null);
                      setSelectedSlot(null);
                    }}
                    aria-label="Mes siguiente"
                    className="grid h-8 w-8 place-items-center rounded-full border border-dk-linea text-dk-humo transition hover:border-dk-oro hover:text-dk-oro-tinta"
                  >
                    →
                  </button>
                </div>
              </div>

              {agendaErrorForUi ? (
                <ErrorState
                  message={agendaErrorForUi.error}
                  code={agendaErrorForUi.code}
                  onRetry={refetch}
                />
              ) : (
                <>
                  <div className="mb-2 grid grid-cols-7 gap-1 text-center text-[10px] uppercase tracking-[.14em] text-dk-humo">
                    {WEEKDAYS.map((label, index) => (
                      <abbr
                        key={`${label}-${index}`}
                        title={WEEKDAY_NAMES[index]}
                        className="no-underline"
                      >
                        {label}
                      </abbr>
                    ))}
                  </div>

                  <div aria-label="Días del mes" role="group" className="grid grid-cols-7 gap-1">
                    {cells.map((cell, index) => {
                      if (!cell) return <span key={`empty-${index}`} />;

                      const isPast = cell.dateKey < todayKey;
                      const free = slotsByDate.get(cell.dateKey) ?? [];
                      const hasFree = free.length > 0;
                      const disabled = isPast || !hasFree || agendaLoadingForUi;
                      const selected = cell.dateKey === selectedDay;

                      return (
                        <button
                          key={cell.dateKey}
                          type="button"
                          disabled={disabled}
                          onClick={() => {
                            setSelectedDay(cell.dateKey);
                            setSelectedSlot(null);
                          }}
                          aria-pressed={selected}
                          aria-label={`${cell.day} de ${MONTHS[Number(month.split("-")[1]) - 1]}${
                            disabled ? ", sin horarios disponibles" : `, ${free.length} horarios libres`
                          }`}
                          className={cx(
                            "relative aspect-square rounded-xl text-sm transition",
                            selected && "bg-dk-cafe font-semibold text-dk-crema",
                            !selected && !disabled && "text-dk-cafe hover:bg-dk-oro/15",
                            !selected && disabled && "text-dk-humo/35",
                            cell.dateKey === todayKey && !selected && "ring-1 ring-dk-oro/50",
                          )}
                        >
                          {cell.day}
                          {!disabled && !selected ? (
                            <span
                              aria-hidden="true"
                              className="absolute bottom-1.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-dk-oro"
                            />
                          ) : null}
                        </button>
                      );
                    })}
                  </div>

                  <p className="mt-4 flex flex-wrap items-center gap-4 text-[10px] uppercase tracking-[.16em] text-dk-humo">
                    <span className="flex items-center gap-1.5">
                      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-dk-oro" />
                      Con horarios
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-dk-humo/30" />
                      Sin disponibilidad
                    </span>
                  </p>
                </>
              )}
            </div>
          </div>

          {/* Columna derecha: horarios + reserva */}
          <div className="space-y-5 lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-[26px] border border-dk-linea bg-white/60 p-5">
              <p className="mb-3 text-[10px] font-semibold uppercase tracking-[.22em] text-dk-oro-tinta">
                4 · Horario
              </p>

              {!selectedDay ? (
                <p className="rounded-xl bg-dk-arena/60 px-4 py-6 text-center text-[13px] leading-relaxed text-dk-humo">
                  Elige un día en el calendario para ver los horarios disponibles.
                </p>
              ) : agendaLoadingForUi ? (
                <div className="grid grid-cols-3 gap-2">
                  {Array.from({ length: 6 }).map((_, index) => (
                    <Skeleton key={index} className="h-10" />
                  ))}
                </div>
              ) : slotsForDay.length === 0 ? (
                <p className="rounded-xl bg-dk-arena/60 px-4 py-6 text-center text-[13px] leading-relaxed text-dk-humo">
                  Ese día ya no tiene horarios libres. Prueba con otro.
                </p>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  {slotsForDay.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setSelectedSlot(slot)}
                      aria-pressed={slot === selectedSlot}
                      className={cx(
                        "min-h-[40px] rounded-xl border text-[13px] transition",
                        slot === selectedSlot
                          ? "border-dk-cafe bg-dk-cafe text-dk-crema"
                          : "border-dk-linea bg-white/60 text-dk-cafe hover:border-dk-oro hover:bg-dk-oro/10",
                      )}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Resumen + formulario */}
            <div className="rounded-[26px] border border-dk-linea bg-[linear-gradient(180deg,rgba(255,253,248,.95),rgba(255,250,240,.6))] p-5">
              <p className="text-[10px] font-semibold uppercase tracking-[.22em] text-dk-oro-tinta">
                Tu reserva
              </p>

              {demoMode ? (
                <p
                  role="note"
                  className="mt-2 rounded-lg border border-dk-oro bg-dk-oro/10 px-3 py-2 text-[11px] leading-relaxed text-dk-oro-tinta"
                >
                  <span className="font-semibold uppercase tracking-[.14em]">Vista de muestra.</span>{" "}
                  La agenda aún no está conectada; los horarios son de ejemplo y no se aparta nada.
                </p>
              ) : null}

              <dl className="mt-3 space-y-1.5 text-[13px]">
                <div className="flex justify-between gap-3">
                  <dt className="text-dk-humo">Servicio</dt>
                  <dd className="text-right text-dk-cafe">{service.name}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-dk-humo">Guía</dt>
                  <dd className="text-right text-dk-cafe">{therapist?.name ?? "Por asignar"}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-dk-humo">Fecha</dt>
                  <dd className="text-right text-dk-cafe">
                    {selectedDay && selectedSlot
                      ? `${selectedDay} · ${selectedSlot}`
                      : "Elige día y hora"}
                  </dd>
                </div>
                <div className="flex justify-between gap-3 border-t border-dk-linea pt-2">
                  <dt className="text-dk-humo">Anticipo (20 %)</dt>
                  <dd className="text-right font-serif text-lg text-dk-cafe">
                    ${new Intl.NumberFormat("es-MX").format(Math.round(service.price * 0.2))} MXN
                  </dd>
                </div>
              </dl>

              {feedback.kind === "success" ? (
                <div role="status" className="mt-4 rounded-xl border border-dk-oro bg-dk-oro/12 px-4 py-4">
                  <p className="font-serif text-lg text-dk-cafe">¡Tu espacio está apartado!</p>
                  <p className="mt-1 text-[12px] leading-relaxed text-dk-humo">
                    {feedback.date} · {feedback.slot} con {therapist?.name ?? "tu guía"}. Te
                    contactamos para confirmar. Anticipo pendiente:{" "}
                    ${new Intl.NumberFormat("es-MX").format(feedback.amount)} MXN.
                  </p>
                </div>
              ) : null}

              {feedback.kind === "pending" ? (
                <p role="status" className="mt-4 rounded-xl border border-dk-linea bg-white/70 px-4 py-3 text-[12px] leading-relaxed text-dk-cafe">
                  Apartando {feedback.date} · {feedback.slot}… estamos confirmando tu horario.
                </p>
              ) : null}

              {feedback.kind === "auth" ? (
                <div className="mt-4 rounded-xl border border-dk-linea bg-white/70 px-4 py-4">
                  <p className="text-[13px] leading-relaxed text-dk-cafe">
                    Inicia sesión o crea tu cuenta para reservar. Tu selección se conserva.
                  </p>
                  <DkButtonLinkInline />
                </div>
              ) : null}

              {feedback.kind === "error" ? (
                <p
                  role="alert"
                  className="mt-4 rounded-xl border border-[#C77B5B] bg-[#C77B5B]/10 px-4 py-3 text-[12px] leading-relaxed text-[#8A4A2F]"
                >
                  {feedback.message}
                </p>
              ) : null}

              <form
                className="mt-4 space-y-2.5"
                onSubmit={(event) => {
                  event.preventDefault();
                  void submit();
                }}
              >
                <Field
                  label="Nombre completo"
                  value={form.name}
                  onChange={(value) => setForm((current) => ({ ...current, name: value }))}
                  required
                  autoComplete="name"
                />
                <Field
                  label="Correo electrónico"
                  type="email"
                  value={form.email}
                  onChange={(value) => setForm((current) => ({ ...current, email: value }))}
                  required
                  autoComplete="email"
                />
                <Field
                  label="Teléfono"
                  type="tel"
                  value={form.phone}
                  onChange={(value) => setForm((current) => ({ ...current, phone: value }))}
                  required
                  autoComplete="tel"
                />

                <DkButton
                  type="submit"
                  variant="gold"
                  className="w-full"
                  disabled={submitting || !selectedDay || !selectedSlot || demoMode}
                >
                  {demoMode
                    ? "Agenda en preparación"
                    : submitting
                      ? "Apartando…"
                      : !selectedSlot
                        ? "Elige día y hora"
                        : "Apartar horario · sin cargo ahora"}
                </DkButton>

                <button
                  type="button"
                  disabled
                  title="El cobro del anticipo llegará con la pasarela de pagos."
                  className="w-full cursor-not-allowed rounded-full border border-dk-linea bg-white/40 py-2.5 text-[10px] uppercase tracking-[.18em] text-dk-humo/60"
                >
                  Pago del anticipo · Próximamente
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Piezas locales                                                            */
/* -------------------------------------------------------------------------- */

function Field({
  label,
  value,
  onChange,
  type = "text",
  required,
  autoComplete,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  required?: boolean;
  autoComplete?: string;
}) {
  const id = `dk-${label.toLowerCase().replace(/[^a-z]+/g, "-")}`;
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-[10px] uppercase tracking-[.18em] text-dk-humo">
        {label}
      </label>
      <input
        id={id}
        type={type}
        required={required}
        autoComplete={autoComplete}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-xl border border-dk-linea bg-white/80 px-3.5 py-2.5 text-sm text-dk-cafe transition placeholder:text-dk-humo/50 focus:border-dk-oro focus:outline-none focus-visible:ring-2 focus-visible:ring-dk-oro/30"
      />
    </div>
  );
}

function DkButtonLinkInline() {
  return (
    <Link
      href="/mi-cuenta?callbackUrl=/agenda"
      className="mt-3 inline-flex min-h-[40px] items-center justify-center rounded-full border border-dk-cafe bg-dk-cafe px-5 text-[10px] font-semibold uppercase tracking-[.2em] text-dk-crema transition hover:brightness-110"
    >
      Iniciar sesión
    </Link>
  );
}
