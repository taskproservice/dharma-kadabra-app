/**
 * Lectura de Registros Akáshicos.
 *
 * Porta `docs/references/akashicos/DK_AKASHICOS_PREVIO.html` a componentes, con
 * la cabecera y el pie reales. Los textos viven en `data/akashic-content.ts`.
 */

import type { Metadata } from "next";
import { AkashicLanding } from "@/components/akashic/akashic-landing";
import { akashicContent } from "@/data/akashic-content";
import { pageMetadata } from "@/lib/seo";

// Contenido editorial local: sin ISR ni caché de HTML entre despliegues.
// Evita servir una versión prerenderizada anterior tras publicar cambios.
export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
  ...akashicContent.seo,
  path: "/registros-akashicos",
  image: "akashicos",
});

export default function RegistrosAkashicosPage() {
  return <AkashicLanding sinRunas />;
}
