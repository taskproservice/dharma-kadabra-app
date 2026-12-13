/**
 * Miniatura de una pieza · Dharma Kadabra
 *
 * Sirve para cuatro tipos de pieza sin ramificar en cada pantalla:
 *  · `src`   → ruta ya resuelta (productos reales de Prisma o del respaldo)
 *  · `img`   → nombre de archivo en `base` (imágenes del set 2027)
 *  · `glifo` → una runa
 *  · `c`     → tres colores para dibujar la esfera
 *
 * Nació en `/tienda-nueva` y ahora la comparten la tienda y el panel.
 */
export type PiezaVisual = {
  nombre?: string;
  src?: string;
  img?: string;
  glifo?: string;
  c?: readonly [string, string, string];
};

export function Pieza({ p, base = "/images/dk/" }: { p: PiezaVisual; base?: string }) {
  const alt = p.nombre ?? "";
  if (p.src) return <img src={p.src} alt={alt} loading="lazy" />;
  if (p.img) return <img src={`${base}${p.img}.webp`} alt={alt} loading="lazy" />;
  if (p.glifo) return <span className="dk-runa">{p.glifo}</span>;

  const c = p.c ?? (["#c9b394", "#e9dcc6", "#fffdf8"] as const);
  return (
    <span
      className="dk-esfera"
      style={{ ["--a" as string]: c[0], ["--b" as string]: c[1], ["--c" as string]: c[2] }}
    />
  );
}
