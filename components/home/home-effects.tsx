"use client";

import { useEffect, useRef } from "react";

/**
 * Monta los efectos de la home (`components/home/main.js`) solo en el cliente y
 * bajo demanda: el módulo —y con él `three`— no entra en el bundle de las demás
 * rutas. Al desmontar se llama `destroy()`, que cancela el rAF, aborta los
 * listeners, desconecta observadores y libera la memoria de WebGL.
 *
 * Las imágenes viven en `public/images/dk/` (originales del repositorio, no las
 * capturas de `assets/`), así que aquí se resuelve el mapa `nombre → url`.
 */
const PIECES = [
  "flor",
  "yantra",
  "cuadro",
  "ovalo",
  "gota",
  "rombo",
  "aro",
  "moneda",
  "logo",
  "taller",
  "paola",
  "lucia",
  "mateo",
  "isabel",
  "bosque",
  "calma",
] as const;

const IMAGES: Record<string, string> = Object.fromEntries(
  PIECES.map((name) => [name, `/images/dk/${name}.webp`]),
);

export function HomeEffects() {
  const mounted = useRef(false);

  useEffect(() => {
    // `mounted` evita el doble montaje de StrictMode en desarrollo: el segundo
    // efecto no vuelve a inicializar si el primero sigue vivo.
    if (mounted.current) return;
    mounted.current = true;

    let destroy: (() => void) | undefined;
    let cancelled = false;

    import("./main.js")
      .then((mod) => {
        if (cancelled) return;
        destroy = mod.mount(IMAGES);
      })
      .catch((error) => {
        // Sin 3D la página sigue siendo usable: se activa el respaldo estático.
        document.body.classList.add("nogl");
        console.error("[home] no se pudieron montar los efectos:", error);
      });

    return () => {
      cancelled = true;
      mounted.current = false;
      destroy?.();
    };
  }, []);

  return null;
}
