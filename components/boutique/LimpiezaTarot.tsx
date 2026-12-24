"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type CSSProperties } from "react";
import { enlaceContacto } from "./AMedida";
import { BRAND_EMAIL } from "@/lib/brand";
import "./boutique.css";

type Props = {
  correo?: string;
  whatsapp?: string;
};

type Area = {
  id: "Hogar" | "Empresa" | "Personal";
  title: string;
  lead: string;
  bullets: readonly string[];
  video: string;
  poster: string;
  alt: string;
  /** Muestra cielo cálido con sol tras el cristal (cubre la vegetación verde del video). */
  ventana?: boolean;
};

const AREAS: Area[] = [
  {
    id: "Hogar",
    title: "Que vuelva a sentirse tuyo",
    lead: "Un hogar guarda lo que se vivió; limpiar para que vuelva a sentirse ligero y tuyo.",
    bullets: [
      "Armonizamos la energía del hogar",
      "Soltamos lo que ya pesa",
      "Recupera una sensación de calma",
    ],
    video: "/media/limpieza/hogar.mp4",
    poster: "/media/limpieza/hogar.jpg",
    alt: "Ambiente cálido para acompañar la limpieza del hogar",
    ventana: true,
  },
  {
    id: "Empresa",
    title: "Calma y foco en tu espacio",
    lead: "Oficinas, locales y equipos; un espacio claro ayuda a trabajar con calma y foco.",
    bullets: [
      "Para oficinas, locales y equipos",
      "Armonizamos el espacio de trabajo",
      "Acompañamos un nuevo comienzo",
    ],
    video: "/media/limpieza/empresa.mp4",
    poster: "/media/limpieza/empresa.jpg",
    alt: "Ambiente cálido para acompañar la limpieza de una empresa",
  },
  {
    id: "Personal",
    title: "Volver a empezar contigo",
    lead: "Cuando cargas más de lo tuyo, el cuerpo lo nota; volver a empezar contigo.",
    bullets: [
      "Acompañamiento para una limpieza personal",
      "Un momento para soltar cargas",
      "Una pauta sencilla para sostener la calma",
    ],
    video: "/media/limpieza/personal.mp4",
    poster: "/media/limpieza/personal.jpg",
    alt: "Velas y cuenco en una sala cálida con humo suave",
    ventana: true,
  },
];

const PROCESO = [
  { numero: "01", titulo: "Escuchamos", texto: "me cuentas qué necesitas soltar o armonizar." },
  { numero: "02", titulo: "Limpiamos", texto: "trabajamos el espacio o acompañamos la limpieza personal." },
  { numero: "03", titulo: "Cerramos", texto: "sales con calma y una pauta simple para sostenerlo." },
] as const;

/**
 * Un video MP4 por área. Se reproduce solo con la pestaña activa, la sección
 * a la vista y la página visible; con movimiento reducido muestra el póster
 * estático y si el video falla cae a la imagen del póster.
 */
