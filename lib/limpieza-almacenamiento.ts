/**
 * Limpieza de almacenamiento del navegador · Dharma Kadabra
 *
 * El proyecto pasó por varios prototipos (Vyro, demo de tienda, simuladores
 * del panel) que dejaron claves en `localStorage` y `sessionStorage`. Esas
 * claves ya no significan nada y algunas —un «bypass» de sesión, un carrito
 * viejo— pueden confundir a la app o a quien la audite.
 *
 * Reglas de esta limpieza:
 *  · **Lista cerrada**: solo se borran nombres que ya conocemos. Nunca se
 *    barre por prefijo `dk-` completo, porque ahí vive lo legítimo.
 *  · **Nunca se toca** el carrito vigente (`dk-holistic-cart-v1`), la marca
 *    de versión (`dk-almacen-version`), las cookies httpOnly de sesión
 *    (`next-auth.*`, `dk_customer_session`) ni la cookie de previsualización
 *    de rol del panel (`dk_role_preview`).
 *  · Es idempotente y silenciosa: se puede llamar en cada carga.
 */

/** Claves que la app usa hoy y que jamás deben borrarse. */
export const CLAVES_VIGENTES = ["dk-holistic-cart-v1", "dk-almacen-version"] as const;

/** Versión del esquema de almacenamiento. Cambiarla fuerza una nueva pasada. */
export const VERSION_ALMACEN = "2027.12";

/**
 * Prefijos de claves de prototipos/pruebas. Se comparan en minúsculas.
 * `cart-` y `carrito` solo alcanzan nombres antiguos, no al carrito actual
 * (que empieza por `dk-holistic-cart-v1` y está en `CLAVES_VIGENTES`).
 */
const PREFIJOS_OBSOLETOS = [
  "dk-cart",
  "dk-carrito",
  "dk-bolsa",
  "dk-session",
  "dk-auth-token",
  "dk-preview-role",
  "dk-bypass",
  "carrito",
  "cart-",
  "vyro",
  "demo-",
  "dharma-demo",
  "bypass",
  "paola-test",
  "prueba-",
] as const;

/** Nombres exactos de claves antiguas que no caen en un prefijo. */
const CLAVES_OBSOLETAS = ["dk_user", "dk_cliente", "dk_customer", "dk_admin", "dk_role"] as const;

/** Cookies de pruebas que sí se pueden borrar desde JavaScript. */
export const COOKIES_OBSOLETAS = [
  "vyro_session",
  "vyro_user",
  "demo_session",
  "dharma_demo",
  "dk_bypass",
  "dk_demo_session",
] as const;

/** ¿Esta clave es de un prototipo viejo? Expuesta para poder probarla. */
export function esClaveObsoleta(clave: string): boolean {
  if (!clave) return false;
  if ((CLAVES_VIGENTES as readonly string[]).includes(clave)) return false;
  if ((CLAVES_OBSOLETAS as readonly string[]).includes(clave)) return true;
  const minusculas = clave.toLowerCase();
  return PREFIJOS_OBSOLETOS.some((prefijo) => minusculas.startsWith(prefijo));
}

/**
 * Borra del almacenamiento las claves obsoletas y devuelve las eliminadas.
 * Se recorre al revés porque `removeItem` reordena los índices.
 */
export function limpiarAlmacenamiento(almacen: Storage): string[] {
  const eliminadas: string[] = [];
  for (let i = almacen.length - 1; i >= 0; i -= 1) {
    const clave = almacen.key(i);
    if (clave && esClaveObsoleta(clave)) {
      almacen.removeItem(clave);
      eliminadas.push(clave);
    }
  }
  return eliminadas;
}

/**
 * Caduca las cookies de prueba no httpOnly. Las de sesión reales son
 * httpOnly: el navegador no las expone aquí y esta función no las ve.
 */
export function limpiarCookiesObsoletas(): string[] {
  if (typeof document === "undefined") return [];
  const presentes = new Set(
    document.cookie
      .split(";")
      .map((par) => par.split("=")[0]?.trim())
      .filter(Boolean),
  );

  const eliminadas: string[] = [];
  for (const nombre of COOKIES_OBSOLETAS) {
    if (!presentes.has(nombre)) continue;
    document.cookie = `${nombre}=; Max-Age=0; path=/; SameSite=Lax`;
    eliminadas.push(nombre);
  }
  return eliminadas;
}
