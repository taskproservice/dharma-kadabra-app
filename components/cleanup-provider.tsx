"use client";

/**
 * Limpieza de almacenamiento · Dharma Kadabra
 *
 * Se monta una sola vez en el layout raíz. Al cargar la app:
 *  1. borra las claves de prototipos viejos de `localStorage` y
 *     `sessionStorage` (carritos antiguos, bypasses, demos),
 *  2. caduca las cookies de prueba que no son httpOnly,
 *  3. deja marcada la versión de almacenamiento para no repetir el trabajo.
 *
 * No renderiza nada, no escribe en consola y no toca el carrito vigente ni la
 * sesión. Toda la lógica vive en `lib/limpieza-almacenamiento.ts`, donde está
 * cubierta por pruebas.
 */

import { useEffect } from "react";
import {
  CLAVES_VIGENTES,
  VERSION_ALMACEN,
  limpiarAlmacenamiento,
  limpiarCookiesObsoletas,
} from "@/lib/limpieza-almacenamiento";

const CLAVE_VERSION = CLAVES_VIGENTES[1];

export function CleanupProvider() {
  useEffect(() => {
    try {
      if (localStorage.getItem(CLAVE_VERSION) === VERSION_ALMACEN) {
        // Ya se limpió en este navegador; solo se caducan cookies por si
        // reaparecieron (son baratas de comprobar).
        limpiarCookiesObsoletas();
        return;
      }

      limpiarAlmacenamiento(localStorage);
      limpiarAlmacenamiento(sessionStorage);
      limpiarCookiesObsoletas();
      localStorage.setItem(CLAVE_VERSION, VERSION_ALMACEN);
    } catch {
      // Modo privado estricto o almacenamiento bloqueado: la app sigue igual.
    }
  }, []);

  return null;
}
