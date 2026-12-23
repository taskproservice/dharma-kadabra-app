/**
 * Clima de Tijuana (estudio de la casa) vía Open-Meteo, sin API key.
 * No recibe ni envía datos del visitante. Sin dependencias: se prueba con node.
 */

export type Clima = { temperatura: number; descripcion: string };

export const OPEN_METEO_URL =
  "https://api.open-meteo.com/v1/forecast?latitude=32.5149&longitude=-117.0382&current=temperature_2m,weather_code&timezone=America%2FTijuana";

/** Códigos WMO que devuelve Open-Meteo. */
function describir(codigo: number): string {
  if (codigo === 0) return "cielo despejado";
  if (codigo <= 2) return "parcialmente nublado";
  if (codigo === 3) return "nublado";
  if (codigo === 45 || codigo === 48) return "neblina";
  if (codigo >= 51 && codigo <= 57) return "llovizna";
  if ((codigo >= 61 && codigo <= 67) || (codigo >= 80 && codigo <= 82)) return "lluvia";
  if ((codigo >= 71 && codigo <= 77) || codigo === 85 || codigo === 86) return "nieve";
  if (codigo >= 95) return "tormenta";
  return "cielo cambiante";
}

export function leerClima(data: unknown): Clima {
  const current = (data as { current?: { temperature_2m?: unknown; weather_code?: unknown } } | null)
    ?.current;
  const temperatura = current?.temperature_2m;
  const codigo = current?.weather_code;
  if (typeof temperatura !== "number" || typeof codigo !== "number") {
    throw new Error("Respuesta de clima incompleta");
  }
  return { temperatura: Math.round(temperatura), descripcion: describir(codigo) };
}

/** Lanza si falla: así el error no queda cacheado y el componente usa el respaldo. */
export async function consultarClima(timeoutMs = 2500): Promise<Clima> {
  const response = await fetch(OPEN_METEO_URL, {
    cache: "no-store",
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!response.ok) throw new Error(`Open-Meteo respondió ${response.status}`);
  return leerClima(await response.json());
}
