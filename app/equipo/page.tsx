/** Equipo · diseño de colaboración con el directorio público real del sitio. */
import type { Metadata } from "next";
import { SiteHeader } from "@/components/dk/site-header";
import { SiteFooter } from "@/components/dk/site-footer";
import { DkToastProvider } from "@/components/dk/ui";
import Equipo from "@/components/equipo/Equipo";
import { GUIDE_PORTRAITS } from "@/components/dk/agenda/guide-portraits";
import { collaborators } from "@/lib/data/collaborators";
import { pageMetadata } from "@/lib/seo";
import "@/components/equipo/equipo.css";

export const metadata: Metadata = pageMetadata({
  title: "Equipo · Dharma Kadabra",
  description:
    "Un equipo diverso de profesionales unidos por una vocación: ofrecerte un espacio cálido para crecer. Conoce a quienes acompañan en Dharma Kadabra.",
  path: "/equipo",
  image: "equipo",
});

const paola = GUIDE_PORTRAITS.find((persona) => persona.match === "paola")!;

export default function EquipoPage() {
  return (
    <DkToastProvider>
      <a className="eq-saltar" href="#contenido-equipo">Saltar al contenido</a>
      <SiteHeader marcaAccesible />
      <Equipo
        equipo={collaborators.map((persona) => ({
          slug: persona.id,
          nombre: persona.name,
          rol: persona.specialty,
          foto: persona.photoUrl,
          hrefEspacio: `/equipo/${persona.id}`,
        }))}
        fundadora={{ nombre: paola.name, rol: paola.specialty.split(" · ")[0], href: "/#paola" }}
        hrefLecturas="/lecturas"
      />
      <SiteFooter nivelTitulos={2} />
    </DkToastProvider>
  );
}
