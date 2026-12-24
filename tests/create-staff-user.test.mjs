// Regresión: `npm run staff:create` guardaba un campo inexistente (`password`) y
// un hash bcrypt que el login no acepta.
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";
import { createStaffUser, StaffUserError } from "../scripts/create-staff-user.mjs";

/** Imita la tabla `User`: exige `passwordHash`, rechaza campos ajenos y correos repetidos. */
const FIELDS = ["name", "email", "passwordHash", "role", "active"];
const users = [];
globalThis.__staffPrisma = {
  user: {
    async create({ data }) {
      const unknown = Object.keys(data).find((key) => !FIELDS.includes(key));
      if (unknown) throw new Error(`Unknown argument \`${unknown}\`.`);
      if (!data.passwordHash) throw new Error("Argument `passwordHash` is missing.");
      if (users.some((user) => user.email === data.email)) {
        throw Object.assign(new Error("Unique constraint failed"), { code: "P2002" });
      }
      const user = { id: `u${users.length + 1}`, ...data };
      users.push(user);
      return user;
    },
    async findUnique({ where }) {
      return users.find((user) => user.email === where.email) ?? null;
    },
  },
};

// El login real (`lib/auth.ts`) importa sin extensión y abre Prisma. Se sustituye la
// base y el envoltorio CommonJS de NextAuth, que Node no resuelve como lo hace Next.
const STUBS = {
  "./prisma": "export const prisma = globalThis.__staffPrisma;",
  "next-auth/providers/credentials": "export default (options) => ({ options });",
};
registerHooks({
  resolve(specifier, context, next) {
    if (!context.parentURL?.endsWith("/lib/auth.ts")) return next(specifier, context);
    if (STUBS[specifier]) return { url: `data:text/javascript,${STUBS[specifier]}`, shortCircuit: true };
    return next(specifier.startsWith("./") ? `${specifier}.ts` : specifier, context);
  },
});
const { authOptions } = await import("../lib/auth.ts");
const login = (email, password) => authOptions.providers[0].options.authorize({ email, password });

const paola = { name: "Paola Hernández", email: " Paola@Ejemplo.mx ", password: "clave-de-prueba" };

test("la cuenta se crea ADMIN y activa, y entra con el login actual", async () => {
  await createStaffUser(globalThis.__staffPrisma, paola);
  assert.equal(users.length, 1);
  assert.equal(users[0].role, "ADMIN");
  assert.equal(users[0].active, true);
  assert.equal(users[0].email, "paola@ejemplo.mx");
  assert.equal((await login("Paola@Ejemplo.mx", paola.password))?.role, "ADMIN");
  assert.equal(await login("paola@ejemplo.mx", "otra-clave"), null);
});

test("un correo repetido da un error controlado y no cambia la cuenta", async () => {
  const before = structuredClone(users);
  await assert.rejects(
    createStaffUser(globalThis.__staffPrisma, { ...paola, name: "Otra", password: "otra-clave" }),
    (error) => error instanceof StaffUserError && /Ya existe una cuenta/.test(error.message),
  );
  assert.deepEqual(users, before);
});

test("los datos inválidos se rechazan antes de tocar la base", async () => {
  for (const bad of [{ name: "" }, { email: "sin-arroba" }, { password: "corta" }]) {
    await assert.rejects(createStaffUser({}, { ...paola, ...bad }), StaffUserError);
  }
});
