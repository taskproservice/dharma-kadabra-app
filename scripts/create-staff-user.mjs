/**
 * Crea una cuenta ADMIN del EQUIPO para entrar a /login → /dashboard.
 *
 * Uso (con DATABASE_URL configurada):
 *   npm run staff:create
 *
 * Solo da de alta: si el correo ya existe, avisa y no cambia nada. El resto del
 * equipo se crea, activa o desactiva desde /dashboard/admin.
 */
import { randomBytes, scryptSync } from "node:crypto";
import { createInterface } from "node:readline";
import { pathToFileURL } from "node:url";
import { z } from "zod";

/** Error esperado: se muestra solo el mensaje, sin traza. */
export class StaffUserError extends Error {}

/** Mismas reglas que POST /api/users. */
const staffSchema = z.object({
  name: z.string().trim().min(2, "Escribe el nombre completo.").max(120, "El nombre es demasiado largo."),
  email: z.string().trim().toLowerCase().email("El correo no es válido.").max(180, "El correo es demasiado largo."),
  password: z
    .string()
    .min(8, "La contraseña debe tener al menos 8 caracteres.")
    .max(128, "La contraseña no puede pasar de 128 caracteres."),
});

/**
 * Mismo formato que `hashPassword` de `lib/password.ts` (`salt:digest` en hex).
 * Se repite porque Node no siempre puede importar TypeScript; el test comprueba
 * que el login acepte este hash.
 */
function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${scryptSync(password, salt, 64).toString("hex")}`;
}

export async function createStaffUser(prisma, input) {
  const parsed = staffSchema.safeParse(input);
  if (!parsed.success) throw new StaffUserError(parsed.error.issues[0].message);
  const { name, email, password } = parsed.data;

  try {
    return await prisma.user.create({
      data: { name, email, passwordHash: hashPassword(password), role: "ADMIN", active: true },
      select: { id: true, name: true, email: true, role: true, active: true },
    });
  } catch (error) {
    if (error?.code === "P2002") {
      throw new StaffUserError(`Ya existe una cuenta con el correo ${email}. No se cambió nada.`);
    }
    throw error;
  }
}

async function main() {
  const rl = createInterface({ input: process.stdin });
  const lines = rl[Symbol.asyncIterator]();
  const ask = async (label) => {
    process.stdout.write(label);
    return (await lines.next()).value ?? "";
  };

  console.log("--- Crear cuenta ADMIN del equipo ---");
  const name = await ask("Nombre completo: ");
  const email = await ask("Correo electrónico: ");
  const password = await ask("Contraseña (mínimo 8 caracteres): ");
  rl.close();

  // El cliente se genera en `src/generated/prisma`; `@prisma/client` no está inicializado.
  const { PrismaClient } = await import("../src/generated/prisma/index.js");
  const prisma = new PrismaClient();
  try {
    const user = await createStaffUser(prisma, { name, email, password });
    console.log(`\n✅ Cuenta ${user.role} creada y activa: ${user.email}`);
  } finally {
    await prisma.$disconnect();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error instanceof StaffUserError ? `\n✖ ${error.message}` : error);
    process.exitCode = 1;
  });
}
