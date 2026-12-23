"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, Check, Instagram, Save } from "lucide-react";
import { Button } from "../ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Input } from "../ui/input";

/**
 * Perfil del equipo · el nombre sí se guarda.
 *
 * `PATCH /api/users/:id` acepta el nombre propio de todo el equipo; solo
 * ADMIN/ENGINEER pueden gestionar otras cuentas. Los demás datos (biografía,
 * Instagram, sitio) no tienen columna y se anuncian como «Próximamente».
 */
export function PerfilForm({
  userId,
  initialName,
  email,
  roleLabel,
}: {
  userId: string;
  initialName: string;
  email: string;
  roleLabel: string;
}) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [savedName, setSavedName] = useState(initialName);
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [message, setMessage] = useState("");

  const initial = (name.trim().charAt(0) || "D").toUpperCase();

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setState("error");
      setMessage("El nombre necesita al menos 2 caracteres.");
      return;
    }
    // Optimista: el nombre se da por guardado; si falla, se revierte.
    const previous = savedName;
    setSavedName(trimmed);
    setState("saving");
    setMessage("Nombre actualizado. Sincronizando…");
    try {
      const response = await fetch(`/api/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmed }),
      });
      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(body?.error ?? "No se pudo guardar el perfil.");
      }
      setState("saved");
      setMessage("Nombre actualizado en la base de datos.");
      router.refresh();
    } catch (error) {
      // Se revierte lo guardado; el texto escrito se conserva para reintentar.
      setSavedName(previous);
      setState("error");
      setMessage(`${error instanceof Error ? error.message : "No se pudo guardar el perfil."} Sigue vigente «${previous}».`);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-7">
      <header>
        <p className="text-[11px] font-semibold uppercase tracking-[.22em] text-dk-oro-tinta">Mi cuenta</p>
        <h1 className="mt-1 font-display text-3xl font-normal text-dk-cafe">Mi perfil</h1>
        <p className="mt-2 text-dk-humo">Administra tu información pública y de contacto.</p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Información personal</CardTitle>
          <CardDescription>Los datos que compartes con tu comunidad.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-6" onChange={() => setState("idle")} onSubmit={save}>
            <div className="flex flex-wrap items-center gap-4">
              <div className="grid size-20 place-items-center rounded-full border border-dk-oro/40 bg-dk-arena text-2xl font-semibold text-dk-oro-tinta">
                {initial}
              </div>
              <Button type="button" variant="outline" disabled title="Carga de fotografía de perfil · Próximamente">
                <Camera size={16} /> Cambiar foto · Próximamente
              </Button>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className="space-y-2 text-sm font-medium">
                Nombre completo
                <Input value={name} onChange={(event) => setName(event.target.value)} maxLength={120} required />
              </label>
              <label className="space-y-2 text-sm font-medium">
                Correo electrónico
                <Input value={email} readOnly disabled title="El correo se cambia desde Usuarios (Admin)" />
              </label>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className="space-y-2 text-sm font-medium">
                <span className="flex items-center gap-2"><Instagram size={15} /> Instagram</span>
                <Input placeholder="Próximamente" disabled />
              </label>
              <label className="space-y-2 text-sm font-medium">
                Sitio web
                <Input placeholder="Próximamente" disabled />
              </label>
            </div>

            <p className="rounded-xl border border-dashed border-dk-oro/45 bg-dk-arena/40 px-4 py-3 text-xs leading-5 text-dk-humo">
              Rol en el equipo: <strong className="text-dk-cafe">{roleLabel}</strong>. La biografía, el Instagram y el
              sitio web aún no tienen columna en la base: aparecerán aquí en cuanto el esquema los incluya.
            </p>

            <div className="flex flex-wrap items-center justify-end gap-3">
              {message && (
                <span role="status" className={`inline-flex items-center gap-1.5 text-sm ${state === "error" ? "text-[#8a3522]" : "text-[#22603a]"}`}>
                  {state !== "error" && <Check size={15} />}
                  {message}
                </span>
              )}
              <Button type="submit" variant="gold" disabled={state === "saving" || name.trim() === savedName}>
                <Save size={16} /> {state === "saving" ? "Guardando…" : "Guardar cambios"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
