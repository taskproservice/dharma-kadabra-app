import type { Metadata } from "next";
import { danilo } from "@/lib/data/danilo-contreras";
import { pageMetadata } from "@/lib/seo";

/** Solo metadata social: la página define título y descripción; aquí va Open Graph. */
export const metadata: Metadata = pageMetadata({
  title: "Danilo Contreras · Dharma Kadabra",
  description:
    "Danilo Contreras · Dharma Kadabra. Acompañamiento personalizado para elevar tu conciencia, armonizar tu energía y descubrir tu propósito.",
  path: danilo.ruta,
  image: "danilo",
});

export default function DaniloLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
