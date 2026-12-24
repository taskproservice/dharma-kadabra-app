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
 * - El pago elegido queda pendiente hasta la confirmación de Stripe.
 * - Un cliente solo ve sus citas; aquí solo creamos nuevas.
 *
 * Este componente guarda el estado y habla con la API; cada paso es un
 * componente de presentación en esta misma carpeta.
 */

"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { appointmentsApi } from "@/lib/api-client";
import { useCollaborators } from "@/lib/api-hooks";
import { formatAgendaDate, getEditorialAgendaDateKey, getWorkTemplateSlots, slotToISO } from "@/lib/agenda-availability";
import {
  ANY_GUIDE,
  agendaHref,
  firstFreeGuide,
  matchesGuideSlug,
  parseRequestedDay,
  type ContactForm,
} from "@/lib/agenda-booking";
import { useAgenda } from "@/lib/use-agenda";
import { DEFAULT_READING_PAYMENT_OPTION, readingPayment, type ReadingPaymentOption } from "@/lib/data/services";
import { AGENDABLE_SERVICES, type PublicCollaborator, type ServiceId } from "@/types/api";
import { DkButton, cx } from "@/components/dk/ui";
import { BookingCalendar } from "@/components/dk/agenda/booking-calendar";
import { BookingSummary, type BookingFeedback } from "@/components/dk/agenda/booking-summary";
import { BookingStep, CheckIcon, FOCUS, Notice } from "@/components/dk/agenda/booking-ui";
import { GUIDE_PORTRAITS } from "@/components/dk/agenda/guide-portraits";
import { GuidePicker, ServicePicker } from "@/components/dk/agenda/service-guide-pickers";
import { SlotPicker } from "@/components/dk/agenda/slot-picker";

const EMPTY_FORM: ContactForm = { name: "", email: "", phone: "" };

const noopSubscribe = () => () => {};
/** `false` en el servidor y al hidratar: la hora actual solo se usa en el navegador. */
const useHydrated = () => useSyncExternalStore(noopSubscribe, () => true, () => false);

const longDay = (dateKey: string) =>
  formatAgendaDate(dateKey, { weekday: "long", day: "numeric", month: "long" });

