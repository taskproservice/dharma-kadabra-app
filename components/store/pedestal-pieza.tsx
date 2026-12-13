"use client";

/**
 * Pedestal de la pieza destacada · Dharma Kadabra 2027
 *
 * Fase 3 del documento: **un solo** pedestal, solo para la pieza destacada.
 * El documento pide evitar librerías 3D si el efecto se resuelve sin ellas y
 * exige medir antes de expandir: aquí el 3D es CSS (`perspective` +
 * `rotateY`), sin WebGL, sin texturas y sin descargar nada extra.
 *
 * Reglas que cumple:
 *  · Rotación contenida: oscila ±9° (el documento pide 8–15°), nunca da
 *    vueltas completas ni marea.
 *  · Drag limitado a ±16°, con puntero o con las flechas del teclado.
 *  · Control explícito «Girar pieza» / «Detener giro» y «Ver de frente».
 *  · Se detiene al salir del viewport y con `prefers-reduced-motion`.
 *  · El texto nunca vive dentro del canvas/stage: el nombre y el precio están
 *    en HTML normal.
 */

import { useCallback, useEffect, useRef, useState } from "react";

const LIMITE = 16;
const AMPLITUD_AUTO = 9;

export function PedestalPieza({
  src,
  nombre,
  descripcion,
}: {
  src?: string;
  nombre: string;
  descripcion?: string;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ x: number; base: number } | null>(null);
  const [auto, setAuto] = useState(true);
  const [reducido, setReducido] = useState(false);
  const [enVista, setEnVista] = useState(true);
  const [angulo, setAngulo] = useState(0);

  const aplicar = useCallback((grados: number) => {
    const acotado = Math.max(-LIMITE, Math.min(LIMITE, grados));
    setAngulo(acotado);
    stageRef.current?.style.setProperty("--giro", `${acotado.toFixed(2)}deg`);
  }, []);

  useEffect(() => {
    const consulta = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducido(consulta.matches);
    const alCambiar = (evento: MediaQueryListEvent) => setReducido(evento.matches);
    consulta.addEventListener("change", alCambiar);
    return () => consulta.removeEventListener("change", alCambiar);
  }, []);

  // Fuera del viewport no se anima: el pedestal no gasta CPU escondido.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const observador = new IntersectionObserver(
      ([entrada]) => setEnVista(entrada.isIntersecting),
      { threshold: 0.2 },
    );
    observador.observe(stage);
    return () => observador.disconnect();
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    if (!auto || reducido || !enVista) {
      stage.style.setProperty("--giro", `${angulo.toFixed(2)}deg`);
      return;
    }

    let frame = 0;
    const inicio = performance.now();
    const paso = (t: number) => {
      const oscilacion = Math.sin((t - inicio) / 2800) * AMPLITUD_AUTO;
      stage.style.setProperty("--giro", `${oscilacion.toFixed(2)}deg`);
      frame = requestAnimationFrame(paso);
    };
    frame = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(frame);
    // `angulo` solo se usa al pausar; no debe reiniciar el bucle en cada arrastre.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auto, reducido, enVista]);

  const alBajar = (evento: React.PointerEvent<HTMLDivElement>) => {
    if (evento.button !== 0 && evento.pointerType === "mouse") return;
    setAuto(false);
    dragRef.current = { x: evento.clientX, base: angulo };
    (evento.currentTarget as HTMLElement).setPointerCapture(evento.pointerId);
  };

  const alMover = (evento: React.PointerEvent<HTMLDivElement>) => {
    const arrastre = dragRef.current;
    if (!arrastre) return;
    aplicar(arrastre.base + (evento.clientX - arrastre.x) / 9);
  };

  const alSoltar = (evento: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current = null;
    (evento.currentTarget as HTMLElement).releasePointerCapture?.(evento.pointerId);
  };

  const alTeclear = (evento: React.KeyboardEvent<HTMLDivElement>) => {
    if (evento.key !== "ArrowLeft" && evento.key !== "ArrowRight") return;
    evento.preventDefault();
    setAuto(false);
    aplicar(angulo + (evento.key === "ArrowRight" ? 2 : -2));
  };

  return (
    <figure className="pedestal">
      <div
        ref={stageRef}
        className={"pedestal__stage" + (auto && !reducido ? " is-auto" : "")}
        role="slider"
        tabIndex={0}
        aria-label={`Girar ${nombre}`}
        aria-valuemin={-LIMITE}
        aria-valuemax={LIMITE}
        aria-valuenow={Math.round(angulo)}
        aria-valuetext={`${Math.round(angulo)} grados`}
        aria-describedby="pedestal-ayuda"
        onPointerDown={alBajar}
        onPointerMove={alMover}
        onPointerUp={alSoltar}
        onPointerCancel={alSoltar}
        onKeyDown={alTeclear}
      >
        <span className="pedestal__halo" aria-hidden="true" />
        <span className="pedestal__pieza">
          {src ? (
            <img src={src} alt={nombre} draggable={false} loading="eager" decoding="async" />
          ) : (
            <span className="pedestal__glifo" aria-hidden="true">
              ◈
            </span>
          )}
        </span>
        <span className="pedestal__disco" aria-hidden="true" />
        <span className="pedestal__sombra" aria-hidden="true" />
      </div>

      <figcaption className="pedestal__pie">
        <span className="pedestal__etiqueta">Pieza destacada · vista 3D</span>
        <div className="pedestal__controles">
          <button
            type="button"
            className="pedestal__boton"
            aria-pressed={auto}
            onClick={() => setAuto((valor) => !valor)}
          >
            {auto ? "Detener giro" : "Girar pieza"}
          </button>
          <button
            type="button"
            className="pedestal__boton"
            onClick={() => {
              setAuto(false);
              aplicar(0);
            }}
          >
            Ver de frente
          </button>
        </div>
        <p id="pedestal-ayuda" className="pedestal__ayuda">
          Arrastra o usa las flechas ← → para girarla. {descripcion}
        </p>
      </figcaption>
    </figure>
  );
}
