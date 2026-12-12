'use client';
import { useEffect, useState } from 'react';
import { CITAS_EJEMPLO, EQUIPO, PRODUCTOS, SERVICIOS, dinero, href } from './datos';
import { Pieza } from './Tienda';

const VISTAS = ['Resumen', 'Agenda', 'Tienda', 'Equipo'];
const nom = (l, s) => l.find(x => x.slug === s)?.nombre ?? '';

/** Sin props muestra datos de ejemplo. Requiere sesión de equipo antes de publicarse.
 *  onCita(id, estado) y onStock(id, stock) guardan en el servidor. */
export default function Panel({ citasIniciales = CITAS_EJEMPLO, productosIniciales = PRODUCTOS, onCita, onStock }) {
  const [vista, setVista] = useState('Resumen'), [citas, setCitas] = useState(citasIniciales), [prods, setProds] = useState(productosIniciales);
  const [dia, setDia] = useState(0), [fechas, setFechas] = useState([]), [error, setError] = useState('');
  useEffect(() => setFechas(Array.from({ length: 7 }, (_, i) => new Date(Date.now() + i * 864e5))), []);
  const cambiar = async (id, estado) => { try { await onCita?.(id, estado); setCitas(c => c.map(x => x.id === id ? { ...x, estado } : x)); setError(''); } catch { setError('No se guardó el cambio. Intenta otra vez.'); } };
  const stock = async (p, d) => { const v = Math.max(0, p.stock + d); try { await onStock?.(p.id, v); setProds(l => l.map(x => x.id === p.id ? { ...x, stock: v } : x)); setError(''); } catch { setError('No se guardó el cambio. Intenta otra vez.'); } };
  const activas = citas.filter(c => c.estado !== 'cancelada'), pend = citas.filter(c => c.estado === 'solicitada'), bajos = prods.filter(p => p.stock <= 4);
  const ingreso = activas.reduce((s, c) => s + (SERVICIOS.find(x => x.slug === c.servicio)?.precio || 0), 0);
  const fecha = i => fechas[i]?.toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric' }) ?? '';

  const lista = l => l.length === 0 ? <p className="dk-vacio">No hay citas aquí.</p> : l.map(c => (
    <div className="dk-cita" key={c.id}>
      <b className="hora">{c.hora}</b>
      <span><b>{c.cliente}</b><small>{fecha(c.dia)} · {nom(SERVICIOS, c.servicio)} · {nom(EQUIPO, c.guia)}</small></span>
      <em className={c.estado}>{c.estado}</em>
      <span className="acc">{c.estado === 'solicitada' && <button onClick={() => cambiar(c.id, 'confirmada')}>Confirmar</button>}
        {c.estado !== 'cancelada' && <button onClick={() => cambiar(c.id, 'cancelada')}>Cancelar</button>}</span>
    </div>));
  const inventario = l => l.map(p => (
    <div className="dk-inv" key={p.id}>
      <span className="mini"><Pieza p={p} /></span>
      <span><b>{p.nombre}</b><small>{p.tipo} · {dinero(p.precio)}</small><i><u style={{ width: `${Math.min(100, p.stock * 7)}%` }} className={p.stock <= 4 ? 'poco' : ''} /></i></span>
      <span className="cant"><button aria-label={`Restar ${p.nombre}`} onClick={() => stock(p, -1)}>−</button>{p.stock}<button aria-label={`Sumar ${p.nombre}`} onClick={() => stock(p, 1)}>+</button></span>
    </div>));

  return (
    <section className="dk dk-panel">
      <aside><h2>Mi panel</h2>{VISTAS.map(v => <button key={v} aria-pressed={v === vista} onClick={() => setVista(v)}>{v}</button>)}</aside>
      <div className="cuerpo">
        <div className="dk-fila"><h1>{vista}</h1>{citasIniciales === CITAS_EJEMPLO && <span className="dk-ejemplo">Datos de ejemplo</span>}</div>
        {error && <p role="alert">{error}</p>}
        {vista === 'Resumen' && <>
          <div className="dk-cifras">
            {[['Citas de la semana', activas.length, 'Agenda'], ['Por confirmar', pend.length, 'Agenda'], ['Valor de las citas', dinero(ingreso), 'Agenda'], ['Piezas por resurtir', bajos.length, 'Tienda']].map(([t, v, ir]) =>
              <button key={t} onClick={() => setVista(ir)}><span>{t}</span><b>{v}</b></button>)}
          </div>
          <div className="dk-dos">
            <div className="dk-caja"><h3>Por confirmar</h3>{lista(pend)}</div>
            <div className="dk-caja"><h3>Por resurtir</h3>{inventario(bajos)}</div>
          </div>
          <div className="dk-caja"><h3>Citas por lectura</h3>{SERVICIOS.map(s => { const n = activas.filter(c => c.servicio === s.slug).length; return <div className="dk-graf" key={s.slug}><span>{s.nombre}</span><i><u style={{ width: `${activas.length ? n / activas.length * 100 : 0}%` }} /></i><b>{n}</b></div>; })}</div>
        </>}
        {vista === 'Agenda' && <>
          <div className="dk-semana">{fechas.map((_, i) => <button key={i} aria-pressed={i === dia} onClick={() => setDia(i)}>{fecha(i)}<small>{activas.filter(c => c.dia === i).length} citas</small></button>)}</div>
          <div className="dk-caja">{lista(citas.filter(c => c.dia === dia))}</div>
        </>}
        {vista === 'Tienda' && <><div className="dk-caja">{inventario(prods)}</div><a className="dk-btn" href={href('/tienda')}>Ver la tienda como cliente</a></>}
        {vista === 'Equipo' && <div className="dk-dos">{EQUIPO.map(p => <div className="dk-caja" key={p.slug}><h3>{p.nombre}</h3><p>{p.rol}</p><p>{activas.filter(c => c.guia === p.slug).length} citas esta semana</p><p>{p.bio ? 'Biografía completa' : 'Falta su biografía'}</p><a className="dk-btn" href={href(`/equipo/${p.slug}`)}>Ver su página</a></div>)}</div>}
      </div>
    </section>
  );
}
