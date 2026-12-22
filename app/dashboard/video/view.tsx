import Link from "next/link";
import { redirect } from "next/navigation";
import { Clapperboard, ExternalLink } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../../components/ui/card";
import { prisma } from "../../../lib/prisma";
import { getStaffPrincipal } from "../../../lib/rbac";
import { isRouteAllowedForRole } from "../../../lib/rbac-config";

export const dynamic = "force-dynamic";

/**
 * Video · datos reales.
 *
 * El video del Tour de marca sí vive en la base (`prisma.tourVideo`), así que
 * esta vista lo lista en lugar de mostrar clips de ejemplo. La edición de
 * capítulos se hace en `/dashboard/tour`.
 */
export default async function VideoPage() {
  const staff = await getStaffPrincipal();
  if (!staff) redirect("/login?callbackUrl=/dashboard/video");
  if (!isRouteAllowedForRole(staff.role, "/dashboard/video")) redirect("/dashboard/perfil");

  let videos: { id: string; title: string; videoUrl: string; chapters: number; updated: string; cta: string }[] = [];
  let fallo = false;

  try {
    const rows = await prisma.tourVideo.findMany({ orderBy: { updatedAt: "desc" }, take: 20 });
    videos = rows.map((video) => ({
      id: video.id,
      title: video.title,
      videoUrl: video.videoUrl,
      chapters: Array.isArray(video.chapters) ? (video.chapters as unknown[]).length : 0,
      updated: new Intl.DateTimeFormat("es-MX", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: "America/Tijuana",
      }).format(video.updatedAt),
      cta: video.ctaText,
    }));
  } catch (error) {
    console.error("No se pudo leer el video del tour:", error);
    fallo = true;
  }

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[.22em] text-dk-oro-tinta">Tu espacio creativo</p>
          <h1 className="mt-1 font-display text-3xl font-normal text-dk-cafe">Video</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-dk-humo">
            El video inmersivo del Tour de marca, con sus capítulos sincronizados.
          </p>
        </div>
        {isRouteAllowedForRole(staff.role, "/dashboard/tour") && (
          <Link
            href="/dashboard/tour"
            className="inline-flex items-center gap-2 rounded-full border border-dk-oro/45 bg-white px-4 py-2 text-xs font-medium text-dk-oro-tinta transition hover:bg-dk-arena/60"
          >
            <Clapperboard size={14} /> Editar el tour
          </Link>
        )}
      </header>

      {fallo && (
        <div className="rounded-[26px] border border-[#c8694b]/40 bg-[#f9ece8] px-5 py-4 text-sm text-[#8a3522]">
          No se pudo consultar la base de datos. Revisa <code>DATABASE_URL</code>.
        </div>
      )}

      {videos.length === 0 && !fallo && (
        <Card>
          <CardHeader>
            <CardTitle>Sin video publicado</CardTitle>
            <CardDescription>
              Todavía no hay un video del tour en la base. {isRouteAllowedForRole(staff.role, "/dashboard/tour") ? "Súbelo desde el editor del tour y aparecerá aquí." : "El equipo autorizado podrá subirlo desde el editor del tour."}
            </CardDescription>
          </CardHeader>
        </Card>
      )}

      <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
        {videos.map((video) => (
          <Card key={video.id} className="overflow-hidden">
            <div className="bg-dk-crema">
              {/\.(mp4|webm|ogg|mov)(\?|$)/i.test(video.videoUrl) ? (
                <video src={video.videoUrl} controls preload="metadata" className="aspect-video w-full" />
              ) : (
                <div className="grid aspect-video place-items-center text-sm text-dk-humo">Vista previa no disponible</div>
              )}
            </div>
            <CardHeader>
              <CardTitle>{video.title}</CardTitle>
              <CardDescription>
                {video.chapters} {video.chapters === 1 ? "capítulo" : "capítulos"} · actualizado el {video.updated}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-between gap-3">
              <span className="text-xs text-dk-humo">Botón: {video.cta}</span>
              <a
                href={video.videoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-dk-oro-tinta underline decoration-dk-oro/50 underline-offset-4 hover:text-dk-cafe"
              >
                Abrir <ExternalLink size={12} />
              </a>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