function VideoLimpieza({ area, activo }: { area: Area; activo: boolean }) {
  const contenedor = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [enPantalla, setEnPantalla] = useState(false);
  const [paginaVisible, setPaginaVisible] = useState(true);
  // Hasta conocer la preferencia no se carga ni reproduce el video.
  const [movimientoReducido, setMovimientoReducido] = useState(true);
  const [videoFallido, setVideoFallido] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const actualizarMovimiento = () => setMovimientoReducido(media.matches);
    const actualizarPagina = () => setPaginaVisible(!document.hidden);
    actualizarMovimiento();
    actualizarPagina();
    media.addEventListener("change", actualizarMovimiento);
    document.addEventListener("visibilitychange", actualizarPagina);

    const observador =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(
            ([entrada]) => setEnPantalla(Boolean(entrada?.isIntersecting)),
            { threshold: 0.25 },
          );
    if (observador && contenedor.current) observador.observe(contenedor.current);

    return () => {
      observador?.disconnect();
      media.removeEventListener("change", actualizarMovimiento);
      document.removeEventListener("visibilitychange", actualizarPagina);
    };
  }, []);

  useEffect(() => {
    const elemento = video.current;
    if (!elemento) return;
    let cancelado = false;
    const deboReproducir =
      activo && enPantalla && paginaVisible && !movimientoReducido && !videoFallido;
    if (deboReproducir) {
      void elemento
        .play()
        .then(() => {
          if (cancelado) elemento.pause();
        })
        .catch(() => {
          // Sin autoplay permitido se conserva el póster del video.
        });
    } else {
      elemento.pause();
    }
    return () => {
      cancelado = true;
      elemento.pause();
    };
  }, [activo, enPantalla, paginaVisible, movimientoReducido, videoFallido]);

  const posterEstatico = (
    <img
      src={area.poster}
      alt={area.alt}
      width={1280}
      height={720}
      decoding="async"
    />
  );

  return (
    <div className="bq-limpieza-media" hidden={!activo} ref={contenedor}>
      {movimientoReducido || videoFallido ? (
        posterEstatico
      ) : (
        <video
          ref={video}
          src={area.video}
          poster={area.poster}
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
          onError={() => setVideoFallido(true)}
        />
      )}
      {area.ventana ? (
        <div
          className={`bq-limpieza-ventana bq-limpieza-ventana--${area.id.toLowerCase()}`}
          aria-hidden="true"
        >
          <img src="/images/ventana-sol.jpg" alt="" width={1280} height={720} decoding="async" />
        </div>
      ) : null}
    </div>
  );
}

