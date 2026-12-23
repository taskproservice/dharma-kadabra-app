import type { Metadata } from "next";
import { elena } from "@/lib/data/elena-naranjo";
import { pageMetadata } from "@/lib/seo";

/** Solo metadata social: la página define título y descripción; aquí va Open Graph. */
export const metadata: Metadata = pageMetadata({
  title: "Psic. Elena Naranjo · Dharma Kadabra",
  description:
    "Psic. Elena Naranjo · Dharma Kadabra. Acompañamiento psicológico integrativo: elecciones conscientes con conductas vivientes.",
  path: elena.ruta,
  image: "elena",
});

export default function ElenaLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
