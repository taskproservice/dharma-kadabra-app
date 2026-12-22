import assert from "node:assert/strict";
import { test } from "node:test";
import { canEditOwnStaffName, canPerform, isRouteAllowedForRole } from "../lib/rbac-config.ts";

const staff = (role, id = "propia") => ({ kind: "staff", id, role });

test("Cozy y el editor del tour solo se ofrecen a roles con acceso", () => {
  for (const role of ["ADMIN", "ENGINEER"]) {
    assert.equal(isRouteAllowedForRole(role, "/dashboard/cozy"), true);
    assert.equal(isRouteAllowedForRole(role, "/dashboard/tour"), true);
  }
  for (const role of ["MARKETING", "COLLABORATOR", "CLIENT"]) {
    assert.equal(isRouteAllowedForRole(role, "/dashboard/cozy"), false);
    assert.equal(isRouteAllowedForRole(role, "/dashboard/tour"), false);
  }
  assert.equal(isRouteAllowedForRole("MARKETING", "/dashboard/video"), true);
});

test("solo ADMIN y COLLABORATOR del equipo pueden crear citas", () => {
  for (const role of ["ADMIN", "COLLABORATOR"]) assert.equal(canPerform(role, "appointments", "POST"), true);
  for (const role of ["ENGINEER", "MARKETING"]) assert.equal(canPerform(role, "appointments", "POST"), false);
  assert.equal(canPerform("ENGINEER", "appointments", "GET"), true);
  assert.equal(canPerform("CLIENT", "appointments", "POST"), true);
});

test("Marketing y Colaboradora pueden editar únicamente su propio nombre", () => {
  for (const role of ["MARKETING", "COLLABORATOR"]) {
    assert.equal(canPerform(role, "users", "PATCH"), false);
    assert.equal(canEditOwnStaffName(staff(role), "propia", { name: "Nombre nuevo" }), true);
    assert.equal(canEditOwnStaffName(staff(role), "ajena", { name: "Nombre nuevo" }), false);
    assert.equal(canEditOwnStaffName(staff(role), "propia", { name: "Nombre nuevo", role: "ADMIN" }), false);
    assert.equal(canEditOwnStaffName(staff(role), "propia", { name: "Nombre nuevo", active: false }), false);
    assert.equal(canEditOwnStaffName(staff(role), "propia", { name: "Nombre nuevo", email: "otro@example.test" }), false);
    assert.equal(canEditOwnStaffName(staff(role), "propia", { active: true }), false);
  }
});

test("clientes y sesiones ausentes no pueden editar cuentas del equipo", () => {
  assert.equal(canEditOwnStaffName(null, "propia", { name: "Nombre" }), false);
  assert.equal(canEditOwnStaffName({ kind: "customer", id: "propia", role: "CLIENT" }, "propia", { name: "Nombre" }), false);
  assert.equal(canEditOwnStaffName(staff("CLIENT"), "propia", { name: "Nombre" }), false);
  assert.equal(canEditOwnStaffName(staff("MARKETING"), "propia", []), false);
  assert.equal(canEditOwnStaffName(staff("MARKETING"), "propia", null), false);
  assert.equal(canEditOwnStaffName(staff("MARKETING"), "propia", { name: 42 }), false);
});

test("la gestión de otras cuentas sigue reservada a ADMIN y ENGINEER", () => {
  for (const role of ["ADMIN", "ENGINEER"]) assert.equal(canPerform(role, "users", "PATCH"), true);
  for (const role of ["MARKETING", "COLLABORATOR", "CLIENT"]) assert.equal(canPerform(role, "users", "PATCH"), false);
});
