"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUp, Check, Clock, Facebook, Instagram, Mail, MessageCircle, Send } from "lucide-react";
import { BrandLogo } from "./brand-logo";
import {
  formatWhatsAppDisplay,
  isWhatsAppReady,
  normalizeWhatsAppDigits,
} from "@/lib/whatsapp-order";

const SUPPORT_EMAIL = "hola@dharmakadabra.mx";

const policies = [
  { label: "Aviso de privacidad", href: "/aviso-de-privacidad" },
  { label: "Términos y condiciones", href: "/terminos-y-condiciones" },
  { label: "Política de envíos", href: "/politica-de-envios" },
];

function ColumnTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[.3em] text-dk-oro-tinta">
      <span className="h-px w-6 bg-dk-oro/60" />
      {children}
    </h3>
  );
}

/**
 * Footer de la landing akáshica.
 *
 * Era café madera oscura (#2A1F1A) con marfil; desde la revisión del Ingeniero
 * comparte el cierre claro del resto del sitio (`.dk-footer-claro`): crema a
 * arena, texto café y humo, oro solo en filetes y bordes. Los enlaces usan el
 * oro de tinta (#765421), que sí pasa AA sobre crema; el oro puro no.
 */
export function PremiumFooter() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "error" | "done">("idle");
  const instagramUrl = (process.env.NEXT_PUBLIC_INSTAGRAM_URL ?? "").trim();
  const facebookUrl = (process.env.NEXT_PUBLIC_FACEBOOK_URL ?? "").trim();
  // Misma regla que el carrito: número crudo para el enlace, versión legible para el texto.
  const whatsappDigits = normalizeWhatsAppDigits(process.env.NEXT_PUBLIC_STORE_WHATSAPP);
  const whatsappReady = isWhatsAppReady(process.env.NEXT_PUBLIC_STORE_WHATSAPP);
  const whatsappLabel = formatWhatsAppDisplay(process.env.NEXT_PUBLIC_STORE_WHATSAPP);

  const subscribe = (event: React.FormEvent) => {
    event.preventDefault();
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
      setStatus("error");
      return;
    }
    setStatus("done");
    setEmail("");
  };

  return (
    <footer
      className="dk-footer-claro relative overflow-hidden border-t border-dk-oro/30 px-5 pb-10 pt-14 text-dk-cafe sm:px-8"
    >
      {/* Filete de oro antiguo: la marca se cierra con una línea de luz. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(118,84,33,.42),transparent)]"
      />
      <div className="relative z-10 mx-auto max-w-7xl">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.3fr]">
          {/* Columna 1 — Marca */}
          <div>
            <Link href="/" aria-label="Dharma Kadabra · Inicio" className="inline-flex items-center gap-3">
              <BrandLogo size={56} />
              <span className="flex flex-col leading-none">
                <span className="font-display text-base tracking-[.2em] text-dk-cafe">DHARMA</span>
                <span className="font-display text-base tracking-[.2em] text-dk-oro-tinta">KADABRA</span>
              </span>
            </Link>
            <p className="mt-5 max-w-xs font-display text-lg italic leading-relaxed text-dk-oro-tinta">
              Un camino hacia ti.
            </p>
            <p className="mt-3 max-w-xs text-sm font-light leading-6 text-dk-humo">
              Sabiduría ancestral para el mundo moderno, con sencillez, amor y profundo respeto por el ritmo de cada alma.
            </p>
            <div className="mt-6 flex items-center gap-3">
              {instagramUrl ? (
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram de Dharma Kadabra"
                  className="grid size-10 place-items-center rounded-full border border-dk-oro/50 bg-white/60 text-dk-oro-tinta transition hover:border-dk-oro hover:bg-dk-oro hover:text-dk-cafe"
                >
                  <Instagram size={17} />
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  aria-disabled="true"
                  title="Instagram oficial · Próximamente"
                  aria-label="Instagram de Dharma Kadabra (Próximamente)"
                  className="grid size-10 cursor-not-allowed place-items-center rounded-full border border-dk-oro/25 bg-white/40 text-dk-humo"
                >
                  <Instagram size={17} />
                </button>
              )}
              {facebookUrl ? (
                <a
                  href={facebookUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Facebook de Dharma Kadabra"
                  className="grid size-10 place-items-center rounded-full border border-dk-oro/50 bg-white/60 text-dk-oro-tinta transition hover:border-dk-oro hover:bg-dk-oro hover:text-dk-cafe"
                >
                  <Facebook size={17} />
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  aria-disabled="true"
                  title="Facebook oficial · Próximamente"
                  aria-label="Facebook de Dharma Kadabra (Próximamente)"
                  className="grid size-10 cursor-not-allowed place-items-center rounded-full border border-dk-oro/25 bg-white/40 text-dk-humo"
                >
                  <Facebook size={17} />
                </button>
              )}
            </div>
          </div>

          {/* Columna 2 — Atención a clientes */}
          <nav aria-label="Atención a clientes">
            <ColumnTitle>Atención a Clientes</ColumnTitle>
            <ul className="mt-6 space-y-4 text-sm font-light leading-6 text-dk-humo">
              <li>
                <a href={`mailto:${SUPPORT_EMAIL}`} className="flex items-start gap-3 text-dk-humo transition hover:text-dk-oro-tinta">
                  <Mail size={16} className="mt-1 shrink-0 text-dk-oro-tinta" />
                  <span>
                    <span className="block text-[10px] uppercase tracking-[.2em] text-dk-humo">Email de soporte</span>
                    {SUPPORT_EMAIL}
                  </span>
                </a>
              </li>
              <li>
                {whatsappReady ? (
                  <a href={`https://wa.me/${whatsappDigits}`} target="_blank" rel="noreferrer" className="flex items-start gap-3 text-dk-humo transition hover:text-dk-oro-tinta">
                    <MessageCircle size={16} className="mt-1 shrink-0 text-dk-oro-tinta" />
                    <span>
                      <span className="block text-[10px] uppercase tracking-[.2em] text-dk-humo">WhatsApp de contacto</span>
                      {whatsappLabel}
                    </span>
                  </a>
                ) : (
                  <span
                    aria-disabled="true"
                    title="Línea directa de WhatsApp · Próximamente"
                    className="flex cursor-not-allowed items-start gap-3 text-dk-humo"
                  >
                    <MessageCircle size={16} className="mt-1 shrink-0 text-dk-oro-tinta/70" />
                    <span>
                      <span className="block text-[10px] uppercase tracking-[.2em] text-dk-humo">WhatsApp de contacto</span>
                      Próximamente
                    </span>
                  </span>
                )}
              </li>
              <li className="flex items-start gap-3">
                <Clock size={16} className="mt-1 shrink-0 text-dk-oro-tinta" />
                <span>
                  <span className="block text-[10px] uppercase tracking-[.2em] text-dk-humo">Horarios</span>
                  Lun a Sáb · 9:00 a 19:00
                </span>
              </li>
            </ul>
          </nav>

          {/* Columna 3 — Políticas */}
          <nav aria-label="Políticas">
            <ColumnTitle>Políticas</ColumnTitle>
            <ul className="mt-6 space-y-3.5 text-sm font-light text-dk-humo">
              {policies.map((policy) => (
                <li key={policy.label}>
                  <Link
                    href={policy.href}
                    className="inline-flex items-center gap-2 text-dk-humo transition hover:text-dk-oro-tinta"
                  >
                    <span>{policy.label}</span>
                    <span className="rounded-full border border-dk-oro/45 px-2 py-0.5 text-[9px] uppercase tracking-[.16em] text-dk-oro-tinta">
                      Ver
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Columna 4 — Newsletter */}
          <div>
            <ColumnTitle>Newsletter</ColumnTitle>
            <p className="mt-6 font-display text-xl leading-snug text-dk-cafe">
              Recibe rituales y novedades
            </p>
            <p className="mt-2 text-sm font-light leading-6 text-dk-humo">
              Una carta breve, una vez al mes. Sin ruido, solo intención.
            </p>
            {status === "done" ? (
              <p role="status" className="toast-in mt-5 flex items-center gap-2.5 rounded-xl border border-dk-oro/50 bg-dk-oro/12 px-4 py-3.5 text-sm text-dk-cafe">
                <Check size={16} className="shrink-0 text-dk-oro-tinta" />
                ¡Gracias! Recibirás rituales y novedades en tu correo.
              </p>
            ) : (
              <form onSubmit={subscribe} noValidate className="mt-5">
                <label htmlFor="newsletter-email" className="sr-only">
                  Tu correo electrónico
                </label>
                <div className="flex overflow-hidden rounded-xl border border-dk-oro/40 bg-white/85 focus-within:border-dk-oro">
                  <input
                    id="newsletter-email"
                    type="email"
                    autoComplete="email"
                    placeholder="tu@correo.com"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      setStatus("idle");
                    }}
                    aria-invalid={status === "error"}
                    className="min-w-0 flex-1 bg-transparent px-4 py-3.5 text-sm text-dk-cafe outline-none placeholder:text-dk-humo/70"
                  />
                  <button
                    type="submit"
                    aria-label="Suscribirme al newsletter"
                    className="grid w-14 shrink-0 cursor-pointer place-items-center bg-dk-oro text-dk-cafe transition hover:brightness-105"
                  >
                    <Send size={16} />
                  </button>
                </div>
                {status === "error" && (
                  <p role="alert" className="mt-2 text-xs text-[#9B3A2A]">
                    Escribe un correo válido para suscribirte.
                  </p>
                )}
              </form>
            )}
          </div>
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-dk-oro/25 pt-7">
          <p className="text-[11px] uppercase tracking-[.2em] text-dk-humo">
            © 2026 Dharma Kadabra · Un camino hacia ti
          </p>
          {/* Único acceso interno del sitio público: lleva a /login y, tras
              autenticarse, cada rol cae en su propio panel. Los dashboards
              nunca se enlazan desde la vista pública. */}
          <Link
            href="/login"
            className="text-[11px] uppercase tracking-[.2em] text-dk-oro-tinta transition hover:text-dk-cafe"
          >
            Acceso equipo
          </Link>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="inline-flex cursor-pointer items-center gap-2 text-[11px] uppercase tracking-[.2em] text-dk-oro-tinta transition hover:text-dk-cafe"
          >
            Volver arriba <ArrowUp size={13} />
          </button>
        </div>
      </div>
    </footer>
  );
}