/** Hora local de quien visita para un horario del estudio, o `null` si coinciden. */
function localTimeFor(dateKey: string, slot: string) {
  const parts = new Intl.DateTimeFormat("es-MX", {
    weekday: "long",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(slotToISO(dateKey, slot)));
  const read = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  const time = `${read("hour")}:${read("minute")}`;
  if (time === slot) return null;
  const weekday = read("weekday");
  const sameDay = longDay(dateKey).startsWith(weekday);
  return `${sameDay ? "" : `${weekday} `}${time} en tu zona horaria`;
}

function goToStep(id: string) {
  const target = document.getElementById(id);
  // Sin `behavior`: hereda `scroll-behavior`, que ya respeta prefers-reduced-motion.
  target?.scrollIntoView({ block: "start" });
  target?.focus({ preventScroll: true });
}

type Props = {
  /** Servicio preseleccionado desde `?servicio=…` de la landing. */
  initialServiceId?: ServiceId;
  initialDate?: string;
  initialPaymentOption?: ReadingPaymentOption;
  /** Guía preseleccionada (`?guia=…`), válida para cualquier lectura. */
  initialGuide?: { slug: string; name: string } | null;
  /** Pedido que llega de `/lecturas/runas` (`?acompanante=…&runa=…`). */
  runeRequest?: RuneRequest;
};

export type RuneRequest = {
  /** Slug del acompañante, `cualquiera`, o `null` si el enlace no lo trae. */
  guide: { slug: string; name: string } | null;
  rune: { id: string; label: string } | null;
  /** Quienes acompañan runas: entre ellos se busca a la primera persona con lugar. */
  guideSlugs: string[];
};

export function BookingAgenda({ initialServiceId, initialDate, initialPaymentOption, initialGuide, runeRequest }: Props) {
  const hydrated = useHydrated();
  const todayKey = useMemo(() => getEditorialAgendaDateKey(), []);

  const [serviceId, setServiceId] = useState<ServiceId>(initialServiceId ?? "registros-akashicos");
  const [paymentOption, setPaymentOption] = useState<ReadingPaymentOption>(initialPaymentOption ?? DEFAULT_READING_PAYMENT_OPTION);
  const [assigneeId, setAssigneeId] = useState<string | null>(null);
  // A deep link is only a preference: availability is still fetched and checked.
  const requestedDay = useMemo(() => parseRequestedDay(initialDate, todayKey), [initialDate, todayKey]);
  const [month, setMonth] = useState(() => requestedDay?.slice(0, 7) ?? todayKey.slice(0, 7));
  const [storedDay, setSelectedDay] = useState<string | null>(requestedDay);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const selectedDay = hydrated ? storedDay : null;

  // Formulario de reserva
  const [form, setForm] = useState<ContactForm>(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<BookingFeedback>({ kind: "idle" });

  const collaborators = useCollaborators();
  // En modo real se consulta la agenda del terapeuta elegido; los ids de
  // muestra (`muestra-…`) no existen en la base y no deben ir al servidor.
  const realAssigneeId = assigneeId && !assigneeId.startsWith("muestra-") ? assigneeId : null;
  const anyGuide = assigneeId === ANY_GUIDE;
  // «Quien esté disponible»: las agendas de quienes acompañan runas, a la vez.
  // Si nadie coincide queda vacío y se consulta la casa completa.
  const runeGuideIds = collaborators.collaborators
    .filter((person) => runeRequest?.guideSlugs.some((slug) => matchesGuideSlug(person.name, slug)))
    .map((person) => person.id);
  const { slotsByDate: realSlotsByDate, agendas, loading: agendaLoading, error: agendaError, refetch } =
    useAgenda(month, anyGuide ? runeGuideIds : realAssigneeId);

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
      map.set(dateKey, day % 2 === 0 ? getWorkTemplateSlots() : []);
    }
    return map;
  }, [demoMode, realSlotsByDate, month]);

  const agendaErrorForUi = demoMode ? null : agendaError;
  const agendaLoadingForUi = demoMode ? false : agendaLoading;

  // Equipo visible: el real si cargó; si no, el equipo de muestra en modo demo.
  const team = useMemo<PublicCollaborator[]>(() => {
    if (!demoMode || collaborators.collaborators.length > 0) return collaborators.collaborators;
    return GUIDE_PORTRAITS.map((guide, index) => ({
      id: `muestra-${index}`,
      name: guide.name,
      role: index === 0 ? "ADMIN" : "COLLABORATOR",
      avatarUrl: guide.src,
    }));
  }, [demoMode, collaborators.collaborators]);

  // El acompañante del enlace manda; si todavía no tiene agenda se pasa a
  // «Quien esté disponible» y se avisa. Sin enlace, la primera guía del equipo.
  const runeGuide = serviceId === "lectura-de-runas" ? runeRequest?.guide ?? null : null;
  const requestedGuide = runeGuide ?? initialGuide ?? null;
  const requestedSlug = requestedGuide?.slug;
  const requestedPerson = requestedSlug ? team.find((person) => matchesGuideSlug(person.name, requestedSlug)) : null;
  const guideWithoutAgenda =
    requestedGuide && requestedSlug !== ANY_GUIDE && team.length > 0 && !requestedPerson ? requestedGuide.name : null;
  useEffect(() => {
    if (assigneeId || team.length === 0) return;
    setAssigneeId(requestedSlug ? requestedPerson?.id ?? (runeGuide ? ANY_GUIDE : team[0].id) : team[0].id);
  }, [assigneeId, team, requestedSlug, requestedPerson, runeGuide]);

  const service = AGENDABLE_SERVICES.find((item) => item.id === serviceId) ?? AGENDABLE_SERVICES[0];
  // Con error no se ofrecen horas: sin la respuesta no se sabe cuáles están ocupadas.
  const slotsForDay = selectedDay && !agendaErrorForUi ? slotsByDate.get(selectedDay) ?? [] : [];
  // Con «Quien esté disponible», al elegir hora queda la primera persona con lugar.
  const guideId =
    anyGuide && runeGuideIds.length > 0 && selectedDay && selectedSlot
      ? firstFreeGuide(agendas, slotToISO(selectedDay, selectedSlot))
      : realAssigneeId === ANY_GUIDE
        ? null
        : realAssigneeId;
  const therapist = team.find((person) => person.id === (guideId ?? assigneeId)) ?? null;
  const rune = serviceId === "lectura-de-runas" ? runeRequest?.rune ?? null : null;

  /** Cualquier cambio en la selección retira el aviso del intento anterior. */
  const clearFeedback = () =>
    setFeedback((current) => (current.kind === "pending" ? current : { kind: "idle" }));

  const changeMonth = (next: string) => {
    setMonth(next);
    setSelectedDay(null);
    setSelectedSlot(null);
    clearFeedback();
  };

  const slotsRef = useRef<HTMLDivElement>(null);
  const chooseDay = (day: string) => {
    setSelectedDay(day);
    setSelectedSlot(null);
    clearFeedback();
    // En móvil las horas quedan bajo el calendario: solo se desplaza si no se ven.
    requestAnimationFrame(() => slotsRef.current?.scrollIntoView({ block: "nearest" }));
  };

  async function submit() {
    if (!selectedDay || !selectedSlot || submitting) return;
    if (demoMode) return;

    // Optimista: la selección se libera y el apartado se muestra «en curso» al
    // instante. Si el servidor lo rechaza, se restaura lo que había.
    const snapshot = { day: selectedDay, slot: selectedSlot, form, paymentOption };
    const when = `${longDay(snapshot.day)}, ${snapshot.slot}`;
    const restore = (restoreSlot: boolean) => {
      setForm(snapshot.form);
      if (restoreSlot) {
        setSelectedDay(snapshot.day);
        setSelectedSlot(snapshot.slot);
      }
    };

    setSubmitting(true);
    setFeedback({ kind: "pending", when });
    setSelectedSlot(null);
    setForm(EMPTY_FORM);

    const result = await appointmentsApi.createAsCustomer({
      clientName: snapshot.form.name.trim(),
      clientEmail: snapshot.form.email.trim(),
      clientPhone: snapshot.form.phone.trim(),
      modality: "IN_PERSON",
      dateTime: slotToISO(snapshot.day, snapshot.slot),
      serviceId,
      paymentOption: snapshot.paymentOption,
      assigneeId: guideId ?? undefined,
      runa: rune?.id,
    });

    setSubmitting(false);

    if (result.ok) {
      const payment = readingPayment(service.price, snapshot.paymentOption);
      setFeedback({
        kind: "success",
        when,
        service: service.name,
        guide: therapist?.name ?? null,
        amount: result.data.payment?.amount ?? payment.amount,
        option: result.data.payment?.option ?? payment.option,
        remainingAmount: result.data.payment?.remainingAmount ?? payment.remainingAmount,
        payId: result.data.payment?.online ? result.data.appointment.id : null,
      });
      refetch();
      return;
    }

    if (result.status === 401) {
      restore(true);
      setFeedback({ kind: "auth" });
      return;
    }
    const taken = result.error.code === "SLOT_TAKEN" || result.error.code === "OUTSIDE_AVAILABILITY";
    restore(!taken);
    setFeedback({ kind: "error", message: result.error.error, code: result.error.code });
    if (taken) refetch();
  }

  // Barra móvil: solo cuando ya hay hora elegida y el resumen no está a la vista.
  const summaryRef = useRef<HTMLElement>(null);
  const [summaryVisible, setSummaryVisible] = useState(false);
  useEffect(() => {
    if (!summaryRef.current) return;
    const observer = new IntersectionObserver(([entry]) => setSummaryVisible(entry.isIntersecting), {
      rootMargin: "0px 0px -140px 0px",
    });
    observer.observe(summaryRef.current);
    return () => observer.disconnect();
  }, []);
  const showBar = Boolean(selectedDay && selectedSlot && !summaryVisible);

  const booked = feedback.kind === "success";
  const contactReady = Boolean(form.name.trim() && form.email.trim() && form.phone.trim());
  const steps = [
    { id: "paso-servicio", label: "Servicio", done: true },
    { id: "paso-guia", label: "Guía", done: Boolean(assigneeId) || booked },
    { id: "paso-fecha", label: "Fecha y hora", done: Boolean(selectedDay && selectedSlot) || booked },
    { id: "paso-datos", label: "Tus datos", done: contactReady || booked },
  ];
  const currentStep = steps.find((step) => !step.done)?.id;

  const timeZoneNote =
    selectedDay && slotsForDay[0] && localTimeFor(selectedDay, slotsForDay[0])
      ? "Las horas son de Tijuana. Al elegir verás la de tu zona horaria."
      : "Hora de Tijuana.";

  return (
    <div className="motion-reduce:[&_*]:transition-none px-[clamp(20px,6vw,104px)] pb-[clamp(64px,8vw,112px)] pt-8 sm:pt-10">
      <div id="agenda" className="mx-auto w-full max-w-[1240px] scroll-mt-24">
        <nav aria-label="Pasos de la reserva">
          <ol className="grid grid-cols-4 gap-2 sm:gap-4">
            {steps.map((step, index) => {
              const current = step.id === currentStep;
              return (
                <li key={step.id}>
                  <a
                    href={`#${step.id}`}
                    aria-current={current ? "step" : undefined}
                    className={cx(
                      "flex min-h-14 flex-col justify-start gap-1 border-t-[3px] pt-2.5 text-[13px] leading-tight sm:flex-row sm:items-center sm:justify-start sm:gap-2 sm:pt-1 sm:text-[14px]",
                      step.done ? "border-dk-oro-tinta text-dk-cafe" : current ? "border-dk-oro font-semibold text-dk-cafe" : "border-dk-cafe/15 text-dk-humo",
                      FOCUS,
                    )}
                  >
                    <span aria-hidden="true" className="grid h-5 w-4 place-items-center text-dk-oro-tinta">
                      {step.done ? <CheckIcon /> : index + 1}
                    </span>
                    {step.label}
                    {step.done ? <span className="sr-only">, completado</span> : null}
                  </a>
                </li>
              );
            })}
          </ol>
        </nav>

        <div className="mt-8 grid gap-12 sm:mt-10 lg:grid-cols-[minmax(0,1fr)_380px] xl:grid-cols-[minmax(0,1fr)_404px] xl:gap-16">
          {/* `inert` mientras se envía: la selección no cambia bajo la petición. */}
          <div inert={submitting} className="min-w-0 space-y-12">
            <BookingStep id="paso-servicio" number={1} title="¿Qué lectura quieres?">
              <ServicePicker
                value={serviceId}
                onChange={(id) => {
                  setServiceId(id);
                  // «Quien esté disponible» solo existe para la lectura de runas.
                  if (anyGuide && id !== "lectura-de-runas") {
                    setAssigneeId(team[0]?.id ?? null);
                    setSelectedSlot(null);
                  }
                  clearFeedback();
                }}
              />
            </BookingStep>

            <BookingStep id="paso-guia" number={2} title="¿Con quién deseas tu sesión?" hint="Cada guía tiene su propia agenda.">
              {guideWithoutAgenda ? (
                <div className="mb-4">
                  <Notice>
                    {guideWithoutAgenda} todavía no tiene agenda en línea.{" "}
                    {runeGuide ? "Te asignamos a quien tenga lugar, o elige a otra persona." : "Elige a otra persona del equipo."}
                  </Notice>
                </div>
              ) : null}
              <GuidePicker
                team={team}
                anyOption={Boolean(runeGuide)}
                value={assigneeId}
                loading={collaborators.loading && !demoMode}
                failed={Boolean(collaborators.error) && !demoMode}
                onRetry={collaborators.refetch}
                onChange={(id) => {
                  setAssigneeId(id);
                  setSelectedSlot(null);
                  clearFeedback();
                }}
              />
            </BookingStep>

            <BookingStep id="paso-fecha" number={3} title="¿Cuándo nos vemos?">
              {hydrated && initialDate && !requestedDay ? (
                <div className="mb-5">
                  <Notice>La fecha de tu enlace ya no se puede reservar. Elige otra en el calendario.</Notice>
                </div>
              ) : null}
              <div className="@container">
                <div className="grid gap-8 @xl:grid-cols-[minmax(0,1fr)_208px] @xl:gap-9">
                  <BookingCalendar
                    month={month}
                    todayKey={hydrated ? todayKey : null}
                    selectedDay={selectedDay}
                    slotsByDate={slotsByDate}
                    loading={agendaLoadingForUi}
                    error={agendaErrorForUi}
                    onRetry={refetch}
                    onMonthChange={changeMonth}
                    onSelect={chooseDay}
                  />
                  <div ref={slotsRef} className="scroll-mb-[150px] scroll-mt-28">
                    <SlotPicker
                      day={selectedDay}
                      slots={slotsForDay}
                      value={selectedSlot}
                      loading={agendaLoadingForUi}
                      failed={Boolean(agendaErrorForUi)}
                      timeZoneNote={timeZoneNote}
                      onChange={(slot) => {
                        setSelectedSlot(slot);
                        clearFeedback();
                      }}
                      onEscape={() => {
                        setSelectedSlot(null);
                        document.querySelector<HTMLElement>(`[data-day="${selectedDay}"]`)?.focus();
                      }}
                    />
                  </div>
                </div>
              </div>
            </BookingStep>
          </div>

          <section
            ref={summaryRef}
            id="paso-datos"
            tabIndex={-1}
            aria-label="Tu reserva"
            aria-busy={submitting}
            className="scroll-mt-28 self-start rounded-[26px] border border-dk-oro/50 bg-[#FFFDF9] p-5 outline-none sm:p-7 lg:sticky lg:top-[92px]"
          >
            <BookingSummary
              service={service}
              guideName={therapist?.name ?? (anyGuide ? "Quien esté disponible" : null)}
              rune={rune?.label ?? null}
              dayLabel={selectedDay ? longDay(selectedDay) : null}
              slot={selectedSlot}
              localTime={selectedDay && selectedSlot ? localTimeFor(selectedDay, selectedSlot) : null}
              demoMode={demoMode}
              submitting={submitting}
              feedback={feedback}
              form={form}
              paymentOption={paymentOption}
              loginHref={`/mi-cuenta?callbackUrl=${encodeURIComponent(agendaHref(serviceId, selectedDay, { acompanante: runeGuide?.slug, runa: rune?.id, guia: initialGuide?.slug, pago: paymentOption }))}`}
              onPaymentOptionChange={(option) => { setPaymentOption(option); clearFeedback(); }}
              onFormChange={setForm}
              onSubmit={() => void submit()}
              onMissingSlot={() => goToStep("paso-fecha")}
              onReset={() => {
                setFeedback({ kind: "idle" });
                setSelectedDay(null);
                setSelectedSlot(null);
                goToStep("paso-servicio");
              }}
            />
          </section>
        </div>
      </div>

      {/* Se apoya sobre la navegación inferior y deja libre el botón de Cozy. */}
      {showBar ? (
        <div className="fixed bottom-[calc(88px+env(safe-area-inset-bottom))] left-2 right-[88px] z-40 flex items-center justify-between gap-3 rounded-2xl bg-dk-cafe py-2 pl-4 pr-2 text-dk-crema shadow-[0_14px_30px_-14px_rgba(44,34,30,.7)] lg:hidden">
          <p className="min-w-0 text-[14px] leading-tight">
            <span className="block first-letter:uppercase">
              {selectedDay ? formatAgendaDate(selectedDay, { weekday: "short", day: "numeric", month: "short" }) : null}
            </span>
            <span className="font-semibold">{selectedSlot}</span>
          </p>
          <DkButton variant="gold" className="min-h-11 shrink-0 px-4" onClick={() => goToStep("paso-datos")}>
            <span className="text-[12px] tracking-[.08em]">Continuar</span>
          </DkButton>
        </div>
      ) : null}
    </div>
  );
}
