/**
 * Fases lunares · portado del prototipo de la Fase 2.
 *
 * Luna nueva y llena por los términos principales de Meeus (precisión de
 * minutos a pocas horas). Se muestra en hora de Tijuana, la zona del sitio
 * (`LEEME.md` §6): la llena de diciembre cae el 23 local, no el 24 UTC.
 */

import { STUDIO_TIME_ZONE } from "@/lib/format";

const rad = Math.PI / 180;

export type FaseLunar = {
  /** `true` = luna llena, `false` = luna nueva. */
  llena: boolean;
  fecha: Date;
};

/** k entero = luna nueva; k + .5 = luna llena. */
function fase(k: number): FaseLunar {
  const T = k / 1236.85;
  const E = 1 - 0.002516 * T;
  const M = (2.5534 + 29.1053567 * k) * rad;
  const P = (201.5643 + 385.81693528 * k) * rad;
  const F = (160.7108 + 390.67050284 * k) * rad;
  const llena = Math.abs(k % 1) === 0.5;

  const c = llena
    ? [-0.40614, 0.17302, 0.01614, 0.01043, 0.00734, -0.00515, 0.00209]
    : [-0.4072, 0.17241, 0.01608, 0.01039, 0.00739, -0.00514, 0.00208];

  const d =
    c[0] * Math.sin(P) +
    c[1] * E * Math.sin(M) +
    c[2] * Math.sin(2 * P) +
    c[3] * Math.sin(2 * F) +
    c[4] * E * Math.sin(P - M) +
    c[5] * E * Math.sin(P + M) +
    c[6] * E * E * Math.sin(2 * M);

  const jd = 2451550.09766 + 29.530588861 * k + 0.00015437 * T * T + d;
  return { llena, fecha: new Date((jd - 2440587.5) * 864e5) };
}

/** Las `n` próximas fases (nuevas y llenas) a partir de `desde`. */
export function proximasFases(fases: number, desde: Date = new Date()): FaseLunar[] {
  let k =
    Math.floor((desde.getTime() / 864e5 + 2440587.5 - 2451550.09766) / 29.530588861) - 1;
  const out: FaseLunar[] = [];
  for (; out.length < fases; k += 0.5) {
    const f = fase(k);
    if (f.fecha > desde) out.push(f);
  }
  return out;
}

/** Zona horaria del sitio (Tijuana). */
export const ZONA = STUDIO_TIME_ZONE;

export function diaCorto(fecha: Date): string {
  return fecha.toLocaleDateString("es-MX", {
    day: "numeric",
    month: "long",
    timeZone: ZONA,
  });
}
