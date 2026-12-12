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
import { useAvailability } from "@/lib/api-hooks";
import { WORK_TEMPLATE } from "@/types/api";

const pad = (value: number) => String(value).padStart(2, "0");

/** Clave local `YYYY-MM-DD` de una fecha (no usar `toISOString`: es UTC). */
export function toLocalDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Clave local `HH:MM`. */
export function toLocalTimeKey(date: Date): string {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** Horarios "HH:MM" que define la plantilla de trabajo (09:00 … 17:00). */
export function workTemplateSlots(): string[] {
  const slots: string[] = [];
  for (let hour = WORK_TEMPLATE.startHour; hour < WORK_TEMPLATE.endHour; hour += 1) {
    slots.push(`${pad(hour)}:00`);
  }
  return slots;
}

/** Horarios "HH:MM" que están ocupados en un día local concreto. */
export function blockedSlotsForDate(dateKey: string, blocked: readonly string[]): Set<string> {
  const keys = new Set<string>();
  for (const instant of blocked) {
    const date = new Date(instant);
    if (Number.isNaN(date.getTime())) continue;
    if (toLocalDateKey(date) === dateKey) keys.add(toLocalTimeKey(date));
  }
  return keys;
}

/**
 * Horarios libres de un día: plantilla − ocupados − horas ya pasadas (si es hoy).
 * `now` es inyectable para pruebas.
 */
export function availableSlotsForDate(
  dateKey: string,
  blocked: readonly string[],
  now: Date = new Date(),
): string[] {
  const isToday = dateKey === toLocalDateKey(now);
  const blockedKeys = blockedSlotsForDate(dateKey, blocked);
  return workTemplateSlots().filter((slot) => {
    if (blockedKeys.has(slot)) return false;
    if (!isToday) return true;
    const [hour, minute] = slot.split(":").map(Number);
    return hour * 60 + minute > now.getHours() * 60 + now.getMinutes();
  });
}

/** Convierte ("2027-01-15", "10:00") a ISO UTC con la zona del navegador. */
export function slotToISO(dateKey: string, time: string): string {
  const [year, month, day] = dateKey.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  return new Date(year, month - 1, day, hour, minute, 0, 0).toISOString();
}

/**
 * Hook principal de la Agenda Digital.
 *
 * @param month    `YYYY-MM` (mes visible en el calendario)
 * @param assigneeId  terapeuta elegido; `null`/`undefined` = toda la casa
 */
export function useAgenda(month: string, assigneeId?: string | null) {
  const { data, error, loading, refetch } = useAvailability(month, assigneeId);
  const blocked = useMemo(() => data?.blocked ?? [], [data]);

  /** Slots libres por día, listo para pintar la parrilla. */
  const slotsByDate = useMemo(() => {
    const map = new Map<string, string[]>();
    const [year, monthNumber] = month.split("-").map(Number);
    if (!year || !monthNumber) return map;
    const daysInMonth = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
    for (let day = 1; day <= daysInMonth; day += 1) {
      const dateKey = `${year}-${pad(monthNumber)}-${pad(day)}`;
      map.set(dateKey, availableSlotsForDate(dateKey, blocked));
    }
    return map;
  }, [month, blocked]);

  return {
    /** Horarios ocupados crudos (ISO UTC), por si la UI los necesita. */
    blocked,
    /** `Map<"YYYY-MM-DD", ["09:00", "10:00", …]>` con los horarios libres. */
    slotsByDate,
    loading,
    error,
    refetch,
  };
}
