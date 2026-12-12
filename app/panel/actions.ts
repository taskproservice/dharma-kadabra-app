"use server";

/**
 * Acciones del panel · solo equipo.
 *
 * Cada acción vuelve a comprobar la sesión y el rol contra la base de datos
 * (nunca contra lo que diga el navegador): el botón es una comodidad, la
 * autorización vive aquí. Si algo falla, se lanza el error para que la interfaz
 * revierta el cambio y lo avise.
 */

import { revalidatePath } from "next/cache";
import { getStaffPrincipal, canPerform } from "@/lib/rbac";
import { prisma } from "@/lib/prisma";

type EstadoPanel = "confirmada" | "cancelada";

/** El panel usa tres estados legibles; la base solo tiene PENDING/CONFIRMED/COMPLETED. */
const A_BASE = {
  confirmada: "CONFIRMED",
  cancelada: "COMPLETED",
} as const;

export async function actualizarCita(id: string, estado: EstadoPanel) {
  const staff = await getStaffPrincipal();
  if (!staff || !canPerform(staff.role, "appointments", "PATCH")) {
    throw new Error("No autorizado.");
  }
  const destino = A_BASE[estado];
  if (!destino) throw new Error("Estado no válido.");

  // Un colaborador solo puede tocar las citas que tiene asignadas.
  const cita = await prisma.appointment.findUnique({ where: { id } });
  if (!cita) throw new Error("Cita no encontrada.");
  if (staff.role === "COLLABORATOR" && cita.assigneeId !== staff.id) {
    throw new Error("Esa cita no es tuya.");
  }
  if (cita.status === "COMPLETED") throw new Error("La cita ya está cerrada.");

  await prisma.appointment.update({ where: { id }, data: { status: destino } });
  revalidatePath("/panel");
}

export async function actualizarStock(id: string, stock: number) {
  const staff = await getStaffPrincipal();
  if (!staff || !canPerform(staff.role, "products", "PATCH")) {
    throw new Error("No autorizado.");
  }
  if (!Number.isInteger(stock) || stock < 0 || stock > 9999) {
    throw new Error("Cantidad no válida.");
  }
  // El servidor fija el stock, no suma deltas del navegador: manda el número.
  await prisma.product.update({ where: { id }, data: { stock } });
  revalidatePath("/panel");
}
