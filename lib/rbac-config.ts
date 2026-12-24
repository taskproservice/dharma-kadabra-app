/**
 * Dharma Kadabra - Configuración RBAC (pura y edge-safe).
 *
 * Este módulo NO lee sesiones: solo describe qué puede hacer cada rol.
 * Lo importan el middleware (Edge), componentes cliente y `lib/rbac.ts`,
 * que es el que extrae la sesión verificada en el servidor.
 */

export type Role = "ADMIN" | "ENGINEER" | "COLLABORATOR" | "MARKETING" | "CLIENT";

export interface RoleConfig {
  role: Role;
  label: string;
  badge: string;
  description: string;
  isAllowed: (path: string) => boolean;
}

export const ROLES: Role[] = ["ADMIN", "ENGINEER", "COLLABORATOR", "MARKETING", "CLIENT"];

/**
 * Panel de inicio del dashboard según el rol. Es el destino automático tras
 * iniciar sesión en `/login` (sin `callbackUrl` explícito) y el punto al que
 * el middleware devuelve a cada rol cuando abre una ruta que no le pertenece.
 * Cada rol entra directo a su panel: Admin → Panel Admin, Ingeniería →
 * Panel Ingeniería, Marketing → Panel Marketing, etc.
 */
export const DASHBOARD_HOME_BY_ROLE: Record<Role, string> = {
  ADMIN: "/dashboard/admin",
  ENGINEER: "/dashboard/ingenieria",
  COLLABORATOR: "/dashboard/agenda",
  MARKETING: "/dashboard/marketing",
  CLIENT: "/dashboard/perfil",
};

/**
 * Objeto de configuración de módulos y permisos por rol.
 * Define con precisión qué rutas y módulos del Dashboard puede visualizar y acceder cada rol.
 */
export const ROLE_PERMISSIONS: Record<Role, RoleConfig> = {
  ADMIN: {
    role: "ADMIN",
    label: "Administradora",
    badge: "Acceso Total",
    description: "Acceso completo a todos los módulos y herramientas del sistema.",
    isAllowed: () => true, // Ve todo
  },
  ENGINEER: {
    role: "ENGINEER",
    label: "Ingeniero (Soporte)",
    badge: "Soporte Técnico",
    description: "Opera el sistema, cuida la salud técnica y atiende soporte.",
    // Ve todo excepto: Finanzas, Pasarela de Pagos, Planes, Runas, Panel Admin (solo
    // Paola) y Marketing (solo el CM).
    isAllowed: (path: string) => {
      const clean = path.split("?")[0].replace(/\/$/, "");
      const isForbidden =
        clean === "/dashboard/ventas" ||
        clean.startsWith("/dashboard/ventas/") ||
        clean === "/dashboard/pagos" ||
        clean.startsWith("/dashboard/pagos/") ||
        clean === "/dashboard/pasarela-pagos" ||
        clean.startsWith("/dashboard/pasarela-pagos/") ||
        clean === "/dashboard/planes" ||
        clean.startsWith("/dashboard/planes/") ||
        clean === "/dashboard/runas" ||
        clean.startsWith("/dashboard/runas/") ||
        clean === "/dashboard/admin" ||
        clean.startsWith("/dashboard/admin/") ||
        clean === "/dashboard/marketing" ||
        clean.startsWith("/dashboard/marketing/");
      return !isForbidden;
    },
  },
  COLLABORATOR: {
    role: "COLLABORATOR",
    label: "Colaboradora",
    badge: "Terapeuta / Guía",
    description: "Solo ve su propia Agenda (sus citas), disponibilidad, Perfil y Audios.",
    isAllowed: (path: string) => {
      const clean = path.split("?")[0].replace(/\/$/, "");
      const allowedPrefixes = [
        "/dashboard/agenda",
        "/dashboard/perfil",
        "/dashboard/audio",
      ];
      return (
        clean === "/dashboard" ||
        allowedPrefixes.some((allowed) => clean === allowed || clean.startsWith(allowed + "/"))
      );
    },
  },
  MARKETING: {
    role: "MARKETING",
    label: "Community Manager",
    badge: "Marketing & Redes",
    description: "Administra inventario, visibilidad de la tienda y métricas comerciales.",
    // Panel de Marketing (inventario y KPIs), Redes Sociales y contenido.
    isAllowed: (path: string) => {
      const clean = path.split("?")[0].replace(/\/$/, "");
      if (clean === "/dashboard") return true;
      const allowedPrefixes = [
        "/dashboard/marketing",
        "/dashboard/redes",
        "/dashboard/audio",
        "/dashboard/video",
        "/dashboard/perfil",
      ];
      return allowedPrefixes.some((allowed) => clean === allowed || clean.startsWith(allowed + "/"));
    },
  },
  CLIENT: {
    role: "CLIENT",
    label: "Cliente",
    badge: "Comunidad",
    description: "Vista de cliente con acceso a su perfil personal.",
    isAllowed: (path: string) => {
      const clean = path.split("?")[0].replace(/\/$/, "");
      if (clean === "/dashboard") return true;
      return clean === "/dashboard/perfil" || clean.startsWith("/dashboard/perfil/");
    },
  },
};

