"use client";

import { useEffect, useRef, useState } from "react";
import { formatMoney, orderTotals } from "@/lib/whatsapp-order";
import { ALTO, ANCHO, TONOS, dibujaProbador, type Genero, type Pieza } from "./figura";

type Props = {
  tipo: "pulsera" | "cadena";
  puestas: Pieza[];
  abierto: boolean;
  onCerrar: () => void;
  onQuitar: (pieza: Pieza) => void;
  onAgregar: (pieza: Pieza, origen?: Element) => void;
};

export function Probador({ tipo, puestas, abierto, onCerrar, onQuitar, onAgregar }: Props) {
  const lienzo = useRef<HTMLCanvasElement>(null);
  const cerrar = useRef<HTMLButtonElement>(null);
  const [genero, setGenero] = useState<Genero>("mujer");
  const [tono, setTono] = useState(2);
  const [esMovil, setEsMovil] = useState(false);
  const giro = useRef(0);
  const entrada = useRef(1);
  const dibujo = useRef<() => void>(() => undefined);
  const cantidadAnterior = useRef(puestas.length);
  const disponibles = puestas.filter((pieza) => !pieza.agotado);
  const total = orderTotals(
    puestas.map((pieza) => ({
      id: pieza.id,
      name: pieza.nombre,
      price: pieza.precio,
      currency: pieza.moneda,
      quantity: 1,
    })),
  )
    .map(([moneda, monto]) => formatMoney(monto, moneda))
    .join(" · ");

  useEffect(() => {
    const consulta = window.matchMedia("(max-width: 1023px)");
    const actualiza = () => setEsMovil(consulta.matches);
    actualiza();
    consulta.addEventListener("change", actualiza);
    return () => consulta.removeEventListener("change", actualiza);
  }, []);

  useEffect(() => {
    if (puestas.length > cantidadAnterior.current) entrada.current = 0;
    cantidadAnterior.current = puestas.length;
  }, [puestas.length]);

  useEffect(() => {
    if (!abierto || !esMovil) return;

    const anterior = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const overflowAnterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    cerrar.current?.focus();

    return () => {
      document.body.style.overflow = overflowAnterior;
      if (anterior?.isConnected) anterior.focus();
    };
  }, [abierto, esMovil]);

  useEffect(() => {
    const canvas = lienzo.current;
    const contexto = canvas?.getContext("2d");
    if (!canvas || !contexto) return;

    const movimientoReducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let arrastre: number | null = null;
    let tiempoAnterior = 0;
    let visible = true;

    dibujo.current = () =>
      dibujaProbador(contexto, {
        tipo,
        recetas: puestas.flatMap((pieza) => (pieza.receta ? [pieza.receta] : [])),
        tono: TONOS[tono],
        genero,
        giro: giro.current,
        entrada: movimientoReducido ? 1 : 1 - (1 - entrada.current) ** 3,
      });

    const ciclo = (tiempo: number) => {
      if (!visible) {
        raf = 0;
        return;
      }

      const delta = tiempoAnterior ? Math.min(50, tiempo - tiempoAnterior) : 16;
      tiempoAnterior = tiempo;
      entrada.current = Math.min(1, entrada.current + delta / 700);
      if (arrastre === null) giro.current += (Math.sin(tiempo / 1500) * 0.28 - giro.current) * 0.03;
      dibujo.current();
      raf = requestAnimationFrame(ciclo);
    };

    const observer =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(([entrada]) => {
            visible = Boolean(entrada?.isIntersecting);
            if (!visible) {
              cancelAnimationFrame(raf);
              raf = 0;
            } else if (!movimientoReducido && !raf) {
              raf = requestAnimationFrame(ciclo);
            } else {
              dibujo.current();
            }
          });

    const bajar = (evento: PointerEvent) => {
      arrastre = evento.clientX;
      canvas.setPointerCapture(evento.pointerId);
    };
    const mover = (evento: PointerEvent) => {
      if (arrastre === null) return;
      giro.current += (evento.clientX - arrastre) * 0.012;
      arrastre = evento.clientX;
      if (movimientoReducido) dibujo.current();
    };
    const subir = () => {
      arrastre = null;
    };

    observer?.observe(canvas);
    canvas.addEventListener("pointerdown", bajar);
    canvas.addEventListener("pointermove", mover);
    canvas.addEventListener("pointerup", subir);
    canvas.addEventListener("pointercancel", subir);
    dibujo.current();
    if (!movimientoReducido && visible) raf = requestAnimationFrame(ciclo);

    return () => {
      cancelAnimationFrame(raf);
      observer?.disconnect();
      canvas.removeEventListener("pointerdown", bajar);
      canvas.removeEventListener("pointermove", mover);
      canvas.removeEventListener("pointerup", subir);
      canvas.removeEventListener("pointercancel", subir);
    };
  }, [tipo, genero, tono, puestas]);

  const tecla = (evento: React.KeyboardEvent<HTMLElement>) => {
    if (!esMovil || !abierto || evento.key !== "Tab") return;
    const elementos = lienzo.current?.closest("aside")?.querySelectorAll<HTMLElement>(
      'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
    );
    if (!elementos?.length) return;
    const primero = elementos[0];
    const ultimo = elementos[elementos.length - 1];
    if (evento.shiftKey && document.activeElement === primero) {
      evento.preventDefault();
      ultimo.focus();
    } else if (!evento.shiftKey && document.activeElement === ultimo) {
      evento.preventDefault();
      primero.focus();
    }
  };

  return (
    <aside
      id="probador"
      aria-label="Probador de joyería"
      aria-modal={esMovil && abierto ? true : undefined}
      aria-hidden={esMovil && !abierto ? true : undefined}
      role={esMovil && abierto ? "dialog" : "region"}
      className={`bq-probador ${abierto ? "bq-abierto" : ""}`}
      onKeyDown={tecla}
    >
      <button
        ref={cerrar}
        type="button"
        onClick={onCerrar}
        className="bq-cerrar"
        aria-label="Cerrar probador"
      >
        ×
      </button>

      <div className="bq-generos" role="group" aria-label="Elegir figura">
        {(["mujer", "hombre"] as const).map((opcion) => (
          <button
            key={opcion}
            type="button"
            aria-pressed={genero === opcion}
            onClick={() => setGenero(opcion)}
          >
            {opcion === "mujer" ? "Mujer" : "Hombre"}
          </button>
        ))}
      </div>

      <div className="bq-escena">
        <canvas
          ref={lienzo}
          width={ANCHO}
          height={ALTO}
          role="img"
          aria-label={
            puestas.length
              ? `Vista ilustrativa: ${puestas.map((pieza) => pieza.nombre).join(", ")}`
              : "Probador vacío"
          }
        />
        {!puestas.length ? (
          <p className="bq-invita font-serif">
            Toca y prueba
            <small>
              {tipo === "pulsera"
                ? "Elige una pulsera y mírala en tu muñeca"
                : "Elige una cadena y mírala en tu cuello"}
            </small>
          </p>
        ) : null}
      </div>

      <div role="group" aria-label="Tono de piel" className="bq-tonos">
        {TONOS.map((color, indice) => (
          <button
            key={color}
            type="button"
            aria-label={`Tono ${indice + 1}`}
            aria-pressed={tono === indice}
            onClick={() => setTono(indice)}
            style={{ background: color }}
          />
        ))}
      </div>

      <div className="bq-resumen">
        {puestas.length ? (
          <>
            <ul>
              {puestas.map((pieza) => (
                <li key={pieza.id}>
                  <img src={pieza.imagen} alt="" />
                  <span>{pieza.nombre}</span>
                  <button
                    type="button"
                    onClick={() => onQuitar(pieza)}
                    aria-label={`Quitar ${pieza.nombre}`}
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
            <button
              type="button"
              className="bq-comprar"
              disabled={!disponibles.length}
              onClick={(evento) => {
                const origen = evento.currentTarget;
                disponibles.forEach((pieza) => onAgregar(pieza, origen));
              }}
            >
              {puestas.length > 1 ? `Agregar las ${puestas.length}` : "Agregar a la bolsa"} · {total}
            </button>
          </>
        ) : null}
        <p className="bq-nota">
          {tipo === "pulsera" ? "Puedes combinar hasta 3. " : ""}
          Vista ilustrativa: la foto muestra la pieza real.
        </p>
      </div>
    </aside>
  );
}
