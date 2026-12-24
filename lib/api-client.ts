/**
 * Cliente HTTP · Dharma Kadabra
 *
 * Punto ÚNICO de contacto con la API para el nuevo frontend. Fíjate en las
 * reglas del contrato (§0):
 *
 * 1. **Mismo origen**: las rutas son relativas (`/api/...`). No hay CORS.
 * 2. **Cookies**: `credentials: "same-origin"` para que viaje la sesión
 *    (staff NextAuth y cliente `dk_customer_session`, ambas HttpOnly).
 * 3. **No cachear**: los endpoints de catálogo responden `no-store`.
 * 4. **Errores nunca se lanzan**: toda respuesta se normaliza a `ApiResult<T>`
 *    para que la UI pueda mostrar `error.error` tal cual viene del servidor.
 */

import {
  API_BASE_URL,
  API_TIMEOUT_MS,
  type ApiError,
  type ApiResult,
  type AdminProduct,
  type AdminProductsResponse,
  type AnalyticsResponse,
  type AppointmentResponse,
  type AppointmentsQuery,
  type AppointmentsResponse,
  type AvailabilityResponse,
  type CancelAppointmentResponse,
  type CheckoutResponse,
  type CollaboratorsResponse,
  type CozyRequest,
  type CozyResponse,
  type CreateAppointmentResponse,
  type CreateUserRequest,
  type CustomerAppointmentRequest,
  type CustomerAuthRequest,
  type CustomerAuthResponse,
  type EventsResponse,
  type MembershipRequestResponse,
  type MyAvailabilityResponse,
  type OkResponse,
  type PosCheckoutRequest,
  type PosCheckoutResponse,
  type ProductInput,
  type RescheduleAppointmentRequest,
  type StaffAppointmentRequest,
  type StoreProductsResponse,
  type StoreTemplatesResponse,
  type SystemSettingsResponse,
  type TrackResponse,
  type UpdateAvailabilityRequest,
  type UpdateTemplatesRequest,
  type UpdateUserRequest,
  type UploadImageResponse,
  type UserResponse,
  type UsersResponse,
} from "@/types/api";

/* -------------------------------------------------------------------------- */
/*  Núcleo                                                                    */
/* -------------------------------------------------------------------------- */

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  /** `FormData` para subidas (no se serializa a JSON). */
  form?: FormData;
  signal?: AbortSignal;
};

/** Normaliza cualquier fallo (red, timeout, HTTP) a `ApiResult`. */
async function request<T>(path: string, options: RequestOptions = {}): Promise<ApiResult<T>> {
  const { method = "GET", body, form, signal } = options;

  // Timeout propio, combinado con la señal que pase el componente (si la hay).
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), API_TIMEOUT_MS);
  if (signal) {
    if (signal.aborted) controller.abort();
    else signal.addEventListener("abort", () => controller.abort(), { once: true });
  }

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      credentials: "same-origin",
      cache: "no-store",
      signal: controller.signal,
      headers: form ? undefined : body !== undefined ? { "Content-Type": "application/json" } : undefined,
      body: form ?? (body !== undefined ? JSON.stringify(body) : undefined),
    });

    // El CSV de Meta y las respuestas sin cuerpo se manejan en un helper aparte.
    const contentType = response.headers.get("content-type") ?? "";
    const payload = contentType.includes("application/json")
      ? await response.json().catch(() => null)
      : null;

    if (!response.ok) {
      const error: ApiError =
        payload && typeof payload === "object" && "error" in payload
          ? (payload as ApiError)
          : { error: defaultMessage(response.status) };
      return { ok: false, error, status: response.status };
    }

    return { ok: true, data: payload as T };
  } catch (thrown) {
    const aborted = thrown instanceof DOMException && thrown.name === "AbortError";
    return {
      ok: false,
      status: 0,
      error: {
        error: aborted
          ? "La conexión tardó demasiado. Revisa tu internet e inténtalo de nuevo."
          : "No pudimos conectar con el servidor. Revisa tu conexión.",
        code: aborted ? "TIMEOUT" : "NETWORK",
      },
    };
  } finally {
    clearTimeout(timeout);
  }
}

function defaultMessage(status: number): string {
  switch (status) {
    case 400:
      return "Revisa los datos e inténtalo de nuevo.";
    case 401:
      return "Tu sesión expiró. Inicia sesión para continuar.";
    case 403:
      return "Tu rol no tiene permiso para esta acción.";
    case 404:
      return "No encontramos lo que buscas.";
    case 409:
      return "Ese horario acaba de ocuparse. Elige otro.";
    case 413:
      return "El archivo es demasiado grande.";
    case 415:
      return "Formato de archivo no soportado.";
    case 503:
      return "El servicio no está disponible en este momento.";
    default:
      return "Ocurrió un error inesperado. Inténtalo de nuevo.";
  }
}

