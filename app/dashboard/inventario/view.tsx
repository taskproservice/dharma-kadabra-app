import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { InventarioClient } from "../../../components/dashboard/inventario-client";
import { getStaffPrincipal } from "../../../lib/rbac";

export const dynamic = "force-dynamic";

/**
 * Holistic Store · Panel administrativo: inventario con alertas de stock,
 * plantillas visuales por categoría, venta rápida (POS del staff) y
 * generador de video comercial IA. Solo ADMIN (ver API_PERMISSIONS).
 */
const TABS_VALIDAS = ["inventario", "plantillas", "venta", "video"] as const;
type Tab = (typeof TABS_VALIDAS)[number];

export default async function InventarioPage({
  searchParams,
}: {
  searchParams?: Promise<{ tab?: string | string[] }>;
}) {
  const staff = await getStaffPrincipal();
  if (!staff) redirect("/login?callbackUrl=/dashboard/inventario");

  if (staff.role !== "ADMIN") {
    return (
      <div className="grid min-h-[50vh] place-items-center px-4">
        <div className="w-full max-w-md rounded-2xl border border-dk-oro/40 bg-white/70 p-8 text-center backdrop-blur-xl">
          <ShieldAlert size={30} className="mx-auto text-dk-oro-tinta" />
          <h1 className="mt-4 font-display text-2xl text-dk-cafe">Módulo restringido</h1>
          <p className="mt-2 text-sm leading-6 text-dk-humo">
            El inventario de Holistic Store solo está disponible para la administradora.
          </p>
          <Link
            href="/dashboard"
            className="mt-6 inline-flex items-center justify-center rounded-xl border border-dk-oro/40 bg-dk-oro/10 px-5 py-2.5 text-sm font-medium text-dk-oro-tinta transition hover:bg-dk-oro/20"
          >
            Volver al inicio
          </Link>
        </div>
      </div>
    );
  }

  const tabRaw = (await searchParams)?.tab;
  const tab = Array.isArray(tabRaw) ? tabRaw[0] : tabRaw;
  const initialTab: Tab = TABS_VALIDAS.includes(tab as Tab) ? (tab as Tab) : "inventario";

  return <InventarioClient initialTab={initialTab} />;
}
