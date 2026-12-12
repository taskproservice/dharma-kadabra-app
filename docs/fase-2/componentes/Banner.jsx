'use client';
import { useEffect, useRef, useState } from 'react';
import { mountAltar } from './altar3d';
import { href } from './datos';

const PIEZAS = ['flor', 'yantra', 'cuadro', 'ovalo', 'gota', 'rombo', 'aro', 'moneda'];

export default function Banner({ base = '/images/home/' }) {
  const ref = useRef(null), [sinGl, setSinGl] = useState(false);
  useEffect(() => {
    let off; try { off = mountAltar(ref.current, Object.fromEntries(PIEZAS.map(n => [n, `${base}${n}.webp`]))); } catch { setSinGl(true); }
    return () => off?.();
  }, [base]);
  return (
    <section ref={ref} id="inicio" className={'dk dk-banner' + (sinGl ? ' sin-gl compacto' : '')}>
      <div className="dk-stage">
        <div className="dk-rayos" aria-hidden="true" />
        <canvas role="img" aria-label="Talismanes flotando en 3D" />
        <div className="dk-escena e1">
          <span className="dk-mini">Escucha lo que tu alma ya sabe</span>
          <h1>Tu camino interior merece ser <em>escuchado.</em></h1>
          <p>Rituales, lecturas y acompañamiento consciente para cada etapa.</p>
          <div><a className="dk-btn oro" href={href('/tienda')}>Explorar colección</a><a className="dk-btn" href={href('/agenda')}>Agendar sesión</a></div>
        </div>
        <div className="dk-escena e2"><h2>Dharma Kadabra</h2><p>Talismanes maestros · Registros akáshicos</p></div>
        <div className="dk-escena e3"><p>Conecta · Transforma · Armoniza</p></div>
        <div className="dk-ctrl">
          <div className="dk-puntos"><b data-cuenta="">01</b><span>/ 03</span>{[1, 2, 3].map(n => <button key={n} aria-label={`Escena ${n}`} />)}</div>
          <div><button data-prev="" aria-label="Anterior">‹</button><button data-next="" aria-label="Siguiente">›</button></div>
        </div>
      </div>
    </section>
  );
}
