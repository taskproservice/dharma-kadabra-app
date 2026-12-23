import localFont from "next/font/local";
import { SiteHeader } from "@/components/dk/site-header";
import { SiteFooter } from "@/components/dk/site-footer";
import PaolaLanding from "./paola-landing";
import "./paola.css";

const runic = localFont({
  src: "./fonts/noto-sans-runic-runic-400-normal.woff2",
  variable: "--font-runes",
  weight: "400",
  display: "swap",
});

export const metadata = {
  title: "Paola Hernández · Conecta tu Alma | Dharma Kadabra",
  description: "Runas, piezas hechas a mano y espacios de acompañamiento con Paola Hernández.",
};

export default function PaolaPage() {
  return (
    <div className={`paola-page ${runic.variable}`} style={{ "--site-header-h": "75px" } as React.CSSProperties}>
      <SiteHeader />
      <main><PaolaLanding /></main>
      <SiteFooter />
    </div>
  );
}