export function LimpiezaEnergetica({ correo = BRAND_EMAIL, whatsapp }: Props) {
  const [active, setActive] = useState(0);
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const area = AREAS[active];
  const message = `Hola, quiero información sobre limpieza energética.\nÁrea: ${area.id}`;

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    let next = -1;
    if (event.key === "ArrowRight") next = (active + 1) % AREAS.length;
    else if (event.key === "ArrowLeft") next = (active + AREAS.length - 1) % AREAS.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = AREAS.length - 1;

    if (next < 0) return;
    event.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <section
      className="bq-limpieza"
      id="limpieza-energetica"
      aria-labelledby="limpieza-energetica-titulo"
    >
      <div className="bq-limpieza-layout">
        <div className="bq-limpieza-copy">
          <p className="bq-ceja">LIMPIEZA ENERGÉTICA</p>
          <h2 id="limpieza-energetica-titulo" className="font-serif">
            Suelta lo que <em>ya no es tuyo.</em>
          </h2>

          <div className="bq-necesito" role="tablist" aria-label="Elige el área de limpieza">
            {AREAS.map((item, index) => (
              <button
                key={item.id}
                ref={(node) => {
                  tabs.current[index] = node;
                }}
                type="button"
                role="tab"
                id={`limpieza-tab-${index}`}
                aria-controls="limpieza-panel"
                aria-selected={active === index}
                tabIndex={active === index ? 0 : -1}
                onClick={() => setActive(index)}
                onKeyDown={onKeyDown}
              >
                {item.id}
              </button>
            ))}
          </div>

          <div
            id="limpieza-panel"
            role="tabpanel"
            aria-labelledby={`limpieza-tab-${active}`}
          >
            <h3 className="bq-limpieza-titulo">{area.title}</h3>
            <p className="bq-limpieza-p">{area.lead}</p>
            <ul className="bq-limpieza-bullets">
              {area.bullets.map((bullet) => (
                <li key={bullet}>{bullet}</li>
              ))}
            </ul>
            <a
              className="bq-comprar"
              href={enlaceContacto(`Limpieza energética — ${area.id}`, message, correo, whatsapp)}
            >
              CONTÁCTAME
            </a>
          </div>

          <p className="bq-limpieza-aviso">
            Es un servicio de acompañamiento y no sustituye consejo médico, psicológico ni legal.
          </p>
        </div>

        <div className="bq-limpieza-imagen">
          {AREAS.map((item, index) => (
            <VideoLimpieza key={item.id} area={item} activo={index === active} />
          ))}
        </div>
      </div>

      <div className="bq-limpieza-proceso" aria-label="Así es el proceso">
        {PROCESO.map((paso) => (
          <article key={paso.numero}>
            <span>{paso.numero}</span>
            <h3>{paso.titulo}</h3>
            <p>{paso.texto}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

type CartaTirada = {
  numero: number;
  invertida: boolean;
};

const CARTAS = [
  ["El Loco", "inicio, salto de fe"],
  ["El Mago", "voluntad, recursos"],
  ["La Sacerdotisa", "intuición, silencio"],
  ["La Emperatriz", "abundancia, cuidado"],
  ["El Emperador", "estructura, límites"],
  ["El Hierofante", "tradición, guía"],
  ["Los Enamorados", "elección, unión"],
  ["El Carro", "avance, dirección"],
  ["La Fuerza", "paciencia, coraje suave"],
  ["El Ermitaño", "introspección, luz propia"],
  ["La Rueda de la Fortuna", "ciclos, cambio"],
  ["La Justicia", "verdad, equilibrio"],
  ["El Colgado", "pausa, otra mirada"],
  ["La Muerte", "cierre, transformación"],
  ["La Templanza", "armonía, medida"],
  ["El Diablo", "apego, ataduras"],
  ["La Torre", "ruptura, revelación"],
  ["La Estrella", "esperanza, sanación"],
  ["La Luna", "sueños, ilusión"],
  ["El Sol", "alegría, claridad"],
  ["El Juicio", "llamado, renacer"],
  ["El Mundo", "plenitud, fin de ciclo"],
] as const;

const NUMEROS_ROMANOS = [
  "0",
  "I",
  "II",
  "III",
  "IV",
  "V",
  "VI",
  "VII",
  "VIII",
  "IX",
  "X",
  "XI",
  "XII",
  "XIII",
  "XIV",
  "XV",
  "XVI",
  "XVII",
  "XVIII",
  "XIX",
  "XX",
  "XXI",
] as const;

const POSICIONES = ["Lo que traes", "Lo que pide atención", "Lo que viene"] as const;

function nuevaBaraja(): CartaTirada[] {
  const numeros = Array.from({ length: CARTAS.length }, (_, numero) => numero);
  const azar = new Uint32Array(CARTAS.length * 2);

  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    crypto.getRandomValues(azar);
  } else {
    for (let i = 0; i < azar.length; i += 1) {
      azar[i] = Math.floor(Math.random() * 0x1_0000_0000);
    }
  }

  for (let i = numeros.length - 1; i > 0; i -= 1) {
    const indice = azar[i] % (i + 1);
    [numeros[i], numeros[indice]] = [numeros[indice], numeros[i]];
  }

  return numeros.map((numero, indice) => ({
    numero,
    invertida: azar[CARTAS.length + indice] % 4 === 0,
  }));
}

/** Tirada de tres cartas local; el enlace final conserva el formato del previo. */
export function LecturaTarot() {
  const [baraja, setBaraja] = useState<CartaTirada[]>([]);
  const [seleccionadas, setSeleccionadas] = useState<number[]>([]);
  const [mezclando, setMezclando] = useState(false);
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tiradaCompleta = seleccionadas.length === 3;
  const cartasElegidas = seleccionadas
    .map((indice) => baraja[indice])
    .filter((carta): carta is CartaTirada => Boolean(carta));
  const codigoCartas = cartasElegidas
    .map((carta) => `${carta.numero}${carta.invertida ? "i" : ""}`)
    .join("-");
  const agendaHref = `/agenda?servicio=tarot&cartas=${encodeURIComponent(codigoCartas)}`;

  useEffect(
    () => () => {
      if (temporizador.current) clearTimeout(temporizador.current);
    },
    [],
  );

  const barajar = () => {
    if (temporizador.current) clearTimeout(temporizador.current);
    setSeleccionadas([]);

    const cartasNuevas = nuevaBaraja();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setBaraja(cartasNuevas);
      setMezclando(false);
      return;
    }

    setMezclando(true);
    temporizador.current = setTimeout(() => {
      setBaraja(cartasNuevas);
      setMezclando(false);
      temporizador.current = null;
    }, 900);
  };

  const elegirCarta = (indice: number) => {
    setSeleccionadas((actuales) =>
      actuales.length >= 3 || actuales.includes(indice) ? actuales : [...actuales, indice],
    );
  };

  return (
    <section className="bq-tarot" id="lectura-tarot" aria-labelledby="lectura-tarot-titulo">
      <p className="bq-ceja">LECTURA DE TAROT</p>
      <h2 id="lectura-tarot-titulo" className="font-serif">
        Toma tu tirada. <em>Cada una es distinta.</em>
      </h2>

      {baraja.length === 0 ? (
        <>
          <p className="bq-sub">Respira, piensa en lo que quieres saber y baraja.</p>
          <button
            type="button"
            className="bq-comprar bq-t-btn"
            onClick={barajar}
            disabled={mezclando}
            aria-busy={mezclando}
          >
            Barajar las cartas
          </button>
        </>
      ) : (
        <>
          <p className="bq-sub" aria-live="polite">
            {tiradaCompleta
              ? "Tu tirada está lista."
              : `Elige ${3 - seleccionadas.length} carta${seleccionadas.length === 2 ? "" : "s"} que te llam${seleccionadas.length === 2 ? "e" : "en"}.`}
          </p>
          <div
            className={`bq-abanico${mezclando ? " bq-baraja" : ""}`}
            role="group"
            aria-label="Cartas boca abajo"
          >
            {baraja.map((carta, indice) => {
              const ordenElegida = seleccionadas.indexOf(indice);
              return (
                <button
                  key={`${carta.numero}-${indice}`}
                  type="button"
                  disabled={tiradaCompleta && ordenElegida < 0}
                  onClick={() => elegirCarta(indice)}
                  aria-label={`Carta ${indice + 1}`}
                  aria-pressed={ordenElegida >= 0}
                  className={`bq-dorso${ordenElegida >= 0 ? " bq-dorso-elegido" : ""}`}
                  style={
                    {
                      "--a": `${(indice - 10.5) * 4.1}deg`,
                      "--i": indice,
                    } as CSSProperties
                  }
                >
                  {ordenElegida >= 0 ? <span>{ordenElegida + 1}</span> : null}
                </button>
              );
            })}
          </div>
        </>
      )}

      {tiradaCompleta ? (
        <div className="bq-tirada" aria-live="polite">
          <ul>
            {cartasElegidas.map((carta, indice) => (
              <li key={`${carta.numero}-${indice}`}>
                <p className="bq-lugar-t">{POSICIONES[indice]}</p>
                <div className="bq-carta">
                  <div
                    className="bq-frente-t"
                    style={{ "--d": `${indice * 0.55}s` } as CSSProperties}
                  >
                    <div
                      className={`bq-cara${carta.invertida ? " bq-al" : ""}`}
                      style={{ "--h": `${carta.numero * 16 + 18}deg` } as CSSProperties}
                    >
                      <span>{NUMEROS_ROMANOS[carta.numero]}</span>
                      <i aria-hidden="true" />
                      <b className="font-serif">{CARTAS[carta.numero][0]}</b>
                    </div>
                  </div>
                </div>
                <p className="bq-clave">
                  {CARTAS[carta.numero][1]}
                  {carta.invertida ? " · invertida" : ""}
                </p>
              </li>
            ))}
          </ul>
          <p className="bq-t-nota">
            Esto es solo el primer destello. La lectura completa se hace contigo, en una sesión.
          </p>
          <a className="bq-comprar bq-t-btn" href={agendaHref}>
            Agendar mi lectura de tarot
          </a>
          <button type="button" onClick={barajar} className="bq-enlace">
            Volver a barajar
          </button>
        </div>
      ) : baraja.length > 0 ? (
        <button type="button" onClick={barajar} className="bq-enlace" disabled={mezclando}>
          Volver a barajar
        </button>
      ) : null}
    </section>
  );
}
