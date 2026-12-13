import { redirect } from "next/navigation";
import { PerfilForm } from "../../../components/dashboard/perfil-form";
import { ROLE_PERMISSIONS } from "../../../lib/rbac-config";
import { getStaffPrincipal } from "../../../lib/rbac";

export const dynamic = "force-dynamic";

/**
 * Mi perfil · datos reales de la sesión.
 * El nombre se guarda con `PATCH /api/users/:id` (misma ruta que usa el panel
 * de Admin), así que el cambio persiste y se ve en todo el sitio.
 */
export default async function PerfilPage() {
  const staff = await getStaffPrincipal();
  if (!staff) redirect("/login?callbackUrl=/dashboard/perfil");

  return (
    <PerfilForm
      userId={staff.id}
      initialName={staff.name}
      email={staff.email}
      roleLabel={ROLE_PERMISSIONS[staff.role].label}
    />
  );
}
