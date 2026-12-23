"use client";

import { startTransition, useCallback, useEffect, useOptimistic, useState } from "react";
import {
  Check,
  Loader2,
  Plus,
  RefreshCw,
  ShieldCheck,
  UserRound,
  Users,
} from "lucide-react";
import { Button } from "../ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Input } from "../ui/input";
import { ROLES, type Role } from "../../lib/rbac-config";

export interface StaffUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  active: boolean;
  createdAt: string;
}

const ROLE_LABELS: Record<string, string> = {
  ADMIN: "Administradora",
  ENGINEER: "Ingeniería",
  COLLABORATOR: "Colaboradora",
  MARKETING: "Marketing",
};

/**
 * Gestión de Usuarios · crear cuentas, asignar roles y activar/desactivar.
 *
 * Se renderiza únicamente en el Panel Admin (/dashboard/admin) y en el Panel
 * Ingeniería (/dashboard/ingenieria); ambas rutas ya exigen ADMIN o ENGINEER
 * en servidor y la API /api/users autoriza solo a esos dos roles. Ningún otro
 * rol ve esta sección ni puede crear usuarios.
 */
export function UserManagement({ initialUsers }: { initialUsers: StaffUser[] }) {
  const [users, setUsers] = useState<StaffUser[]>(initialUsers);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  // Vista optimista: React vuelve sola a `users` si la petición falla.
  const [shownUsers, applyChange] = useOptimistic(
    users,
    (current, change: { id: string } & Partial<Pick<StaffUser, "role" | "active">>) =>
      current.map((user) => (user.id === change.id ? { ...user, ...change } : user)),
  );
  const [toast, setToast] = useState<string | null>(null);

  // Formulario de alta
  const [isCreating, setIsCreating] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "COLLABORATOR" });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const notify = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 2600);
  }, []);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/users", { cache: "no-store" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data?.error || "No fue posible cargar el equipo.");
      setUsers(Array.isArray(data.users) ? data.users : []);
    } catch (error) {
      notify(error instanceof Error ? error.message : "No fue posible cargar el equipo.");
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const createUser = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);
    if (form.name.trim().length < 2) return setFormError("Escribe el nombre completo.");
    if (form.password.length < 8) return setFormError("La contraseña debe tener al menos 8 caracteres.");
    setSaving(true);
    try {
      const response = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
          role: form.role,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data?.error || "No fue posible crear la cuenta.");
      notify(`Cuenta creada para ${data.user.name}`);
      setForm({ name: "", email: "", password: "", role: "COLLABORATOR" });
      setIsCreating(false);
      await loadUsers();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "No fue posible crear la cuenta.");
    } finally {
      setSaving(false);
    }
  };

  const updateUser = (
    user: StaffUser,
    change: Partial<Pick<StaffUser, "role" | "active">>,
    success: string,
    failure: string,
  ) => {
    setBusyId(user.id);
    startTransition(async () => {
      applyChange({ id: user.id, ...change });
      try {
        const response = await fetch(`/api/users/${encodeURIComponent(user.id)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(change),
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data?.error || failure);
        startTransition(() => {
          setUsers((current) => current.map((item) => (item.id === user.id ? { ...item, ...change } : item)));
        });
        notify(success);
      } catch (error) {
        notify(`${error instanceof Error ? error.message : failure} Se deshizo el cambio.`);
      } finally {
        setBusyId(null);
      }
    });
  };

  const changeRole = (user: StaffUser, role: Role) => {
    if (role === user.role) return;
    updateUser(user, { role }, `${user.name} ahora es ${ROLE_LABELS[role] ?? role}`, "No fue posible actualizar el rol.");
  };

  const toggleActive = (user: StaffUser) => {
    updateUser(
      user,
      { active: !user.active },
      user.active ? `${user.name} dejó de tener acceso` : `${user.name} volvió a tener acceso`,
      "No fue posible actualizar la cuenta.",
    );
  };

  return (
    <section aria-label="Gestión de usuarios" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="flex items-center gap-2 font-display text-2xl font-semibold text-dk-cafe">
            <Users size={20} className="text-dk-oro-tinta" /> Gestión de usuarios
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-dk-humo">
            Crea cuentas del equipo (colaboradoras, marketing, ingeniería), asígnales su rol y activa o desactiva su acceso.
          </p>
        </div>
        <Button variant="gold" onClick={() => setIsCreating((v) => !v)}>
          <Plus size={16} /> Nuevo usuario
        </Button>
      </div>

      {/* Alta de usuario */}
      {isCreating && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><ShieldCheck size={18} className="text-dk-oro-tinta" /> Crear usuario</CardTitle>
            <CardDescription>La persona recibirá acceso al dashboard con el rol que elijas.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={createUser} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <label className="space-y-1.5 text-xs font-semibold text-dk-humo">Nombre completo
                  <Input value={form.name} onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))} placeholder="Ej. Mariana López" />
                </label>
                <label className="space-y-1.5 text-xs font-semibold text-dk-humo">Correo
                  <Input type="email" value={form.email} onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))} placeholder="colaboradora@dharmakadabra.mx" />
                </label>
                <label className="space-y-1.5 text-xs font-semibold text-dk-humo">Contraseña
                  <Input type="password" value={form.password} onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))} placeholder="Mínimo 8 caracteres" />
                </label>
                <label className="space-y-1.5 text-xs font-semibold text-dk-humo">Rol
                  <select value={form.role} onChange={(e) => setForm((prev) => ({ ...prev, role: e.target.value }))} className="field-light h-10 w-full rounded-xl px-3 text-sm">
                    {ROLES.filter((role) => role !== "CLIENT").map((role) => (
                      <option key={role} value={role}>{ROLE_LABELS[role] ?? role}</option>
                    ))}
                  </select>
                </label>
              </div>
              {formError && <p role="alert" className="rounded-lg bg-[#f9ece8] px-3 py-2 text-xs text-[#8a3522]">{formError}</p>}
              <div className="flex justify-end gap-2">
                <Button type="button" variant="ghost" onClick={() => { setIsCreating(false); setFormError(null); }}>Cancelar</Button>
                <Button type="submit" variant="gold" disabled={saving}>
                  {saving ? <Loader2 size={15} className="animate-spin" /> : <Check size={15} />}
                  {saving ? "Creando…" : "Crear cuenta"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Listado de usuarios */}
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2"><Users size={18} className="text-dk-oro-tinta" /> Usuarios del equipo</CardTitle>
            <CardDescription>{users.length} {users.length === 1 ? "cuenta activa en el sistema" : "cuentas en el sistema"}.</CardDescription>
          </div>
          <Button variant="outline" onClick={loadUsers} disabled={loading}>
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} /> Recargar
          </Button>
        </CardHeader>
        <CardContent className="px-2 pb-2">
          {loading ? (
            <div className="space-y-2 p-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="h-14 animate-pulse rounded-xl bg-dk-arena" />
              ))}
            </div>
          ) : (
            <ul className="divide-y divide-dk-linea">
              {shownUsers.map((user) => (
                <li key={user.id} className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full border border-dk-oro/40 bg-dk-oro/10 text-dk-oro-tinta">
                      <UserRound size={17} />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-dk-cafe">{user.name}</p>
                      <p className="truncate text-xs text-dk-humo">{user.email}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <select
                      value={user.role}
                      onChange={(event) => changeRole(user, event.target.value as Role)}
                      disabled={busyId === user.id}
                      aria-label={`Rol de ${user.name}`}
                      className="field-light h-9 rounded-lg px-2.5 text-xs"
                    >
                      {ROLES.filter((role) => role !== "CLIENT").map((role) => (
                        <option key={role} value={role}>{ROLE_LABELS[role] ?? role}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => toggleActive(user)}
                      disabled={busyId === user.id}
                      role="switch"
                      aria-checked={user.active}
                      className={`inline-flex h-6 w-11 items-center rounded-full transition disabled:opacity-50 ${user.active ? "bg-dk-oro/80" : "bg-white"}`}
                      title={user.active ? "Desactivar acceso" : "Activar acceso"}
                    >
                      <span className={`ml-0.5 size-5 rounded-full bg-white shadow transition-transform ${user.active ? "translate-x-5" : "translate-x-0"}`} />
                    </button>
                    <span className={`text-[10px] font-semibold uppercase tracking-[.14em] ${user.active ? "text-[#22603a]" : "text-[#8a3522]"}`}>
                      {user.active ? "Activa" : "Inactiva"}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {toast && (
        <p role="status" className="fixed bottom-6 left-1/2 z-[70] flex -translate-x-1/2 items-center gap-2 max-w-[calc(100vw-2rem)] rounded-full border border-dk-linea bg-white px-5 py-3 text-sm text-dk-cafe shadow-2xl backdrop-blur-xl">
          {toast.endsWith("Se deshizo el cambio.") ? null : <Check size={15} className="shrink-0 text-[#22603a]" />} {toast}
        </p>
      )}
    </section>
  );
}
