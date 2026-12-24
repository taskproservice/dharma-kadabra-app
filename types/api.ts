/**
 * Tipos del contrato de API · Dharma Kadabra
 *
 * Espejo 1:1 de los contratos de `/api/*`: los endpoints viven ahí y el
 * nuevo frontend (Claude) consume SOLO estos tipos: si el backend cambia un
 * campo, TypeScript marca el error en el componente antes de desplegar.
 *
 * Reglas (ver contrato §0):
 * - Fechas: ISO 8601 UTC en string (`2027-01-15T18:00:00.000Z`).
 * - Errores: `{ error: string; code?: string }`.
 * - Cookies HttpOnly + mismo origen: `credentials: "same-origin"`.
 */

import { services, type ReadingPaymentOption, type ServiceId } from "../lib/data/services.ts";
export type { ReadingPaymentOption, ServiceId } from "../lib/data/services.ts";

/* -------------------------------------------------------------------------- */
/*  Enums y catálogos cerrados                                                */
/* -------------------------------------------------------------------------- */

export const STORE_CATEGORIES = ["Pulseras", "Cadenas", "Runas", "Piedras"] as const;
export type StoreCategory = (typeof STORE_CATEGORIES)[number];

export const STORE_TEMPLATES = ["oro", "papiro", "fuego"] as const;
export type StoreTemplate = (typeof STORE_TEMPLATES)[number];

/** Plantilla por defecto cuando el Admin no ha guardado preferencia. */
export const DEFAULT_CATEGORY_TEMPLATES: Record<StoreCategory, StoreTemplate> = {
  Pulseras: "oro",
  Cadenas: "papiro",
  Runas: "fuego",
  Piedras: "oro",
};

export type StoreAvailability = "available" | "out_of_stock";
export type StoreCurrency = "MXN" | "USD";
export type Modality = "IN_PERSON" | "VIDEO_CALL";
export type AppointmentStatus = "PENDING" | "CONFIRMED" | "COMPLETED";
export type StaffRole = "ADMIN" | "ENGINEER" | "COLLABORATOR" | "MARKETING" | "CLIENT";
export type TherapistRole = "ADMIN" | "COLLABORATOR";

/* -------------------------------------------------------------------------- */
/*  Errores (forma uniforme de toda la API)                                   */
/* -------------------------------------------------------------------------- */

export type ApiError = {
  error: string;
  code?: string;
  detail?: string | null;
  loginUrl?: string;
};

/** Discriminador para la UI: "ok" trae datos, "error" trae mensaje mostrable. */
export type ApiResult<T> = { ok: true; data: T } | { ok: false; error: ApiError; status: number };

/* -------------------------------------------------------------------------- */
/*  §1 Public · Tienda                                                        */
/* -------------------------------------------------------------------------- */

/** Producto público: nunca incluye cost, profitMargin ni stock (§1.1). */
export type StoreProduct = {
  id: string;
  sku: string;
  name: string;
  description: string;
  price: number;
  currency: StoreCurrency;
  imageUrl: string;
  category: StoreCategory;
  availability: StoreAvailability;
};

export type StoreProductsResponse = {
  products: StoreProduct[];
  /** Total publicado de la categoría (puede ser > products.length por `limit`). */
  total: number;
};

export type StoreTemplatesResponse = {
  styles: Partial<Record<StoreCategory, StoreTemplate>>;
};

export type TrackResponse = { ok: boolean };

/* -------------------------------------------------------------------------- */
/*  §1 Public · Equipo y agenda                                               */
/* -------------------------------------------------------------------------- */

export type PublicCollaborator = {
  id: string;
  name: string;
  role: TherapistRole;
  /** `null` cuando no hay foto: la UI usa iniciales. */
  avatarUrl: string | null;
};

export type CollaboratorsResponse = { collaborators: PublicCollaborator[] };

/**
 * `blocked` son los horarios OCUPADOS (ISO UTC), NO los libres.
 * Los libres = plantilla 09:00–18:00 − blocked.
 */
export type AvailabilityResponse = {
  month: string;
  assigneeId: string | null;
  blocked: string[];
  /** Horas que marcó la guía (`weekday` 0 = lunes); vacío = horario completo. */
  weekly?: { weekday: number; hour: number }[];
};

/* -------------------------------------------------------------------------- */
/*  §1 Public · Tour y Cozy                                                   */
/* -------------------------------------------------------------------------- */

