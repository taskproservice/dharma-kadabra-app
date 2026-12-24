import { NextResponse } from "next/server";
import { getBlockedDatesForMonth, getWeeklyAvailability, isValidMonthKey, parseAssigneeId } from "../../../lib/availability";
import { databaseState } from "../../../lib/maintenance";

export const dynamic = "force-dynamic";

/**
 * Disponibilidad pública de la agenda: solo devuelve los horarios ocupados
 * por citas activas (PENDING/CONFIRMED) en los días del mes indicado.
 * No expone ningún dato personal: el frontend calcula qué slots quedan libres.
 *
 * Query: ?month=YYYY-MM[&assigneeId=<id>]
 * - `assigneeId` (FASE 1): limita el cálculo a las citas de ese terapeuta.
 *   Sin el parámetro (o con `assigneeId=all`) se restan las citas de toda la casa.
 * 200 → { month, assigneeId, blocked: [ISO strings], weekly: [{ weekday, hour }] }
 *   `weekly`: horas que marcó esa guía; vacío = horario completo.
 * 400 → mes o terapeuta inválido | 503 → disponibilidad no disponible
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const month = searchParams.get("month") ?? "";
  const assigneeId = parseAssigneeId(searchParams.get("assigneeId"));

  if (!isValidMonthKey(month)) {
    return NextResponse.json({ error: "Parámetro 'month' inválido. Usa el formato YYYY-MM." }, { status: 400 });
  }
  if (assigneeId === undefined) {
    return NextResponse.json({ error: "Parámetro 'assigneeId' inválido." }, { status: 400 });
  }

  try {
    const [blocked, weekly] = await Promise.all([
      getBlockedDatesForMonth(month, assigneeId),
      getWeeklyAvailability(assigneeId),
    ]);
    return NextResponse.json({ month, assigneeId, blocked, weekly });
  } catch (error) {
    console.error("Error al consultar la disponibilidad:", error);
    const state = databaseState();
    return NextResponse.json(
      {
        error:
          state === "unconfigured"
            ? "La agenda aún no está conectada. Muy pronto podrás reservar."
            : "La disponibilidad no está disponible en este momento. Intenta de nuevo en unos minutos.",
        code: state === "unconfigured" ? "DB_UNCONFIGURED" : "DB_UNREACHABLE",
      },
      { status: 503 },
    );
  }
}
