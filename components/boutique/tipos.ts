import type { Receta } from "./joyas";

export type TipoPieza = "pulsera" | "cadena";

export type Pieza = {
  id: string;
  nombre: string;
  precio: number;
  moneda?: string;
  imagen: string;
  tipo: TipoPieza;
  href?: string;
  agotado?: boolean;
  receta?: Receta;
};
