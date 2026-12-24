import { redirect } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../../components/ui/card";
import { InfoForm } from "../../../components/dashboard/info-form";
import { prisma } from "../../../lib/prisma";
import { getStaffPrincipal } from "../../../lib/rbac";
import { isRouteAllowedForRole } from "../../../lib/rbac-config";
import { BRAND_EMAIL } from "@/lib/brand";
import type { InfoGeneral } from "./actions";

export const dynamic = "force-dynamic";

const KEYS: Record<keyof InfoGeneral, string> = {
  name: "business.name",
  description: "business.description",
  email: "business.email",
  phone: "business.phone",
  location: "business.location",
};

const FALLBACK: InfoGeneral = {
  name: "Dharma Kadabra",
  description: "Un espacio de bienestar, sabiduría ancestral y crecimiento consciente.",
  email: BRAND_EMAIL,
  phone: "",
  location: "Tijuana, Baja California, México",
};

/** Lee los valores guardados en `SystemSetting` (sin inventar los que falten). */
async function loadInfo(): Promise<{ info: InfoGeneral; fallo: boolean }> {
  try {
    const rows = await prisma.systemSetting.findMany({
      where: { key: { in: Object.values(KEYS) } },
      select: { key: true, value: true },
    });
    const stored = new Map(rows.map((row) => [row.key, row.value]));
    return {
      info: {
        name: stored.get(KEYS.name) ?? FALLBACK.name,
        description: stored.get(KEYS.description) ?? FALLBACK.description,
        email: stored.get(KEYS.email) ?? FALLBACK.email,
        phone: stored.get(KEYS.phone) ?? FALLBACK.phone,
        location: stored.get(KEYS.location) ?? FALLBACK.location,
      },
      fallo: false,
    };
  } catch (error) {
    console.error("No se pudo leer la información general:", error);
    return { info: FALLBACK, fallo: true };
  }
}

export default async function InfoPage() {
  const staff = await getStaffPrincipal();
  if (!staff) redirect("/login?callbackUrl=/dashboard/info");
  if (!isRouteAllowedForRole(staff.role, "/dashboard/info")) redirect("/dashboard/perfil");

  const { info, fallo } = await loadInfo();

  return (
    <div className="mx-auto max-w-4xl space-y-7">
      <header>
        <p className="text-[11px] font-semibold uppercase tracking-[.22em] text-dk-oro-tinta">Marca · Contacto</p>
        <h1 className="mt-1 font-display text-3xl font-normal text-dk-cafe">Información general</h1>
        <p className="mt-2 text-dk-humo">Los datos que representan a Dharma Kadabra.</p>
      </header>

      {fallo && (
        <div className="rounded-[26px] border border-[#c8694b]/40 bg-[#f9ece8] px-5 py-4 text-sm text-[#8a3522]">
          No se pudo leer la base de datos; se muestran los valores por defecto y no se guardará nada hasta que vuelva.
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Datos del negocio</CardTitle>
          <CardDescription>Se guardan en la base de datos y se reutilizan en el sitio.</CardDescription>
        </CardHeader>
        <CardContent>
          <InfoForm initial={info} />
        </CardContent>
      </Card>
    </div>
  );
}
