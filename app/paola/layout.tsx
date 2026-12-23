import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

/** Solo metadata social: la página define título y descripción; aquí va Open Graph. */
export const metadata: Metadata = pageMetadata({
  title: "Paola Hernández · Conecta tu Alma | Dharma Kadabra",
  description:
    "Runas, piezas hechas a mano y espacios de acompañamiento con Paola Hernández.",
  path: "/paola",
  image: "paola",
});

export default function PaolaLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
