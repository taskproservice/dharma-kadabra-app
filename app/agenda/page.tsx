/**
 * Agenda · Dharma Kadabra 2027
 *
 * Página que envuelve el flujo de reserva. El servicio puede venir
 * preseleccionado desde la landing (`/agenda?servicio=lectura-de-runas`) y la
 * fecha desde el calendario de Paola (`&fecha=YYYY-MM-DD`). `/lecturas/runas`
 * añade `&acompanante=<slug>&runa=<id>`: la guía elegida y la runa que se guarda
 * con la reserva.
 */

import type { Metadata } from "next";
import { SiteHeader } from "@/components/dk/site-header";
import { SiteFooter } from "@/components/dk/site-footer";
import { AgendaHero } from "@/components/dk/agenda/agenda-hero";
import { BookingAgenda } from "@/components/dk/agenda/booking-agenda";
import { DkToastProvider } from "@/components/dk/ui";
import { AGENDABLE_SERVICES, type ServiceId } from "@/types/api";
import runas from "@/data/runas.json";
import { ACOMPANANTES_RUNAS } from "@/lib/data/acompanantes-runas";
import { parseReadingPaymentOption } from "@/lib/data/services";
import { ACOMPANANTE_CUALQUIERA, leerAcompanante, leerRuna } from "@/lib/runas-pedido";
import { planesContent } from "@/data/planes-content";
import { pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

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
  const initialPaymentOption = parseReadingPaymentOption(Array.isArray(params.pago) ? params.pago[0] : params.pago) ?? undefined;

  const slug = leerAcompanante(params.acompanante, ACOMPANANTES_RUNAS);
  const acompanante = ACOMPANANTES_RUNAS.find((persona) => persona.slug === slug);
  // `?guia=<slug>` desde /planes: preselecciona a esa persona para cualquier lectura.
  const guia = planesContent.colaboradores.find((persona) => persona.slug === params.guia);
  const runaId = leerRuna(params.runa, runas);
  const runa = runas.find((item) => item.id === runaId);

  return (
    <DkToastProvider>
      <SiteHeader />
      <main className="bg-dk-crema pt-[92px] text-dk-cafe md:pt-[86px]">
        <AgendaHero />
        <BookingAgenda
          initialServiceId={initialServiceId}
          initialDate={initialDate}
          initialPaymentOption={initialPaymentOption}
          initialGuide={guia ? { slug: guia.slug, name: guia.name } : null}
          runeRequest={{
            guide: acompanante ? { slug: acompanante.slug, name: acompanante.nombre } : null,
            rune: runaId
              ? { id: runaId, label: runa ? `${runa.nombre} · ${runa.palabra}` : "La elige tu guía" }
              : null,
            guideSlugs: ACOMPANANTES_RUNAS.map((persona) => persona.slug).filter(
              (item) => item !== ACOMPANANTE_CUALQUIERA,
            ),
          }}
        />
      </main>
      <SiteFooter />
    </DkToastProvider>
  );
}
