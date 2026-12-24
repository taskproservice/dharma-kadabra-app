import type { Metadata } from "next";
import { AkashicLanding } from "@/components/akashic/akashic-landing";
import { akashicContent } from "@/data/akashic-content";
import { pageMetadata } from "@/lib/seo";

// Ruta explícita: evita depender de una coincidencia del segmento `[slug]`.
export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
  ...akashicContent.seo,
  path: "/lecturas/akashicos",
  image: "akashicos",
});

export default function LecturaAkashicosPage() {
  return <AkashicLanding />;
}
