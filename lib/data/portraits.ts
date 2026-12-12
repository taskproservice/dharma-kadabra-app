/**
 * Retrato editorial por colaborador.
 *
 * `lib/data/collaborators.ts` guarda fotos `.jpg` de archivo; el set 2027
 * (`public/images/dk/*.webp`) tiene los retratos recortados con alfa, que son
 * los que usa la home. Se prefiere el recorte y se cae al jpg si un colaborador
 * nuevo no tiene uno todavía.
 */
import { DK_IMAGES } from "@/components/dk/media";
import type { Collaborator } from "@/lib/data/collaborators";

const RECORTES: Record<string, string> = {
  "lucia-moreno": DK_IMAGES.lucia,
  "mateo-sanchez": DK_IMAGES.mateo,
  "isabel-vega": DK_IMAGES.isabel,
  "paola-hernandez": DK_IMAGES.paola,
};

export function portraitFor(person: Pick<Collaborator, "id" | "photoUrl">) {
  return RECORTES[person.id] ?? person.photoUrl;
}
