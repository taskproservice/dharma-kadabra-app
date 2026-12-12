'use client';
import { useEffect, useRef, useState } from 'react';
import { mountChakras } from './chakras3d';
import { CHAKRAS, href } from './datos';

export default function Chakras() {
  const canvas = useRef(null), api = useRef(null);
  const [i, setI] = useState(3), [sinGl, setSinGl] = useState(false);
  useEffect(() => {
    try { api.current = mountChakras(canvas.current, CHAKRAS, setI); } catch { setSinGl(true); }
    return () => api.current?.destroy();
  }, []);
  const p = CHAKRAS[i];
  return (
    <section className="dk dk-noche dk-chakras" id="piedras">
      <header className="dk-cab"><h2>Piedras de los siete chakras</h2><p>Toca una esfera y conoce la piedra que tradicionalmente la acompaña.</p></header>
      <div className="dk-orbita">
        {sinGl ? <div className="dk-bola" style={{ background: `radial-gradient(circle at 35% 30%, ${p.c[2]}, ${p.c[1]} 45%, ${p.c[0]})` }} />
               : <canvas ref={canvas} role="img" aria-label={`Esfera de ${p.piedra}`} />}
      </div>
      <div className="dk-ficha" aria-live="polite">
        <span className="dk-mini">Chakra {p.chakra}</span>
        <h3>{p.piedra}</h3>
        <p>{p.intencion}</p>
        <a className="dk-btn" href={href(`/tienda?piedra=${p.slug}`)}>Ver en la tienda</a>
      </div>
      <div className="dk-chips" role="group" aria-label="Elegir chakra">
        {CHAKRAS.map((q, n) => (
          <button key={q.slug} aria-pressed={n === i} onClick={() => { setI(n); api.current?.elegir(n); }}>
            <i style={{ background: q.c[1] }} />{q.chakra}
          </button>))}
      </div>
    </section>
  );
}
