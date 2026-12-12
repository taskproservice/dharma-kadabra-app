"use client";

/**
 * Hooks de datos · Dharma Kadabra
 *
 * El mínimo imprescindible para que las vistas del nuevo frontend (Claude)
 * consuman la API sin repetir estado en cada componente. No añade librerías:
 * solo React. Si más adelante quieren SWR/React Query, el contrato de cada
 * hook se mantiene (`data`, `error`, `loading`, `refetch`).
 *
 * Patrón de uso:
 *
 *   const { data, error, loading, refetch } = useApi(api.products, [category], { enabled: Boolean(category) });
 *
 *   if (loading) return <Skeleton />;
 *   if (error)   return <ErrorState message={error.error} onRetry={refetch} />;
 *   return <Grid items={data.products} />;
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ApiError, ApiResult } from "@/types/api";

export type UseApiState<T> = {
  data: T | null;
  error: ApiError | null;
  /** `true` en la primera carga y en cada `refetch` (controla skeletons). */
  loading: boolean;
  refetch: () => void;
};

type UseApiOptions = {
  /** Evita disparar la petición hasta tener los parámetros necesarios. */
  enabled?: boolean;
};

/**
 * Ejecuta una función que devuelve `ApiResult<T>` y expone su estado.
 * `deps` controla cuándo se repite la consulta (igual que `useEffect`).
 */
export function useApi<T>(
  fetcher: () => Promise<ApiResult<T>>,
  deps: unknown[] = [],
  options: UseApiOptions = {},
): UseApiState<T> {
  const { enabled = true } = options;

  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [loading, setLoading] = useState<boolean>(enabled);
  const [nonce, setNonce] = useState(0);

  // `fetcher` suele ser una función inline: se guarda en un ref para que el
  // efecto no dependa de su identidad (solo de `deps`).
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const [requestId, setRequestId] = useState(0);

  useEffect(() => {
    if (!enabled) {
      setLoading(false);
      return;
    }

    let active = true;
    const controller = new AbortController();
    setLoading(true);

    fetcherRef
      .current()
      .then((result) => {
        if (!active) return;
        if (result.ok) {
          setData(result.data);
          setError(null);
        } else {
          setError(result.error);
        }
      })
      .catch(() => {
        if (!active) return;
        setError({ error: "Ocurrió un error inesperado. Inténtalo de nuevo." });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, nonce, requestId, ...deps]);

  const refetch = useCallback(() => {
    setNonce((value) => value + 1);
    setRequestId((value) => value + 1);
  }, []);

  return useMemo(() => ({ data, error, loading, refetch }), [data, error, loading, refetch]);
}

/* -------------------------------------------------------------------------- */
/*  Hooks de dominio (azúcar para las vistas)                                 */
/* -------------------------------------------------------------------------- */

import {
  agendaApi,
  appointmentsApi,
  catalogApi,
  contentApi,
  productsApi,
  analyticsApi,
  systemApi,
} from "@/lib/api-client";
import type {
  AdminProduct,
  Appointment,
  AppearanceEvent,
  AvailabilityResponse,
  PublicCollaborator,
  StoreProduct,
  StoreTemplate,
  StoreTemplatesResponse,
} from "@/types/api";

export function useStoreProducts(category: string, limit?: number) {
  return useApi<{ products: StoreProduct[]; total: number }>(
    () => catalogApi.products(category, limit),
    [category, limit],
    { enabled: Boolean(category) },
  );
}

export function useStoreTemplates() {
  const state = useApi<StoreTemplatesResponse>(() => catalogApi.templates(), []);
  const styles = useMemo<Partial<Record<string, StoreTemplate>>>(() => state.data?.styles ?? {}, [state.data]);
  return { ...state, styles };
}

export function useCollaborators() {
  const state = useApi<{ collaborators: PublicCollaborator[] }>(() => agendaApi.collaborators(), []);
  return { ...state, collaborators: state.data?.collaborators ?? [] };
}

export function useAvailability(month: string, assigneeId?: string | null) {
  return useApi<AvailabilityResponse>(
    () => agendaApi.availability(month, assigneeId),
    [month, assigneeId],
    { enabled: Boolean(month) },
  );
}

export function useTour() {
  return useApi<{ config: import("@/types/api").TourConfig | null }>(() => contentApi.tour(), []);
}

export function useEvents(upcoming = true) {
  const state = useApi<{ events: AppearanceEvent[]; total: number }>(
    () => contentApi.events(upcoming),
    [upcoming],
  );
  return { ...state, events: state.data?.events ?? [] };
}

/** Citas de la sesión actual (el servidor decide el alcance por rol). */
export function useAppointments(query: { month?: string; status?: Appointment["status"]; assigneeId?: string } = {}) {
  const state = useApi<{ appointments: Appointment[]; total: number }>(
    () => appointmentsApi.list(query),
    [query.month, query.status, query.assigneeId],
  );
  return { ...state, appointments: state.data?.appointments ?? [] };
}

/** Inventario interno (panel de Marketing). */
export function useAdminProducts() {
  const state = useApi<{ products: AdminProduct[] }>(() => productsApi.list(), []);
  return { ...state, products: state.data?.products ?? [] };
}

export function useAnalytics() {
  return useApi(() => analyticsApi.summary(), []);
}

export function useSystemSettings() {
  return useApi(() => systemApi.settings(), []);
}
