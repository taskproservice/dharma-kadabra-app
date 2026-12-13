"use client";

import {
  BadgeDollarSign,
  CalendarDays,
  TriangleAlert,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { UserManagement, type StaffUser } from "./user-management";

export type { StaffUser };

export interface AdminKpis {
  monthRevenue: number;
  weekAppointments: number;
  lowStockCount: number;
  lowStock: { id: string; name: string; stock: number }[];
}

const money = (value: number) =>
  new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 }).format(value);

/** Panel Admin · KPIs globales y gestión de usuarios (solo ADMIN). */
export function AdminPanelClient({ initialUsers, initialKpis }: { initialUsers: StaffUser[]; initialKpis: AdminKpis }) {
  const kpis = initialKpis;

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      {/* Encabezado */}
      <header>
        <p className="text-[11px] font-semibold uppercase tracking-[.22em] text-dk-oro-tinta">Panel Admin · Solo Paola</p>
        <h1 className="mt-1 font-display text-3xl font-normal text-dk-cafe">Centro de control del negocio</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-dk-humo">
          Ingresos, agenda y inventario en una sola mirada. Aquí también administras las cuentas del equipo.
        </p>
      </header>

      {/* KPIs */}
      <section aria-label="Indicadores del negocio" className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardDescription>Ingresos del mes</CardDescription>
              <CardTitle className="mt-2 font-display text-3xl">{money(kpis.monthRevenue)}</CardTitle>
            </div>
            <span className="grid size-11 place-items-center rounded-xl border border-dk-oro/40 bg-dk-oro/10 text-dk-oro-tinta">
              <BadgeDollarSign size={20} />
            </span>
          </CardHeader>
          <CardContent><p className="text-xs text-dk-humo">Ventas registradas en los últimos 30 días.</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardDescription>Citas de la semana</CardDescription>
              <CardTitle className="mt-2 font-display text-3xl">{kpis.weekAppointments}</CardTitle>
            </div>
            <span className="grid size-11 place-items-center rounded-xl border border-dk-oro/40 bg-dk-oro/10 text-dk-oro-tinta">
              <CalendarDays size={20} />
            </span>
          </CardHeader>
          <CardContent><p className="text-xs text-dk-humo">Sesiones programadas en los próximos 7 días.</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardDescription>Productos con bajo stock</CardDescription>
              <CardTitle className="mt-2 font-display text-3xl">{kpis.lowStockCount}</CardTitle>
            </div>
            <span className={`grid size-11 place-items-center rounded-xl border ${kpis.lowStockCount > 0 ? "border-[#c08a2a]/45 bg-[#f9f1dd] text-[#72520f]" : "border-[#2f7a4f]/35 bg-[#eaf4ec] text-[#22603a]"}`}>
              <TriangleAlert size={20} />
            </span>
          </CardHeader>
          <CardContent>
            {kpis.lowStock.length > 0 ? (
              <ul className="space-y-1 text-xs text-dk-humo">
                {kpis.lowStock.slice(0, 3).map((item) => (
                  <li key={item.id} className="truncate">· {item.name} — {item.stock} pzs.</li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-dk-humo">Inventario saludable (más de 5 piezas por producto).</p>
            )}
          </CardContent>
        </Card>
      </section>

      {/* Gestión de usuarios (solo ADMIN e Ingeniería) */}
      <UserManagement initialUsers={initialUsers} />
    </div>
  );
}
