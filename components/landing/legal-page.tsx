import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SiteHeader } from "@/components/dk/site-header";
import { SiteFooter } from "@/components/dk/site-footer";
import { BRAND_EMAIL } from "@/lib/brand";

/**
 * Plantilla de páginas legales (Aviso de Privacidad, Términos, Envíos).
 * Usa el sistema visual dharma 2027 (`dk-*`): crema, oro y café, con la
 * cabecera y el pie de página públicos del sitio.
 */
export function LegalPage({
  eyebrow,
  title,
  intro,
  updated,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  intro: string;
  updated: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-dk-crema text-dk-cafe">
      <SiteHeader />

      <main className="flex-1">
        {/* Hero editorial */}
        <section className="border-b border-dk-linea bg-dk-crema pt-[104px]">
          <div className="mx-auto max-w-3xl px-5 pb-10 pt-10 sm:px-8 sm:pt-14">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-[10px] font-medium uppercase tracking-[.16em] text-dk-oro-tinta transition hover:text-dk-cafe"
            >
              <ArrowLeft size={14} aria-hidden="true" /> Volver al inicio
            </Link>
            <p className="mt-7 flex items-center gap-4 text-[11px] font-semibold uppercase tracking-[.28em] text-dk-oro-tinta">
              <span aria-hidden="true" className="h-px w-10 bg-dk-oro" />
              {eyebrow}
            </p>
            <h1 className="mt-4 font-serif text-[clamp(2rem,5vw,3.5rem)] leading-[1.08] text-dk-cafe">
              {title}
            </h1>
            <p className="mt-4 max-w-2xl text-[15px] leading-[1.75] text-dk-humo">
              {intro}
            </p>
            <p className="mt-4 text-[10px] uppercase tracking-[.2em] text-dk-humo/70">
              Última actualización: {updated}
            </p>
          </div>
        </section>

        {/* Contenido */}
        <article className="mx-auto max-w-3xl px-[clamp(20px,6vw,104px)] py-12">
          <div className="space-y-10">{children}</div>

          <div className="mt-14 rounded-[24px] border border-dk-linea bg-white/60 p-6 text-center">
            <p className="font-serif text-xl italic text-dk-oro-tinta">¿Tienes dudas?</p>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-dk-humo">
              Escríbenos a{" "}
              <a href={`mailto:${BRAND_EMAIL}`} className="font-semibold text-dk-oro-tinta underline decoration-dk-oro underline-offset-4 transition hover:text-dk-cafe">
                {BRAND_EMAIL}
              </a>{" "}
              y te acompañamos con gusto.
            </p>
          </div>
        </article>
      </main>

      <SiteFooter />
    </div>
  );
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="flex items-center gap-4 font-serif text-2xl text-dk-cafe">
        <span aria-hidden="true" className="h-px w-8 shrink-0 bg-dk-oro" />
        {title}
      </h2>
      <div className="mt-4 space-y-4 pl-0 text-sm leading-7 text-dk-humo sm:pl-12">
        {children}
      </div>
    </section>
  );
}

export function LegalList({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-2 pl-5 marker:text-dk-oro">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}