export type TourChapter = { time: number; label: string; text?: string };

export type TourConfig = {
  title: string;
  videoUrl: string;
  chapters: TourChapter[];
  ctaText: string;
  ctaLink: string;
};

/** `config` es `null` si nunca se configuró el tour. */
export type TourResponse = { config: TourConfig | null };

export type CozyMessage = { role: "user" | "assistant"; content: string };

export type CozyProductContext = {
  id: string;
  name: string;
  category: string;
  price: number;
  currency?: string;
  availability?: StoreAvailability;
  description?: string;
  imageUrl?: string;
};

export type CozyRequest = {
  /** Máx. 24 mensajes; cada `content` máx. 2000 caracteres. */
  messages: CozyMessage[];
  productContext?: CozyProductContext;
};

export type CozyResponse = {
  reply: string;
  /** `true` ⇒ mostrar el botón de WhatsApp con Paola. */
  handoff: boolean;
};

/* -------------------------------------------------------------------------- */
/*  §1 Public · Cuenta de cliente                                             */
/* -------------------------------------------------------------------------- */

export type CustomerAuthMode = "register" | "login" | "recover" | "reset";

export type CustomerAuthRequest = {
  mode: CustomerAuthMode;
  name?: string;
  email?: string;
  phone?: string;
  /** Mín. 10 caracteres, máx. 128. */
  password?: string;
  /** Token de recuperación (válido 1 hora). */
  token?: string;
};

export type CustomerAuthResponse = { customer: { name: string; email: string } };
export type OkResponse = { ok: true };

/* -------------------------------------------------------------------------- */
/*  §1 Public · Citas                                                         */
/* -------------------------------------------------------------------------- */

export type Appointment = {
  id: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  date: string;
  service: string;
  modality: Modality;
  status: AppointmentStatus;
  depositPaid: boolean;
  /** Monto pactado al reservar (anticipo o total con descuento); `null` si no existe. */
  depositAmount: number | null;
  /** `null` en citas anteriores y del equipo sin opción registrada. */
  paymentOption: ReadingPaymentOption | null;
  remainingAmount: number | null;
  assigneeId: string | null;
  assigneeName: string | null;
};

export type AppointmentsResponse = { appointments: Appointment[]; total: number };
export type AppointmentResponse = { appointment: Appointment };

/**
 * Reserva de un CLIENTE con sesión (§1.9).
 * OJO: el staff usa OTRO body en el mismo endpoint (ver StaffAppointmentRequest).
 */
export type CustomerAppointmentRequest = {
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  modality?: Modality;
  /** ISO UTC. Debe ser futuro. */
  dateTime: string;
  serviceId: ServiceId;
  /** Si se omite por compatibilidad, el servidor usa anticipo del 30%. */
  paymentOption?: ReadingPaymentOption;
  assigneeId?: string;
  /** Solo en `lectura-de-runas`: id de `data/runas.json` o `elige-por-mi`. */
  runa?: string;
};

/** `checkoutUrl` es `null` mientras Stripe no esté conectado: la solicitud queda guardada. */
export type MembershipRequestResponse = {
  membership: { id: string; status: "PENDING" | "ACTIVE" | "CANCELED" };
  checkoutUrl: string | null;
};
export type CheckoutResponse = { checkoutUrl: string };

/** Reserva creada por el equipo desde el backoffice (§2.7). */
export type StaffAppointmentRequest = {
  clientName: string;
  clientPhone: string;
  modality?: Modality;
  dateTime: string;
  /** Texto libre, no `serviceId`. */
  service: string;
  status?: Extract<AppointmentStatus, "PENDING" | "CONFIRMED">;
  clientEmail?: string;
  assigneeId?: string;
};

export type CreateAppointmentResponse = {
  appointment: Appointment;
  /** Solo en reservas de cliente. `online`: el monto elegido ya se puede pagar con Stripe. */
  payment?: { required: boolean; amount: number; currency: "MXN"; online: boolean; option: ReadingPaymentOption; remainingAmount: number };
};

export type RescheduleAppointmentRequest = { dateTime: string };

export type CancelAppointmentResponse = {
  appointment: { id: string; status: AppointmentStatus; date: string };
  /** `true` ⇒ la cita fue cancelada (marcada COMPLETED), no completada. */
  canceled: true;
};

export type AppointmentsQuery = {
  /** `YYYY-MM`. Sin él, devuelve todo el historial. */
  month?: string;
  status?: AppointmentStatus;
  /** Solo ADMIN/ENGINEER efectivos. */
  assigneeId?: string;
};

