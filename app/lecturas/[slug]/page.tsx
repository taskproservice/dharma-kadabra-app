/**
 * Respaldo para `/lecturas/akashicos`; las URL conocidas tienen rutas explícitas.
 * No genera parámetros estáticos: nunca compite con esas rutas en producción.
 * Los slugs desconocidos siguen devolviendo 404.
 */

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AkashicLanding } from "@/components/akashic/akashic-landing";
import { akashicContent } from "@/data/akashic-content";
import { pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  if (slug !== "akashicos") return {};
  return pageMetadata({
    ...akashicContent.seo,
    path: "/lecturas/akashicos",
    image: "akashicos",
  });
}

export default async function LecturaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (slug !== "akashicos") notFound();
  return <AkashicLanding />;
}
