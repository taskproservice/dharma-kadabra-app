import assert from "node:assert/strict";
import { test } from "node:test";
import {
  CLAVES_VIGENTES,
  esClaveObsoleta,
  limpiarAlmacenamiento,
} from "../lib/limpieza-almacenamiento.ts";

/** Storage mínimo en memoria para probar la limpieza sin navegador. */
class AlmacenFalso {
  #datos = new Map();
  get length() {
    return this.#datos.size;
  }
  key(i) {
    return [...this.#datos.keys()][i] ?? null;
  }
  getItem(clave) {
    return this.#datos.has(clave) ? this.#datos.get(clave) : null;
  }
  setItem(clave, valor) {
    this.#datos.set(clave, String(valor));
  }
  removeItem(clave) {
    this.#datos.delete(clave);
  }
}

test("el carrito vigente y la versión nunca se consideran obsoletos", () => {
  for (const clave of CLAVES_VIGENTES) {
    assert.equal(esClaveObsoleta(clave), false, clave);
  }
});

test("reconoce las claves de los prototipos viejos", () => {
  const viejas = [
    "vyro_session",
    "vyro_user",
    "dk-carrito",
    "dk-cart-v0",
    "dk-bypass",
    "dk_user",
    "demo-carrito",
    "bypass-admin",
    "prueba-checkout",
  ];
  for (const clave of viejas) {
    assert.equal(esClaveObsoleta(clave), true, clave);
  }
});

test("no borra claves ajenas al proyecto", () => {
  const ajenas = ["theme", "next-auth.session-token", "sb-auth-token", "otra-app"];
  for (const clave of ajenas) {
    assert.equal(esClaveObsoleta(clave), false, clave);
  }
});

test("limpia solo lo obsoleto y conserva el carrito", () => {
  const almacen = new AlmacenFalso();
  almacen.setItem("dk-holistic-cart-v1", JSON.stringify({ items: [] }));
  almacen.setItem("dk-almacen-version", "2027.12");
  almacen.setItem("vyro_session", "abc");
  almacen.setItem("dk-carrito", "[]");
  almacen.setItem("theme", "light");

  const eliminadas = limpiarAlmacenamiento(almacen);

  assert.deepEqual(eliminadas.sort(), ["dk-carrito", "vyro_session"]);
  assert.equal(almacen.getItem("dk-holistic-cart-v1"), JSON.stringify({ items: [] }));
  assert.equal(almacen.getItem("dk-almacen-version"), "2027.12");
  assert.equal(almacen.getItem("theme"), "light");
});

test("es idempotente: la segunda pasada no encuentra nada", () => {
  const almacen = new AlmacenFalso();
  almacen.setItem("demo-session", "1");
  assert.deepEqual(limpiarAlmacenamiento(almacen), ["demo-session"]);
  assert.deepEqual(limpiarAlmacenamiento(almacen), []);
});
