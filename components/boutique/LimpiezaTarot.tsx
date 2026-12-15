"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { enlaceContacto } from "./AMedida";
import "./boutique.css";

type Props = {
  correo?: string;
  whatsapp?: string;
};

type LimpiezaOpcion = {
  id: "Casa" | "Negocio" | "Personal";
  texto: string;
};

const LIMPIEZAS: LimpiezaOpcion[] = [
  {
    id: "Casa",
    texto: "Un hogar guarda lo que se vivió en él. Lo despejamos para que vuelva a sentirse ligero y tuyo.",
  },
  {
    id: "Negocio",
    texto: "Un negocio también tiene energía. La limpiamos para que el lugar reciba con claridad a quien llega.",
  },
  {
    id: "Personal",
    texto: "Cuando cargas más de lo tuyo, el cuerpo lo nota. Una limpieza personal es volver a empezar contigo.",
  },
];

/** Selector y contacto de Limpieza Energética; no inicia reservas ni llamadas de backend. */
export function LimpiezaEnergetica({ correo = "hola@dharmakadabra.mx", whatsapp }: Props) {
  const [seleccion, setSeleccion] = useState(LIMPIEZAS[0]);
  const [videoFallido, setVideoFallido] = useState(false);
  const [autoplayActivo, setAutoplayActivo] = useState(false);
  const seccionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const mensaje = `Hola, quiero una limpieza energética.\nPara: ${seleccion.id}`;

  useEffect(() => {
    const seccion = seccionRef.current;
    const video = videoRef.current;
    if (!seccion || !video || videoFallido || typeof IntersectionObserver === "undefined") return;

    const movimientoReducido = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let desmontado = false;
    const sincronizarReproduccion = () => {
      const reproducir = visible && !movimientoReducido.matches;
      setAutoplayActivo(reproducir);
      if (!reproducir) {
        video.pause();
        return;
      }

      void video.play().catch(() => {
        if (!desmontado) setAutoplayActivo(false);
      });
    };
    const observador = new IntersectionObserver(([entrada]) => {
      visible = Boolean(entrada?.isIntersecting);
      sincronizarReproduccion();
    }, { threshold: 0.25 });

    observador.observe(seccion);
    movimientoReducido.addEventListener("change", sincronizarReproduccion);
    return () => {
      desmontado = true;
      observador.disconnect();
      movimientoReducido.removeEventListener("change", sincronizarReproduccion);
      video.pause();
    };
  }, [videoFallido]);

  return (
    <section
      ref={seccionRef}
      className="bq-limpieza"
      id="limpieza-energetica"
      aria-labelledby="limpieza-energetica-titulo"
    >
      <div className="bq-limpieza-foto" aria-hidden="true" />
      {videoFallido ? null : (
        <video
          ref={videoRef}
          className="bq-limpieza-video"
          autoPlay={autoplayActivo}
          muted
          loop
          playsInline
          preload="metadata"
          poster="/videos/limpieza-poster.jpg"
          aria-hidden="true"
          onError={() => {
            setVideoFallido(true);
            setAutoplayActivo(false);
          }}
        >
          <source src="/media/limpieza-energetica.mp4" type="video/mp4" />
        </video>
      )}
      <div className="bq-limpieza-vela" aria-hidden="true" />
      <div className="bq-limpieza-texto">
        <p className="bq-ceja">LIMPIEZA ENERGÉTICA</p>
        <h2 id="limpieza-energetica-titulo" className="font-serif">
          Suelta lo que <em>ya no es tuyo.</em>
        </h2>
        <div className="bq-necesito" role="group" aria-label="¿Qué quieres limpiar?">
          {LIMPIEZAS.map((opcion) => (
            <button
              key={opcion.id}
              type="button"
              aria-pressed={seleccion.id === opcion.id}
              onClick={() => setSeleccion(opcion)}
            >
              {opcion.id}
            </button>
          ))}
        </div>
        <p className="bq-limpieza-p" aria-live="polite">
          {seleccion.texto}
        </p>
        <a
          className="bq-comprar"
          href={enlaceContacto("Limpieza energética", mensaje, correo, whatsapp)}
        >
          Contáctame
        </a>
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
