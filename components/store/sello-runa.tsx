/**
 * Sello de runa · Dharma Kadabra 2027
 *
 * Píldora crema translúcida con filo oro, glifo rúnico y una palabra. Vive
 * **dentro** de la foto (`position:absolute`), así que no suma ni un píxel a la
 * tarjeta y no puede descuadrar la rejilla.
 *
 * Dos tamaños:
 *  · `tarjeta` → 28 px de alto, va sobre la foto.
 *  · `ficha`   → banda con glifo, «Fehu: Abundancia» y la nota de entrega.
 *
 * El glifo usa `.rune-glyph` (Noto Sans Runic local, `public/fonts/`), la misma
 * fuente que la página de runas: se ve en iPhone, Android y Windows sin cargar
 * nada desde Google.
 */

import { RUNAS, type RunaId } from "@/lib/runas";

export function SelloRuna({
  id,
  tamano = "tarjeta",
  className = "",
}: {
  id: RunaId;
  tamano?: "tarjeta" | "ficha";
  className?: string;
}) {
  const runa = RUNAS[id];
  if (!runa) return null;

  if (tamano === "ficha") {
    return (
      <div className={`flex items-center gap-4 border-y border-dk-linea py-4 ${className}`}>
        <span aria-hidden="true" className="rune-glyph text-4xl text-dk-cafe">
          {runa.glifo}
        </span>
        <div>
          <p className="font-serif text-xl text-dk-cafe">
            {runa.nombre}: {runa.clave}
          </p>
          <p className="text-xs text-dk-humo">
            El significado completo de tu runa se entrega contigo, al confirmar el pedido.
          </p>
        </div>
      </div>
    );
  }

  return (
    <span
      title={`${runa.nombre}: ${runa.clave}`}
      className={`pointer-events-none flex h-7 max-w-[calc(100%-16px)] items-center gap-1.5 rounded-full border border-dk-oro/70 bg-dk-crema/90 px-2.5 backdrop-blur-sm ${className}`}
    >
      <span aria-hidden="true" className="rune-glyph sello-glifo shrink-0 text-base leading-none text-dk-cafe">
        {runa.glifo}
      </span>
      <span className="sr-only">
        Runa {runa.nombre}: {runa.clave}.
      </span>
      <span className="truncate text-[10px] uppercase leading-none tracking-[0.12em] text-dk-cafe">
        {runa.clave}
      </span>
    </span>
  );
}
