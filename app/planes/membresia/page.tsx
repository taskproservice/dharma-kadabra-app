/**
 * Alta de la membresía anual. Exige cuenta de clienta: la membresía queda ligada
 * a ella y se consulta desde aquí y desde Mi Cuenta.
 */

import type { Metadata } from "next";
import { SiteFooter } from "@/components/dk/site-footer";
import { SiteHeader } from "@/components/dk/site-header";
import { DkButtonLink, DkToastProvider, Kicker, SectionTitle } from "@/components/dk/ui";
import { MembershipRequest } from "@/components/planes/membership-request";
import { Palomita } from "@/components/planes/planes-shared";
import { membershipIncludes, membershipPrice } from "@/data/planes-content";
import { getCustomerSession } from "@/lib/customer-auth";
import { MEMBERSHIP, membershipState } from "@/lib/data/membership";
import { paymentsReady } from "@/lib/payments";
import { prisma } from "@/lib/prisma";
import { pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
  title: `Membresía anual «${MEMBERSHIP.name}» · Dharma Kadabra`,
  description: `Una lectura de Registros Akáshicos, una de Runas y una atención con un colaborador por ${membershipPrice} al año.`,
  path: "/planes/membresia",
  image: "planes",
});

const longDate = (date: Date) =>
  new Intl.DateTimeFormat("es-MX", { day: "numeric", month: "long", year: "numeric", timeZone: "America/Tijuana" }).format(date);

async function loadMembership(customerId: string) {
  try {
    return { failed: false, membership: await prisma.membership.findFirst({ where: { customerId }, orderBy: { createdAt: "desc" } }) };
  } catch (error) {
    console.error("No se pudo consultar la membresía:", error);
    return { failed: true, membership: null };
  }
}

export default async function MembresiaPage({ searchParams }: { searchParams: Promise<{ pago?: string }> }) {
  const { pago } = await searchParams;
  const session = await getCustomerSession();
  const { failed, membership } = session ? await loadMembership(session.id) : { failed: false, membership: null };
  const state = membership ? membershipState(membership) : null;
  const online = paymentsReady();

  return (
    <DkToastProvider>
      <SiteHeader />
      <main className="bg-dk-crema px-[clamp(20px,6vw,104px)] pb-[clamp(72px,9vw,120px)] pt-[118px] text-dk-cafe">
        <div className="mx-auto grid w-full max-w-[1040px] items-start gap-10 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-16">
          <div>
            <Kicker>Membresía anual</Kicker>
            <SectionTitle as="h1" accent="completo">Camino</SectionTitle>
            <p className="mt-4 text-[16px] leading-[1.75] text-dk-humo">Un año de acompañamiento, todo en uno.</p>
            <ul className="mt-8 grid gap-4 text-[16px] leading-snug">
              {membershipIncludes.map((texto) => (
                <li key={texto} className="flex gap-3 [&_svg]:mt-px [&_svg]:shrink-0 [&_svg]:text-dk-oro-tinta">
                  <Palomita />
                  {texto}
                </li>
              ))}
            </ul>
          </div>

          <section aria-labelledby="alta-titulo" className="rounded-[26px] border border-dk-oro/50 bg-[#FFFDF9] p-6 sm:p-8">
            <p className="flex items-baseline gap-2">
              <b className="font-serif text-[40px] font-normal leading-none">{membershipPrice}</b>
              <span className="text-[14px] text-dk-humo">al año</span>
            </p>

            {failed ? (
              <Estado titulo="No pudimos consultar tu membresía">Recarga la página en unos minutos.</Estado>
            ) : !session ? (
              <>
                <Estado titulo="Entra para pedirla">La membresía queda ligada a tu cuenta. Crearla toma un minuto.</Estado>
                <DkButtonLink href="/mi-cuenta?callbackUrl=/planes/membresia" variant="gold" className="mt-6 w-full">
                  Entrar o crear cuenta
                </DkButtonLink>
              </>
            ) : state === "ACTIVE" ? (
              <>
                <Estado titulo="Tu membresía está activa">
                  {membership?.endsAt ? `Vigente hasta el ${longDate(membership.endsAt)}.` : null}
                </Estado>
                <DkButtonLink href="/agenda" variant="gold" className="mt-6 w-full">
                  Agendar mi sesión
                </DkButtonLink>
              </>
            ) : state === "PENDING" && pago === "ok" ? (
              <Estado titulo="Estamos confirmando tu pago">
                Suele tardar menos de un minuto. Recarga la página para ver tu membresía activa.
              </Estado>
            ) : state === "PENDING" && !online ? (
              // TODO(producción): este estado desaparece al definir las claves de Stripe.
              <Estado titulo="Tu solicitud quedó guardada">
                Todavía no se te ha cobrado nada. Te escribimos a {session.email} para coordinar el pago y activarla.
              </Estado>
            ) : (
              <>
                <Estado
                  titulo={
                    state === "PENDING" ? "Falta tu pago" : state === "EXPIRED" ? "Tu membresía terminó" : "Pide tu membresía"
                  }
                >
                  {pago === "cancelado" ? "No se hizo ningún cobro. " : null}
                  {online
                    ? "Es un solo pago por un año; no se renueva de forma automática."
                    : "Guardamos tu solicitud y te contactamos para coordinar el pago. Hoy no se te cobra nada."}
                </Estado>
                <div className="mt-6">
                  <MembershipRequest label={online ? "Pagar mi membresía" : "Pedir mi membresía"} />
                </div>
              </>
            )}
          </section>
        </div>
      </main>
      <SiteFooter />
    </DkToastProvider>
  );
}

function Estado({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <div role="status" className="mt-6 border-t border-dk-linea pt-6">
      <h2 id="alta-titulo" className="font-serif text-[24px] leading-tight">{titulo}</h2>
      <p className="mt-2 text-[15px] leading-relaxed text-dk-humo">{children}</p>
    </div>
  );
}
