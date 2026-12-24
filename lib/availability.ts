/**
 * Disponibilidad real de la agenda.
 *
 * Consulta a Prisma las citas que bloquean horarios (PENDING/CONFIRMED) para
 * un mes dado y devuelve instantes absolutos en ISO. El cálculo de la parrilla
 * (qué slots quedan libres, cuáles días están disponibles) lo hacen los
 * componentes con `lib/agenda-availability.ts`, siempre en hora de Tijuana.
 *
 * FASE 1 · Selección de terapeuta: la consulta acepta `assigneeId` y, cuando
 * se indica, SOLO restan las citas de ese terapeuta. Si el terapeuta no tiene
 * citas a las 10:30, ese horario se muestra disponible aunque otra persona
 * del equipo esté ocupada a esa misma hora.
 */
import { prisma } from "./prisma";
import { slotBlockingWhere } from "./booking";
import { parseAssigneeId } from "./agenda-availability";
import { normalizeAvailability } from "./availability-settings";

export { parseAssigneeId };

export const MONTH_KEY_RE = /^\d{4}-(0[1-9]|1[0-2])$/;

export function isValidMonthKey(month: string) {
  return MONTH_KEY_RE.test(month);
}

/**
 * Horarios bloqueados (instantes ISO) para el mes indicado, opcionalmente
 * limitados a un terapeuta. Se extiende la ventana ±2 días para cubrir la
 * diferencia entre UTC y la hora del estudio.
 */
export async function getBlockedDatesForMonth(monthKey: string, assigneeId?: string | null): Promise<string[]> {
  const [year, month] = monthKey.split("-").map(Number);
  const start = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0) - 2 * 24 * 60 * 60 * 1000);
  const end = new Date(Date.UTC(year, month, 1, 0, 0, 0) + 2 * 24 * 60 * 60 * 1000);

  const appointments = await prisma.appointment.findMany({
    where: { date: { gte: start, lt: end }, ...slotBlockingWhere(assigneeId) },
    select: { date: true },
    orderBy: { date: "asc" },
  });

  return appointments.map((appointment) => appointment.date.toISOString());
}

/** Horas marcadas por una guía; `[]` si no marcó ninguna (horario completo). */
export async function getWeeklyAvailability(assigneeId: string | null) {
  if (!assigneeId) return [];
  const user = await prisma.user.findUnique({ where: { id: assigneeId }, select: { weeklyAvailability: true } });
  return normalizeAvailability(user?.weeklyAvailability);
}
