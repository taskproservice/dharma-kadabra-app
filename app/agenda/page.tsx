/**
 * Agenda · Dharma Kadabra 2027
 *
 * Página que envuelve el flujo de reserva. El servicio puede venir
 * preseleccionado desde la landing (`/agenda?servicio=lectura-de-runas`).
 */

import type { Metadata } from "next";
import { SiteHeader } from "@/components/dk/site-header";
import { SiteFooter } from "@/components/dk/site-footer";
import { BookingAgenda } from "@/components/dk/agenda/booking-agenda";
import { DkToastProvider, Kicker, SectionTitle } from "@/components/dk/ui";
import { AGENDABLE_SERVICES, type ServiceId } from "@/types/api";

export const metadata: Metadata = {
  title: "Agenda Digital · Dharma Kadabra",
  description:
    "Reserva tu lectura de Registros Akáshicos o de Runas. Elige a tu guía y un horario libre.",
};

function safeService(raw: string | string[] | undefined): ServiceId | undefined {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (value === "akashicos") return "registros-akashicos";
  if (value === "runas") return "lectura-de-runas";
  return AGENDABLE_SERVICES.find((service) => service.id === value)?.id;
}

export default async function AgendaPage({
  searchParams,
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = searchParams ? await searchParams : {};
  const initialServiceId = safeService(params.servicio);
  const rawDate = Array.isArray(params.fecha) ? params.fecha[0] : params.fecha;
  const parsedDate = rawDate && /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? new Date(`${rawDate}T12:00:00`) : null;
  const initialDate = parsedDate && !Number.isNaN(parsedDate.getTime()) && parsedDate.toISOString().slice(0, 10) === rawDate ? rawDate : undefined;

  return (
    <DkToastProvider>
      <SiteHeader />
      <main className="bg-dk-crema text-dk-cafe">
        <section className="px-[clamp(20px,6vw,104px)] pb-2 pt-[118px]">
          <div className="mx-auto w-full max-w-[1240px]">
            <Kicker>Encuentros uno a uno</Kicker>
            <SectionTitle as="h1">
              Aparta tu<em className="italic text-dk-oro-tinta"> sesión.</em>
            </SectionTitle>
            <p className="mt-4 max-w-[52ch] text-[15px] leading-[1.75] text-dk-humo">
              Un espacio de escucha y claridad, presencial en el estudio o por videollamada según lo
              que necesites. Elige servicio, guía y horario en un mismo lugar.
            </p>
          </div>
        </section>

        <BookingAgenda initialServiceId={initialServiceId} initialDate={initialDate} />
      </main>
      <SiteFooter />
    </DkToastProvider>
  );
}
