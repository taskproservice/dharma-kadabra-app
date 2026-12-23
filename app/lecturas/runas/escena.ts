"use client";

import { useEffect, useRef, type CSSProperties, type RefObject } from "react";

export type Vars = CSSProperties & Record<`--${string}`, string | number>;

/** Colores de chakra de las piedras, en orden. */
const CHAKRAS = ["#A83A2C", "#D9622B", "#E3B23C", "#2F8F6B", "#2F54A8", "#6B3FA0", "#E8E4F0"];
export const PIEDRA_NEUTRA = "#cdb48a";
export const colorDe = (indice: number) => CHAKRAS[indice % CHAKRAS.length];
/** Sobre la piedra amarilla y la blanca el glifo dorado no se lee: va en tinta. */
export const claseGlifo = (indice: number) => (indice % 7 === 2 || indice % 7 === 6 ? "clara" : "");

export const acotar = (valor: number, min = 0, max = 1) => Math.min(max, Math.max(min, valor));

export const movimientoReducido = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Alto de la cabecera: el `top` del escenario pegado. */
export const altoCabecera = (escenario: Element) => parseFloat(getComputedStyle(escenario).top) || 0;

/** Llama a `pinta` como mucho una vez por cuadro cuando cambia el scroll o el tamaño. */
export function useAlDesplazar(pinta: () => void) {
  const actual = useRef(pinta);
  useEffect(() => {
    actual.current = pinta;
  });
  useEffect(() => {
    let cuadro = 0;
    const pintar = () => {
      cuadro = 0;
      actual.current();
    };
    const pedir = () => {
      if (!cuadro) cuadro = requestAnimationFrame(pintar);
    };
    pintar();
    window.addEventListener("scroll", pedir, { passive: true });
    window.addEventListener("resize", pedir);
    return () => {
      cancelAnimationFrame(cuadro);
      window.removeEventListener("scroll", pedir);
      window.removeEventListener("resize", pedir);
    };
  }, []);
}

/** Avance 0–1 de un escenario `sticky` dentro de su pista. */
export function useEscena(
  pista: RefObject<HTMLElement | null>,
  escenario: RefObject<HTMLElement | null>,
  pinta: (avance: number, escenario: HTMLElement) => void,
) {
  const ultimo = useRef("");
  useAlDesplazar(() => {
    const tr = pista.current;
    const st = escenario.current;
    if (!tr || !st) return;
    const recorrido = tr.offsetHeight - st.offsetHeight;
    const avance = acotar((altoCabecera(st) - tr.getBoundingClientRect().top) / recorrido);
    // Fuera de pantalla el avance no cambia: no se repinta nada.
    const clave = `${avance}|${st.clientWidth}|${recorrido}`;
    if (clave === ultimo.current) return;
    ultimo.current = clave;
    pinta(avance, st);
  });
}