/* -------------------------------------------------------------------------- */
/*  §2 Staff · Catálogo interno                                               */
/* -------------------------------------------------------------------------- */

/** Producto de administración: sí incluye costo, margen y stock (§2.2). */
export type AdminProduct = StoreProduct & {
  cost: number;
  profitMargin: number;
  published: boolean;
  isVisible: boolean;
  stock: number;
  createdAt: string;
  updatedAt: string;
};

export type AdminProductsResponse = { products: AdminProduct[] };

/**
 * Alta/edición de producto.
 * `profitMargin` y `availability` los calcula el SERVIDOR: no los envíes.
 */
export type ProductInput = {
  /** Opcional al crear (se genera del nombre). Obligatorio al editar. */
  id?: string;
  /** Obligatorio y único. Se normaliza a MAYÚSCULAS. */
  sku: string;
  name: string;
  description?: string;
  price: number;
  cost?: number;
  currency?: StoreCurrency;
  availability?: StoreAvailability;
  published?: boolean;
  isVisible?: boolean;
  stock?: number;
  imageUrl?: string;
  category: string;
};

export type UploadImageResponse = { url: string };

export type UpdateTemplatesRequest = {
  styles: { category: StoreCategory; template: StoreTemplate }[];
};

/* -------------------------------------------------------------------------- */
/*  §2 Staff · Usuarios, disponibilidad, POS, analítica, sistema              */
/* -------------------------------------------------------------------------- */

export type StaffUser = {
  id: string;
  name: string;
  email: string;
  role: StaffRole;
  active: boolean;
  createdAt: string;
};

export type UsersResponse = { users: StaffUser[] };
export type UserResponse = { user: StaffUser };

export type CreateUserRequest = {
  name: string;
  email: string;
  /** Mín. 8 caracteres. */
  password: string;
  role?: Exclude<StaffRole, "CLIENT">;
};

export type UpdateUserRequest = {
  name?: string;
  role?: Exclude<StaffRole, "CLIENT">;
  active?: boolean;
};

/** Bloque de la parrilla semanal. `weekday`: 0 = lunes … 6 = domingo; `hour`: 9–17. */
export type AvailabilitySlot = { weekday: number; hour: number };

export type MyAvailabilityResponse = {
  user: { id: string; name: string; role: StaffRole };
  availability: AvailabilitySlot[];
};

export type UpdateAvailabilityRequest = { availability: AvailabilitySlot[] };

export type PosCheckoutRequest = {
  items: { productId: string; title: string; quantity: number }[];
};

export type PosCheckoutResponse = { ok: true; purchases: number; saleId: string | null };

export type AnalyticsResponse = {
  totalVisits: number;
  visitsLast7Days: number;
  topProducts: { id: string; name: string; views: number }[];
};

export type SystemSettingsResponse = {
  status: "healthy" | "degraded";
  timestamp: string;
  uptimeSeconds: number;
  nodeEnv: string;
  database: { ok: boolean; latencyMs: number; detail?: string };
  maintenance: boolean;
  /** Booleanos: si la variable está configurada. Nunca valores. */
  env: Record<string, boolean>;
};

export type AppearanceEvent = {
  id: string;
  title: string;
  description: string;
  date: string;
  products: StoreProduct[];
  createdAt: string;
  updatedAt: string;
};

export type EventsResponse = { events: AppearanceEvent[]; total: number };

/* -------------------------------------------------------------------------- */
/*  §4 Catálogos de contenido                                                 */
/* -------------------------------------------------------------------------- */

/** Catálogo agendable: la única fuente de precios y datos es `lib/data/services.ts`. */
export const AGENDABLE_SERVICES = services;

/** Plantilla de la agenda: sesiones de 77 min cada 90, 09:00–18:00 (hora de Tijuana). */
export const WORK_TEMPLATE = { startHour: 9, endHour: 18, sessionMinutes: 77, slotMinutes: 90 } as const;

/* -------------------------------------------------------------------------- */
/*  §6/§7 Entorno                                                             */
/* -------------------------------------------------------------------------- */

/** Endpoints por entorno. En el mismo origen basta con `/api`. */
export const API_BASE_URL = "";

/** Tiempo máximo sugerido para peticiones de usuario (ms). */
export const API_TIMEOUT_MS = 12_000;