function qs(params: Record<string, string | number | boolean | null | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    search.set(key, String(value));
  }
  const serialized = search.toString();
  return serialized ? `?${serialized}` : "";
}

/* -------------------------------------------------------------------------- */
/*  §1 Public                                                                 */
/* -------------------------------------------------------------------------- */

export const catalogApi = {
  /** Catálogo publicado de una categoría (máx. 35). */
  products(category: string, limit?: number) {
    return request<StoreProductsResponse>(`/api/store/products${qs({ category, limit })}`);
  },
  /** Plantillas visuales por categoría (mapa parcial). */
  templates() {
    return request<StoreTemplatesResponse>("/api/store/templates");
  },
  /** Registra una vista de ficha. Nunca debe bloquear la UI. */
  track(productId: string) {
    return request<TrackResponse>("/api/store/track", { method: "POST", body: { productId } });
  },
};

export const agendaApi = {
  /** Equipo agendable (público). */
  collaborators() {
    return request<CollaboratorsResponse>("/api/collaborators");
  },
  /** Horarios OCUPADOS del mes. Los libres se calculan en el frontend. */
  availability(month: string, assigneeId?: string | null) {
    return request<AvailabilityResponse>(`/api/availability${qs({ month, assigneeId })}`);
  },
};

export const contentApi = {
  tour() {
    return request<TourResponseSafe>("/api/tour");
  },
  events(upcoming = true) {
    return request<EventsResponse>(`/api/events${qs({ upcoming })}`);
  },
};

/** El backend responde `{ config: TourConfig | null }`; se tipa aquí para no
 *  arrastrar el tipo en el cliente HTTP (evita ciclos de import). */
type TourResponseSafe = { config: import("@/types/api").TourConfig | null };

/* -------------------------------------------------------------------------- */
/*  §1 Public · Cozy                                                          */
/* -------------------------------------------------------------------------- */

export const cozyApi = {
  chat(payload: CozyRequest, signal?: AbortSignal) {
    return request<CozyResponse>("/api/cozy", { method: "POST", body: payload, signal });
  },
};

/* -------------------------------------------------------------------------- */
/*  §1 Public · Cuenta de cliente                                             */
/* -------------------------------------------------------------------------- */

export const customerApi = {
  auth(payload: CustomerAuthRequest) {
    return request<CustomerAuthResponse>("/api/customer-auth", { method: "POST", body: payload });
  },
  login(email: string, password: string) {
    return request<CustomerAuthResponse>("/api/customer-auth", {
      method: "POST",
      body: { mode: "login", email, password },
    });
  },
  register(payload: { name: string; email: string; password: string; phone?: string }) {
    return request<CustomerAuthResponse>("/api/customer-auth", {
      method: "POST",
      body: { mode: "register", ...payload },
    });
  },
  logout() {
    return request<{ success: true }>("/api/customer-auth", { method: "DELETE" });
  },
  /** Recuperación: responde OK exista o no el correo. */
  recover(email: string) {
    return request<OkResponse>("/api/auth/forgot-password", { method: "POST", body: { email } });
  },
  reset(token: string, password: string) {
    return request<OkResponse>("/api/customer-auth", {
      method: "POST",
      body: { mode: "reset", token, password },
    });
  },
};

/* -------------------------------------------------------------------------- */
/*  §1/§2 · Citas (cliente y staff)                                           */
/* -------------------------------------------------------------------------- */

export const appointmentsApi = {
  /** Listado con alcance resuelto por el servidor según la sesión. */
  list(query: AppointmentsQuery = {}) {
    return request<AppointmentsResponse>(`/api/appointments${qs(query)}`);
  },
  byId(id: string) {
    return request<AppointmentResponse>(`/api/appointments/${encodeURIComponent(id)}`);
  },
  /** Reserva como CLIENTE con sesión. */
  createAsCustomer(payload: CustomerAppointmentRequest) {
    return request<CreateAppointmentResponse>("/api/appointments", {
      method: "POST",
      body: payload,
    });
  },
  /** Reserva como STAFF (body distinto: `service` libre, sin `serviceId`). */
  createAsStaff(payload: StaffAppointmentRequest) {
    return request<CreateAppointmentResponse>("/api/appointments", {
      method: "POST",
      body: payload,
    });
  },
  reschedule(id: string, payload: RescheduleAppointmentRequest) {
    return request<{ appointment: { id: string; date: string; status: string } }>(
      `/api/appointments/${encodeURIComponent(id)}`,
      { method: "PATCH", body: payload },
    );
  },
  /** Abre el pago pactado en Stripe (anticipo o total con descuento). */
  payDeposit(id: string) {
    return request<CheckoutResponse>(`/api/appointments/${encodeURIComponent(id)}/checkout`, { method: "POST" });
  },
  /** Cancelar = marcar COMPLETED sin borrar historial. */
  cancel(id: string) {
    return request<CancelAppointmentResponse>(`/api/appointments/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  },
};

export const membershipsApi = {
  request() {
    return request<MembershipRequestResponse>("/api/memberships", { method: "POST" });
  },
  update(id: string, action: "activate" | "cancel") {
    return request<{ membership: { id: string } }>(`/api/memberships/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: { action },
    });
  },
};

