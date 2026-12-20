import { type OpenCalendar } from "./shared";
export function Cierre({ openCalendar }: { openCalendar: OpenCalendar }) {
  return (
    <section className="s fin" id="reservar">
      <div className="mn" />
      <p className="k" style={{ justifyContent: "center" }}>
        Tu primer paso empieza aquí
      </p>
      <h2>
        Que este 2027 empiece <em>escuchándote.</em>
      </h2>
      <div className="cta">
        <a className="btn b1" href="/agenda" onClick={openCalendar}>
          Reservar mi lectura →
        </a>
        <a className="btn b2" href="/tienda">
          Visitar la tienda
        </a>
      </div>
      <small>60 MIN · $1,600 MXN · RESERVA CON ANTICIPO DEL 20 %</small>
    </section>
  );
}
