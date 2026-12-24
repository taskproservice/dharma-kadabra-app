/**
 * Lectura de Registros Akáshicos.
 *
 * Porta `docs/references/akashicos/DK_AKASHICOS_PREVIO.html` a componentes, con
 * la cabecera y el pie reales. Los textos viven en `data/akashic-content.ts`.
 */

import type { Metadata } from "next";
import { AkashicBenefits } from "@/components/akashic/akashic-benefits";
import { AkashicBooking } from "@/components/akashic/akashic-booking";
import { AkashicFAQ } from "@/components/akashic/akashic-faq";
import { AkashicGuide } from "@/components/akashic/akashic-guide";
import { AkashicHero } from "@/components/akashic/akashic-hero";
import { AkashicIntroduction } from "@/components/akashic/akashic-introduction";
import { AkashicMemory } from "@/components/akashic/akashic-memory";
import { AkashicMethod } from "@/components/akashic/akashic-method";
import { Progreso } from "@/components/akashic/akashic-motion";
import { AkashicProcess } from "@/components/akashic/akashic-process";
import { SiteFooter } from "@/components/dk/site-footer";
import { SiteHeader } from "@/components/dk/site-header";
import { DkToastProvider } from "@/components/dk/ui";
import { akashicContent } from "@/data/akashic-content";
import { pageMetadata } from "@/lib/seo";
import "./akashic.css";

// Contenido editorial local: sin ISR ni caché de HTML entre despliegues.
// Evita servir una versión prerenderizada anterior tras publicar cambios.
export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
  ...akashicContent.seo,
  path: "/registros-akashicos",
  image: "akashicos",
});

export default function RegistrosAkashicosPage() {
  return (
    <DkToastProvider>
      <SiteHeader sinRunas />
      <main className="ak">
        <Progreso />
        <AkashicHero />
        <AkashicMemory />
        <AkashicIntroduction />
        <AkashicMethod />
        <AkashicBenefits />
        <AkashicProcess />
        <AkashicGuide />
        <AkashicFAQ />
        <AkashicBooking />
      </main>
      <SiteFooter sinRunas />
    </DkToastProvider>
  );
}