/* -------------------------------------------------------------------------- */
/*  §2 Staff · Inventario                                                     */
/* -------------------------------------------------------------------------- */

export const productsApi = {
  list() {
    return request<AdminProductsResponse>("/api/products");
  },
  create(payload: ProductInput) {
    return request<{ product: AdminProduct }>("/api/products", { method: "POST", body: payload });
  },
  update(payload: ProductInput & { id: string }) {
    return request<{ product: AdminProduct }>("/api/products", { method: "PUT", body: payload });
  },
  remove(id: string) {
    return request<OkResponse>(`/api/products${qs({ id })}`, { method: "DELETE" });
  },
  uploadImage(file: File) {
    const form = new FormData();
    form.set("file", file);
    return request<UploadImageResponse>("/api/products/upload", { method: "POST", form });
  },
  updateTemplates(payload: UpdateTemplatesRequest) {
    return request<OkResponse>("/api/store/templates", { method: "PUT", body: payload });
  },
};

/* -------------------------------------------------------------------------- */
/*  §2 Staff · Usuarios, disponibilidad, POS, analítica, sistema              */
/* -------------------------------------------------------------------------- */

export const usersApi = {
  list() {
    return request<UsersResponse>("/api/users");
  },
  create(payload: CreateUserRequest) {
    return request<UserResponse>("/api/users", { method: "POST", body: payload });
  },
  update(id: string, payload: UpdateUserRequest) {
    return request<UserResponse>(`/api/users/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: payload,
    });
  },
};

export const availabilityApi = {
  mine(userId?: string) {
    return request<MyAvailabilityResponse>(`/api/availability/me${qs({ userId })}`);
  },
  update(payload: UpdateAvailabilityRequest, userId?: string) {
    return request<MyAvailabilityResponse>(`/api/availability/me${qs({ userId })}`, {
      method: "PUT",
      body: payload,
    });
  },
};

export const posApi = {
  checkout(payload: PosCheckoutRequest) {
    return request<PosCheckoutResponse>("/api/pos/checkout", { method: "POST", body: payload });
  },
};

export const analyticsApi = {
  summary() {
    return request<AnalyticsResponse>("/api/analytics");
  },
};

export const systemApi = {
  settings() {
    return request<SystemSettingsResponse>("/api/system/settings");
  },
  setMaintenance(maintenance: boolean) {
    return request<{ maintenance: boolean }>("/api/system/settings", {
      method: "PATCH",
      body: { maintenance },
    });
  },
};

/* -------------------------------------------------------------------------- */
/*  Descargas (CSV de Meta) — no pasan por `request` porque no son JSON       */
/* -------------------------------------------------------------------------- */

export async function downloadMetaCatalog(): Promise<ApiResult<Blob>> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/products/export/meta`, {
      credentials: "same-origin",
      cache: "no-store",
    });
    if (!response.ok) {
      return { ok: false, status: response.status, error: { error: defaultMessage(response.status) } };
    }
    return { ok: true, data: await response.blob() };
  } catch {
    return {
      ok: false,
      status: 0,
      error: { error: "No pudimos generar el catálogo. Inténtalo de nuevo.", code: "NETWORK" },
    };
  }
}

/* -------------------------------------------------------------------------- */
/*  Re-export del núcleo para componentes que necesiten el helper genérico    */
/* -------------------------------------------------------------------------- */

/**
 * `fetch` + JSON + error con el mensaje del servidor, en una sola llamada.
 *
 * Para los componentes (dashboard y públicos) que repetían este bloque:
 *
 *   const response = await fetch(ruta, opciones);
 *   const data = await response.json().catch(() => ({}));
 *   if (!response.ok) throw new Error(data?.error || "Mensaje de respaldo");
 *
 * Las opciones se pasan intactas (método, body, cache); solo se parsea el
 * JSON que el servidor envíe. Equivale exactamente al bloque anterior.
 */
export async function fetchJson<T = any>(
  path: string,
  options: RequestInit | undefined,
  fallback: string,
): Promise<T> {
  const response = await fetch(path, options);
  const data: unknown = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error((data as { error?: string } | null)?.error || fallback);
  }
  return data as T;
}

export { request as apiRequest };
