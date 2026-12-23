import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

/** Solo metadata social: la página define título y descripción; aquí va Open Graph. */
export const metadata: Metadata = pageMetadata({
  title: "Lectura de Registros Akáshicos · La memoria del alma | Dharma Kadabra",
  description:
    "Conoce la tradición de los Registros Akáshicos, su método y su proceso, y agenda tu lectura guiada de 60 minutos con Dharma Kadabra.",
  path: "/registros-akashicos",
  image: "akashicos",
});

export default function AkashicLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
