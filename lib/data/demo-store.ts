/**
 * Datos de EJEMPLO para `/tienda-nueva` y el resumen de `/panel`.
 *
 * Vienen de `docs/fase-3/componentes/datos.js` (`PRODUCTOS`, `CITAS_EJEMPLO`).
 * No son el catálogo real: la tienda de producción sigue leyendo sus productos
 * de la base de datos en `/tienda`, y el panel real es `/dashboard`.
 *
 * Regla del documento (`LEEME.md` §4): precios, existencias y el envío gratis
 * desde $999 son ejemplos — no se publican como oferta. Por eso las pantallas
 * que los usan muestran la etiqueta «datos de ejemplo».
 */

export type PiezaDemo = {
  id: string;
  nombre: string;
  tipo: string;
  chakra: string;
  precio: number;
  stock: number;
  /** Nombre del archivo en `/images/dk/` (sin extensión). */
  img?: string;
  /** Ruta ya resuelta, para piezas que vienen de la base de datos. */
  src?: string;
  /** Tres colores para dibujar la esfera: [sombra, base, luz]. */
  c?: [string, string, string];
  /** Glifo para runas. */
  glifo?: string;
};

export const PRODUCTOS_EJEMPLO: PiezaDemo[] = [
  { id: "pul-obsidiana", nombre: "Pulsera de Obsidiana", tipo: "Pulseras", chakra: "raiz", precio: 320, stock: 14, c: ["#050505", "#2b2a30", "#8d8c99"] },
  { id: "pul-ojo-tigre", nombre: "Pulsera Ojo de Tigre", tipo: "Pulseras", chakra: "plexo", precio: 340, stock: 9, c: ["#3a1f05", "#a8671a", "#f4c766"] },
  { id: "esf-amatista", nombre: "Esfera de Amatista", tipo: "Piedras", chakra: "tercer-ojo", precio: 480, stock: 6, c: ["#3c1d63", "#8e5cc0", "#e6d2f7"] },
  { id: "esf-cuarzo", nombre: "Esfera de Cuarzo Blanco", tipo: "Piedras", chakra: "corona", precio: 450, stock: 11, c: ["#b7b3c4", "#e9e7f0", "#ffffff"] },
  { id: "esf-aventurina", nombre: "Esfera de Aventurina", tipo: "Piedras", chakra: "corazon", precio: 420, stock: 3, c: ["#1d5c40", "#48a878", "#c2ecd3"] },
  { id: "esf-cornalina", nombre: "Esfera de Cornalina", tipo: "Piedras", chakra: "sacro", precio: 430, stock: 0, c: ["#8f3208", "#e8742a", "#ffcf94"] },
  { id: "tal-flor", nombre: "Talismán Flor de la Vida", tipo: "Talismanes", chakra: "corona", precio: 590, stock: 8, img: "flor" },
  { id: "tal-yantra", nombre: "Talismán Sri Yantra", tipo: "Talismanes", chakra: "tercer-ojo", precio: 620, stock: 5, img: "yantra" },
  { id: "dije-sodalita", nombre: "Dije de Sodalita", tipo: "Cadenas", chakra: "garganta", precio: 390, stock: 7, img: "gota" },
  { id: "runas-juego", nombre: "Juego de Runas", tipo: "Runas", chakra: "raiz", precio: 750, stock: 4, glifo: "ᚱ" },
];

export type CitaDemo = {
  id: string;
  /** Días desde hoy (zona America/Tijuana). */
  dia: number;
  hora: string;
  cliente: string;
  /** `id` de `lib/data/services.ts`. */
  servicio: string;
  /** `id` de `lib/data/collaborators.ts`. */
  guia: string;
  estado: "solicitada" | "confirmada" | "cancelada";
};

export const CITAS_EJEMPLO: CitaDemo[] = [
  { id: "cita-1", dia: 0, hora: "10:00", cliente: "Cliente de ejemplo A", servicio: "registros-akashicos", guia: "lucia-moreno", estado: "solicitada" },
  { id: "cita-2", dia: 0, hora: "13:00", cliente: "Cliente de ejemplo B", servicio: "lectura-de-runas", guia: "mateo-sanchez", estado: "confirmada" },
  { id: "cita-3", dia: 1, hora: "11:00", cliente: "Cliente de ejemplo C", servicio: "lectura-de-runas", guia: "mateo-sanchez", estado: "solicitada" },
  { id: "cita-4", dia: 3, hora: "16:00", cliente: "Cliente de ejemplo D", servicio: "registros-akashicos", guia: "isabel-vega", estado: "confirmada" },
];

/** Envío gratis desde este monto (ejemplo del paquete: $999). */
export const ENVIO_GRATIS = 999;

/** `$320 MXN`, igual que `datos.js`. */
export const dinero = (n: number) => `$${n.toLocaleString("es-MX")} MXN`;
