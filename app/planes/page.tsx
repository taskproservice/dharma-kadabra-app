/**
 * Planes y servicios.
 *
 * Porta `docs/references/planes/DK_PLANES_PREVIO.html` a componentes, con la
 * cabecera y el pie reales. Los textos viven en `data/planes-content.ts`.
 */

import type { Metadata } from "next";
import { SiteFooter } from "@/components/dk/site-footer";
import { SiteHeader } from "@/components/dk/site-header";
import { DkToastProvider } from "@/components/dk/ui";
import { PlanesCeremonias } from "@/components/planes/planes-ceremonias";
import { PlanesRaiz } from "@/components/planes/planes-motion";
import {
  PlanesCierre,
  PlanesCinta,
  PlanesColaboradores,
  PlanesFaq,
  PlanesHero,
  PlanesHorario,
  PlanesMas,
  PlanesTarjetas,
} from "@/components/planes/planes-secciones";
import { planesContent } from "@/data/planes-content";
import { pageMetadata } from "@/lib/seo";
import "@/components/planes/planes.css";

export const metadata: Metadata = pageMetadata({ ...planesContent.seo, path: "/planes", image: "planes" });

export default function PlanesPage() {
  return (
    <DkToastProvider>
      <SiteHeader />
      <PlanesRaiz>
        <div className="pl-progreso" aria-hidden="true" />
        <PlanesHero />
        <PlanesCinta />
        <PlanesCeremonias />
        <PlanesTarjetas />
        <PlanesColaboradores />
        <PlanesHorario />
        <PlanesMas />
        <PlanesFaq />
        <PlanesCierre />
      </PlanesRaiz>
      <SiteFooter />
    </DkToastProvider>
  );
}
