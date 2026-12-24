/**
 * Lectura de Runas · landing propia.
 *
 * Porta el prototipo «memoria-runas» al stack del sitio. La cabecera y el pie
 * son los reales; `--site-header-h` es el alto de la cabecera flotante y lo usan
 * los tres bloques `sticky` (`.rh-track`, `.rn-track`, `.pr-track`).
 */

import type { Metadata } from "next";
import localFont from "next/font/local";
import { SiteFooter } from "@/components/dk/site-footer";
import { SiteHeader } from "@/components/dk/site-header";
import { DkToastProvider } from "@/components/dk/ui";
import runas from "@/data/runas.json";
import { ACOMPANANTES_RUNAS } from "@/lib/data/acompanantes-runas";
import { formatSessionPrice, readingPaymentNote, services } from "@/lib/data/services";
import { pageMetadata } from "@/lib/seo";
import { RunasLanding } from "./runas-landing";
import "./runas.css";

const runica = localFont({
  src: "../../paola/fonts/noto-sans-runic-runic-400-normal.woff2",
  variable: "--font-runes",
  weight: "400",
  display: "swap",
});

const servicio = services.find((item) => item.id === "lectura-de-runas")!;

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
  title: `${servicio.name} · Dharma Kadabra`,
  description: (servicio.landingDescription ?? servicio.description).slice(0, 155),
  path: "/lecturas/runas",
  image: "runas",
});

export default function LecturaRunasPage() {
  return (
    <DkToastProvider>
      <div className={`runas-page ${runica.variable}`}>
        <SiteHeader />
        <main>
          <RunasLanding
            runas={runas}
            acompanantes={ACOMPANANTES_RUNAS}
            lectura={{
              esencia: servicio.essence,
              descripcion: servicio.landingDescription ?? servicio.description,
              duracion: servicio.duration,
              precio: formatSessionPrice(servicio.price),
              pago: readingPaymentNote(servicio.price),
            }}
          />
        </main>
        <SiteFooter />
      </div>
    </DkToastProvider>
  );
}
