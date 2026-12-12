/**
 * Panel del equipo · `/panel`
 *
 * Vista previa del diseño de panel de la Fase 3. **No sustituye** a
 * `/dashboard/*`, que sigue siendo el panel real con todos sus permisos.
 *
 * Protección en el servidor, no en el cliente: sin sesión de equipo (NextAuth)
 * o sin permiso de lectura de citas, la ruta responde **404** —igual que una
 * página que no existe, para no revelar que hay algo aquí—. Las escrituras van
 * por Server Actions que revalidan el rol antes de tocar la base.
 *
 * Los datos vienen de la base de datos real cuando está disponible; si falla,
 * el panel se abre con los ejemplos del documento y lo dice en pantalla.
 */

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/dk/site-footer";
import { SiteHeader } from "@/components/dk/site-header";
import { DkToastProvider } from "@/components/dk/ui";
import { Panel } from "@/components/panel/panel";
import { collaborators } from "@/lib/data/collaborators";
import { CITAS_EJEMPLO, PRODUCTOS_EJEMPLO, type CitaDemo, type PiezaDemo } from "@/lib/data/demo-store";
import { services } from "@/lib/data/services";
import { prisma } from "@/lib/prisma";
import { canPerform, getStaffPrincipal } from "@/lib/rbac";
import { actualizarCita, actualizarStock } from "./actions";
import "../fase3.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Mi panel · Dharma Kadabra",
  robots: { index: false, follow: false },
};

const ZONA = "America/Tijuana";

/** Fecha civil (YYYY-MM-DD) en Tijuana, para comparar días sin horas. */
const fechaCivil = (d: Date) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: ZONA,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);

/** Días desde hoy en Tijuana: 0 = hoy, 1 = mañana. */
const diasDesdeHoy = (d: Date) =>
  Math.round(
    (Date.parse(`${fechaCivil(d)}T00:00:00Z`) - Date.parse(`${fechaCivil(new Date())}T00:00:00Z`)) /
      86_400_000,
  );

const ESTADO_PANEL = {
  PENDING: "solicitada",
  CONFIRMED: "confirmada",
  COMPLETED: "cancelada",
} as const;

const ID_POR_NOMBRE = new Map(services.map((s) => [s.name, s.id]));

export default async function PanelPage() {
  const staff = await getStaffPrincipal();
  if (!staff || !canPerform(staff.role, "appointments", "GET")) notFound();

  const puedeStock = canPerform(staff.role, "products", "PATCH");

  const equipo = collaborators.map((p) => ({
    id: p.id,
    nombre: p.name,
    rol: p.specialty,
    bio: p.bio,
  }));

  let citas: CitaDemo[] = [];
  let productos: PiezaDemo[] = [];
  let ejemplo = false;

  try {
    // Ventana de una semana; el colaborador solo ve lo que tiene asignado.
    const desde = new Date(Date.now() - 86_400_000);
    const hasta = new Date(Date.now() + 7 * 86_400_000);
    const filas = await prisma.appointment.findMany({
      where: {
        date: { gte: desde, lt: hasta },
        ...(staff.role === "COLLABORATOR" ? { assigneeId: staff.id } : {}),
      },
      orderBy: { date: "asc" },
      take: 200,
    });

    citas = filas.map((c) => ({
      // Prisma usa cuid: se sirve como string al cliente.
      id: c.id,
      dia: diasDesdeHoy(c.date),
      hora: c.date.toLocaleTimeString("es-MX", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone: ZONA,
      }),
      cliente: c.clientName,
      servicio: ID_POR_NOMBRE.get(c.service) ?? "",
      guia: c.assigneeId ?? "",
      estado: ESTADO_PANEL[c.status],
    }));

    const piezas = await prisma.product.findMany({
      orderBy: { updatedAt: "desc" },
      take: 60,
    });

    productos = piezas.map((p) => ({
      id: p.id,
      nombre: p.name,
      tipo: p.category,
      chakra: "",
      precio: Math.round(p.price),
      stock: p.stock,
      src: p.imageUrl,
    }));
  } catch {
    // Sin base de datos (por ejemplo, en local sin `DATABASE_URL`): se abre con
    // los ejemplos del documento y se marca en pantalla.
    ejemplo = true;
    citas = CITAS_EJEMPLO;
    productos = PRODUCTOS_EJEMPLO;
  }

  return (
    <DkToastProvider>
      <SiteHeader />
      <main className="min-h-svh bg-dk-crema text-dk-cafe">
        <Panel
          citasIniciales={citas}
          productosIniciales={productos}
          servicios={services.map((s) => ({ id: s.id, nombre: s.name, precio: s.price }))}
          equipo={equipo}
          ejemplo={ejemplo}
          puedeStock={puedeStock}
          onCita={ejemplo ? undefined : actualizarCita}
          onStock={ejemplo || !puedeStock ? undefined : actualizarStock}
        />
      </main>
      <SiteFooter />
    </DkToastProvider>
  );
}
