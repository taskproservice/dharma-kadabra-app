/**
 * Restablecer contraseña · Dharma Kadabra 2027
 *
 * Recibe el token del correo, valida que venga en la URL y delega en el
 * formulario de cliente. Mismo sistema visual que el resto del sitio.
 */

import type { Metadata } from "next";
import Link from "next/link";
import { CustomerResetForm } from "@/components/customer-reset-form";
import { SiteHeader } from "@/components/dk/site-header";
import { SiteFooter } from "@/components/dk/site-footer";
import { DkToastProvider, Kicker, SectionTitle } from "@/components/dk/ui";
import { pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
  title: "Restablecer contraseña · Dharma Kadabra",
  description: "Elige una contraseña nueva para tu cuenta de Dharma Kadabra.",
  path: "/mi-cuenta/restablecer",
  image: "cuenta",
});

export default async function PasswordResetPage({
  searchParams,
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = searchParams ? await searchParams : {};
  const raw = params.token;
  const token = Array.isArray(raw) ? raw[0] : raw;

  return (
    <DkToastProvider>
      <SiteHeader />
      <main className="bg-dk-crema text-dk-cafe">
        <section className="px-[clamp(20px,6vw,104px)] pb-[clamp(64px,9vw,120px)] pt-[118px]">
          <div className="mx-auto w-full max-w-[540px]">
            <div className="text-center">
              <Kicker align="center">Un nuevo comienzo</Kicker>
              <SectionTitle as="h1" className="text-center">
                Nueva<em className="italic text-dk-oro-tinta"> contraseña.</em>
              </SectionTitle>
            </div>

            <div className="mt-8 rounded-[28px] border border-dk-linea bg-white/70 p-[clamp(22px,4vw,36px)] shadow-[0_30px_60px_-50px_rgba(70,48,24,.8)]">
              {token ? (
                <CustomerResetForm token={token} />
              ) : (
                <div className="text-center">
                  <p className="font-serif text-2xl text-dk-cafe">El enlace no es válido</p>
                  <p className="mx-auto mt-2 max-w-sm text-[13px] leading-relaxed text-dk-humo">
                    Este enlace de recuperación ya expiró o está incompleto. Solicita uno nuevo
                    desde Mi Cuenta y revisa tu correo.
                  </p>
                  <Link
                    href="/mi-cuenta"
                    className="mt-6 inline-flex min-h-[42px] items-center justify-center rounded-full border border-dk-oro bg-dk-oro px-6 text-[10px] font-semibold uppercase tracking-[.18em] text-dk-cafe transition hover:brightness-105"
                  >
                    Volver a Mi Cuenta
                  </Link>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </DkToastProvider>
  );
}
