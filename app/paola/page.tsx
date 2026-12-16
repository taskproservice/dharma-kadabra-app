import type { Metadata } from "next";
import { DkToastProvider } from "@/components/dk/ui";
import { SiteFooter } from "@/components/dk/site-footer";
import { SiteHeader } from "@/components/dk/site-header";
import { PaolaMemoriaLanding } from "@/components/landing/paola-memoria-landing";
import "@/app/paola.css";

export const metadata: Metadata = {
  title: "Paola Hernández · Dharma Kadabra",
  description:
    "Conoce a Paola Hernández y explora runas, piezas hechas a mano, diseño personalizado y espacios de limpieza y canalización.",
  alternates: { canonical: "/paola" },
};

/** Landing pública de Paola; Génesis conserva intacta la portada `/`. */
export default function PaolaPage() {
  return (
    <DkToastProvider>
      <SiteHeader />
      <main>
        <PaolaMemoriaLanding />
      </main>
      <SiteFooter />
    </DkToastProvider>
  );
}
