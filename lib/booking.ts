/**
 * Reserva atómica de horarios.
 *
 * FASE 1 · Agenda por terapeuta: el conflicto se evalúa SIEMPRE dentro de la
 * agenda del colaborador seleccionado (`assigneeId`). Dos terapeutas pueden
 * tener sesión a la misma hora; las de una misma persona no se pueden encimar.
 *
 * Tres capas anti-colisión:
 * 1. `findSlotConflict` consulta la base de datos inmediatamente antes de
 *    escribir para rechazar rápido una sesión que se encime con otra, aunque esa
 *    reserva se haya hecho hace unos segundos. Devuelve 409 en el flujo HTTP.
 * 2. `withSlotLock` mantiene la garantía autoritativa: la verificación y la
 *    escritura ocurren dentro de una transacción Prisma con aislamiento
 *    SERIALIZABLE. Si dos clientes reservan horarios que se enciman con
 *    el mismo terapeuta a la vez, PostgreSQL aborta una de las dos
 *    transacciones (error P2034) o la segunda ve la cita ya creada; en ambos
 *    casos se lanza `SlotUnavailableError` y la segunda reserva queda bloqueada.
 * 3. Dentro de la transacción se toma un advisory lock de PostgreSQL por
 *    agenda (`assigneeId`), de modo que las reservas del mismo terapeuta se
 *    serializan en la base de datos y las de terapeutas distintos no se
 *    estorban entre sí.
 */
import { SESSION_MINUTES, WORK_TEMPLATE_END_HOUR, WORK_TEMPLATE_START_HOUR, overlapWindow } from "./agenda-availability";
import { prisma } from "./prisma";

/** Estados que ocupan un horario. COMPLETED libera el espacio. */
export const SLOT_BLOCKING_STATUSES = ["PENDING", "CONFIRMED"] as const;

export class SlotUnavailableError extends Error {
  constructor() {
    super("SLOT_UNAVAILABLE");
    this.name = "SlotUnavailableError";
  }
}

export type SlotScope = {
  /**
   * Agenda que se evalúa: solo las citas de este colaborador.
   * `null`/`undefined` = disponibilidad de toda la casa (sin responsable).
   */
  assigneeId?: string | null;
  /** Cita que se está reagendando: no compite consigo misma. */
  excludeAppointmentId?: string | null;
};

const TRANSACTION_OPTIONS = { isolationLevel: "Serializable", maxWait: 5_000, timeout: 10_000 } as const;

/**
 * Conflicto entre transacciones: P2034, o `TransactionWriteConflict` si Prisma
 * usa un driver adapter y el choque se detecta al confirmar.
 */
function isSerializationFailure(error: unknown) {
  if (typeof error !== "object" || error === null) return false;
  const { code, message } = error as { code?: string; message?: string };
  return code === "P2034" || message === "TransactionWriteConflict";
}

/** Respuesta 400 cuando la sesión completa no cabe en el horario del estudio. */
export const OUTSIDE_HOURS_ERROR = {
  error: `Ese horario no está disponible: la sesión dura ${SESSION_MINUTES} minutos y debe quedar entre las ${WORK_TEMPLATE_START_HOUR}:00 y las ${WORK_TEMPLATE_END_HOUR}:00 (hora de Tijuana).`,
  code: "OUTSIDE_HOURS",
} as const;

/** Respuesta 409 cuando la guía no atiende a esa hora según su disponibilidad semanal. */
export const OUTSIDE_AVAILABILITY_ERROR = {
  error: "Tu guía no atiende en ese horario. Elige otro.",
  code: "OUTSIDE_AVAILABILITY",
} as const;

/**
 * Fila de `Appointment` que ocupa horario. Con `assigneeId` solo cuentan las
 * citas de esa persona; sin él, las de toda la casa.
 */
export function slotBlockingWhere(assigneeId?: string | null) {
  return {
    status: { in: [...SLOT_BLOCKING_STATUSES] },
    ...(assigneeId ? { assigneeId } : {}),
  };
}

function slotConflictWhere(date: Date, { assigneeId, excludeAppointmentId }: SlotScope) {
  return {
    date: overlapWindow(date),
    ...slotBlockingWhere(assigneeId),
    ...(excludeAppointmentId ? { id: { not: excludeAppointmentId } } : {}),
  };
}

/** Clave del advisory lock de una agenda (la casa completa usa la raíz). */
export const HOUSE_SLOT_LOCK = "agenda-house";

async function acquireAgendaLock(tx: any, assigneeId?: string | null) {
  // Las reservas de un terapeuta comparten el candado de la casa y esperan a las
  // de ese terapeuta; las de la casa completa (sin responsable) excluyen a todas.
  // La casa lo pide exclusivo de entrada: pasar de compartido a exclusivo
  // bloquea entre sí a dos reservas simultáneas (deadlock 40P01).
  // `$executeRaw`: estas funciones devuelven `void` y `$queryRaw` falla al leerlo.
  if (assigneeId) {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock_shared(hashtext(${HOUSE_SLOT_LOCK})::bigint)`;
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`agenda:${assigneeId}`})::bigint)`;
  } else {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${HOUSE_SLOT_LOCK})::bigint)`;
  }
}

/**
 * Consulta rápida pre-escritura: ¿existe alguna cita que se encime con esa
 * sesión en la agenda del colaborador indicado? Devuelve la cita en conflicto (o
 * null). No usa transacción: el guard atómico es `withSlotLock`.
 */
export async function findSlotConflict(date: Date, scope: SlotScope = {}) {
  return prisma.appointment.findFirst({
    where: slotConflictWhere(date, scope),
    select: { id: true },
  });
}

export async function withSlotLock<T>(
  date: Date,
  scope: SlotScope,
  write: (tx: any) => Promise<T>,
): Promise<T> {
  try {
    return await prisma.$transaction(async (tx: any) => {
      await acquireAgendaLock(tx, scope.assigneeId);

      const conflict = await tx.appointment.findFirst({
        where: slotConflictWhere(date, scope),
        select: { id: true },
      });
      if (conflict) throw new SlotUnavailableError();
      return write(tx);
    }, TRANSACTION_OPTIONS);
  } catch (error) {
    if (isSerializationFailure(error)) throw new SlotUnavailableError();
    throw error;
  }
}
