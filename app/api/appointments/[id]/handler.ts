import { NextResponse } from "next/server";
import { z } from "zod";
import { fitsWeeklyAvailability, isWithinStudioHours } from "../../../../lib/agenda-availability";
import { getWeeklyAvailability } from "../../../../lib/availability";
import { OUTSIDE_AVAILABILITY_ERROR, OUTSIDE_HOURS_ERROR, SlotUnavailableError, findSlotConflict, withSlotLock } from "../../../../lib/booking";
import { parseReadingPaymentOption } from "../../../../lib/data/services";
import { expireCheckout } from "../../../../lib/payments";
import { prisma, type Appointment } from "../../../../lib/prisma";
import { authorize } from "../../../../lib/rbac";

export const dynamic = "force-dynamic";

/**
 * Citas · listado y cancelación para el frontend desacoplado.
 *
 * GET /api/appointments?month=YYYY-MM[&status=PENDING|CONFIRMED|COMPLETED][&assigneeId=<id>]
 *   - ADMIN / ENGINEER: todas las citas (pueden filtrar por `assigneeId`).
 *   - COLLABORATOR: SOLO sus citas (assigneeId = su usuario).
 *   - CLIENT: SOLO sus citas (por customerId o correo de su sesión).
 *   El alcance lo decide SIEMPRE el servidor: nadie puede pedir citas ajenas.
 *
 * DELETE /api/appointments/:id
 *   - ADMIN: puede cancelar cualquier cita.
 *   - CLIENT: solo las propias.
 *   "Cancelar" marca la cita como COMPLETED para liberar el horario SIN borrar
 *   el historial (los KPIs y la trazabilidad dependen de él). La respuesta
 *   incluye `canceled: true` para que la UI lo distinga de una sesión cumplida.
 */

const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/;
const STATUSES = ["PENDING", "CONFIRMED", "COMPLETED"] as const;

/** Ventana [inicio, fin) del mes pedido, en UTC. */
function monthWindow(monthKey: string) {
  const [year, month] = monthKey.split("-").map(Number);
  return {
    start: new Date(Date.UTC(year, month - 1, 1)),
    end: new Date(Date.UTC(year, month, 1)),
  };
}

/** Forma pública de una cita (sin datos internos ni de auditoría). */
function serialize(appointment: {
  id: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  date: Date;
  service: string;
  modality: string;
  status: string;
  depositPaid: boolean;
  depositAmount: number | null;
  paymentOption?: string | null;
  remainingAmount?: number | null;
  assignee?: { id: string; name: string } | null;
}) {
  return {
    id: appointment.id,
    clientName: appointment.clientName,
    clientEmail: appointment.clientEmail,
    clientPhone: appointment.clientPhone,
    date: appointment.date.toISOString(),
    service: appointment.service,
    modality: appointment.modality,
    status: appointment.status,
    depositPaid: appointment.depositPaid,
    depositAmount: appointment.depositAmount,
    paymentOption: parseReadingPaymentOption(appointment.paymentOption),
    remainingAmount: appointment.remainingAmount ?? null,
    assigneeId: appointment.assignee?.id ?? null,
    assigneeName: appointment.assignee?.name ?? null,
  };
}

