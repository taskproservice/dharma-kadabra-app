import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Sincronización resiliente de Prisma para `npm run build` y `postinstall`.
 *
 * - `generate-only` (build / postinstall): SOLO genera el cliente y nunca toca
 *   la base de datos. Si el entorno no alcanza el mirror de binarios nativos,
 *   genera el cliente tipado con `--no-engine` (motor WASM local).
 * - `sync` (`npm run db:push` / `npm run db:sync`): primero aplica el esquema
 *   con `prisma db push` y luego regenera el cliente, para que la terminal
 *   quede lista para `next dev`.
 *
 * IMPORTANTE (Vercel): el build de producción (`npm run build` y `postinstall`)
 * usa `generate-only` y NUNCA toca la base de datos. Ejecutar `db push` durante
 * la compilación hace fallar el despliegue (`Command "npm run build" exited
 * with 1`) cuando la red del builder no alcanza el mirror de motores de Prisma
 * o la base de datos (pooler/directa). Las migraciones se aplican fuera del
 * pipeline de build con `npm run db:push`.
 *
 * ---------------------------------------------------------------------------
 * POR QUÉ SE INVOCA AL CLI LOCAL Y NO A `npx` A SECAS
 * ---------------------------------------------------------------------------
 * `npx prisma` resuelve al binario LOCAL si existe; si no existe (clon recién
 * bajado, `node_modules` vacío, `postinstall` antes de instalar devDependencies)
 * `npx` DESCARGA la última versión publicada. Con Node 24 / npm 11 eso pasó a
 * ser Prisma 8, que eliminó `generate`:
 *
 *   ✘ [CLI.V7_COMMAND] `prisma generate` is a Prisma 7 command and is not
 *     available in Prisma 8
 *
 * Ese texto rojo es el error de terminal que veíamos. Aquí:
 *   1. Ejecutamos el CLI instalado con `process.execPath` (misma versión de
 *      Node que el script, sin depender de shims `.cmd`/PATH en Node 24).
 *   2. Si no hay CLI local, pedimos SIEMPRE la versión fijada en package.json
 *      (`prisma@6.19.3`), nunca `latest`.
 *   3. Los fallos de red del mirror de motores NO se imprimen como error: se
 *      reintenta con `--no-engine`, que genera el cliente sin binarios.
 */
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const mode = process.argv[2] ?? "sync";
const generateOnly = mode === "generate-only";

/** Versión de Prisma pedida por el proyecto (nunca `latest`). */
function pinnedVersion() {
  try {
    const pkg = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8"));
    const raw = pkg.devDependencies?.prisma ?? pkg.dependencies?.prisma ?? "6.19.3";
    return raw.replace(/^[^\d]*/, "") || "6.19.3";
  } catch {
    return "6.19.3";
  }
}

/** CLI de Prisma instalado en `node_modules` (se ejecuta con Node, no con shim). */
function localCli() {
  const candidates = [
    path.join(root, "node_modules", "prisma", "build", "index.js"),
    path.join(root, "node_modules", "@prisma", "cli", "build", "index.js"),
  ];
  return candidates.find((candidate) => existsSync(candidate)) ?? null;
}

/**
 * Entorno silencioso: sin avisos de actualización de npm ni telemetría de
 * Prisma. En Node 24 esos avisos salen en rojo-amarillo y ensucian la terminal
 * aunque el script haya funcionado.
 */
const baseEnv = {
  ...process.env,
  NO_UPDATE_NOTIFIER: "1",
  NPM_CONFIG_UPDATE_NOTIFIER: "false",
  NPM_CONFIG_FUND: "false",
  NPM_CONFIG_AUDIT: "false",
  CHECKPOINT_DISABLE: "1",
};

function prisma(args, extraEnv = {}) {
  const env = { ...baseEnv, ...extraEnv };
  const cli = localCli();

  const result = cli
    ? spawnSync(process.execPath, [cli, ...args], {
        cwd: root,
        stdio: "pipe",
        encoding: "utf8",
        env,
      })
    : spawnSync(
        process.platform === "win32" ? "npx.cmd" : "npx",
        ["--yes", `prisma@${pinnedVersion()}`, ...args],
        { cwd: root, stdio: "pipe", encoding: "utf8", env },
      );

  // `spawnSync` deja el fallo en `.error` cuando no pudo lanzar el proceso
  // (ENOENT en Node 24 si `npx` no está en PATH). Lo normalizamos a un string
  // para que nunca reviente con un stack trace.
  return {
    status: result.status ?? 1,
    stdout: result.stdout ?? "",
    stderr: result.stderr ?? result.error?.message ?? "",
  };
}

function isPlaceholderDatabaseUrl() {
  const dbUrl = (process.env.DATABASE_URL ?? "").trim();
  return (
    !dbUrl || dbUrl.includes("usuario:contraseña@host") || dbUrl.includes("localhost:5432/placeholder")
  );
}

/*
 * Aplicar el esquema a la base (`db push`) necesita los binarios de Prisma, no
 * el cliente generado; por eso, en modo sync, el push corre PRIMERO. Así el
 * comando termina con el cliente regenerado y listo para `next dev`.
 */
if (!generateOnly && !isPlaceholderDatabaseUrl()) {
  const push = spawnSync(
    localCli() ? process.execPath : process.platform === "win32" ? "npx.cmd" : "npx",
    localCli() ? [localCli(), "db", "push"] : ["--yes", `prisma@${pinnedVersion()}`, "db", "push"],
    { cwd: root, stdio: "inherit", env: baseEnv },
  );
  if (push.status !== 0) {
    console.error(
      [
        "",
        "[db:sync] `prisma db push` no pudo aplicar el esquema.",
        "Si el error dice «Added the required column `sku` … not possible to execute»,",
        "aplica primero el SKU sin perder datos:",
        "  node scripts/apply-sku.mjs",
        "y vuelve a ejecutar `npm run db:push`.",
      ].join("\n"),
    );
    process.exit(push.status ?? 1);
  }
}

const generated = prisma(["generate"]);
if (generated.status === 0) {
  process.stdout.write(generated.stdout);
} else {
  // Sin mirror de motores (red restringida / Vercel / offline): el cliente se
  // genera igual con el motor WASM. Esta condición es esperada, no un error.
  const fallback = prisma(["generate", "--no-engine"], {
    PRISMA_SCHEMA_ENGINE_BINARY: "/bin/true",
    PRISMA_QUERY_ENGINE_LIBRARY: "/bin/true",
    PRISMA_QUERY_ENGINE_BINARY: "/bin/true",
    PRISMA_ENGINES_CHECKSUM_IGNORE_MISSING: "1",
  });

  if (fallback.status !== 0) {
    process.stderr.write(
      [
        "",
        "[db:sync] no se pudo generar el cliente de Prisma.",
        localCli() ? "" : "`node_modules` no tiene Prisma instalado: ejecuta `npm install`.",
        fallback.stderr.trim() || generated.stderr.trim(),
        "",
      ]
        .filter(Boolean)
        .join("\n"),
    );
    process.exitCode = fallback.status ?? 1;
  } else {
    process.stdout.write(fallback.stdout);
    process.stdout.write(
      "\n[db:sync] mirror de motores inaccesible: cliente generado en modo WASM (--no-engine).\n",
    );
  }
}

if (!generateOnly && isPlaceholderDatabaseUrl()) {
  console.log("[db:sync] DATABASE_URL no configurada: se omite `prisma db push`.");
}
