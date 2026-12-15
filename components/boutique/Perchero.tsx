"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { formatMoney } from "@/lib/whatsapp-order";
import { dibujaColgante, type Pieza } from "./figura";

type Props = {
  piezas: Pieza[];
  puestas: Pieza[];
  onProbar: (pieza: Pieza) => void;
  onAgregar: (pieza: Pieza, origen?: Element) => void;
  destino: () => Element | null;
};

function Colgante({ pieza }: { pieza: Pieza }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (canvas.current && pieza.receta) dibujaColgante(canvas.current, pieza.receta, pieza.tipo);
  }, [pieza]);

  return <canvas ref={canvas} aria-hidden="true" className="bq-colgante" />;
}

export function Perchero({ piezas, puestas, onProbar, onAgregar, destino }: Props) {
  const riel = useRef<HTMLUListElement>(null);
  const piezasRef = useRef(piezas);
  const destinoRef = useRef(destino);
  const probarRef = useRef(onProbar);
  const agarre = useRef<{
    x: number;
    y: number;
    inicio: number;
    pieza?: Pieza;
    fantasma?: HTMLCanvasElement;
    movio: boolean;
  } | null>(null);

  useEffect(() => {
    piezasRef.current = piezas;
    destinoRef.current = destino;
    probarRef.current = onProbar;
  }, [piezas, destino, onProbar]);

  // Balanceo: cada percha responde al movimiento del riel y al scroll de página.
  useEffect(() => {
    const lista = riel.current;
    if (!lista || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const items = Array.from(lista.querySelectorAll<HTMLElement>("[data-percha]"));
    const estado = items.map(() => ({ angulo: 0, velocidad: 0 }));
    let raf = 0;
    let x = lista.scrollLeft;
    let y = window.scrollY;
    let visto = false;

    const ciclo = () => {
      const dx = lista.scrollLeft - x;
      const dy = window.scrollY - y;
      x = lista.scrollLeft;
      y = window.scrollY;
      const centro = lista.scrollLeft + lista.clientWidth / 2;
      let vivo = false;

      items.forEach((elemento, indice) => {
        const movimiento = estado[indice];
        movimiento.velocidad +=
          -0.04 * movimiento.angulo -
          0.055 * movimiento.velocidad +
          (dx * 0.018 + dy * 0.006) * (1 + (indice % 3) * 0.18);
        movimiento.angulo = Math.max(-13, Math.min(13, movimiento.angulo + movimiento.velocidad));

        const lugar = elemento.parentElement;
        if (!lugar) return;
        const distancia = Math.max(
          -1,
          Math.min(1, (lugar.offsetLeft + lugar.offsetWidth / 2 - centro) / (lista.clientWidth / 2 || 1)),
        );
        elemento.style.setProperty("--vaiven", `${movimiento.angulo}deg`);
        lugar.style.setProperty("--d", String(distancia));
        if (Math.abs(movimiento.angulo) > 0.04 || Math.abs(movimiento.velocidad) > 0.04) vivo = true;
      });

      raf = vivo ? requestAnimationFrame(ciclo) : 0;
    };

    const despierta = () => {
      if (!raf) raf = requestAnimationFrame(ciclo);
    };
    const observer = new IntersectionObserver(([entrada]) => {
      if (entrada?.isIntersecting && !visto) {
        visto = true;
        estado.forEach((movimiento, indice) => {
          movimiento.velocidad = 1.6 - (indice % 4) * 0.25;
        });
        despierta();
      }
    }, { threshold: 0.25 });

    observer.observe(lista);
    lista.addEventListener("scroll", despierta, { passive: true });
    window.addEventListener("scroll", despierta, { passive: true });
    despierta();

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      lista.removeEventListener("scroll", despierta);
      window.removeEventListener("scroll", despierta);
    };
  }, [piezas]);

  // En escritorio el ratón arrastra una joya al probador o desliza el perchero.
  useEffect(() => {
    const quitarIndicadores = () => {
      agarre.current?.fantasma?.remove();
      agarre.current = null;
      riel.current?.classList.remove("bq-arrastrando");
      destinoRef.current()?.classList.remove("bq-recibe");
    };

    const mover = (evento: PointerEvent) => {
      const actual = agarre.current;
      const lista = riel.current;
      if (!actual || !lista) return;
      if (!actual.movio && Math.hypot(evento.clientX - actual.x, evento.clientY - actual.y) < 7) return;

      actual.movio = true;
      if (actual.pieza?.receta) {
        if (!actual.fantasma) {
          const fantasma = document.createElement("canvas");
          fantasma.className = "bq-fantasma";
          dibujaColgante(fantasma, actual.pieza.receta, actual.pieza.tipo);
          document.body.appendChild(fantasma);
          actual.fantasma = fantasma;
        }
        actual.fantasma.style.translate = `${evento.clientX - 85}px ${evento.clientY - 60}px`;
        destinoRef.current()?.classList.add("bq-recibe");
      } else {
        lista.classList.add("bq-arrastrando");
        lista.scrollLeft = actual.inicio - (evento.clientX - actual.x);
      }
    };

    const soltar = (evento: PointerEvent) => {
      const actual = agarre.current;
      if (!actual) return;
      if (actual.fantasma && actual.pieza) {
        const zona = destinoRef.current()?.getBoundingClientRect();
        if (
          zona &&
          evento.clientX > zona.left &&
          evento.clientX < zona.right &&
          evento.clientY > zona.top &&
          evento.clientY < zona.bottom
        ) {
          probarRef.current(actual.pieza);
        }
      }
      actual.fantasma?.remove();
      riel.current?.classList.remove("bq-arrastrando");
      destinoRef.current()?.classList.remove("bq-recibe");
      // El click posterior al pointerup debe poder detectar el arrastre y
      // cancelarse en onClickCapture, antes de soltar la referencia.
      window.setTimeout(() => {
        if (agarre.current === actual) agarre.current = null;
      }, 0);
    };

    window.addEventListener("pointermove", mover);
    window.addEventListener("pointerup", soltar);
    window.addEventListener("pointercancel", quitarIndicadores);
    return () => {
      window.removeEventListener("pointermove", mover);
      window.removeEventListener("pointerup", soltar);
      window.removeEventListener("pointercancel", quitarIndicadores);
      quitarIndicadores();
    };
  }, []);

  const bajar = (evento: React.PointerEvent<HTMLUListElement>) => {
    if (evento.pointerType !== "mouse" || evento.button !== 0 || !riel.current) return;
    const id = (evento.target as Element).closest<HTMLElement>("[data-agarrar]")?.dataset.agarrar;
    agarre.current = {
      x: evento.clientX,
      y: evento.clientY,
      inicio: riel.current.scrollLeft,
      pieza: piezasRef.current.find((pieza) => pieza.id === id),
      movio: false,
    };
  };

  return (
    <div className="bq-perchero">
      <div aria-hidden="true" className="bq-barra" />
      <ul
        ref={riel}
        className="bq-riel"
        onPointerDown={bajar}
        onDragStart={(evento) => evento.preventDefault()}
        onClickCapture={(evento) => {
          if (agarre.current?.movio) {
            evento.preventDefault();
            evento.stopPropagation();
          }
        }}
      >
        {piezas.map((pieza) => {
          const puesta = puestas.some((actual) => actual.id === pieza.id);
          return (
            <li key={pieza.id} className="bq-lugar">
              <div data-percha className="bq-percha">
                <span aria-hidden="true" className="bq-gancho" />
                {pieza.receta ? (
                  <button
                    type="button"
                    data-agarrar={pieza.id}
                    onClick={() => onProbar(pieza)}
                    tabIndex={-1}
                    aria-hidden="true"
                    className="bq-joya"
                  >
                    <Colgante pieza={pieza} />
                  </button>
                ) : null}

                <article className={`bq-etiqueta ${puesta ? "bq-puesta" : ""} ${pieza.receta ? "" : "bq-sin-joya"}`}>
                  <div className="bq-foto">
                    <img src={pieza.imagen} alt={pieza.nombre} loading="lazy" draggable={false} />
                    {pieza.agotado ? <span className="bq-agotado">Agotado</span> : null}
                  </div>
                  <h3 className="font-serif" title={pieza.nombre}>
                    <span>
                      {pieza.href ? <Link href={pieza.href}>{pieza.nombre}</Link> : pieza.nombre}
                    </span>
                  </h3>
                  <p className="bq-precio">{formatMoney(pieza.precio, pieza.moneda)}</p>
                  <div className="bq-acciones">
                    {pieza.receta ? (
                      <button
                        type="button"
                        onClick={() => onProbar(pieza)}
                        aria-pressed={puesta}
                        className="bq-probar"
                      >
                        {puesta ? "Puesta ✓" : "Probar"}
                      </button>
                    ) : null}
                    <button
                      type="button"
                      disabled={pieza.agotado}
                      onClick={(evento) =>
                        onAgregar(pieza, evento.currentTarget.closest("article")?.querySelector("img") ?? undefined)
                      }
                      aria-label={`Agregar ${pieza.nombre} a la bolsa`}
                      className="bq-mas"
                    >
                      +
                    </button>
                  </div>
                </article>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
