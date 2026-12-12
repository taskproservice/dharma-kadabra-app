/**
 * Chakras y piedras · sección nueva de la Fase 2.
 *
 * Los datos vienen de `docs/fase-2/componentes/datos.js` y se conservan en la
 * Fase 3. El índigo noche de la Fase 2 se retiró: la sección usa el degradado
 * claro de `dk.css`. Las asociaciones son tradicionales: aquí NO se promete
 * ningún efecto de salud (`BACKEND.md` §Tienda).
 */
export type Chakra = {
  slug: string;
  chakra: string;
  piedra: string;
  intencion: string;
  /** [sombra, base, luz] para la esfera generada por shader. */
  c: [string, string, string];
};

export const CHAKRAS: Chakra[] = [
  { slug: "raiz", chakra: "Raíz", piedra: "Jaspe rojo", intencion: "Arraigo y firmeza", c: ["#4a0f0a", "#a8321f", "#d9745a"] },
  { slug: "sacro", chakra: "Sacro", piedra: "Cornalina", intencion: "Creatividad y movimiento", c: ["#7a2a06", "#e06a1b", "#ffc07a"] },
  { slug: "plexo", chakra: "Plexo solar", piedra: "Citrino", intencion: "Confianza y voluntad", c: ["#8a5a00", "#eab22a", "#fff0b0"] },
  { slug: "corazon", chakra: "Corazón", piedra: "Aventurina verde", intencion: "Apertura y afecto", c: ["#0d3b2a", "#2f8a62", "#a6e0bd"] },
  { slug: "garganta", chakra: "Garganta", piedra: "Sodalita", intencion: "Expresión y verdad", c: ["#0b1a45", "#2b55a8", "#dfe8ff"] },
  { slug: "tercer-ojo", chakra: "Tercer ojo", piedra: "Amatista", intencion: "Intuición y claridad", c: ["#2a0f4a", "#7a45b0", "#dcc2f5"] },
  { slug: "corona", chakra: "Corona", piedra: "Cuarzo blanco", intencion: "Calma y conexión", c: ["#a9a6b8", "#e9e7f0", "#ffffff"] },
];
