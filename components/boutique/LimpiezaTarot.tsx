"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { enlaceContacto } from "./AMedida";
import { crearEscena, type Espacio } from "./escena3d";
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
  const [escenaFallida, setEscenaFallida] = useState(false);
  const [escenaLista, setEscenaLista] = useState(false);
  const [cambiaEscena, setCambiaEscena] = useState(false);
  const seccionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const lienzoRef = useRef<HTMLCanvasElement>(null);
  const escenaActualRef = useRef({ espacio: "Casa" as Espacio, yaw: -0.42, velocidad: 0 });
  const cambioRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dibujarQuietoRef = useRef<() => void>(() => {});
  escenaActualRef.current.espacio = seleccion.id;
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
    return () => {
      if (cambioRef.current) clearTimeout(cambioRef.current);
    };
  }, []);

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

  useEffect(() => {
    const canvas = lienzoRef.current;
    if (!canvas || escenaFallida) return;

    const movimientoReducido = window.matchMedia("(prefers-reduced-motion: reduce)");
    let escena: ReturnType<typeof crearEscena> = null;
    let solicitud = 0;
    let visible = false;
    let desmontado = false;
    let arrastre: number | null = null;

    const detenerAnimacion = () => {
      if (solicitud) cancelAnimationFrame(solicitud);
      solicitud = 0;
    };
    const fallarEscena = () => {
      detenerAnimacion();
      try {
        escena?.libera();
      } catch {
        // Un contexto WebGL perdido puede no admitir limpieza adicional.
      }
      escena = null;
      if (!desmontado) {
        setEscenaLista(false);
        setEscenaFallida(true);
      }
    };
    const dibujarQuieto = () => {
      if (!visible || !escena || desmontado || !movimientoReducido.matches) return;
      const actual = escenaActualRef.current;
      try {
        escena.dibuja(actual.espacio, 0, Math.max(-0.9, Math.min(0.2, actual.yaw)), true);
      } catch {
        fallarEscena();
      }
    };
    const animar = (tiempo: number) => {
      solicitud = 0;
      if (!visible || !escena || desmontado || movimientoReducido.matches) return;
      const actual = escenaActualRef.current;
      if (arrastre === null) {
        actual.yaw += actual.velocidad;
        actual.velocidad *= 0.92;
      }
      const yaw = Math.max(-0.9, Math.min(0.2, actual.yaw))
        + (arrastre === null ? Math.sin(tiempo / 3200) * 0.06 : 0);
      try {
        escena.dibuja(actual.espacio, tiempo / 1000, yaw, false);
        solicitud = requestAnimationFrame(animar);
      } catch {
        fallarEscena();
      }
    };
    const iniciarAnimacion = () => {
      detenerAnimacion();
      if (visible && escena && !desmontado && !movimientoReducido.matches) {
        solicitud = requestAnimationFrame(animar);
      }
    };
    const iniciarEscena = () => {
      if (!visible || escena || desmontado) return;
      try {
        escena = crearEscena(canvas);
        if (!escena) {
          fallarEscena();
          return;
        }
        setEscenaLista(true);
        if (movimientoReducido.matches) dibujarQuieto();
        else iniciarAnimacion();
      } catch {
        fallarEscena();
      }
    };
    const observarVisibilidad = (entradas: IntersectionObserverEntry[]) => {
      visible = Boolean(entradas[0]?.isIntersecting);
      if (!visible) {
        arrastre = null;
        detenerAnimacion();
        return;
      }
      if (!escena) iniciarEscena();
      else if (movimientoReducido.matches) dibujarQuieto();
      else iniciarAnimacion();
    };
    const cambiarMovimiento = () => {
      arrastre = null;
      escenaActualRef.current.velocidad = 0;
      if (movimientoReducido.matches) {
        detenerAnimacion();
        dibujarQuieto();
      } else {
        iniciarAnimacion();
      }
    };
    const iniciarArrastre = (evento: PointerEvent) => {
      if (movimientoReducido.matches || !escena) return;
      arrastre = evento.clientX;
      escenaActualRef.current.velocidad = 0;
      try {
        canvas.setPointerCapture(evento.pointerId);
      } catch {
        // El arrastre sigue siendo opcional si el navegador no captura el puntero.
      }
    };
    const moverEscena = (evento: PointerEvent) => {
      if (arrastre === null || movimientoReducido.matches) return;
      const desplazamiento = (evento.clientX - arrastre) * 0.006;
      arrastre = evento.clientX;
      escenaActualRef.current.yaw += desplazamiento;
      escenaActualRef.current.velocidad = desplazamiento;
    };
    const terminarArrastre = () => {
      arrastre = null;
    };
    const perderContexto = (evento: Event) => {
      evento.preventDefault();
      fallarEscena();
    };

    dibujarQuietoRef.current = dibujarQuieto;
    canvas.addEventListener("pointerdown", iniciarArrastre);
    canvas.addEventListener("pointermove", moverEscena);
    canvas.addEventListener("pointerup", terminarArrastre);
    canvas.addEventListener("pointercancel", terminarArrastre);
    canvas.addEventListener("webglcontextlost", perderContexto);
    movimientoReducido.addEventListener("change", cambiarMovimiento);

    const observador = typeof IntersectionObserver === "undefined"
      ? null
      : new IntersectionObserver(observarVisibilidad, { rootMargin: "200px" });
    if (observador) {
      observador.observe(canvas);
    } else {
      visible = true;
      iniciarEscena();
    }

    const redibujarAlCambiarTamano = () => dibujarQuieto();
    const observadorTamano = typeof ResizeObserver === "undefined"
      ? null
      : new ResizeObserver(redibujarAlCambiarTamano);
    observadorTamano?.observe(canvas);
    window.addEventListener("resize", redibujarAlCambiarTamano);

    return () => {
      desmontado = true;
      detenerAnimacion();
      observador?.disconnect();
      observadorTamano?.disconnect();
      window.removeEventListener("resize", redibujarAlCambiarTamano);
      movimientoReducido.removeEventListener("change", cambiarMovimiento);
      canvas.removeEventListener("pointerdown", iniciarArrastre);
      canvas.removeEventListener("pointermove", moverEscena);
      canvas.removeEventListener("pointerup", terminarArrastre);
      canvas.removeEventListener("pointercancel", terminarArrastre);
      canvas.removeEventListener("webglcontextlost", perderContexto);
      dibujarQuietoRef.current = () => {};
      try {
        escena?.libera();
      } catch {
        // No bloquear el desmontaje si el contexto ya se perdió.
      }
    };
  }, [escenaFallida]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      dibujarQuietoRef.current();
    }
  }, [seleccion.id]);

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
      <div className={`bq-limpieza-fila${escenaFallida ? " bq-limpieza-fila--fallback" : ""}`}>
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
        {!escenaFallida && (
          <div className={`bq-l-escena${cambiaEscena ? " bq-l-sale" : " bq-l-entra"}`}>
            <canvas
              ref={lienzoRef}
              role="img"
              aria-label={`Escena 3D de ${seleccion.id.toLowerCase()}: una mujer descalza con vestido blanco limpia con copal${seleccion.id === "Personal" ? "; un hombre recibe la limpieza" : ""}.`}
            />
            {escenaLista && (
              <span className="bq-360" aria-hidden="true">
                ↻ Arrastra para girar la escena
              </span>
            )}
          </div>
        )}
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