export async function GET(request: Request, context?: { params: Promise<{ id: string }> }) {
  const auth = await authorize("appointments", "GET");
  if (!auth.ok) return auth.response;
  const { principal } = auth;

  const { searchParams } = new URL(request.url);
  const month = searchParams.get("month") ?? "";
  const status = (searchParams.get("status") ?? "").trim().toUpperCase();
  const assigneeFilter = (searchParams.get("assigneeId") ?? "").trim();
  const singleId = context ? (await context.params).id : null;

  if (month && !MONTH_RE.test(month)) {
    return NextResponse.json(
      { error: "Parámetro 'month' inválido. Usa el formato YYYY-MM." },
      { status: 400 },
    );
  }
  if (status && !(STATUSES as readonly string[]).includes(status)) {
    return NextResponse.json(
      { error: "Estado inválido. Usa PENDING, CONFIRMED o COMPLETED." },
      { status: 400 },
    );
  }

  const where: Record<string, unknown> = {};

  if (principal.kind === "customer") {
    // Sus citas: por vínculo (customerId) o por el correo de su sesión.
    where.OR = [{ customerId: principal.id }, { clientEmail: principal.email.toLowerCase() }];
  } else if (principal.role === "COLLABORATOR") {
    // La agenda de una colaboradora solo contiene lo que le fue asignado.
    where.assigneeId = principal.id;
  } else if (assigneeFilter) {
    where.assigneeId = assigneeFilter;
  }

  if (singleId) {
    where.id = singleId;
  } else {
    if (month) {
      const { start, end } = monthWindow(month);
      where.date = { gte: start, lt: end };
    }
    if (status) where.status = status;
  }

  try {
    if (singleId) {
      const appointment = await prisma.appointment.findFirst({
        where,
        include: { assignee: { select: { id: true, name: true } } },
      });
      // 404 también cuando la cita existe pero es de otra persona.
      if (!appointment) {
        return NextResponse.json({ error: "No encontramos esa cita." }, { status: 404 });
      }
      return NextResponse.json(
        { appointment: serialize(appointment) },
        { headers: { "Cache-Control": "no-store" } },
      );
    }

    const appointments = await prisma.appointment.findMany({
      where,
      orderBy: { date: "asc" },
      include: { assignee: { select: { id: true, name: true } } },
    });
    return NextResponse.json(
      { appointments: appointments.map(serialize), total: appointments.length },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Error al consultar las citas:", error);
    return NextResponse.json(
      { error: "No fue posible consultar las citas. Inténtalo de nuevo.", code: "DB_ERROR" },
      { status: 503 },
    );
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await authorize("appointments", "DELETE");
  if (!auth.ok) return auth.response;
  const { principal } = auth;

  const { id } = await params;
  if (!id) {
    return NextResponse.json({ error: "Falta el identificador de la cita." }, { status: 400 });
  }

  try {
    const appointment = await prisma.appointment.findUnique({ where: { id } });
    if (!appointment) {
      return NextResponse.json({ error: "No encontramos esa cita." }, { status: 404 });
    }

    const isOwner =
      principal.kind === "customer" &&
      (appointment.customerId === principal.id ||
        appointment.clientEmail.toLowerCase() === principal.email.toLowerCase());
    const isAdmin = principal.kind === "staff" && principal.role === "ADMIN";

    // 404 (no 403) cuando no es dueña: no se revela la existencia de citas ajenas.
    if (!isOwner && !isAdmin) {
      return NextResponse.json({ error: "No encontramos esa cita." }, { status: 404 });
    }
    if (appointment.status === "COMPLETED") {
      return NextResponse.json({ error: "Esta cita ya está cerrada." }, { status: 409 });
    }

    const updated = await prisma.appointment.update({
      where: { id },
      data: { status: "COMPLETED" },
    });
    // Que no se pueda pagar el anticipo de una cita ya cancelada.
    if (!appointment.depositPaid) await expireCheckout(appointment.stripeSessionId);
    return NextResponse.json({
      appointment: { id: updated.id, status: updated.status, date: updated.date.toISOString() },
      canceled: true,
    });
  } catch (error) {
    console.error("Error al cancelar la cita:", error);
    return NextResponse.json(
      { error: "No fue posible cancelar la cita. Inténtalo de nuevo." },
      { status: 500 },
    );
  }
}

const rescheduleSchema = z.object({ dateTime: z.string().datetime() });

/** Reagenda una cita. Clientes: solo las propias. Equipo autorizado: cualquiera. */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await authorize("appointments", "PATCH");
  if (!auth.ok) return auth.status === 401 ? NextResponse.json({ error: "Inicia sesión para reagendar tu cita." }, { status: 401 }) : auth.response;
  const { principal } = auth;

  const parsed = rescheduleSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Selecciona una fecha y hora válidas." }, { status: 400 });
  const date = new Date(parsed.data.dateTime);
  if (Number.isNaN(date.getTime()) || date.getTime() <= Date.now()) return NextResponse.json({ error: "Elige una fecha futura." }, { status: 400 });
  if (!isWithinStudioHours(date)) return NextResponse.json(OUTSIDE_HOURS_ERROR, { status: 400 });
  const { id } = await params;

  const appointment = await prisma.appointment.findUnique({ where: { id } }) as Appointment | null;
  const ownsAppointment = principal.kind === "staff" || (appointment && (appointment.customerId === principal.id || appointment.clientEmail.toLowerCase() === principal.email.toLowerCase()));
  // 404 (no 403) para no revelar la existencia de citas ajenas.
  if (!appointment || !ownsAppointment) return NextResponse.json({ error: "No encontramos esa cita en tu cuenta." }, { status: 404 });
  if (appointment.status === "COMPLETED") return NextResponse.json({ error: "Las sesiones completadas no se pueden reagendar." }, { status: 409 });

  // Lista explícita de conflicto antes de escribir: la sesión no puede
  // encimarse con otra, aunque se haya reservado hace unos segundos.
  try {
    if (principal.kind === "customer" && !fitsWeeklyAvailability(date, await getWeeklyAvailability(appointment.assigneeId ?? null))) {
      return NextResponse.json(OUTSIDE_AVAILABILITY_ERROR, { status: 409 });
    }
    // FASE 1 · El horario solo choca dentro de la agenda de su terapeuta.
    const conflict = await findSlotConflict(date, { assigneeId: appointment.assigneeId, excludeAppointmentId: id });
    if (conflict) return NextResponse.json({ error: "Ese horario acaba de reservarse. Elige otro horario.", code: "SLOT_TAKEN" }, { status: 409 });
  } catch (error) {
    console.error("Error al verificar el horario:", error);
    return NextResponse.json({ error: "No fue posible reagendar la cita." }, { status: 500 });
  }

  try {
    // El anticipo ya pagado se conserva; la cita vuelve a PENDING hasta que se confirme el nuevo horario.
    const updated = await withSlotLock<Appointment>(
      date,
      { assigneeId: appointment.assigneeId, excludeAppointmentId: id },
      (tx) => tx.appointment.update({ where: { id }, data: { date, status: "PENDING" } }),
    );
    return NextResponse.json({ appointment: { id: updated.id, date: updated.date, status: updated.status } });
  } catch (error) {
    if (error instanceof SlotUnavailableError) return NextResponse.json({ error: "Ese horario no está disponible.", code: "SLOT_TAKEN" }, { status: 409 });
    console.error("Error al reagendar la cita:", error);
    return NextResponse.json({ error: "No fue posible reagendar la cita." }, { status: 500 });
  }
}
