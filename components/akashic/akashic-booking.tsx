import Link from "next/link";
import { akashicAgendaHref, akashicContent } from "@/data/akashic-content";
import { AkashicBookingCTA } from "./akashic-booking-cta";
import { Escena, Reveal } from "./akashic-motion";
import { Flecha, Polvo } from "./akashic-shared";

const { booking } = akashicContent;

/** Cierre: la agenda con el servicio elegido, o el diálogo de reserva aquí mismo. */
export function AkashicBooking() {
  return (
    <Escena id="reservar" className="ak-sec ak-cta">
      <Polvo n={12} />
      <div className="ak-cont">
        <Reveal>
          <h2 className="ak-serif ak-h2">
            {booking.titleLead} <em>{booking.titleAccent}</em>
          </h2>
        </Reveal>
        <Reveal retardo={100}>
          <p className="ak-cta-p">{booking.text}</p>
          <p className="ak-pago ak-pago-cta">{booking.paymentNote}</p>
        </Reveal>
        <Reveal retardo={200}>
          <div className="ak-acc">
            <Link className="ak-btn ak-btn-oscuro" href={akashicAgendaHref}>
              {booking.cta} <Flecha />
            </Link>
            <AkashicBookingCTA className="ak-btn ak-btn-linea">{booking.modalCta}</AkashicBookingCTA>
          </div>
        </Reveal>
      </div>
    </Escena>
  );
}
