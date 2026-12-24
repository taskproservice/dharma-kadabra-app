/**
 * Encabezado de la Agenda: título, aviso de costo y equipo.
 * Es deliberadamente bajo para que el paso 1 asome en la primera pantalla.
 */

import Image from "next/image";
import { GUIDE_PORTRAITS, portraitStyle } from "@/components/dk/agenda/guide-portraits";

export function AgendaHero() {
  return (
    // Panel alineado con la cabecera flotante; empieza debajo para no tapar rostros.
    <section className="mx-3 grid overflow-hidden rounded-[26px] bg-dk-cafe text-dk-crema md:min-h-[400px] md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:min-h-[440px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <div className="flex flex-col justify-center px-5 py-7 md:pl-[calc(max(clamp(20px,6vw,104px),(100vw-1240px)/2)-12px)] md:py-10 md:pr-8">
        <h1 className="font-serif text-[clamp(2.6rem,6vw,5.25rem)] font-normal leading-[1.04] tracking-tight">
          Aparta tu <em className="italic text-dk-oro">sesión.</em>
        </h1>
        <p className="mt-5 max-w-[46ch] text-[15px] leading-[1.7] text-dk-crema/85 lg:text-base">
          Un espacio de escucha y claridad, presencial en el estudio o por videollamada según lo que
          necesites. Elige servicio, guía y horario en un mismo lugar.
        </p>
        <p className="mt-5 max-w-[46ch] border-t border-dk-oro/35 pt-5 text-[14px] leading-[1.65] text-dk-crema">
          Apartar tu espacio no tiene costo ahora: elige anticipo del 30% o pago total por adelantado con 15% de descuento. El pago se confirma contigo después.
        </p>
      </div>

      <ul aria-label="Equipo de Dharma Kadabra" className="grid h-[176px] grid-cols-3 gap-[3px] md:h-auto md:grid-cols-[1.35fr_1fr_1fr]">
        {GUIDE_PORTRAITS.map((guide, index) => (
          <li key={guide.name} className="relative overflow-hidden">
            <Image
              src={guide.src}
              alt=""
              fill
              priority={index === 0}
              // Se recorta por altura y con acercamiento: pide más ancho que la caja.
              sizes="(min-width: 768px) 760px, 320px"
              className="object-cover"
              style={portraitStyle(guide.focus, guide.heroZoom)}
            />
            <div className="absolute inset-x-0 bottom-0 bg-[linear-gradient(0deg,rgba(28,20,17,.94)_20%,rgba(28,20,17,.72)_60%,transparent)] px-2.5 pb-3 pt-12 lg:px-5 lg:pb-5 lg:pt-16">
              <p className="font-serif text-[14px] leading-tight lg:text-[19px]">{guide.name}</p>
              <p className="mt-1.5 hidden text-[13px] leading-snug text-dk-crema/85 lg:block">{guide.specialty}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
