"use client";

import { useMemo, useState } from "react";
import { Download, Receipt, Search } from "lucide-react";
import { EmptyState } from "./empty-state";
import { Button } from "../ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Input } from "../ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";

export type VentaRow = {
  id: string;
  ref: string;
  /** Fecha civil en America/Tijuana (YYYY-MM-DD). */
  date: string;
  customer: string;
  email: string;
  title: string;
  /** `null` cuando la pieza se borró del catálogo: no se inventa el importe. */
  amount: number | null;
  channel: "POS" | "Audio";
};

const money = (value: number) =>
  new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 }).format(value);

const fecha = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("es-MX", { day: "2-digit", month: "short", year: "numeric" });

const CHANNELS = ["Todos", "POS", "Audio"] as const;

/**
 * Ventas reales · filtra y exporta lo que ya está en la base.
 *
 * Las filas llegan del servidor (`prisma.purchase` + `prisma.audioPurchase`).
 * Aquí no hay datos de ejemplo: si la tabla está vacía es porque todavía no se
 * ha registrado una venta desde el POS.
 */
export function VentasClient({ rows }: { rows: VentaRow[] }) {
  const [query, setQuery] = useState("");
  const [date, setDate] = useState("");
  const [channel, setChannel] = useState<(typeof CHANNELS)[number]>("Todos");
  const [exportNotice, setExportNotice] = useState(false);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return rows.filter((row) => {
      const matchesQuery =
        needle.length === 0 ||
        row.customer.toLowerCase().includes(needle) ||
        row.title.toLowerCase().includes(needle) ||
        row.ref.toLowerCase().includes(needle);
      const matchesDate = !date || row.date === date;
      const matchesChannel = channel === "Todos" || row.channel === channel;
      return matchesQuery && matchesDate && matchesChannel;
    });
  }, [rows, query, date, channel]);

  const totals = useMemo(() => {
    const withAmount = filtered.filter((row) => row.amount !== null) as (VentaRow & { amount: number })[];
    const sum = withAmount.reduce((total, row) => total + row.amount, 0);
    return {
      sum,
      pieces: filtered.length,
      customers: new Set(filtered.map((row) => row.email)).size,
      average: withAmount.length > 0 ? sum / withAmount.length : 0,
    };
  }, [filtered]);

  const exportCsv = () => {
    const csv = [
      "Referencia,Fecha,Cliente,Correo,Concepto,Canal,Importe",
      ...filtered.map((row) =>
        `${row.ref},${row.date},"${row.customer}","${row.email}","${row.title.replace(/"/g, "'")}",${row.channel},${row.amount ?? ""}`,
      ),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "ventas-dharma-kadabra.csv";
    link.click();
    URL.revokeObjectURL(url);
    setExportNotice(true);
    window.setTimeout(() => setExportNotice(false), 3000);
  };

  return (
    <div className="space-y-6">
      <section aria-label="Totales del filtro" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Importe", value: money(totals.sum), detail: "Suma de lo filtrado" },
          { label: "Piezas vendidas", value: String(totals.pieces), detail: "Una fila por unidad" },
          { label: "Clientes", value: String(totals.customers), detail: "Con al menos una compra" },
          { label: "Ticket promedio", value: money(totals.average), detail: "Por pieza con precio" },
        ].map((card) => (
          <div key={card.label} className="rounded-[26px] border border-dk-linea bg-white px-5 py-4 shadow-[0_26px_50px_-40px_rgba(70,48,24,.7)]">
            <p className="text-[11px] font-semibold uppercase tracking-[.18em] text-dk-humo">{card.label}</p>
            <p className="mt-1 font-display text-2xl leading-none text-dk-oro-tinta">{card.value}</p>
            <p className="mt-1.5 text-[11px] text-dk-humo">{card.detail}</p>
          </div>
        ))}
      </section>

      <Card>
        <CardHeader className="flex-row flex-wrap items-center justify-between gap-4">
          <div>
            <CardTitle>Transacciones</CardTitle>
            <CardDescription>
              Cada venta del POS y cada audio vendido, tal como quedaron guardados en la base.
            </CardDescription>
          </div>
          <div className="flex items-center gap-3">
            {exportNotice && <span role="status" className="text-xs text-[#22603a]">CSV descargado</span>}
            <Button variant="outline" onClick={exportCsv} disabled={filtered.length === 0}>
              <Download size={16} /> Exportar CSV
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="mb-5 grid gap-3 md:grid-cols-[1fr_190px_190px]">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-3 text-dk-humo" />
              <Input
                className="pl-9"
                placeholder="Buscar cliente, pieza o referencia…"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                aria-label="Buscar ventas"
              />
            </div>
            <Input
              aria-label="Filtrar por fecha"
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
            />
            <select
              className="field-light h-10 px-3 text-sm"
              value={channel}
              onChange={(event) => setChannel(event.target.value as (typeof CHANNELS)[number])}
              aria-label="Filtrar por canal"
            >
              {CHANNELS.map((option) => (
                <option key={option} value={option}>{option === "Todos" ? "Todos los canales" : option}</option>
              ))}
            </select>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Referencia</TableHead>
                <TableHead>Fecha</TableHead>
                <TableHead>Cliente / concepto</TableHead>
                <TableHead>Canal</TableHead>
                <TableHead className="text-right">Importe</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="font-mono text-xs font-medium">{row.ref}</TableCell>
                  <TableCell className="whitespace-nowrap">{fecha(row.date)}</TableCell>
                  <TableCell>
                    <div className="font-medium">{row.customer}</div>
                    <div className="text-xs text-dk-humo">{row.title}</div>
                  </TableCell>
                  <TableCell>
                    <span className={`rounded-full px-2.5 py-1 text-xs ${row.channel === "POS" ? "bg-dk-oro/15 text-dk-oro-tinta" : "bg-[#e6eef6] text-[#2f5068]"}`}>
                      {row.channel}
                    </span>
                  </TableCell>
                  <TableCell className="text-right font-semibold">
                    {row.amount === null ? <span className="text-xs text-dk-humo">Sin precio</span> : money(row.amount)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {rows.length === 0 && (
            <div className="pt-6">
              <EmptyState
                icon={Receipt}
                eyebrow="Sin ventas todavía"
                title="Aún no hay ventas registradas"
                description="En cuanto cobres la primera pieza desde Venta rápida aparecerá aquí, con su cliente, su importe y su referencia."
                action={{ label: "Ir a Venta rápida", href: "/dashboard/inventario?tab=venta" }}
                secondary={{ label: "Ver la tienda", href: "/tienda" }}
              />
            </div>
          )}

          {rows.length > 0 && filtered.length === 0 && (
            <p className="py-10 text-center text-sm text-dk-humo">
              Ninguna venta coincide con los filtros. Prueba con otro cliente, otra fecha u otro canal.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
