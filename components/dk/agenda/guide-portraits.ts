/**
 * Retratos y especialidad del equipo dentro de la Agenda.
 *
 * `/api/collaborators` solo expone nombre, rol y (a veces) `avatarUrl`. Aquí se
 * asocia, por nombre, la foto editorial y su encuadre. Es presentación pura: no
 * decide quién es agendable. Sin coincidencia se usa `avatarUrl` o la inicial.
 */

import { danilo } from "@/lib/data/danilo-contreras";
import { elena } from "@/lib/data/elena-naranjo";
import { normalizeName } from "@/lib/therapists";

export type GuidePortrait = {
  name: string;
  specialty: string;
  src: string;
  /** `object-position` del rostro; también es el origen del acercamiento. */
  focus: string;
  /** Acercamiento en el panel vertical del encabezado. */
  heroZoom: number;
  /** Acercamiento en la miniatura del selector. */
  thumbZoom: number;
};

export const GUIDE_PORTRAITS: readonly (GuidePortrait & { match: string })[] = [
  {
    match: "paola",
    name: "Paola Hernández",
    specialty: "CEO y fundadora · Guía",
    src: "/media/colaboradores/paola-hernandez.webp",
    focus: "53% 24%",
    heroZoom: 1,
    thumbZoom: 1.7,
  },
  {
    match: "elena naranjo",
    name: elena.nombre,
    specialty: elena.especialidad,
    src: elena.foto.src,
    focus: "48% 34%",
    heroZoom: 1.25,
    thumbZoom: 2.8,
  },
  {
    match: "danilo",
    name: danilo.nombre,
    specialty: danilo.especialidad,
    src: danilo.foto.src,
    focus: "52% 7%",
    heroZoom: 1.7,
    thumbZoom: 4.2,
  },
];

export function portraitForGuide(name: string): GuidePortrait | null {
  const normalized = normalizeName(name);
  return GUIDE_PORTRAITS.find((portrait) => normalized.includes(portrait.match)) ?? null;
}

export function portraitStyle(focus: string, zoom: number) {
  return { objectPosition: focus, transform: `scale(${zoom})`, transformOrigin: focus };
}
