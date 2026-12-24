"use client";

/**
 * Agenda · cálculo de horarios disponibles
 *
 * `/api/availability` responde los inicios **ocupados** (`blocked`, ISO UTC).
 * Este hook les resta la parrilla de sesiones (`lib/agenda-availability.ts`) y
 * devuelve los horarios **libres**, siempre en hora de Tijuana.
 */

import { useMemo } from "react";
import { useApi } from "@/lib/api-hooks";
import { agendaApi } from "@/lib/api-client";
import { getDaysInMonth, pad, slotToISO } from "./agenda-availability";
import { freeSlotsForDate, type GuideAgenda } from "./agenda-booking";

/**
 * Hook principal de la Agenda Digital.
 *
 * @param month    `YYYY-MM` (mes visible en el calendario)
 * @param assigneeId  terapeuta elegido; `null`/`undefined` = toda la casa. Con
 *   varios ids un horario está libre si al menos una de esas personas lo tiene.
 */
export function useAgenda(month: string, assigneeId?: string | readonly string[] | null) {
  const list = typeof assigneeId === "string" ? [assigneeId] : assigneeId ?? [];
  const ids: readonly (string | null)[] = list.length > 0 ? list : [null];
  const { data, error, loading, refetch } = useApi<GuideAgenda[]>(
    async () => {
      const agendas: GuideAgenda[] = [];
      const results = await Promise.all(ids.map((id) => agendaApi.availability(month, id)));
      for (const result of results) {
        // Si falla una agenda no se sabe qué está ocupado: no se ofrece nada.
        if (!result.ok) return result;
        agendas.push(result.data);
      }
      return { ok: true, data: agendas };
    },
    [month, ids.join()],
    { enabled: Boolean(month) },
  );

  /** Slots libres por día, listo para pintar la parrilla. */
  const slotsByDate = useMemo(() => {
    const map = new Map<string, string[]>();
    const [year, monthNumber] = month.split("-").map(Number);
    if (!year || !monthNumber) return map;
    const daysInMonth = getDaysInMonth(month);
    for (let day = 1; day <= daysInMonth; day += 1) {
      const dateKey = `${year}-${pad(monthNumber)}-${pad(day)}`;
      map.set(dateKey, freeSlotsForDate(dateKey, data ?? []));
    }
    return map;
  }, [month, data]);

  return {
    /** Agenda de cada persona consultada, para saber quién tiene lugar. */
    agendas: data ?? [],
    /** `Map<"YYYY-MM-DD", ["09:00", "10:30", …]>` con los horarios libres. */
    slotsByDate,
    loading,
    error,
    refetch,
  };
}

/**
 * Horarios libres de UN día, para los formularios con campo de fecha.
 * `ignore`: inicio de la cita que se está moviendo; no compite consigo misma.
 */
export function useDaySlots(dateKey: string, assigneeId?: string | null, ignore?: string) {
  const { agendas, loading, error, refetch } = useAgenda(dateKey.slice(0, 7), assigneeId);
  const slots = useMemo(() => {
    if (!dateKey || loading || error) return [];
    const skip = ignore ? new Date(ignore).getTime() : null;
    return freeSlotsForDate(
      dateKey,
      agendas.map((agenda) => ({ ...agenda, blocked: agenda.blocked.filter((iso) => new Date(iso).getTime() !== skip) })),
    ).filter((slot) => new Date(slotToISO(dateKey, slot)).getTime() !== skip);
  }, [dateKey, agendas, loading, error, ignore]);

  const placeholder = !dateKey
    ? "Elige fecha"
    : loading
      ? "Consultando…"
      : error
        ? "Sin conexión"
        : slots.length > 0
          ? "Elige hora"
          : "Sin horarios";
  return { slots, placeholder, error, refetch };
}
