/**
 * Mi Cuenta · Dharma Kadabra 2027
 *
 * Página del portal de clientes. El servidor comprueba la sesión firmada
 * (`dk_customer_session`) y decide qué mostrar:
 * - Sin sesión → formulario de acceso/registro/recuperación.
 * - Con sesión → panel con sus citas (solo las suyas, filtradas en servidor).
 *
 * Las citas se cargan aquí en el servidor para que la primera pintura ya tenga
 * datos; el cliente las refresca con `/api/appointments` tras cancelar o mover.
 */

import type { Metadata } from "next";
import { SiteHeader } from "@/components/dk/site-header";
import { SiteFooter } from "@/components/dk/site-footer";
import { AccountPanel } from "@/components/dk/account/account-panel";
import { CustomerAuth } from "@/components/dk/account/customer-auth";
import { DkToastProvider, Kicker, SectionTitle } from "@/components/dk/ui";
import { getCustomerSession } from "@/lib/customer-auth";
import { parseReadingPaymentOption } from "@/lib/data/services";
import { paymentsReady } from "@/lib/payments";
import { prisma } from "@/lib/prisma";
import type { Appointment, Modality } from "@/types/api";
import { pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
  title: "Mi Cuenta · Dharma Kadabra",
  description: "Inicia sesión para ver, reagendar o cancelar tus sesiones.",
  path: "/mi-cuenta",
  image: "cuenta",
});

function safeCallback(raw: string | string[] | undefined) {
  const value = Array.isArray(raw) ? raw[0] : raw;
  return value && value.startsWith("/") && !value.startsWith("//") && !value.startsWith("/\\")
    ? value
    : "/mi-cuenta";
}

export default async function MiCuentaPage({
  searchParams,
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = searchParams ? await searchParams : {};
  const callbackUrl = safeCallback(params.callbackUrl);
  const token = Array.isArray(params.token) ? params.token[0] : params.token;

  const session = await getCustomerSession();

  if (!session) {
    return (
      <DkToastProvider>
        <SiteHeader />
        <main className="bg-dk-crema text-dk-cafe">
          <section className="px-[clamp(20px,6vw,104px)] pb-6 pt-[118px]">
            <div className="mx-auto w-full max-w-[540px] text-center">
              <Kicker align="center">Tu espacio personal</Kicker>
              <SectionTitle as="h1" className="text-center">
                Vuelve a tu<em className="italic text-dk-oro-tinta"> centro.</em>
              </SectionTitle>
              <p className="mx-auto mt-4 max-w-[44ch] text-[15px] leading-[1.75] text-dk-humo">
                Entra para ver tus sesiones, reagendar o cancelar. Si es tu primera vez, crea tu
                cuenta en un minuto.
              </p>
            </div>
          </section>

          <section className="px-[clamp(20px,6vw,104px)] pb-[clamp(64px,9vw,120px)] pt-8">
            {token ? <ResetNotice /> : null}
            <CustomerAuth callbackUrl={callbackUrl} />
          </section>
        </main>
        <SiteFooter />
      </DkToastProvider>
    );
  }

  const [appointments, membershipUntil] = await Promise.all([
    loadAppointments(session.id, session.email),
    loadMembershipEnd(session.id),
  ]);

  return (
    <DkToastProvider>
      <SiteHeader />
      <main className="bg-dk-crema text-dk-cafe">
        <section className="px-[clamp(20px,6vw,104px)] pb-[clamp(56px,8vw,100px)] pt-[118px]">
          <AccountPanel
            customer={{ name: session.name, email: session.email }}
            initialAppointments={appointments}
            membershipUntil={membershipUntil}
            canPay={paymentsReady()}
            paidNotice={params.pago === "ok"}
          />
        </section>
      </main>
      <SiteFooter />
    </DkToastProvider>
  );
}

/** Lee las citas de la persona: mismo criterio que `GET /api/appointments`. */
async function loadAppointments(customerId: string, email: string): Promise<Appointment[]> {
  try {
    const rows = await prisma.appointment.findMany({
      where: {
        OR: [{ customerId }, { clientEmail: email.toLowerCase() }],
      },
      orderBy: { date: "desc" },
      include: { assignee: { select: { id: true, name: true } } },
      take: 60,
    });

    return rows.map(
      (row): Appointment => ({
        id: row.id,
        clientName: row.clientName,
        clientEmail: row.clientEmail,
        clientPhone: row.clientPhone,
        date: row.date.toISOString(),
        service: row.service,
        modality: row.modality as Modality,
        status: row.status as Appointment["status"],
        depositPaid: row.depositPaid,
        depositAmount: row.depositAmount,
        paymentOption: parseReadingPaymentOption(row.paymentOption),
        remainingAmount: row.remainingAmount ?? null,
        assigneeId: row.assignee?.id ?? null,
        assigneeName: row.assignee?.name ?? null,
      }),
    );
  } catch {
    // Sin base de datos la página sigue siendo usable: el panel reintenta.
    return [];
  }
}

/** Fin de la membresía vigente, o `null` si no tiene. */
async function loadMembershipEnd(customerId: string): Promise<string | null> {
  try {
    const active = await prisma.membership.findFirst({
      where: { customerId, status: "ACTIVE", endsAt: { gt: new Date() } },
      orderBy: { endsAt: "desc" },
      select: { endsAt: true },
    });
    return active?.endsAt?.toISOString() ?? null;
  } catch {
    return null;
  }
}

/** Aviso cuando se llega desde el enlace del correo de recuperación. */
function ResetNotice() {
  return (
    <div className="mx-auto mb-5 w-full max-w-[440px] rounded-xl border border-dk-oro bg-dk-oro/12 px-4 py-3 text-center text-[12px] leading-relaxed text-dk-oro-tinta">
      Llegaste desde tu enlace de recuperación.{" "}
      <a href="/mi-cuenta/restablecer" className="font-semibold underline underline-offset-2">
        Crea tu nueva contraseña aquí
      </a>
      .
    </div>
  );
}