/**
 * Interpreta una cadena como un Rol válido del sistema.
 * Devuelve `null` si no es reconocible: nunca se asume ADMIN por defecto.
 */
export function parseRole(raw?: string | null): Role | null {
  if (!raw) return null;
  const upper = raw.trim().toUpperCase();
  return (ROLES as string[]).includes(upper) ? (upper as Role) : null;
}

/**
 * Verifica si un rol tiene autorización para acceder a una ruta del dashboard.
 */
export function isRouteAllowedForRole(role: Role, path: string): boolean {
  const config = ROLE_PERMISSIONS[role];
  return config ? config.isAllowed(path) : false;
}

/* -------------------------------------------------------------------------- */
/*                        Permisos de la API por recurso                       */
/* -------------------------------------------------------------------------- */

export type ApiAction = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
export type ApiResource =
  | "appointments"
  | "events"
  | "notifications"
  | "products"
  | "pos"
  | "store"
  | "tour"
  | "users"
  | "system"
  | "availability"
  | "analytics"
  | "memberships";

/**
 * Matriz de autorización de la API: recurso → método HTTP → roles permitidos.
 * Un método ausente equivale a "nadie" (denegado por defecto).
 *
 * - CLIENT corresponde a una cuenta de cliente con sesión iniciada en /mi-cuenta.
 *   Los handlers deben además verificar la propiedad del recurso (sus citas).
 * - El resto de roles corresponde al equipo autenticado con NextAuth.
 */
