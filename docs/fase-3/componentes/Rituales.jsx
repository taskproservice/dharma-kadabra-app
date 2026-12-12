'use client';
import { useEffect, useState } from 'react';
import { proximas } from './lunas';
import { HORARIO, href } from './datos';

const dia = f => f.toLocaleDateString('es-MX', { day: 'numeric', month: 'long', timeZone: HORARIO.zona });
const Luna = ({ llena }) => <span className={'dk-luna' + (llena ? ' llena' : '')} aria-hidden="true" />;

// eventos: rituales reales [{ titulo, fecha, url }]. Vacío = se muestran las fases lunares.
export default function Rituales({ eventos = [] }) {
  const [lunas, setLunas] = useState([]), [sel, setSel] = useState(0);
  useEffect(() => setLunas(proximas(new Date(), 4)), []);
  const l = lunas[sel];
  return (
    <section className="dk dk-rituales" id="agenda">
      <div>
        <h2>Próximos rituales</h2>
        {eventos.length === 0
          ? <p>Muy pronto compartiremos nuevos encuentros y rituales. Mientras tanto, puedes apartar tu sesión individual cuando quieras.</p>
          : <ul className="dk-eventos">{eventos.map(e => <li key={e.url}><a href={e.url}><b>{e.titulo}</b> {dia(new Date(e.fecha))}</a></li>)}</ul>}
        <ol className="dk-ciclo">
          {lunas.map((x, n) => (
            <li key={n}><button aria-pressed={n === sel} onClick={() => setSel(n)}><Luna llena={x.llena} /><b>{x.llena ? 'Luna llena' : 'Luna nueva'}</b><small>{dia(x.fecha)}</small></button></li>))}
        </ol>
        <a className="dk-btn oro" href={href('/agenda')}>Apartar mi sesión</a>
      </div>
      <div className="dk-rueda" aria-live="polite">
        <svg viewBox="-100 -100 200 200" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth=".5">
          <g className="gira">{[...'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ'].map((r, n) => <text key={n} transform={`rotate(${n * 15}) translate(0 -84)`} textAnchor="middle" fontSize="9" fill="currentColor" stroke="none">{r}</text>)}</g>
          <g className="contra">{[0, 60, 120, 180, 240, 300].map(a => <circle key={a} r="37" cx={+(37 * Math.cos(a * Math.PI / 180)).toFixed(2)} cy={+(37 * Math.sin(a * Math.PI / 180)).toFixed(2)} />)}<circle r="37" /><circle r="75" /><circle r="95" /></g>
        </svg>
        <div key={sel} className="dk-disco"><Luna llena={l?.llena} /></div>
        {l && <p><b>{dia(l.fecha)}</b><small>Fecha estimada</small></p>}
      </div>
    </section>
  );
}
