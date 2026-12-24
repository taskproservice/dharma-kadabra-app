"use client";
import { useState } from "react";
import { Globo } from "./globo";
import { Orb, Reveal, type OpenCalendar, type Vars } from "./shared";
const services = [
  {
    title: "Canalización uno a uno",
    body: "Una sesión íntima, en línea o presencial, con Registros Akáshicos o Runas: 77 minutos para escuchar tus respuestas.",
    href: "/agenda",
    label: "Reservar con Paola",
  },
  {
    title: "Limpieza energética para empresas",
    body: "Oficinas, locales y equipos de trabajo: armonizamos el espacio para que se sienta ligero, claro y en equilibrio.",
    href: "mailto:hola@dharmakadabra.mx?subject=Limpieza%20energ%C3%A9tica%20para%20mi%20empresa",
    label: "Solicitar para mi empresa",
  },
  {
    title: "Paola viaja contigo",
    body: "Sesiones, canalizaciones y limpiezas en la ciudad o el país donde estés. Cuéntanos dónde y armamos la fecha.",
    href: "mailto:hola@dharmakadabra.mx?subject=Quiero%20proponer%20una%20visita",
    label: "Proponer una visita",
  },
];
export function Mundo({ openCalendar }: { openCalendar: OpenCalendar }) {
  const [active, setActive] = useState(0);
  return (
    <section className="s dk mundo" id="mundo">
      <Orb diameter="58px" color="#E3B23C" right="5%" top="8%" />
      <div className="wrap two">
        <Reveal>
          <p className="k">Dónde y cómo</p>
          <h2>
            Paola va <em>donde la necesites.</em>
          </h2>
          <p className="lead">
            Canalizaciones uno a uno, limpieza energética para empresas y
            visitas en cualquier lugar del mundo.
          </p>
          <ul className="svc">
            {services.map((s, i) => (
              <li className={active === i ? "on" : ""} key={s.title}>
                <b>{String(i + 1).padStart(2, "0")}</b>
                <div>
                  <h3>
                    <button
                      className="svc-trigger"
                      onClick={() => setActive(i)}
                      aria-expanded={active === i}
                      aria-controls={`servicio-paola-${i}`}
                    >
                      {s.title}
                    </button>
                  </h3>
                  <div
                    className="mo"
                    id={`servicio-paola-${i}`}
                    inert={active !== i}
                  >
                    <div>
                      <p>{s.body}</p>
                      <a
                        className={`btn ${i === 0 ? "b1" : "b2"}`}
                        href={s.href}
                        onClick={i === 0 ? openCalendar : undefined}
                      >
                        {s.label}
                      </a>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal className="globe" style={{ "--rd": ".15s" } as Vars}>
          <Globo service={active} />
          <span className="from">DESDE TIJUANA · PARA EL MUNDO</span>
        </Reveal>
      </div>
    </section>
  );
}
