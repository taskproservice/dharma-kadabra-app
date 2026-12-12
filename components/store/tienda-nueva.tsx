"use client";

import { useEffect, useState } from "react";
import { CHAKRAS } from "@/lib/chakras";
import { ENVIO_GRATIS, PRODUCTOS_EJEMPLO, dinero, type PiezaDemo } from "@/lib/data/demo-store";

/**
 * Tienda de prueba · portada de `docs/fase-3/componentes/Tienda.jsx`.
 *
 * Vive en `/tienda-nueva` a propósito: la tienda real (`/tienda`) sigue con su
 * catálogo de la base de datos y su carrito de WhatsApp. Cuando el dueño
 * apruebe este diseño, se pasa a `/tienda` con `<Tienda productos={reales} …>`.
 *
 * El diseño usa las clases de `dk.css` (Fase 3), que se importa solo en esta
 * ruta. Si recibe `onPagar`, el botón de total llama a la pasarela real; con
 * datos de ejemplo solo avisa que es una vista previa.
 */
export function Pieza({ p, base = "/images/dk/" }: { p: PiezaDemo; base?: string }) {
  if (p.src) {
    // Piezas de la base de datos: `imageUrl` ya es una ruta completa.
    return <img src={p.src} alt={p.nombre} loading="lazy" />;
  }
  if (p.img) {
    return <img src={`${base}${p.img}.webp`} alt={p.nombre} loading="lazy" />;
  }
  if (p.glifo) {
    return <span className="dk-runa">{p.glifo}</span>;
  }
  const c = p.c ?? ["#c9b394", "#e9dcc6", "#fffdf8"];
  return (
    <span
      className="dk-esfera"
      style={{ ["--a" as string]: c[0], ["--b" as string]: c[1], ["--c" as string]: c[2] }}
    />
  );
}

export function TiendaNueva({
  productos = PRODUCTOS_EJEMPLO,
  envioGratis = ENVIO_GRATIS,
  piedra = "",
  onPagar,
}: {
  productos?: PiezaDemo[];
  envioGratis?: number;
  piedra?: string;
  onPagar?: (carrito: Record<string, number>) => void;
}) {
  const ejemplo = productos === PRODUCTOS_EJEMPLO;
  const [tipo, setTipo] = useState("Todo");
  const [chakra, setChakra] = useState(piedra);
  const [busca, setBusca] = useState("");
  const [car, setCar] = useState<Record<string, number>>({});
  const [abierto, setAbierto] = useState(false);
  const [aviso, setAviso] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setAbierto(false);
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);

  const tipos = ["Todo", ...new Set(productos.map((p) => p.tipo))];
  const ver = productos.filter(
    (p) =>
      (tipo === "Todo" || p.tipo === tipo) &&
      (!chakra || p.chakra === chakra) &&
      p.nombre.toLowerCase().includes(busca.toLowerCase()),
  );

  const items = productos.filter((p) => car[p.id]);
  const total = items.reduce((suma, p) => suma + p.precio * car[p.id], 0);
  const n = Object.values(car).reduce((a, b) => a + b, 0);

  const sumar = (p: PiezaDemo, delta: number) =>
    setCar((c) => {
      const cantidad = Math.min(p.stock, Math.max(0, (c[p.id] || 0) + delta));
      const siguiente = { ...c, [p.id]: cantidad };
      if (!cantidad) delete siguiente[p.id];
      return siguiente;
    });

  return (
    <section className="dk dk-tienda" id="tienda">
      <header className="dk-cab">
        <h1>Tienda holística</h1>
        <p>Pulseras, cadenas, runas, piedras y talismanes con envío a todo México.</p>
        {ejemplo && <p className="dk-ejemplo">Productos, precios y existencias de ejemplo.</p>}
      </header>

      <div className="dk-barra">
        <div className="dk-filtros">
          {tipos.map((t) => (
            <button key={t} aria-pressed={t === tipo} onClick={() => setTipo(t)}>
              {t}
            </button>
          ))}
        </div>
        <input
          type="search"
          placeholder="Buscar"
          aria-label="Buscar producto"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
        <button className="dk-btn oro" onClick={() => setAbierto(true)}>
          Carrito ({n})
        </button>
      </div>

      <div className="dk-filtros chak">
        <button aria-pressed={!chakra} onClick={() => setChakra("")}>
          Todos los chakras
        </button>
        {CHAKRAS.map((c) => (
          <button key={c.slug} aria-pressed={chakra === c.slug} onClick={() => setChakra(c.slug)}>
            <i style={{ background: c.c[1] }} />
            {c.chakra}
          </button>
        ))}
      </div>

      <div className="dk-productos">
        {ver.map((p) => (
          <article key={p.id} className="dk-producto">
            <div className="dk-vitrina">
              <Pieza p={p} />
            </div>
            <h3>{p.nombre}</h3>
            <p>{dinero(p.precio)}</p>
            <button
              className="dk-btn"
              disabled={!p.stock || car[p.id] >= p.stock}
              onClick={() => sumar(p, 1)}
            >
              {!p.stock ? "Agotado" : "Agregar al carrito"}
            </button>
          </article>
        ))}
      </div>
      {!ver.length && <p className="dk-vacio">No hay piezas con ese filtro. Prueba con “Todo”.</p>}

      {abierto && (
        <div className="dk-velo" onClick={() => setAbierto(false)}>
          <aside
            className="dk-carrito"
            role="dialog"
            aria-modal="true"
            aria-label="Carrito"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="dk-fila">
              <h2>Tu carrito</h2>
              <button autoFocus aria-label="Cerrar" onClick={() => setAbierto(false)}>
                ✕
              </button>
            </div>
            <p>
              {total >= envioGratis
                ? "Tu envío es gratis."
                : `Te faltan ${dinero(envioGratis - total)} para envío gratis.`}
            </p>
            <progress max={envioGratis} value={Math.min(total, envioGratis)} />
            {!n && <p>Aún está vacío.</p>}
            {items.map((p) => (
              <div key={p.id} className="dk-fila item">
                <span className="dk-thumb">
                  <Pieza p={p} />
                </span>
                <span>
                  <b>{p.nombre}</b>
                  <small>{dinero(p.precio)}</small>
                </span>
                <span className="dk-cant">
                  <button aria-label="Quitar uno" onClick={() => sumar(p, -1)}>
                    −
                  </button>
                  {car[p.id]}
                  <button aria-label="Agregar uno" onClick={() => sumar(p, 1)}>
                    +
                  </button>
                </span>
              </div>
            ))}
            <div className="dk-fila">
              <b>Total</b>
              <b>{dinero(total)}</b>
            </div>
            <button
              className="dk-btn oro"
              disabled={!n}
              onClick={() =>
                onPagar
                  ? onPagar(car)
                  : setAviso("Vista previa: aquí se conecta el cobro real de la tienda.")
              }
            >
              Continuar al pago
            </button>
            {aviso && <p role="status">{aviso}</p>}
          </aside>
        </div>
      )}
    </section>
  );
}
