/**
 * Psic. Elena Naranjo · landing de colaboradora.
 *
 * Porta la referencia del cliente (`DK_LANDING_ELENA.html`, documentada en
 * `docs/references/colaboradores/elena-naranjo.md`) con la cabecera y el pie del
 * sitio en lugar de los suyos: el sitio ya tiene cabecera fija y barra inferior
 * en móvil, y dos cabeceras fijas se taparían.
 *
 * La interactividad vive en `Elena.tsx`; con «reducir movimiento» no se mueve
 * nada y la página se ve completa.
 */

import type { Metadata } from "next";
import { SiteHeader } from "@/components/dk/site-header";
import { SiteFooter } from "@/components/dk/site-footer";
import { DkToastProvider } from "@/components/dk/ui";
import { elena } from "@/lib/data/elena-naranjo";
import Elena from "./Elena";
import "./elena.css";

export const metadata: Metadata = {
  title: "Psic. Elena Naranjo · Dharma Kadabra",
  description:
    "Psic. Elena Naranjo · Dharma Kadabra. Acompañamiento psicológico integrativo: elecciones conscientes con conductas vivientes.",
  alternates: { canonical: elena.ruta },
};

export default function ElenaNaranjoPage() {
  return (
    <DkToastProvider>
      <SiteHeader />
      <main>
        <Elena />
      </main>
      <SiteFooter />
    </DkToastProvider>
  );
}
