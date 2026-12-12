"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Pieza } from "@/components/store/tienda-nueva";
import type { CitaDemo, PiezaDemo } from "@/lib/data/demo-store";
import { dinero } from "@/lib/data/demo-store";

/**
 * Panel del equipo · portado de `docs/fase-3/componentes/Panel.jsx`.
 *
 * Cuatro vistas (Resumen, Agenda, Tienda, Equipo) con datos reales de la base
 * de datos cuando el servidor los entrega, y de ejemplo cuando no.
 *
 * Los cambios no se aplican solo en pantalla: `onCita` y `onStock` son Server
 * Actions que vuelven a verificar el rol del equipo antes de escribir, así que
 * un navegador con el JavaScript manipulado no puede cambiar nada. Si la
 * escritura falla, el estado local se revierte y se avisa.
 */
export function Panel({
  citasIniciales,
  productosIniciales,
  servicios,
  equipo,
  ejemplo,
  puedeStock = true,
  onCita,
  onStock,
}: {
  citasIniciales: CitaDemo[];
  productosIniciales: PiezaDemo[];
  servicios: ReadonlyArray<{ id: string; nombre: string; precio: number }>;
  equipo: ReadonlyArray<{ id: string; nombre: string; rol: string; bio: string }>;
  ejemplo: boolean;
  /** El rol actual puede editar inventario (`products` PATCH). */
  puedeStock?: boolean;
  onCita?: (id: string, estado: "confirmada" | "cancelada") => Promise<void>;
  onStock?: (id: string, stock: number) => Promise<void>;
}) {
  const [vista, setVista] = useState<"Resumen" | "Agenda" | "Tienda" | "Equipo">("Resumen");
  const [citas, setCitas] = useState(citasIniciales);
  const [prods, setProds] = useState(productosIniciales);
  const [dia, setDia] = useState(0);
  const [fechas, setFechas] = useState<Date[]>([]);
  const [error, setError] = useState("");

  // Las fechas se calculan en el cliente: en el servidor quedarían congeladas
  // en la fecha del build y no coincidirían con el HTML del navegador.
  useEffect(() => setFechas(Array.from({ length: 7 }, (_, i) => new Date(Date.now() + i * 864e5))), []);

  const cambiar = async (id: string, estado: "confirmada" | "cancelada") => {
    const anterior = citas;
    setCitas((c) => c.map((x) => (x.id === id ? { ...x, estado } : x)));
    try {
      await onCita?.(id, estado);
      setError("");
    } catch {
      setCitas(anterior); // se revierte: la base no guardó el cambio.
      setError("No se guardó el cambio. Intenta otra vez.");
    }
  };

  const stock = async (p: PiezaDemo, delta: number) => {
    const valor = Math.max(0, p.stock + delta);
    const anterior = prods;
    setProds((l) => l.map((x) => (x.id === p.id ? { ...x, stock: valor } : x)));
    try {
      await onStock?.(p.id, valor);
      setError("");
    } catch {
      setProds(anterior);
      setError("No se guardó el cambio. Intenta otra vez.");
    }
  };

  const activas = citas.filter((c) => c.estado !== "cancelada");
  const pend = citas.filter((c) => c.estado === "solicitada");
  const bajos = prods.filter((p) => p.stock <= 4);
  const ingreso = activas.reduce(
    (suma, c) => suma + (servicios.find((s) => s.id === c.servicio)?.precio || 0),
    0,
  );
  const nombre = (lista: ReadonlyArray<{ id: string; nombre: string }>, id: string) =>
    lista.find((x) => x.id === id)?.nombre ?? "";
  const fecha = (i: number) =>
    fechas[i]?.toLocaleDateString("es-MX", {
      weekday: "short",
      day: "numeric",
      timeZone: "America/Tijuana",
    }) ?? "";

  const lista = (l: CitaDemo[]) =>
    l.length === 0 ? (
      <p className="dk-vacio">No hay citas aquí.</p>
    ) : (
      l.map((c) => (
        <div className="dk-cita" key={c.id}>
          <b className="hora">{c.hora}</b>
          <span>
            <b>{c.cliente}</b>
            <small>
              {fecha(c.dia)} · {nombre(servicios, c.servicio)} · {nombre(equipo, c.guia)}
            </small>
          </span>
          <em className={c.estado}>{c.estado}</em>
          <span className="acc">
            {c.estado === "solicitada" && (
              <button onClick={() => cambiar(c.id, "confirmada")}>Confirmar</button>
            )}
            {c.estado !== "cancelada" && (
              <button onClick={() => cambiar(c.id, "cancelada")}>Cancelar</button>
            )}
          </span>
        </div>
      ))
    );

  const inventario = (l: PiezaDemo[]) =>
    l.map((p) => (
      <div className="dk-inv" key={p.id}>
        <span className="dk-thumb">
          <Pieza p={p} />
        </span>
        <span>
          <b>{p.nombre}</b>
          <small>
            {p.tipo} · {dinero(p.precio)}
          </small>
          <i>
            <u style={{ width: `${Math.min(100, p.stock * 7)}%` }} className={p.stock <= 4 ? "poco" : ""} />
          </i>
        </span>
        <span className="dk-cant">
          <button
            aria-label={`Restar ${p.nombre}`}
            disabled={!puedeStock}
            title={puedeStock ? undefined : "Tu rol no edita inventario"}
            onClick={() => stock(p, -1)}
          >
            −
          </button>
          {p.stock}
          <button
            aria-label={`Sumar ${p.nombre}`}
            disabled={!puedeStock}
            title={puedeStock ? undefined : "Tu rol no edita inventario"}
            onClick={() => stock(p, 1)}
          >
            +
          </button>
        </span>
      </div>
    ));

  return (
    <section className="dk dk-panel">
      <aside>
        <h2>Mi panel</h2>
        {(["Resumen", "Agenda", "Tienda", "Equipo"] as const).map((v) => (
          <button key={v} aria-pressed={v === vista} onClick={() => setVista(v)}>
            {v}
          </button>
        ))}
        <Link className="dk-btn mini" href="/dashboard">
          Ir al panel del equipo
        </Link>
      </aside>

      <div className="cuerpo">
        <div className="dk-fila">
          <h1>{vista}</h1>
          {ejemplo && <span className="dk-ejemplo">Datos de ejemplo</span>}
        </div>
        {error && <p role="alert">{error}</p>}

        {vista === "Resumen" && (
          <>
            <div className="dk-cifras">
              {[
                ["Citas de la semana", activas.length, "Agenda"],
                ["Por confirmar", pend.length, "Agenda"],
                ["Valor de las citas", dinero(ingreso), "Agenda"],
                ["Piezas por resurtir", bajos.length, "Tienda"],
              ].map(([titulo, valor, ir]) => (
                <button key={titulo} onClick={() => setVista(ir as "Agenda" | "Tienda")}>
                  <span>{titulo}</span>
                  <b>{valor}</b>
                </button>
              ))}
            </div>
            <div className="dk-dos">
              <div className="dk-caja">
                <h3>Por confirmar</h3>
                {lista(pend)}
              </div>
              <div className="dk-caja">
                <h3>Por resurtir</h3>
                {inventario(bajos)}
              </div>
            </div>
            <div className="dk-caja">
              <h3>Citas por lectura</h3>
              {servicios.map((s) => {
                const n = activas.filter((c) => c.servicio === s.id).length;
                return (
                  <div className="dk-graf" key={s.id}>
                    <span>{s.nombre}</span>
                    <i>
                      <u style={{ width: `${activas.length ? (n / activas.length) * 100 : 0}%` }} />
                    </i>
                    <b>{n}</b>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {vista === "Agenda" && (
          <>
            <div className="dk-semana">
              {fechas.map((_, i) => (
                <button key={i} aria-pressed={i === dia} onClick={() => setDia(i)}>
                  {fecha(i)}
                  <small>{activas.filter((c) => c.dia === i).length} citas</small>
                </button>
              ))}
            </div>
            <div className="dk-caja">{lista(citas.filter((c) => c.dia === dia))}</div>
          </>
        )}

        {vista === "Tienda" && (
          <>
            <div className="dk-caja">{inventario(prods)}</div>
            <Link className="dk-btn" href="/tienda">
              Ver la tienda como cliente
            </Link>
          </>
        )}

        {vista === "Equipo" && (
          <div className="dk-dos">
            {equipo.map((p) => (
              <div className="dk-caja" key={p.id}>
                <h3>{p.nombre}</h3>
                <p>{p.rol}</p>
                <p>{activas.filter((c) => c.guia === p.id).length} citas esta semana</p>
                <p>{p.bio ? "Biografía completa" : "Falta su biografía"}</p>
                <Link className="dk-btn" href={`/equipo/${p.id}`}>
                  Ver su página
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
