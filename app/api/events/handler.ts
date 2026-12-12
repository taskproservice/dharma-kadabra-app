import { NextResponse } from "next/server";
import { z } from "zod";
import { products as catalog } from "../../../lib/data/products";
import { prisma } from "../../../lib/prisma";
import { authorize } from "../../../lib/rbac";

export const dynamic = "force-dynamic";

/**
 * GET /api/events?upcoming=true
 *
 * Eventos rituales publicados para la landing y la agenda.
 * Es PÚBLICO (sin sesión): solo expone contenido editorial y las piezas
 * vinculadas con sus campos públicos (sin costo, margen ni stock).
 * `upcoming=true` limita a los eventos de hoy en adelante.
 * Nunca lanza error: si la base falla devuelve una lista vacía.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const upcoming = searchParams.get("upcoming") === "true";

  try {
    const events = await prisma.specialEvent.findMany({
      where: upcoming ? { date: { gte: new Date() } } : undefined,
      orderBy: { date: "asc" },
      include: {
        products: {
          select: {
            id: true,
            sku: true,
            name: true,
            description: true,
            price: true,
            currency: true,
            imageUrl: true,
            category: true,
            availability: true,
          },
        },
      },
    });
    return NextResponse.json(
      { events, total: events.length },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Error al consultar los eventos:", error);
    return NextResponse.json({ events: [], total: 0 });
  }
}

const eventSchema = z.object({
  title: z.string().trim().min(3).max(160),
  description: z.string().trim().min(5).max(2000),
  date: z.string().min(1),
  productIds: z.array(z.string()).max(30),
});

export async function POST(request: Request) {
  const auth = await authorize("events", "POST");
  if (!auth.ok) return auth.response;

  const parsed = eventSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Completa el título, la descripción y la fecha del evento." }, { status: 400 });
  const date = new Date(parsed.data.date);
  if (Number.isNaN(date.getTime())) return NextResponse.json({ error: "La fecha del evento no es válida." }, { status: 400 });
  const selected = catalog.filter((product) => parsed.data.productIds.includes(product.id));

  for (const product of selected) {
    await prisma.product.upsert({
      where: { id: product.id },
      update: { name: product.name, description: product.description, price: product.price, imageUrl: product.imageUrl, category: product.category },
      create: { ...product },
    });
  }

  const event = await prisma.specialEvent.create({
    data: {
      title: parsed.data.title,
      description: parsed.data.description,
      date,
      products: { connect: selected.map(({ id }) => ({ id })) },
    },
    include: { products: true },
  });
  return NextResponse.json({ event }, { status: 201 });
}
