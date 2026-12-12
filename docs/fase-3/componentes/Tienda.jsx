'use client';
import { useEffect, useState } from 'react';
import { CHAKRAS, PRODUCTOS, dinero } from './datos';

export const Pieza = ({ p, base = '/images/home/' }) => p.img
  ? <img src={`${base}${p.img}.webp`} alt="" />
  : p.glifo ? <span className="dk-runa">{p.glifo}</span>
  : <span className="dk-esfera" style={{ '--a': p.c[0], '--b': p.c[1], '--c': p.c[2] }} />;

/** productos: reales, desde la base de datos. onPagar(carrito) conecta el cobro existente. */
export default function Tienda({ productos = PRODUCTOS, envioGratis = 999, piedra = '', onPagar }) {
  const [tipo, setTipo] = useState('Todo'), [chakra, setChakra] = useState(piedra), [busca, setBusca] = useState('');
  const [car, setCar] = useState({}), [abierto, setAbierto] = useState(false), [aviso, setAviso] = useState('');
  useEffect(() => { const k = e => e.key === 'Escape' && setAbierto(false); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);
  const tipos = ['Todo', ...new Set(productos.map(p => p.tipo))];
  const ver = productos.filter(p => (tipo === 'Todo' || p.tipo === tipo) && (!chakra || p.chakra === chakra) && p.nombre.toLowerCase().includes(busca.toLowerCase()));
  const items = productos.filter(p => car[p.id]), total = items.reduce((s, p) => s + p.precio * car[p.id], 0), n = Object.values(car).reduce((a, b) => a + b, 0);
  const sumar = (p, d) => setCar(c => { const q = Math.min(p.stock, Math.max(0, (c[p.id] || 0) + d)); const x = { ...c, [p.id]: q }; if (!q) delete x[p.id]; return x; });
  return (
    <section className="dk dk-tienda" id="tienda">
      <header className="dk-cab"><h1>Tienda holística</h1><p>Pulseras, cadenas, runas, piedras y talismanes con envío a todo México.</p>
        {productos === PRODUCTOS && <p className="dk-ejemplo">Productos, precios y existencias de ejemplo.</p>}</header>
      <div className="dk-barra">
        <div className="dk-filtros">{tipos.map(t => <button key={t} aria-pressed={t === tipo} onClick={() => setTipo(t)}>{t}</button>)}</div>
        <input type="search" placeholder="Buscar" aria-label="Buscar producto" value={busca} onChange={e => setBusca(e.target.value)} />
        <button className="dk-btn oro" onClick={() => setAbierto(true)}>Carrito ({n})</button>
      </div>
      <div className="dk-filtros chak">
        <button aria-pressed={!chakra} onClick={() => setChakra('')}>Todos los chakras</button>
        {CHAKRAS.map(c => <button key={c.slug} aria-pressed={chakra === c.slug} onClick={() => setChakra(c.slug)}><i style={{ background: c.c[1] }} />{c.chakra}</button>)}
      </div>
      <div className="dk-productos">
        {ver.map(p => <article key={p.id} className="dk-producto">
          <div className="dk-vitrina"><Pieza p={p} /></div>
          <h3>{p.nombre}</h3><p>{dinero(p.precio)}</p>
          <button className="dk-btn" disabled={!p.stock || car[p.id] >= p.stock} onClick={() => sumar(p, 1)}>{!p.stock ? 'Agotado' : 'Agregar al carrito'}</button>
        </article>)}
      </div>
      {!ver.length && <p className="dk-vacio">No hay piezas con ese filtro. Prueba con “Todo”.</p>}
      {abierto && <div className="dk-velo" onClick={() => setAbierto(false)}>
        <aside className="dk-carrito" role="dialog" aria-modal="true" aria-label="Carrito" onClick={e => e.stopPropagation()}>
          <div className="dk-fila"><h2>Tu carrito</h2><button autoFocus aria-label="Cerrar" onClick={() => setAbierto(false)}>✕</button></div>
          <p>{total >= envioGratis ? 'Tu envío es gratis.' : `Te faltan ${dinero(envioGratis - total)} para envío gratis.`}</p>
          <progress max={envioGratis} value={Math.min(total, envioGratis)} />
          {!n && <p>Aún está vacío.</p>}
          {items.map(p => <div key={p.id} className="dk-fila item"><span className="mini"><Pieza p={p} /></span><span><b>{p.nombre}</b><small>{dinero(p.precio)}</small></span>
            <span className="cant"><button aria-label="Quitar uno" onClick={() => sumar(p, -1)}>−</button>{car[p.id]}<button aria-label="Agregar uno" onClick={() => sumar(p, 1)}>+</button></span></div>)}
          <div className="dk-fila"><b>Total</b><b>{dinero(total)}</b></div>
          <button className="dk-btn oro" disabled={!n} onClick={() => onPagar ? onPagar(car) : setAviso('Vista previa: aquí se conecta el cobro.')}>Continuar al pago</button>
          {aviso && <p role="status">{aviso}</p>}
        </aside></div>}
    </section>
  );
}
