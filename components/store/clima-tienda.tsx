import { unstable_cache } from "next/cache";
import { consultarClima } from "@/lib/clima";

// 30 min compartidos entre visitas; las respuestas fallidas no se guardan.
const climaCacheado = unstable_cache(() => consultarClima(), ["clima-tijuana"], { revalidate: 1800 });

const CLASE = "border-y border-dk-linea bg-dk-crema px-5 py-3 text-center text-[12px] text-dk-humo";

/** Va dentro de `<Suspense>`: la tienda se entrega sin esperar a Open-Meteo. */
export async function ClimaTienda() {
  const clima = await climaCacheado().catch(() => null);
  if (!clima) return <ClimaRespaldo texto="El clima no está disponible por ahora." />;
  return (
    <p className={CLASE}>
      Hoy en el taller, Tijuana: {clima.temperatura} °C, {clima.descripcion}.{" "}
      <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
        Datos de Open-Meteo
      </a>
    </p>
  );
}

export function ClimaRespaldo({ texto = "Consultando el clima en Tijuana…" }: { texto?: string }) {
  return <p className={CLASE}>{texto}</p>;
}