export const API_PERMISSIONS: Record<ApiResource, Partial<Record<ApiAction, readonly Role[]>>> = {
  appointments: {
    // GET/DELETE incluyen CLIENT: el handler de /api/appointments/[id] limita
    // el alcance a las citas propias de la sesión (cliente) o a las del
    // colaborador asignado. Nunca se pueden leer ni cancelar citas ajenas.
    GET: ["ADMIN", "ENGINEER", "COLLABORATOR", "CLIENT"],
    POST: ["ADMIN", "COLLABORATOR", "CLIENT"],
    PUT: ["ADMIN", "COLLABORATOR", "CLIENT"],
    PATCH: ["ADMIN", "COLLABORATOR", "CLIENT"],
    DELETE: ["ADMIN", "CLIENT"],
  },
  events: {
    GET: ["ADMIN", "ENGINEER", "MARKETING", "COLLABORATOR"],
    POST: ["ADMIN", "ENGINEER"],
    PUT: ["ADMIN", "ENGINEER"],
    PATCH: ["ADMIN", "ENGINEER"],
    DELETE: ["ADMIN"],
  },
  notifications: {
    // GET lo ejecuta Vercel Cron (con CRON_SECRET) o una administradora.
    GET: ["ADMIN"],
    // POST es el disparo manual desde la Agenda.
    POST: ["ADMIN", "ENGINEER"],
  },
  products: {
    // Catálogo interno: ADMIN, soporte y el CM (inventario de Marketing).
    GET: ["ADMIN", "ENGINEER", "MARKETING"],
    // Altas, edición y visibilidad del inventario: ADMIN y MARKETING.
    POST: ["ADMIN", "MARKETING"],
    PUT: ["ADMIN", "MARKETING"],
    PATCH: ["ADMIN", "MARKETING"],
    // Las bajas las reserva la administradora.
    DELETE: ["ADMIN"],
  },
  pos: {
    // Cobro en terminal: registra la venta en la base de datos.
    POST: ["ADMIN", "ENGINEER"],
  },
  store: {
    // Holistic Store · plantillas visuales por categoría: solo ADMIN.
    GET: ["ADMIN", "ENGINEER", "MARKETING"],
    PUT: ["ADMIN"],
    PATCH: ["ADMIN"],
  },
  tour: {
    // Tour de marca (video inmersivo del Hero). El GET es público (la landing
    // lo sirve a todos); la gestión del video y los capítulos es del equipo.
    GET: ["ADMIN", "ENGINEER", "MARKETING", "COLLABORATOR", "CLIENT"],
    POST: ["ADMIN", "ENGINEER"],
    PUT: ["ADMIN", "ENGINEER"],
    PATCH: ["ADMIN", "ENGINEER"],
    DELETE: ["ADMIN"],
  },
  users: {
    // Gestión de usuarios del equipo (crear, asignar rol, activar/desactivar):
    // solo Administración e Ingeniería. La interfaz vive en el Panel Admin
    // (/dashboard/admin) y en el Panel Ingeniería (/dashboard/ingenieria).
    // Ningún otro rol puede crear ni modificar cuentas ajenas. El nombre
    // propio del equipo se permite por separado en PATCH /api/users/:id.
    GET: ["ADMIN", "ENGINEER"],
    POST: ["ADMIN", "ENGINEER"],
    PUT: ["ADMIN", "ENGINEER"],
    PATCH: ["ADMIN", "ENGINEER"],
    DELETE: ["ADMIN", "ENGINEER"],
  },
  system: {
    // Salud del sistema y ajustes operativos (modo mantenimiento).
    GET: ["ADMIN", "ENGINEER"],
    POST: ["ADMIN", "ENGINEER"],
    PUT: ["ADMIN", "ENGINEER"],
    PATCH: ["ADMIN", "ENGINEER"],
  },
  availability: {
    // Cada colaborador administra su propia parrilla semanal.
    GET: ["ADMIN", "ENGINEER", "COLLABORATOR"],
    POST: ["ADMIN", "COLLABORATOR"],
    PUT: ["ADMIN", "COLLABORATOR"],
    PATCH: ["ADMIN", "COLLABORATOR"],
  },
  analytics: {
    // Visitas a la tienda y productos más vistos.
    GET: ["ADMIN", "MARKETING"],
  },
  memberships: {
    // La pide la clienta desde su cuenta; el cobro manual lo registra ADMIN.
    POST: ["CLIENT"],
    PATCH: ["ADMIN"],
  },
};

export function canPerform(role: Role, resource: ApiResource, action: ApiAction): boolean {
  return API_PERMISSIONS[resource]?.[action]?.includes(role) ?? false;
}

/** Solo el equipo puede editar su propio nombre; nunca rol, estado ni otra cuenta. */
export function canEditOwnStaffName(
  principal: { kind: "staff" | "customer"; id: string; role: Role } | null,
  targetId: string,
  fields: unknown,
): boolean {
  if (!principal || principal.kind !== "staff" || principal.role === "CLIENT" || principal.id !== targetId) return false;
  if (typeof fields !== "object" || fields === null || Array.isArray(fields)) return false;
  const data = fields as Record<string, unknown>;
  return Object.keys(data).length === 1 && typeof data.name === "string";
}

/** Cookie (solo UI) con la que una ADMIN previsualiza el dashboard como otro rol. */
export const ROLE_PREVIEW_COOKIE = "dk_role_preview";
