"use client";

/**
 * Agenda · cálculo de horarios disponibles
 *
 * `/api/availability` responde los horarios **ocupados** (`blocked`, ISO UTC).
 * Este hook aplica la plantilla de trabajo (09:00–18:00, bloques de 1 h) y
 * devuelve los **libres**, en la zona horaria del navegador.
 *
 * ¿Por qué en el cliente y no en el servidor? Porque así el visitante ve los
 * horarios en SU hora local, igual que hoy hace `lib/agenda-availability.ts`.
 * La lógica es la misma (portada a TypeScript), para que el rediseño muestre
 * exactamente lo que el negocio ya validó.
 */

import { useMemo } from "react";
import { useApi } from "@/lib/api-hooks";
import { agendaApi } from "@/lib/api-client";
import { getAvailableSlotsForDate, getDaysInMonth, pad } from "./agenda-availability";
import { sharedBlocked, type GuideAgenda } from "./agenda-booking";

// La implementación única vive en el módulo puro; se conservan los nombres
// públicos del hook para no cambiar sus consumidores.
export {
  getAvailableSlotsForDate as availableSlotsForDate,
  getBlockedSlotKeysForDate as blockedSlotsForDate,
  getWorkTemplateSlots as workTemplateSlots,
  slotToISO,
  toLocalDateKey,
  toLocalTimeKey,
} from "./agenda-availability";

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
  const blocked = useMemo(() => sharedBlocked(data ?? []), [data]);

  /** Slots libres por día, listo para pintar la parrilla. */
  const slotsByDate = useMemo(() => {
    const map = new Map<string, string[]>();
    const [year, monthNumber] = month.split("-").map(Number);
    if (!year || !monthNumber) return map;
    const daysInMonth = getDaysInMonth(month);
    for (let day = 1; day <= daysInMonth; day += 1) {
      const dateKey = `${year}-${pad(monthNumber)}-${pad(day)}`;
      map.set(dateKey, getAvailableSlotsForDate(dateKey, blocked));
    }
    return map;
  }, [month, blocked]);

  return {
    /** Agenda de cada persona consultada, para saber quién tiene lugar. */
    agendas: data ?? [],
    /** Horarios ocupados crudos (ISO UTC), por si la UI los necesita. */
    blocked,
    /** `Map<"YYYY-MM-DD", ["09:00", "10:00", …]>` con los horarios libres. */
    slotsByDate,
    loading,
    error,
    refetch,
  };
}
