import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { AkashicBenefits } from "../../components/akashic/akashic-benefits";
import { AkashicBooking } from "../../components/akashic/akashic-booking";
import { AkashicExperience } from "../../components/akashic/akashic-experience";
import { AkashicFAQ } from "../../components/akashic/akashic-faq";
import { AkashicHeader } from "../../components/akashic/akashic-header";
import { AkashicHero } from "../../components/akashic/akashic-hero";
import { AkashicIntroduction } from "../../components/akashic/akashic-introduction";
import { AkashicMethod } from "../../components/akashic/akashic-method";
import { AkashicProcess } from "../../components/akashic/akashic-process";
import { CozyWidget } from "../../components/landing/cozy-widget";
import { SiteFooter } from "@/components/dk/site-footer";
import "../../docs/memoria-hero/hero.css";
import "./akashic.css";

export const metadata: Metadata = {
  title: "Lectura de Registros Akáshicos · La memoria del alma | Dharma Kadabra",
  description:
    "Conoce la tradición de los Registros Akáshicos, su método y su proceso, y agenda tu lectura guiada de 60 minutos con Dharma Kadabra.",
};

export default function RegistrosAkashicosPage() {
  return (
    <>
      <AkashicHeader />
      <main
        className="bg-sanctuary-parchment text-sanctuary-ink"
        style={{
          "--site-header-h": "75px",
          paddingTop: "var(--site-header-h)",
        } as CSSProperties}
      >
        <AkashicHero />
        <div className="akashic-next">
          <div id="intro" className="akashic-anchor">
            <AkashicIntroduction />
          </div>
          <AkashicMethod />
          <AkashicBenefits />
          <AkashicProcess />
          <AkashicExperience />
          <AkashicFAQ />
          <div id="reservar" className="akashic-anchor">
            <AkashicBooking />
          </div>
        </div>
      </main>
      <SiteFooter />
      <CozyWidget />
    </>
  );
}
