import { AkashicBenefits } from "./akashic-benefits";
import { AkashicBooking } from "./akashic-booking";
import { AkashicFAQ } from "./akashic-faq";
import { AkashicGuide } from "./akashic-guide";
import { AkashicHero } from "./akashic-hero";
import { AkashicIntroduction } from "./akashic-introduction";
import { AkashicMemory } from "./akashic-memory";
import { AkashicMethod } from "./akashic-method";
import { Progreso } from "./akashic-motion";
import { AkashicProcess } from "./akashic-process";
import { SiteFooter } from "@/components/dk/site-footer";
import { SiteHeader } from "@/components/dk/site-header";
import { DkToastProvider } from "@/components/dk/ui";
import "@/app/registros-akashicos/akashic.css";

/** Landing completa compartida por ambas URL públicas de Akáshicos. */
export function AkashicLanding({ sinRunas = false }: { sinRunas?: boolean } = {}) {
  return (
    <DkToastProvider>
      <SiteHeader sinRunas={sinRunas} />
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
      <SiteFooter sinRunas={sinRunas} />
    </DkToastProvider>
  );
}
