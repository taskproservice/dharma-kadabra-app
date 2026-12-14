"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CHAKRAS } from "@/lib/chakras";

/**
 * Piedras de los siete chakras.
 *
 * Tema claro desde la Fase 3: el dueño rechazó el índigo noche. La superficie
 * es el degradado de `dk.css` (`radial-gradient(90% 80% at 50% 45%, #fffefb,
 * #f7f0e4 60%, #eee2cd)`) con texto `#2C221E`, igual que el resto del sitio.
 *
 * El 3D se carga con import dinámico para que `three` no entre en otras rutas,
 * y si el navegador no puede crear el contexto WebGL se cae a una esfera en CSS
 * con el mismo degradado de la piedra elegida.
 */
type Api = { elegir: (i: number) => void; destroy: () => void };

export function ChakrasSection() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const apiRef = useRef<Api | null>(null);
  const [indice, setIndice] = useState(3);
  const [sinGl, setSinGl] = useState(false);
  const selectedIndex = useRef(3);
  const piedra = CHAKRAS[indice];

  const selectChakra = useCallback((index: number) => {
    if (!Number.isInteger(index) || index < 0 || index >= CHAKRAS.length) return;
    selectedIndex.current = index;
    setIndice(index);
    apiRef.current?.elegir(index);
  }, []);

  useEffect(() => {
    const elegirDesdeHero = (event: Event) => {
      const index = (event as CustomEvent<{ i?: number }>).detail?.i;
      if (typeof index === "number") selectChakra(index);
    };
    window.addEventListener("dk:chakra", elegirDesdeHero);
    return () => window.removeEventListener("dk:chakra", elegirDesdeHero);
  }, [selectChakra]);

  useEffect(() => {
    let cancelado = false;
    let destroy: (() => void) | undefined;

    import("./chakras-3d.js")
      .then((mod) => {
        if (cancelado || !canvasRef.current) return;
        try {
          const api = mod.mountChakras(canvasRef.current, CHAKRAS, selectChakra) as Api;
          apiRef.current = api;
          api.elegir(selectedIndex.current);
          destroy = api.destroy;
        } catch {
          // Sin WebGL: la sección sigue siendo usable con la esfera en CSS.
          setSinGl(true);
        }
      })
      .catch(() => setSinGl(true));

    return () => {
      cancelado = true;
      destroy?.();
      apiRef.current = null;
    };
  }, [selectChakra]);

  return (
    <section
      id="chakras"
      data-chakra="0"
      data-chakra-nombre="Siete piedras"
      className="dk-claro relative overflow-hidden py-[clamp(64px,8vw,120px)]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_60%_at_50%_0%,rgba(197,155,95,.14),transparent_70%)]"
      />
      <span id="piedras" className="sr-only" aria-hidden="true" />
      <div className="relative mx-auto grid w-full max-w-[1180px] gap-10 px-[clamp(20px,6vw,104px)] lg:grid-cols-[1.05fr_1fr] lg:items-center">
        <div>
          <p data-dk="aparece" className="mb-4 text-[11px] font-semibold uppercase tracking-[.28em] text-dk-oro-tinta">
            Siete centros · siete piedras
          </p>
          <h2 data-dk="titulo" className="font-serif text-[clamp(30px,4.4vw,54px)] leading-[1.1] text-dk-cafe">
            Piedras de los <em className="italic text-dk-oro-tinta">siete chakras</em>
          </h2>
          <p data-dk="aparece" className="mt-4 max-w-[46ch] text-[15px] leading-relaxed text-dk-humo">
            Toca una esfera y conoce la piedra que tradicionalmente la acompaña.
          </p>

          <div data-dk="aparece" aria-live="polite" className="mt-8 min-h-[132px]">
            <p className="text-[10px] font-semibold uppercase tracking-[.24em] text-dk-oro-tinta">
              Chakra {piedra.chakra}
            </p>
            <h3 className="mt-1 font-serif text-[clamp(24px,3vw,34px)] text-dk-cafe">
              {piedra.piedra}
            </h3>
            <p className="mt-1 text-sm text-dk-humo">{piedra.intencion}</p>
            <a
              href="/tienda"
              data-dk="iman"
              className="mt-5 inline-flex min-h-[44px] items-center rounded-full border border-dk-oro/50 bg-white/70 px-6 text-[11px] font-semibold uppercase tracking-[.22em] text-dk-oro-tinta transition hover:bg-white"
            >
              Ver en la tienda →
            </a>
          </div>

          <div data-dk="aparece" role="group" aria-label="Elegir chakra" className="mt-8 flex flex-wrap gap-2">
            {CHAKRAS.map((q, n) => (
              <button
                key={q.slug}
                type="button"
                data-dk="iman"
                aria-pressed={n === indice}
                onClick={() => selectChakra(n)}
                className={
                  "flex items-center gap-2 rounded-full border px-3 py-2 text-[11px] tracking-wide transition " +
                  (n === indice
                    ? "border-dk-oro bg-white text-dk-cafe shadow-[0_8px_22px_-10px_rgba(150,105,40,.6)]"
                    : "border-dk-linea bg-white/45 text-dk-humo hover:border-dk-oro/60 hover:text-dk-cafe")
                }
              >
                <i
                  aria-hidden="true"
                  className="block h-2.5 w-2.5 rounded-full"
                  style={{ background: q.c[1] }}
                />
                {q.chakra}
              </button>
            ))}
          </div>
        </div>

        <div data-dk="aparece" className="relative mx-auto aspect-square w-full max-w-[560px]">
          {sinGl ? (
            <div
              className="absolute inset-0 m-auto h-3/5 w-3/5 rounded-full"
              style={{
                background: `radial-gradient(circle at 32% 26%, #fff 0 3%, ${piedra.c[2]} 16%, ${piedra.c[1]} 50%, ${piedra.c[0]} 90%)`,
                boxShadow:
                  "0 26px 38px -22px rgba(70,45,20,.55), inset -8px -10px 22px rgba(0,0,0,.18)",
              }}
            />
          ) : (
            <canvas
              ref={canvasRef}
              className="h-full w-full touch-pan-y"
              role="img"
              aria-label={`Esfera de ${piedra.piedra}`}
            />
          )}
        </div>
      </div>
    </section>
  );
}
