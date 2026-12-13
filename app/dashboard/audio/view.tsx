import { redirect } from "next/navigation";
import { FileAudio, Headphones } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../../components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../../components/ui/table";
import { prisma } from "../../../lib/prisma";
import { getStaffPrincipal } from "../../../lib/rbac";
import { isRouteAllowedForRole } from "../../../lib/rbac-config";

export const dynamic = "force-dynamic";

/**
 * Audios · datos reales.
 *
 * Antes esta vista era una biblioteca de ejemplo con pistas de internet. Ahora
 * muestra los audios que de verdad se vendieron (`prisma.audioPurchase`). La
 * carga de archivos nuevos sigue pendiente (no hay modelo de biblioteca), así
 * que se anuncia en vez de simularse.
 */
export default async function AudioPage() {
  const staff = await getStaffPrincipal();
  if (!staff) redirect("/login?callbackUrl=/dashboard/audio");
  if (!isRouteAllowedForRole(staff.role, "/dashboard/audio")) redirect("/dashboard/perfil");

  let rows: { id: string; title: string; customer: string; date: string; url: string | null }[] = [];
  let fallo = false;

  try {
    // La colaboradora solo ve los audios de sus propias consultantes.
    const purchases = await prisma.audioPurchase.findMany({
      orderBy: { purchasedAt: "desc" },
      take: 200,
      include: { customer: { select: { name: true, email: true } } },
    });
    rows = purchases.map((purchase) => ({
      id: purchase.id,
      title: purchase.title,
      customer: purchase.customer.name,
      date: new Intl.DateTimeFormat("es-MX", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: "America/Tijuana",
      }).format(purchase.purchasedAt),
      url: purchase.audioUrl,
    }));
  } catch (error) {
    console.error("No se pudieron leer los audios:", error);
    fallo = true;
  }

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[.22em] text-dk-oro-tinta">Tu espacio creativo</p>
          <h1 className="mt-1 font-display text-3xl font-normal text-dk-cafe">Audios</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-dk-humo">
            Los audios entregados a la comunidad desde Mi Cuenta, leídos en vivo de la base de datos.
          </p>
        </div>
        <span className="rounded-full border border-dk-linea bg-white px-4 py-2 text-xs text-dk-humo">
          {rows.length} audios entregados
        </span>
      </header>

      {fallo && (
        <div className="rounded-[26px] border border-[#c8694b]/40 bg-[#f9ece8] px-5 py-4 text-sm text-[#8a3522]">
          No se pudo consultar la base de datos. Revisa <code>DATABASE_URL</code>.
        </div>
      )}

      <Card>
        <CardHeader className="flex-row flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle>Audios entregados</CardTitle>
            <CardDescription>El enlace se abre en otra pestaña para escucharlo o descargarlo.</CardDescription>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full border border-dashed border-dk-oro/50 px-3 py-1 text-[11px] text-dk-oro-tinta">
            <FileAudio size={13} /> Subir biblioteca · Próximamente
          </span>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Audio</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>Fecha</TableHead>
                <TableHead className="text-right">Enlace</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="font-medium">
                    <span className="inline-flex items-center gap-2"><Headphones size={15} className="text-dk-oro-tinta" /> {row.title}</span>
                  </TableCell>
                  <TableCell>{row.customer}</TableCell>
                  <TableCell className="whitespace-nowrap">{row.date}</TableCell>
                  <TableCell className="text-right">
                    {row.url ? (
                      <a
                        href={row.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-sm font-medium text-dk-oro-tinta underline decoration-dk-oro/50 underline-offset-4 hover:text-dk-cafe"
                      >
                        Escuchar
                      </a>
                    ) : (
                      <span className="text-xs text-dk-humo">Sin archivo</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {rows.length === 0 && !fallo && (
            <p className="py-10 text-center text-sm text-dk-humo">
              Aún no hay audios entregados. Aparecerán aquí cuando se registre una compra en Mi Cuenta.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
