import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "../../../../lib/prisma";
import { canEditOwnStaffName, canPerform, forbidden, getPrincipal, parseRole, ROLES, unauthorized, type Role } from "../../../../lib/rbac";

export const dynamic = "force-dynamic";

/**
 * Panel Admin e Ingeniería · actualizar un miembro del equipo.
 * PATCH /api/users/:id → nombre, rol y estado activo/inactivo (solo ADMIN e ENGINEER).
 * El resto del equipo solo puede editar su propio nombre. Nadie puede desactivarse
 * ni cambiarse el rol a sí mismo.
 */

const STAFF_ROLES = ROLES.filter((role) => role !== "CLIENT");
const patchSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  role: z.enum(STAFF_ROLES as [Role, ...Role[]]).optional(),
  active: z.boolean().optional(),
});

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  let principal: Awaited<ReturnType<typeof getPrincipal>>;
  try {
    principal = await getPrincipal();
  } catch (error) {
    console.error("Error al autorizar la edición de usuario:", error);
    return NextResponse.json({ error: "No fue posible verificar tu sesión. Inténtalo de nuevo." }, { status: 500 });
  }
  if (!principal) return unauthorized();

  const { id } = await params;
  const canManageUsers = canPerform(principal.role, "users", "PATCH");
  const body = await request.json().catch(() => null);
  const ownNameOnly = canEditOwnStaffName(principal, id, body);
  if (!canManageUsers && !ownNameOnly) return forbidden();

  const parsed = patchSchema.safeParse(body);
  if (!parsed.success || Object.keys(parsed.data).length === 0) {
    return NextResponse.json({ error: "No hay cambios válidos que aplicar." }, { status: 400 });
  }

  const selfId = principal.kind === "staff" ? principal.id : "";
  if (id === selfId && (parsed.data.active === false || parsed.data.role !== undefined)) {
    // Se evita el bloqueo accidental de la propia cuenta administradora.
    return NextResponse.json(
      { error: "No puedes cambiar tu propio rol ni desactivar tu cuenta." },
      { status: 400 },
    );
  }

  const data: { name?: string; role?: Role; active?: boolean } = {};
  if (parsed.data.name !== undefined) data.name = parsed.data.name;
  if (canManageUsers && parsed.data.role !== undefined) data.role = parseRole(parsed.data.role) ?? undefined;
  if (canManageUsers && parsed.data.active !== undefined) data.active = parsed.data.active;

  try {
    const user = await prisma.user.update({
      where: { id },
      data,
      select: { id: true, name: true, email: true, role: true, active: true, createdAt: true },
    });
    return NextResponse.json({ user });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2025") {
      return NextResponse.json({ error: "El usuario ya no existe." }, { status: 404 });
    }
    console.error("Error al actualizar el usuario:", error);
    return NextResponse.json({ error: "No fue posible actualizar el usuario." }, { status: 500 });
  }
}
