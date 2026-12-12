'use client';
import { useEffect, useState } from 'react';
import { CORREO, EQUIPO, HORARIO, SERVICIOS, dinero } from './datos';

const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** onReservar(datos) debe guardar en el servidor y lanzar error si falla.
 *  ocupados(fecha, guia) devuelve horas tomadas, p. ej. ['10:00']. Sin ellas, es solo una solicitud. */
export default function Agenda({ servicio: s0, guia: g0, onReservar, ocupados }) {
  const [hoy, setHoy] = useState(null), [mes, setMes] = useState(null);
  const [servicio, setServicio] = useState(s0 || 'akashicos'), [guia, setGuia] = useState(g0 || '');
  const [fecha, setFecha] = useState(''), [hora, setHora] = useState(''), [tomadas, setTomadas] = useState([]);
  const [estado, setEstado] = useState('forma'), [quien, setQuien] = useState({ nombre: '', correo: '' });
  useEffect(() => {
    const d = new Date(new Date().toLocaleString('en-US', { timeZone: HORARIO.zona })); d.setHours(0, 0, 0, 0);
    setHoy(d); setMes(new Date(d.getFullYear(), d.getMonth(), 1));
  }, []);
  useEffect(() => { setHora(''); setTomadas([]); if (fecha && ocupados) Promise.resolve(ocupados(fecha, guia)).then(setTomadas); }, [fecha, guia]);
  if (!mes) return <section className="dk dk-agenda" />;

  const sv = SERVICIOS.find(s => s.slug === servicio);
  const guias = EQUIPO.filter(p => p.servicios.includes(servicio));
  const huecos = (mes.getDay() + 6) % 7, dias = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate();
  const horas = Array.from({ length: HORARIO.cierra - HORARIO.abre }, (_, i) => `${String(HORARIO.abre + i).padStart(2, '0')}:00`);
  const mover = n => setMes(new Date(mes.getFullYear(), mes.getMonth() + n, 1));
  const enviar = async e => {
    e.preventDefault(); setEstado('enviando');
    try { await onReservar?.({ servicio, guia, fecha, hora, ...quien }); setEstado(onReservar ? 'ok' : 'demo'); }
    catch { setEstado('error'); }
  };
  const correo = `mailto:${CORREO}?subject=${encodeURIComponent('Solicitud de sesión: ' + sv.nombre)}&body=${encodeURIComponent(`Fecha: ${fecha}\nHora: ${hora}\nNombre: ${quien.nombre}`)}`;

  if (estado === 'ok' || estado === 'demo') return (
    <section className="dk dk-agenda"><div className="dk-listo">
      <span className="dk-glifo">{sv.glifo}</span>
      <h2>{estado === 'ok' ? 'Solicitud enviada' : 'Así se verá tu confirmación'}</h2>
      <p>{sv.nombre}<br />{fecha} a las {hora}</p>
      {estado === 'demo' && <><p>Esta vista previa no guarda la cita.</p><a className="dk-btn oro" href={correo}>Pedirla por correo</a></>}
      <button className="dk-btn" onClick={() => setEstado('forma')}>Elegir otro horario</button>
    </div></section>);

  return (
    <section className="dk dk-agenda">
      <header className="dk-cab"><h1>Agenda tu sesión</h1><p>Elige lectura, día y hora. Horario de Tijuana.</p></header>
      <form onSubmit={enviar} className="dk-pasos">
        <fieldset><legend>Lectura</legend>
          {SERVICIOS.map(s => <label key={s.slug} className="dk-opcion"><input type="radio" name="s" checked={servicio === s.slug} onChange={() => { setServicio(s.slug); setGuia(''); }} /><span className="dk-glifo">{s.glifo}</span><span><b>{s.nombre}</b><small>{s.min} min · {dinero(s.precio)}</small></span></label>)}
          <label className="dk-campo">Con quién<select value={guia} onChange={e => setGuia(e.target.value)}><option value="">Sin preferencia</option>{guias.map(p => <option key={p.slug} value={p.slug}>{p.nombre}</option>)}</select></label>
        </fieldset>
        <fieldset><legend>Día</legend>
          <div className="dk-mes"><button type="button" aria-label="Mes anterior" disabled={mes <= new Date(hoy.getFullYear(), hoy.getMonth(), 1)} onClick={() => mover(-1)}>‹</button>
            <b>{mes.toLocaleDateString('es-MX', { month: 'long', year: 'numeric' })}</b>
            <button type="button" aria-label="Mes siguiente" onClick={() => mover(1)}>›</button></div>
          <div className="dk-cal">
            {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => <i key={i}>{d}</i>)}
            {Array.from({ length: huecos }, (_, i) => <span key={'h' + i} />)}
            {Array.from({ length: dias }, (_, i) => {
              const d = new Date(mes.getFullYear(), mes.getMonth(), i + 1), k = iso(d);
              return <button type="button" key={k} aria-label={k} aria-pressed={fecha === k} disabled={d <= hoy || !HORARIO.dias.includes(d.getDay())} onClick={() => setFecha(k)}>{i + 1}</button>;
            })}
          </div>
        </fieldset>
        <fieldset><legend>Hora y datos</legend>
          {!fecha ? <p>Primero elige un día.</p> : <div className="dk-horas">{horas.map(h => <button type="button" key={h} disabled={tomadas.includes(h)} aria-pressed={hora === h} onClick={() => setHora(h)}>{h}</button>)}</div>}
          <label className="dk-campo">Nombre<input required value={quien.nombre} onChange={e => setQuien({ ...quien, nombre: e.target.value })} autoComplete="name" /></label>
          <label className="dk-campo">Correo<input required type="email" value={quien.correo} onChange={e => setQuien({ ...quien, correo: e.target.value })} autoComplete="email" /></label>
          <button className="dk-btn oro" disabled={!fecha || !hora || estado === 'enviando'}>{estado === 'enviando' ? 'Enviando…' : 'Solicitar sesión'}</button>
          {estado === 'error' && <p role="alert">No se pudo enviar. Intenta otra vez o escribe a {CORREO}.</p>}
        </fieldset>
      </form>
    </section>
  );
}
