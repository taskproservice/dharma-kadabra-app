"use client";
import { useMemo, useState } from "react";
import { ArrowUpRight, Bot, Megaphone, Plus, Search, Sparkles, Target, Users } from "lucide-react";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { EmptyState } from "./dashboard/empty-state";
import { Dialog } from "./ui/dialog";
import { Input } from "./ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";

type Mode = "sales" | "marketing";
/**
 * Leads reales: se construyen desde `prisma.customer` (nombre, última
 * actividad, origen). No hay modelo de campañas todavía, así que la tabla de
 * campañas empieza vacía y lo que se crea es un borrador local, sin métricas
 * inventadas.
 */
export type AgentLead = {
  name: string;
  interest: string;
  source: string;
  status: "Nuevo" | "Contactado" | "Calificado";
  initials: string;
};
export function AiAgentDashboard({ mode, leads = [] }: { mode: Mode; leads?: AgentLead[] }) {
  const sales = mode === "sales"; const [campaigns, setCampaigns] = useState<{ name: string; channel: string; status: string; reach: string; response: string }[]>([]); const [query, setQuery] = useState("");
  const filteredLeads = useMemo(() => leads.filter((lead) => `${lead.name} ${lead.interest}`.toLowerCase().includes(query.toLowerCase())), [leads, query]);
  const launch = (name: string, channel: string, close: () => void) => { setCampaigns((list) => [{ name, channel, status: "Borrador", reach: "—", response: "—" }, ...list]); close(); };
  return <div className="mx-auto max-w-7xl space-y-7"><div className="flex flex-wrap items-end justify-between gap-4"><div><p className="flex items-center gap-2 text-sm font-medium text-dk-oro-tinta"><Sparkles size={15}/>Asistente inteligente</p><h1 className="font-display mt-1 text-3xl font-normal text-dk-cafe">Agente de {sales ? "ventas" : "marketing"}</h1><p className="mt-2 text-dk-humo">{sales ? "Organiza prospectos y acompaña cada oportunidad." : "Planifica campañas y conoce su alcance."}</p></div>{!sales && <Dialog trigger={<Button><Plus size={16}/>Nueva campaña</Button>} title="Crear campaña">{(close) => <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); const form = new FormData(event.currentTarget); launch(String(form.get("name")), String(form.get("channel")), close); }}><label className="block space-y-1.5 text-sm font-medium">Nombre<Input name="name" required placeholder="Ej. Intención de luna llena"/></label><label className="block space-y-1.5 text-sm font-medium">Canal<select name="channel" className="h-10 w-full rounded-xl border border-dk-oro/40 bg-white/80 px-3 text-sm"><option>Instagram + Email</option><option>Email</option><option>Instagram</option></select></label><div className="flex justify-end gap-2"><Button type="button" variant="ghost" onClick={close}>Cancelar</Button><Button type="submit">Crear borrador</Button></div></form>}</Dialog>}</div>
    <div className="grid gap-4 md:grid-cols-3">{(sales ? [{ icon: Users, title: "Leads activos", value: String(leads.length), note: "Clientes de la base" }, { icon: Target, title: "Por contactar", value: String(leads.filter((lead) => lead.status === "Nuevo").length), note: "Sin primera conversación" }, { icon: ArrowUpRight, title: "Conversión", value: "—", note: "Próximamente" }] : [{ icon: Megaphone, title: "Campañas activas", value: String(campaigns.filter((c) => c.status === "Activa").length), note: "Borradores locales" }, { icon: Users, title: "Alcance total", value: "—", note: "Sin API de Meta" }, { icon: ArrowUpRight, title: "Respuesta promedio", value: "—", note: "Próximamente" }]).map(({ icon: Icon, title, value, note }) => <Card key={title}><CardHeader className="flex-row items-center gap-4"><span className="rounded-xl bg-dk-oro/12 p-3 text-dk-oro-tinta"><Icon size={20}/></span><div><CardDescription>{title}</CardDescription><CardTitle className="mt-1 text-2xl">{value}</CardTitle><p className="mt-1 text-xs text-dk-humo">{note}</p></div></CardHeader></Card>)}</div>
    {sales ? <Card><CardHeader className="flex-row flex-wrap items-center justify-between gap-3"><div><CardTitle>Prospectos recientes</CardTitle><CardDescription className="mt-1">Seguimiento de potenciales clientes</CardDescription></div><div className="relative w-full max-w-xs"><Search size={15} className="absolute left-3 top-3 text-dk-humo"/><Input className="pl-9" placeholder="Buscar prospecto..." value={query} onChange={(e) => setQuery(e.target.value)}/></div></CardHeader><CardContent>{leads.length === 0 ? (
            <EmptyState
              icon={Users}
              eyebrow="Sin prospectos todavía"
              title="Aún no hay clientes registrados"
              description="Cada persona que reserve una cita o compre en la tienda aparecerá aquí como prospecto, con su interés y su origen."
              action={{ label: "Ver la tienda", href: "/tienda" }}
              secondary={{ label: "Compartir la agenda", href: "/agenda" }}
            />
          ) : (<Table><TableHeader><TableRow><TableHead>Prospecto</TableHead><TableHead>Interés</TableHead><TableHead>Origen</TableHead><TableHead>Estado</TableHead><TableHead className="text-right">Acción</TableHead></TableRow></TableHeader><TableBody>{filteredLeads.map((lead, index) => <TableRow key={lead.name}><TableCell><div className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-full bg-white text-xs font-semibold text-dk-oro-tinta">{lead.initials}</span><span className="font-medium">{lead.name}</span></div></TableCell><TableCell>{lead.interest}</TableCell><TableCell>{lead.source}</TableCell><TableCell><span className="rounded-full bg-dk-oro/12 px-2.5 py-1 text-xs font-medium text-dk-oro-tinta">{lead.status}</span></TableCell><TableCell className="text-right"><Button size="sm" variant="outline" disabled title="El seguimiento de leads se guardará cuando exista el modelo CRM · Próximamente"><ArrowUpRight size={14}/>Seguimiento · Próx.</Button></TableCell></TableRow>)}</TableBody></Table>)}{leads.length > 0 && filteredLeads.length === 0 && <p className="py-7 text-center text-sm text-dk-humo">Ningún prospecto coincide con la búsqueda.</p>}</CardContent></Card> : <Card><CardHeader><CardTitle>Campañas</CardTitle><CardDescription className="mt-1">Actividad reciente de marketing</CardDescription></CardHeader><CardContent>{campaigns.length === 0 ? (
            <EmptyState
              icon={Megaphone}
              eyebrow="Sin campañas todavía"
              title="Aún no hay campañas creadas"
              description="Crea la primera con «Nueva campaña». Se guarda como borrador local: el envío real aún no está conectado."
              action={{ label: "Ir a Redes Sociales", href: "/dashboard/redes" }}
            />
          ) : (<Table><TableHeader><TableRow><TableHead>Campaña</TableHead><TableHead>Canal</TableHead><TableHead>Estado</TableHead><TableHead>Alcance</TableHead><TableHead>Respuesta</TableHead></TableRow></TableHeader><TableBody>{campaigns.map((campaign, index) => <TableRow key={`${campaign.name}-${index}`}><TableCell className="font-medium">{campaign.name}</TableCell><TableCell>{campaign.channel}</TableCell><TableCell><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${campaign.status === "Activa" ? "bg-[#e2f0e4] text-[#22603a]" : "bg-dk-oro/12 text-dk-oro-tinta"}`}>{campaign.status}</span></TableCell><TableCell>{campaign.reach}</TableCell><TableCell>{campaign.response}</TableCell></TableRow>)}</TableBody></Table>)}</CardContent></Card>}
    <Card className="flex items-center gap-4 border-dk-oro/40 bg-dk-oro/10 p-5"><span className="grid size-11 shrink-0 place-items-center rounded-xl bg-dk-oro/20 text-dk-oro-tinta"><Bot size={22}/></span><p className="text-sm leading-6 text-dk-humo"><strong className="text-dk-cafe">{sales ? "Tu agente está listo para ayudar." : "Deja que tu agente inspire nuevas ideas."}</strong> {sales ? "La automatización de mensajes y los datos de clientes estarán disponibles al conectar tus canales." : "Las publicaciones y métricas se muestran como una vista previa de ejemplo."}</p></Card>
  </div>;
}
