/**
 * Metadata social (Open Graph + Twitter) de las páginas públicas.
 *
 * Next no fusiona `openGraph` en profundidad: si una ruta lo define, reemplaza
 * el del layout. Por eso cada ruta genera el objeto completo con este helper.
 * Las imágenes viven en `public/og/` (1200×630) y se regeneran con
 * `node scripts/generate-og-images.mjs`.
 */

import type { Metadata } from "next";

export const OG_SIZE = { width: 1200, height: 630 } as const;

export type OgImage =
  | "inicio"
  | "tienda"
  | "lecturas"
  | "planes"
  | "runas"
  | "akashicos"
  | "agenda"
  | "equipo"
  | "paola"
  | "danilo"
  | "elena"
  | "cuenta"
  | "legal";

/** Origen público: dominio configurado o el que Vercel asigna al despliegue. */
export function siteUrl(env: Partial<NodeJS.ProcessEnv> = process.env): URL {
  // En previews manda el host de la rama, para que og:image resuelva ahí mismo.
  const vercel =
    env.VERCEL_ENV === "production"
      ? env.VERCEL_PROJECT_PRODUCTION_URL
      : env.VERCEL_BRANCH_URL || env.VERCEL_URL;
  const configured = env.VERCEL_ENV === "preview" ? "" : env.NEXT_PUBLIC_APP_URL?.trim();
  const value = configured || (vercel ? `https://${vercel}` : "http://localhost:3000");
  try {
    return new URL(value);
  } catch {
    return new URL("http://localhost:3000");
  }
}

type PageMetadata = {
  title: string;
  description: string;
  /** Ruta canónica, relativa a `metadataBase`. */
  path: string;
  image: OgImage;
  /** Sustituye la imagen estática por una generada (p. ej. la ficha de producto). */
  imageUrl?: string;
};

export function pageMetadata({ title, description, path, image, imageUrl }: PageMetadata): Metadata {
  const images = [{ url: imageUrl ?? `/og/${image}.jpg`, alt: title, ...OG_SIZE }];
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "es_MX",
      siteName: "Dharma Kadabra",
      title,
      description,
      url: path,
      images,
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
