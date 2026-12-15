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

type PersonaLimpieza = "mujer" | "hombre";

type FiguraAsset = {
  nombre: string;
  alt: string;
  png: string | null;
  webm: string | null;
};

/**
 * Rutas previstas para PNG y WebM. Si todavía no existen, onError mantiene
 * el placeholder neutro; el WebM solo se reproduce si también está disponible
 * el PNG de respaldo del mismo personaje.
 */
const FIGURAS_LIMPIEZA: Record<PersonaLimpieza, FiguraAsset> = {
  mujer: {
    nombre: "Mujer que limpia",
    alt: "Mujer de cabello largo, vestido blanco de mangas de campana, collar con dije y descalza, realizando la limpieza energética.",
    png: "/media/limpieza/mujer.png",
    webm: "/media/limpieza/mujer.webm",
  },
  hombre: {
    nombre: "Hombre que recibe",
    alt: "Hombre sencillo que recibe la limpieza energética personal.",
    png: "/media/limpieza/hombre.png",
    webm: "/media/limpieza/hombre.webm",
  },
};

function detectarWebMConAlfa(): boolean {
  if (typeof navigator === "undefined" || typeof document === "undefined") return false;

  const userAgent = navigator.userAgent;
  const navegadorChromium = /Chrome|Chromium|Edg|OPR|SamsungBrowser/i.test(userAgent);
  const dispositivoAppleMovil = /iPad|iPhone|iPod/i.test(userAgent)
    || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (!navegadorChromium || dispositivoAppleMovil) return false;

  return document.createElement("video").canPlayType('video/webm; codecs="vp9"') !== "";
}

/** Figura real opcional: PNG transparente y, si existe, WebM VP9 alfa con PNG de respaldo. */
function FiguraLimpieza({
  persona,
  webmConAlfa,
  movimientoReducido,
}: {
  persona: PersonaLimpieza;
  webmConAlfa: boolean;
  movimientoReducido: boolean;
}) {
  const asset = FIGURAS_LIMPIEZA[persona];
  const [imagenFallida, setImagenFallida] = useState(false);
  const [imagenLista, setImagenLista] = useState(false);
  const [videoFallido, setVideoFallido] = useState(false);
  const [videoListo, setVideoListo] = useState(false);
  const hayImagen = Boolean(asset.png) && !imagenFallida;
  const puedeReproducir = Boolean(asset.webm && asset.png && webmConAlfa)
    && !movimientoReducido
    && !videoFallido;
  const mostrarVideo = puedeReproducir && videoListo;
  const mostrarImagen = hayImagen && imagenLista && !mostrarVideo;
  const mostrarPlaceholder = !mostrarImagen && !mostrarVideo;

  return (
    <div className={`bq-l-figura bq-l-figura--${persona}`}>
      {hayImagen && (
        <div className={`bq-l-figura-media${puedeReproducir ? "" : " bq-l-figura-media--foto"}`}>
          <img
            className={`bq-l-figura-img${mostrarVideo ? " bq-l-figura-img--oculta" : ""}`}
            src={asset.png ?? undefined}
            alt={asset.alt}
            loading="eager"
            decoding="async"
            onLoad={() => setImagenLista(true)}
            onError={() => setImagenFallida(true)}
          />
          {puedeReproducir && (
            <video
              className={`bq-l-figura-video${mostrarVideo ? " bq-l-figura-video--lista" : ""}`}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              aria-hidden="true"
              tabIndex={-1}
              onCanPlay={() => setVideoListo(true)}
              onError={() => {
                setVideoFallido(true);
                setVideoListo(false);
              }}
            >
              <source src={asset.webm ?? undefined} type='video/webm; codecs="vp9"' />
            </video>
          )}
        </div>
      )}
      {mostrarPlaceholder && (
        <div className="bq-l-figura-placeholder" aria-label={`${asset.nombre}. Material real pendiente.`}>
          <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
            <rect x="6" y="8" width="36" height="32" rx="5" />
            <circle cx="17" cy="19" r="3" />
            <path d="m10 35 10-10 6 6 5-5 7 9" />
          </svg>
          <span>{asset.nombre}</span>
          <small>Material real pendiente</small>
        </div>
      )}
    </div>
  );
}

