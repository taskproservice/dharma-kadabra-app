"use client";

import { useState } from "react";
import { Check, Mail, MapPin, Phone, Sparkles } from "lucide-react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import type { InfoGeneral } from "../../app/dashboard/info/actions";
import { guardarInfoGeneral } from "../../app/dashboard/info/actions";

/**
 * Información general · formulario real.
 * Guarda en `SystemSetting` a través de la Server Action, así que sobrevive a
 * recargas y redeploys. Antes el botón solo cambiaba un estado local.
 */
export function InfoForm({ initial }: { initial: InfoGeneral }) {
  const [form, setForm] = useState<InfoGeneral>(initial);
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [message, setMessage] = useState("");

  const set = (field: keyof InfoGeneral, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    setState("idle");
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    // Optimista: se confirma al instante; si falla, se retira la confirmación
    // y lo escrito se queda en el formulario para reintentar.
    setState("saving");
    setMessage("Información guardada. Sincronizando…");
    const result = await guardarInfoGeneral(form).catch(
      () => ({ ok: false as const, error: "Sin conexión con el servidor." }),
    );
    if (result.ok) {
      setState("saved");
      setMessage("Información guardada en la base de datos.");
    } else {
      setState("error");
      setMessage(`${result.error} Tus cambios no se guardaron.`);
    }
  };

  return (
    <form className="space-y-5" onSubmit={submit}>
      <label className="block space-y-2 text-sm font-medium">
        Nombre comercial
        <Input value={form.name} onChange={(event) => set("name", event.target.value)} maxLength={120} required />
      </label>

      <label className="block space-y-2 text-sm font-medium">
        Descripción
        <textarea
          className="field-light min-h-24 p-3"
          value={form.description}
          onChange={(event) => set("description", event.target.value)}
          maxLength={600}
        />
      </label>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="space-y-2 text-sm font-medium">
          <span className="flex items-center gap-2"><Mail size={15} /> Correo de contacto</span>
          <Input type="email" value={form.email} onChange={(event) => set("email", event.target.value)} required />
        </label>
        <label className="space-y-2 text-sm font-medium">
          <span className="flex items-center gap-2"><Phone size={15} /> Teléfono</span>
          <Input value={form.phone} onChange={(event) => set("phone", event.target.value)} placeholder="+52 …" />
        </label>
      </div>

      <label className="block space-y-2 text-sm font-medium">
        <span className="flex items-center gap-2"><MapPin size={15} /> Ubicación</span>
        <Input value={form.location} onChange={(event) => set("location", event.target.value)} />
      </label>

      <div className="flex flex-wrap items-center justify-end gap-3">
        {message && (
          <span role="status" className={`inline-flex items-center gap-1.5 text-sm ${state === "error" ? "text-[#8a3522]" : "text-[#22603a]"}`}>
            {state !== "error" && <Check size={15} />}
            {message}
          </span>
        )}
        <Button type="submit" variant="gold" disabled={state === "saving"}>
          <Sparkles size={15} /> {state === "saving" ? "Guardando…" : "Guardar información"}
        </Button>
      </div>
    </form>
  );
}
