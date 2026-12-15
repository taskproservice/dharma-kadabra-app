"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { Perchero } from "./Perchero";
import { Probador } from "./Probador";
import type { Pieza } from "./figura";
import "./boutique.css";

type Props = {
  /** Piezas reales de Prisma, ya filtradas por búsqueda, chakra y orden. */
  piezas: Pieza[];
  /** Mantiene el mismo carrito de toda la tienda. */
  onAgregar: (pieza: Pieza) => void;
  selectorBolsa?: string;
  /** Rejilla de catálogo que se conserva como la vista «Ver todo». */
  cuadricula?: ReactNode;
  tipo: "pulsera" | "cadena";
  onTipo: (tipo: "pulsera" | "cadena") => void;
};

export function Boutique({
  piezas,
  onAgregar,
  selectorBolsa = "[data-bolsa]",
  cuadricula,
  tipo,
  onTipo,
}: Props) {
  const [puestas, setPuestas] = useState<Record<"pulsera" | "cadena", Pieza[]>>({
    pulsera: [],
    cadena: [],
  });
  const [abierto, setAbierto] = useState(false);
  const [todo, setTodo] = useState(false);
  const [aviso, setAviso] = useState("");
  const actuales = puestas[tipo];
  const lista = useMemo(() => piezas.filter((pieza) => pieza.tipo === tipo), [piezas, tipo]);

  useEffect(() => {
    const cerrarConEscape = (evento: KeyboardEvent) => {
      if (evento.key === "Escape") setAbierto(false);
    };
    window.addEventListener("keydown", cerrarConEscape);
    return () => window.removeEventListener("keydown", cerrarConEscape);
  }, []);

  const probar = useCallback(
    (pieza: Pieza) => {
      const actualesDeTipo = puestas[pieza.tipo];
      if (
        pieza.tipo === "pulsera" &&
        actualesDeTipo.length >= 3 &&
        !actualesDeTipo.some((actual) => actual.id === pieza.id)
      ) {
        setAviso("Puedes combinar hasta 3 pulseras. Quita una antes de probar otra.");
        setAbierto(true);
        return;
      }

      setPuestas((estado) => {
        const conjunto = estado[pieza.tipo];
        if (conjunto.some((actual) => actual.id === pieza.id)) return estado;
        return {
          ...estado,
          [pieza.tipo]: pieza.tipo === "cadena" ? [pieza] : [...conjunto, pieza],
        };
      });
      setAviso("");
      setAbierto(true);
    },
    [puestas],
  );

  const quitar = (pieza: Pieza) => {
    setPuestas((estado) => ({
      ...estado,
      [pieza.tipo]: estado[pieza.tipo].filter((actual) => actual.id !== pieza.id),
    }));
  };

  const agregar = (pieza: Pieza, origen?: Element) => {
    onAgregar(pieza);
    setAviso(`«${pieza.nombre}» se añadió a tu bolsa.`);

    const bolsa = document.querySelector(selectorBolsa);
    if (!origen || !bolsa || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const origenRect = origen.getBoundingClientRect();
    const bolsaRect = bolsa.getBoundingClientRect();
    const imagen = document.createElement("img");
    imagen.src = pieza.imagen;
    imagen.alt = "";
    imagen.className = "bq-vuela";
    imagen.style.left = `${origenRect.left + origenRect.width / 2 - 32}px`;
    imagen.style.top = `${origenRect.top + origenRect.height / 2 - 32}px`;
    document.body.appendChild(imagen);

    const dx = bolsaRect.left + bolsaRect.width / 2 - origenRect.left - origenRect.width / 2;
    const dy = bolsaRect.top + bolsaRect.height / 2 - origenRect.top - origenRect.height / 2;
    if (typeof imagen.animate !== "function" || typeof bolsa.animate !== "function") {
      imagen.remove();
      return;
    }

    imagen.animate(
      [
        { transform: "translate(0,0) scale(1)" },
        { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 90}px) scale(.8)` },
        { transform: `translate(${dx}px, ${dy}px) scale(.2)`, opacity: 0.4 },
      ],
      { duration: 850, easing: "cubic-bezier(.45,0,.2,1)" },
    ).onfinish = () => {
      imagen.remove();
      bolsa.animate(
        [{ scale: "1" }, { scale: "1.18" }, { scale: "1" }],
        { duration: 380 },
      );
    };
  };

  const destino = useCallback(() => document.querySelector(".bq-escena"), []);

  return (
    <div className="bq">
      <div className="bq-cabeza">
        <div role="group" aria-label="Tipo de pieza" className="bq-tipos">
          {(["pulsera", "cadena"] as const).map((opcion) => (
            <button
              key={opcion}
              type="button"
              aria-pressed={tipo === opcion}
              onClick={() => {
                onTipo(opcion);
                setAbierto(false);
              }}
              className="font-serif"
            >
              {opcion === "pulsera" ? "Pulseras" : "Cadenas"} <sup>
                {piezas.filter((pieza) => pieza.tipo === opcion).length}
              </sup>
            </button>
          ))}
        </div>
        {cuadricula ? (
          <button
            type="button"
            aria-pressed={todo}
            onClick={() => {
              setTodo((actual) => !actual);
              setAbierto(false);
            }}
            className="bq-vista"
          >
            {todo ? "Volver al perchero" : "Ver todo"}
          </button>
        ) : null}
      </div>

      {todo ? (
        cuadricula
      ) : (
        <div className="bq-sala">
          <div className="min-w-0">
            <p className="bq-pista">
              <strong>Toca y prueba.</strong> Toma una pieza y llévala al probador, o toca «Probar».
            </p>
            {lista.length ? (
              <Perchero
                key={tipo}
                piezas={lista}
                puestas={actuales}
                onProbar={probar}
                onAgregar={agregar}
                destino={destino}
              />
            ) : (
              <p role="status" className="bq-pista">
                No hay piezas con tu búsqueda.
              </p>
            )}
          </div>

          {abierto ? (
            <button
              type="button"
              className="bq-fondo"
              onClick={() => setAbierto(false)}
              aria-label="Cerrar probador"
            />
          ) : null}
          <Probador
            tipo={tipo}
            puestas={actuales}
            abierto={abierto}
            onCerrar={() => setAbierto(false)}
            onQuitar={quitar}
            onAgregar={agregar}
          />
        </div>
      )}

      <p aria-live="polite" role="status" className="sr-only">
        {aviso}
      </p>
    </div>
  );
}
