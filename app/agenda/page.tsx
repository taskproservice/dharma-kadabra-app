/**
 * Agenda · Dharma Kadabra 2027
 *
 * Página que envuelve el flujo de reserva. El servicio puede venir
 * preseleccionado desde la landing (`/agenda?servicio=lectura-de-runas`) y la
 * fecha desde el calendario de Paola (`&fecha=YYYY-MM-DD`).
 */

import type { Metadata } from "next";
import { SiteHeader } from "@/components/dk/site-header";
import { SiteFooter } from "@/components/dk/site-footer";
import { AgendaHero } from "@/components/dk/agenda/agenda-hero";
import { BookingAgenda } from "@/components/dk/agenda/booking-agenda";
import { DkToastProvider } from "@/components/dk/ui";
import { AGENDABLE_SERVICES, type ServiceId } from "@/types/api";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Agenda Digital · Dharma Kadabra",
  description:
    "Reserva tu lectura de Registros Akáshicos o de Runas. Elige a tu guía y un horario libre.",
  path: "/agenda",
  image: "agenda",
});

function safeService(raw: string | string[] | undefined): ServiceId | undefined {
  const input = Array.isArray(raw) ? raw[0] : raw;
  const value = input === "akashicos" ? "registros-akashicos" : input === "runas" ? "lectura-de-runas" : input;
  return AGENDABLE_SERVICES.find((service) => service.id === value)?.id;
}

export default async function AgendaPage({
  searchParams,
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = searchParams ? await searchParams : {};
  const initialServiceId = safeService(params.servicio);
  const initialDate = typeof params.fecha === "string" ? params.fecha : undefined;

  return (
    <DkToastProvider>
      <SiteHeader />
      <main className="bg-dk-crema pt-[92px] text-dk-cafe md:pt-[86px]">
        <AgendaHero />
        <BookingAgenda initialServiceId={initialServiceId} initialDate={initialDate} />
      </main>
      <SiteFooter />
    </DkToastProvider>
  );
}
