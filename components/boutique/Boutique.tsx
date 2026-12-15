"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { Perchero } from "./Perchero";
import { Probador } from "./Probador";
import type { Pieza, TipoPieza } from "./tipos";
import "./boutique.css";

type Props = {
  /** Productos reales de Prisma, ya filtrados por búsqueda y orden. */
  piezas: Pieza[];
  /** Conserva la bolsa y el flujo de compra existentes. */
  onAgregar: (pieza: Pieza) => void;
  selectorBolsa?: string;
  /** Grid uniforme actual, expuesto como vista «Ver todo». */
  cuadricula?: ReactNode;
  modelo?: string;
};

const PERCHEROS: Array<{ tipo: TipoPieza; titulo: string; id: string }> = [
  { tipo: "pulsera", titulo: "Pulseras", id: "perchero-pulseras" },
  { tipo: "cadena", titulo: "Collares y cadenas", id: "perchero-cadenas" },
];

export function Boutique({
  piezas,
  onAgregar,
  selectorBolsa = "[data-bolsa]",
  cuadricula,
  modelo = "/modelos/dk-cuerpo.json",
}: Props) {
  const [puestas, setPuestas] = useState<Record<TipoPieza, Pieza[]>>({ pulsera: [], cadena: [] });
  const [tipo, setTipo] = useState<TipoPieza>("pulsera");
  const [abierto, setAbierto] = useState(false);
  const [todo, setTodo] = useState(false);
  const [aviso, setAviso] = useState("");
  const listas = useMemo(
    () => ({
      pulsera: piezas.filter((pieza) => pieza.tipo === "pulsera"),
      cadena: piezas.filter((pieza) => pieza.tipo === "cadena"),
    }),
    [piezas],
  );

  useEffect(() => {
    const cerrarConEscape = (evento: KeyboardEvent) => {
      if (evento.key === "Escape") setAbierto(false);
    };
    window.addEventListener("keydown", cerrarConEscape);
    return () => window.removeEventListener("keydown", cerrarConEscape);
  }, []);

  useEffect(() => {
    if (!abierto) return;
    const media = window.matchMedia("(max-width: 1023px)");
    const overflow = document.body.style.overflow;
    const sincronizarBloqueo = () => {
      document.body.style.overflow = media.matches ? "hidden" : overflow;
    };
    sincronizarBloqueo();
    media.addEventListener("change", sincronizarBloqueo);
    return () => {
      media.removeEventListener("change", sincronizarBloqueo);
      document.body.style.overflow = overflow;
    };
  }, [abierto]);

  const probar = useCallback(
    (pieza: Pieza) => {
      const actuales = puestas[pieza.tipo];
      if (
        pieza.tipo === "pulsera" &&
        actuales.length >= 3 &&
        !actuales.some((actual) => actual.id === pieza.id)
      ) {
        setAviso("Puedes combinar hasta 3 pulseras. Quita una antes de probar otra.");
        setTipo(pieza.tipo);
        setAbierto(true);
        return;
      }

      setPuestas((estado) => {
        const conjunto = estado[pieza.tipo];
        if (conjunto.some((actual) => actual.id === pieza.id)) return estado;
        if (pieza.tipo === "pulsera" && conjunto.length >= 3) return estado;
        return { ...estado, [pieza.tipo]: pieza.tipo === "cadena" ? [pieza] : [...conjunto, pieza] };
      });
      setAviso("");
      setTipo(pieza.tipo);
      setAbierto(true);
    },
    [puestas],
  );

  const quitar = (pieza: Pieza) => {
    setPuestas((estado) => ({
      ...estado,
      [pieza.tipo]: estado[pieza.tipo].filter((actual) => actual.id !== pieza.id),
    }));
    setAviso("");
  };

  const agregar = (pieza: Pieza, origen?: Element) => {
    onAgregar(pieza);
    setAviso(`«${pieza.nombre}» se añadió a tu bolsa.`);

    const bolsa = document.querySelector(selectorBolsa);
    if (
      !origen ||
      !bolsa ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const origenRect = origen.getBoundingClientRect();
    const bolsaRect = bolsa.getBoundingClientRect();
    const imagen = document.createElement("img");
    imagen.src = pieza.imagen;
    imagen.alt = "";
    imagen.className = "bq-vuela";
    imagen.style.left = `${origenRect.left + origenRect.width / 2 - 32}px`;
    imagen.style.top = `${origenRect.top + origenRect.height / 2 - 32}px`;
    document.body.appendChild(imagen);

    if (typeof imagen.animate !== "function" || typeof bolsa.animate !== "function") {
      imagen.remove();
      return;
    }

    const dx = bolsaRect.left + bolsaRect.width / 2 - origenRect.left - origenRect.width / 2;
    const dy = bolsaRect.top + bolsaRect.height / 2 - origenRect.top - origenRect.height / 2;
    const movimiento = imagen.animate(
      [
        { transform: "translate(0,0) scale(1)" },
        { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 90}px) scale(.8)` },
        { transform: `translate(${dx}px, ${dy}px) scale(.2)`, opacity: 0.4 },
      ],
      { duration: 850, easing: "cubic-bezier(.45,0,.2,1)" },
    );
    movimiento.onfinish = () => {
      imagen.remove();
      bolsa.animate([{ scale: "1" }, { scale: "1.18" }, { scale: "1" }], { duration: 380 });
    };
    movimiento.oncancel = () => imagen.remove();
  };

  const destino = useCallback(() => document.querySelector(".bq-escena"), []);

  return (
    <div className="bq">
      {cuadricula ? (
        <div className="bq-cabeza">
          <button
            type="button"
            aria-pressed={todo}
            onClick={() => {
              setTodo((actual) => !actual);
              setAbierto(false);
            }}
            className="bq-vista"
          >
            {todo ? "Volver a los percheros" : "Ver todo en lista"}
          </button>
        </div>
      ) : null}

      {todo ? (
        cuadricula
      ) : (
        <div className="bq-sala">
          <div className="min-w-0">
            {PERCHEROS.map(({ tipo: tipoPieza, titulo, id }) => {
              const lista = listas[tipoPieza];
              return lista.length ? (
                <Perchero
                  key={`${id}-${lista.map((pieza) => pieza.id).join("-")}`}
                  id={id}
                  titulo={titulo}
                  piezas={lista}
                  puestas={puestas[tipoPieza]}
                  onProbar={probar}
                  onAgregar={agregar}
                  destino={destino}
                />
              ) : (
                <p key={id} id={id} className="bq-vacio">
                  {titulo}: no hay piezas con tu búsqueda.
                </p>
              );
            })}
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
            onTipo={setTipo}
            puestas={puestas[tipo]}
            abierto={abierto}
            modelo={modelo}
            aviso={aviso}
            onCerrar={() => setAbierto(false)}
            onQuitar={quitar}
            onAgregar={agregar}
          />

          {!abierto && (puestas.pulsera.length > 0 || puestas.cadena.length > 0) ? (
            <button type="button" className="bq-abrir" onClick={() => setAbierto(true)}>
              Abrir probador
            </button>
          ) : null}
        </div>
      )}

      <p aria-live="polite" role="status" className="sr-only">
        {aviso}
      </p>
    </div>
  );
}
