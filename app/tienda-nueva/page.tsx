/**
 * Tienda de prueba · `/tienda-nueva`
 *
 * Existe para revisar el diseño de la Fase 3 **sin tocar `/tienda`**, que sigue
 * vendiendo con su catálogo real y su cierre por WhatsApp. Usa datos de ejemplo
 * y lo dice en pantalla; no se indexa y no aparece en el menú.
 *
 * Cuando el dueño apruebe: `/tienda` pasa a renderizar
 * `<TiendaNueva productos={reales} envioGratis={monto} onPagar={cobro} />`.
 */

import type { Metadata } from "next";
import { SiteFooter } from "@/components/dk/site-footer";
import { SiteHeader } from "@/components/dk/site-header";
import { DkToastProvider } from "@/components/dk/ui";
import { TiendaNueva } from "@/components/store/tienda-nueva";
import "../fase3.css";

export const metadata: Metadata = {
  title: "Tienda nueva (vista previa) · Dharma Kadabra",
  description: "Vista previa del diseño de tienda de la Fase 3 con datos de ejemplo.",
  robots: { index: false, follow: false },
};

export default async function TiendaNuevaPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const piedra = typeof params.piedra === "string" ? params.piedra : "";

  return (
    <DkToastProvider>
      <SiteHeader />
      <main className="min-h-svh bg-dk-crema text-dk-cafe">
        <TiendaNueva piedra={piedra} />
      </main>
      <SiteFooter />
    </DkToastProvider>
  );
}