/** Selector y contacto de Limpieza Energética; no inicia reservas ni llamadas de backend. */
export function LimpiezaEnergetica({ correo = "hola@dharmakadabra.mx", whatsapp }: Props) {
  const [seleccion, setSeleccion] = useState(LIMPIEZAS[0]);
  const [videoFallido, setVideoFallido] = useState(false);
  const [autoplayActivo, setAutoplayActivo] = useState(false);
  const [prefiereMovimientoReducido, setPrefiereMovimientoReducido] = useState(false);
  const [webmConAlfa, setWebmConAlfa] = useState(false);
  const [cambiaEscena, setCambiaEscena] = useState(false);
  const seccionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const cambioRef = useRef<ReturnType<typeof setTimeout> | null>(null);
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

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sincronizarPreferencia = () => setPrefiereMovimientoReducido(media.matches);
    sincronizarPreferencia();
    setWebmConAlfa(detectarWebMConAlfa());

    if (typeof media.addEventListener === "function") {
      media.addEventListener("change", sincronizarPreferencia);
      return () => media.removeEventListener("change", sincronizarPreferencia);
    }

    media.addListener(sincronizarPreferencia);
    return () => media.removeListener(sincronizarPreferencia);
  }, []);

  useEffect(() => {
    return () => {
      if (cambioRef.current) clearTimeout(cambioRef.current);
    };
  }, []);

  useEffect(() => {
    const seccion = seccionRef.current;
    if (!seccion) return;
    if (prefiereMovimientoReducido) {
      seccion.style.setProperty("--bq-limpieza-parallax", "0px");
      return;
    }

    let solicitud = 0;
    const actualizarParallax = () => {
      solicitud = 0;
      const rect = seccion.getBoundingClientRect();
      const desplazamiento = ((window.innerHeight / 2) - (rect.top + rect.height / 2)) * 0.012;
      const limitado = Math.max(-8, Math.min(8, desplazamiento));
      seccion.style.setProperty("--bq-limpieza-parallax", `${limitado.toFixed(1)}px`);
    };
    const programarActualizacion = () => {
      if (!solicitud) solicitud = window.requestAnimationFrame(actualizarParallax);
    };

    programarActualizacion();
    window.addEventListener("scroll", programarActualizacion, { passive: true });
    window.addEventListener("resize", programarActualizacion);
    return () => {
      if (solicitud) window.cancelAnimationFrame(solicitud);
      window.removeEventListener("scroll", programarActualizacion);
      window.removeEventListener("resize", programarActualizacion);
      seccion.style.removeProperty("--bq-limpieza-parallax");
    };
  }, [prefiereMovimientoReducido]);

  const seleccionar = (opcion: LimpiezaOpcion) => {
    if (cambioRef.current) {
      clearTimeout(cambioRef.current);
      cambioRef.current = null;
    }
    if (opcion.id === seleccion.id) {
      setCambiaEscena(false);
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setSeleccion(opcion);
      setCambiaEscena(false);
      cambioRef.current = null;
      return;
    }

    setCambiaEscena(true);
    cambioRef.current = setTimeout(() => {
      setSeleccion(opcion);
      setCambiaEscena(false);
      cambioRef.current = null;
    }, 220);
  };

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
      <div className="bq-limpieza-fila">
        <div className={`bq-limpieza-texto${cambiaEscena ? " bq-l-sale" : " bq-l-entra"}`}>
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
                onClick={() => seleccionar(opcion)}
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
        <div
          className={`bq-l-figuras bq-l-figuras--${seleccion.id.toLowerCase()}${cambiaEscena ? " bq-l-sale" : " bq-l-entra"}`}
          role="group"
          aria-label={seleccion.id === "Personal"
            ? "Mujer que realiza la limpieza y hombre que la recibe"
            : "Mujer que realiza la limpieza energética"}
        >
          <FiguraLimpieza
            persona="mujer"
            webmConAlfa={webmConAlfa}
            movimientoReducido={prefiereMovimientoReducido}
          />
          {seleccion.id === "Personal" && (
            <FiguraLimpieza
              persona="hombre"
              webmConAlfa={webmConAlfa}
              movimientoReducido={prefiereMovimientoReducido}
            />
          )}
        </div>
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
