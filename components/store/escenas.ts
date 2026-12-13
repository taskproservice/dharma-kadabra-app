/**
 * Escenas del hero ritual · Dharma Kadabra 2027
 *
 * Cinco escenas, en este orden y no en otro: Runas → Pulseras → Collares →
 * Lecturas de Tarot → Limpieza Energética. El orden es parte del guion
 * (`docs/STORE_2027_MASTER.md` §2), no una lista de categorías.
 *
 * Las fotos son las reales del repo (`public/images/`). Se eligieron horizontales
 * y grandes porque van a sangre completa: una foto de catálogo estirada a
 * pantalla se ve blanda. Cuando existan los clips, basta con definir
 * `NEXT_PUBLIC_STORE_HERO_VIDEO_<ESCENA>` y `HeroRitual` cambia la foto por el
 * video de esa escena sin tocar nada más.
 */

export type EscenaId = "runas" | "pulseras" | "collares" | "tarot" | "limpieza";

export type Escena = {
  id: EscenaId;
  etiqueta: string;
  titulo: string;
  cta: string;
  href: string;
  /** Filtro del catálogo que activa el botón (si aplica). */
  filtro?: "Pulseras" | "Cadenas";
  imagen: string;
  alt: string;
  /** Punto de la foto que debe quedar a la vista (`object-position`). */
  foco: string;
};

export const ESCENAS: Escena[] = [
  {
    id: "runas",
    etiqueta: "Runas",
    titulo: "El lenguaje de la piedra",
    cta: "Consultar las runas",
    href: "/servicios/runas",
    imagen: "/images/runas/runas-sobre-madera.jpg",
    alt: "Runas grabadas sobre madera, con una vela y humo de incienso",
    foco: "62% 55%",
  },
  {
    id: "pulseras",
    etiqueta: "Pulseras",
    titulo: "Intención en la muñeca",
    cta: "Ver pulseras",
    href: "#coleccion",
    filtro: "Pulseras",
    imagen: "/images/store-banner/banner-pulseras.jpg",
    alt: "Pulseras de piedra natural y ámbar sobre papel de algodón",
    foco: "55% 52%",
  },
  {
    id: "collares",
    etiqueta: "Collares",
    titulo: "Cerca del corazón",
    cta: "Ver collares",
    href: "#coleccion",
    filtro: "Cadenas",
    imagen: "/images/store-banner/banner-cadenas.jpg",
    alt: "Collares dorados con colgantes de luna y sol sobre pizarra",
    foco: "52% 55%",
  },
  {
    id: "tarot",
    etiqueta: "Lecturas de Tarot",
    titulo: "Preguntar con calma",
    cta: "Agendar lectura",
    href: "/agenda",
    imagen: "/images/hero/sabiduria-ancestral.jpg",
    alt: "Libro antiguo abierto con un amuleto dorado y un compás de bronce",
    foco: "58% 55%",
  },
  {
    id: "limpieza",
    etiqueta: "Limpieza Energética",
    titulo: "Soltar para volver",
    cta: "Agendar limpieza",
    href: "/agenda",
    imagen: "/images/productos/vela-intencion.jpg",
    alt: "Vela encendida con hierbas y cuarzos sobre una mesa de madera",
    foco: "48% 55%",
  },
];

/** Filtro del catálogo que activa cada escena (para el hero). */
export const FILTRO_POR_ESCENA: Partial<Record<EscenaId, "Pulseras" | "Cadenas">> = {
  pulseras: "Pulseras",
  collares: "Cadenas",
};
