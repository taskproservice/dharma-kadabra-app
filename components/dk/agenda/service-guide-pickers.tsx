/** Pasos 1 y 2: servicio y guía. */

"use client";

import Image from "next/image";
import { DkIcon } from "@/components/dk/site-header";
import { Skeleton } from "@/components/dk/states";
import { cx } from "@/components/dk/ui";
import { CheckIcon, ChoiceOption, Notice } from "@/components/dk/agenda/booking-ui";
import { ANY_GUIDE } from "@/lib/agenda-booking";
import { portraitForGuide, portraitStyle } from "@/components/dk/agenda/guide-portraits";
import { AGENDABLE_SERVICES, type PublicCollaborator, type ServiceId } from "@/types/api";

export const formatMXN = (amount: number) => `$${new Intl.NumberFormat("es-MX").format(amount)} MXN`;

const optionTone = (active: boolean) =>
  active
    ? "border-dk-oro-tinta bg-[#FBF3E4] shadow-[inset_0_0_0_1px_var(--color-dk-oro-tinta)]"
    : "border-dk-oro/50 bg-white/70 hover:border-dk-oro-tinta hover:bg-white";

function SelectedMark({ active }: { active: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cx(
        "grid h-6 w-6 shrink-0 place-items-center rounded-full border",
        active ? "border-dk-oro-tinta bg-dk-oro-tinta text-white" : "border-dk-oro-tinta/60 text-transparent",
      )}
    >
      <CheckIcon className="h-3.5 w-3.5" />
    </span>
  );
}

export function ServicePicker({ value, onChange }: { value: ServiceId; onChange: (id: ServiceId) => void }) {
  return (
    <div role="radiogroup" aria-labelledby="paso-servicio-titulo" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
      {AGENDABLE_SERVICES.map((service) => {
        const active = service.id === value;
        return (
          <ChoiceOption
            key={service.id}
            name="agenda-servicio"
            value={service.id}
            checked={active}
            onSelect={() => onChange(service.id)}
            className={cx("flex items-start gap-4 rounded-[20px] p-4 sm:p-5", optionTone(active))}
          >
            <DkIcon
              name={service.id === "lectura-de-runas" ? "runas" : "akashicos"}
              className="mt-0.5 h-6 w-6 shrink-0 text-dk-oro-tinta"
            />
            <span className="min-w-0 flex-1">
              <span className="block font-serif text-[18px] leading-tight text-dk-cafe">{service.name}</span>
              <span className="mt-1 block text-[14px] text-dk-humo">{service.essence}</span>
              <span className="mt-3 block text-[14px] text-dk-cafe">
                <span className="font-semibold">{formatMXN(service.price)}</span> · {service.duration}
              </span>
            </span>
            <SelectedMark active={active} />
          </ChoiceOption>
        );
      })}
    </div>
  );
}

function GuideAvatar({ person }: { person: PublicCollaborator }) {
  const portrait = portraitForGuide(person.name);
  const src = portrait?.src ?? person.avatarUrl;
  return (
    <span className="relative h-[68px] w-[60px] shrink-0 overflow-hidden rounded-[14px] bg-dk-arena">
      {src ? (
        <Image
          src={src}
          alt=""
          fill
          // El acercamiento recorta la foto: se pide más resolución que la caja.
          sizes={portrait ? `${Math.round(60 * portrait.thumbZoom)}px` : "60px"}
          className="object-cover"
          style={portrait ? portraitStyle(portrait.focus, portrait.thumbZoom) : undefined}
        />
      ) : (
        <span className="grid h-full w-full place-items-center font-serif text-xl text-dk-oro-tinta">
          {person.id === ANY_GUIDE ? "✦" : person.name.slice(0, 1)}
        </span>
      )}
    </span>
  );
}

const ANY_GUIDE_OPTION: PublicCollaborator = {
  id: ANY_GUIDE,
  name: "Quien esté disponible",
  role: "COLLABORATOR",
  avatarUrl: null,
};

export function GuidePicker({
  team,
  anyOption = false,
  value,
  onChange,
  loading,
  failed,
  onRetry,
}: {
  team: PublicCollaborator[];
  /** Añade «Quien esté disponible» al final. */
  anyOption?: boolean;
  value: string | null;
  onChange: (id: string) => void;
  loading: boolean;
  failed: boolean;
  onRetry: () => void;
}) {
  if (loading) {
    return (
      <div role="status" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        <span className="sr-only">Cargando al equipo…</span>
        {Array.from({ length: 2 }, (_, index) => (
          <Skeleton key={index} className="h-[94px] rounded-[20px] motion-reduce:animate-none" />
        ))}
      </div>
    );
  }
  if (failed) {
    return (
      <Notice action={{ label: "Volver a cargar el equipo", onClick: onRetry }}>
        No pudimos cargar el equipo. Puedes reservar y te asignamos a la guía disponible.
      </Notice>
    );
  }
  if (team.length === 0) {
    return (
      <Notice>El equipo no está disponible en este momento. Escríbenos y con gusto te acomodamos.</Notice>
    );
  }
  return (
    <div role="radiogroup" aria-labelledby="paso-guia-titulo" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
      {(anyOption ? [...team, ANY_GUIDE_OPTION] : team).map((person) => {
        const active = person.id === value;
        const specialty =
          person.id === ANY_GUIDE ? "Te asignamos a quien tenga lugar" : portraitForGuide(person.name)?.specialty;
        return (
          <ChoiceOption
            key={person.id}
            name="agenda-guia"
            value={person.id}
            checked={active}
            onSelect={() => onChange(person.id)}
            className={cx("flex items-center gap-4 rounded-[20px] p-3 pr-4", optionTone(active))}
          >
            <GuideAvatar person={person} />
            <span className="min-w-0 flex-1">
              <span className="block font-serif text-[18px] leading-tight text-dk-cafe">{person.name}</span>
              <span className="mt-1 block text-[13px] leading-snug text-dk-humo">
                {person.role === "ADMIN" ? "CEO y fundadora · Guía" : specialty ?? "Terapeuta"}
              </span>
            </span>
            <SelectedMark active={active} />
          </ChoiceOption>
        );
      })}
    </div>
  );
}
