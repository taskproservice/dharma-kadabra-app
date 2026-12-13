"use server";

/**
 * Información general del negocio · persistencia real.
 *
 * Se guarda en `SystemSetting` (clave/valor), que ya existe en el esquema: no
 * se añaden columnas ni tablas. Claves usadas:
 *   business.name · business.description · business.email
 *   business.phone · business.location
 *
 * Cualquier miembro del panel con acceso a `/dashboard/info` puede guardar; el
 * middleware y la propia página ya exigen sesión de equipo, y aquí se vuelve a
 * comprobar para que la Server Action no sea un atajo.
 */

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "../../../lib/prisma";
import { getStaffPrincipal } from "../../../lib/rbac";
import { isRouteAllowedForRole } from "../../../lib/rbac-config";

const schema = z.object({
  name: z.string().trim().min(2, "El nombre comercial necesita al menos 2 caracteres.").max(120),
  description: z.string().trim().max(600).default(""),
  email: z.string().trim().email("Ese correo no es válido.").max(160),
  phone: z.string().trim().max(40).default(""),
  location: z.string().trim().max(160).default(""),
});

export type InfoGeneral = z.infer<typeof schema>;

const KEYS: Record<keyof InfoGeneral, string> = {
  name: "business.name",
  description: "business.description",
  email: "business.email",
  phone: "business.phone",
  location: "business.location",
};

export async function guardarInfoGeneral(input: InfoGeneral): Promise<{ ok: true } | { ok: false; error: string }> {
  const staff = await getStaffPrincipal();
  if (!staff) return { ok: false, error: "Tu sesión expiró. Vuelve a entrar." };
  if (!isRouteAllowedForRole(staff.role, "/dashboard/info")) {
    return { ok: false, error: "Tu rol no puede editar esta información." };
  }

  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Revisa los datos del formulario." };
  }

  try {
    await prisma.$transaction(
      (Object.keys(KEYS) as (keyof InfoGeneral)[]).map((field) =>
        prisma.systemSetting.upsert({
          where: { key: KEYS[field] },
          update: { value: parsed.data[field] },
          create: { key: KEYS[field], value: parsed.data[field] },
        }),
      ),
    );
    revalidatePath("/dashboard/info");
    return { ok: true };
  } catch (error) {
    console.error("No se pudo guardar la información general:", error);
    return { ok: false, error: "No se pudo guardar. Revisa la conexión con la base de datos." };
  }
}
