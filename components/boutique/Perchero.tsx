'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { formatMoney } from '@/lib/whatsapp-order';
import { dibujaColgante } from './joyas';
import type { Pieza } from './tipos';

function Colgante({ p }: { p: Pieza }) {
  const c = useRef<HTMLCanvasElement>(null);
  useEffect(() => { if (c.current && p.receta) dibujaColgante(c.current, p.receta, p.tipo); }, [p]);
  return <canvas ref={c} aria-hidden className="bq-colgante" />;
}

type Props = {
  id: string;
  titulo: string;
  piezas: Pieza[];
  puestas: Pieza[];
  onProbar: (p: Pieza) => void;
  onAgregar: (p: Pieza, origen?: Element) => void;
  destino: () => Element | null;
};

/* Perchero redondo: gira 360° sin fin, con cualquier cantidad de piezas */
export function Perchero({ id, titulo, piezas, puestas, onProbar, onAgregar, destino }: Props) {
  const sala = useRef<HTMLDivElement>(null);
  const ctl = useRef({ pos: 0, meta: 0 as number | null, vel: 0, ang: 0, vang: 0 });
  const [frente, setFrente] = useState(0);
  const [tocado, setTocado] = useState(false);
  const despierta = useRef(() => {});
  const piezasRef = useRef(piezas);
  const destinoRef = useRef(destino);
  const probarRef = useRef(onProbar);
  const n = piezas.length;
  const paso = (Math.PI * 2) / Math.max(6, Math.min(n, 9));

  useEffect(() => {
    piezasRef.current = piezas;
    destinoRef.current = destino;
    probarRef.current = onProbar;
  }, [piezas, destino, onProbar]);

  useEffect(() => {
    const el = sala.current;
    if (!el || !n) return;
    const items = Array.from(el.querySelectorAll<HTMLElement>('[data-lugar]'));
    let raf = 0, ultimo = ctl.current.pos, visto = false, ancho = el.clientWidth;
    const pinta = () => {
      const s = ctl.current, R = Math.min(ancho * .41, 380);
      items.forEach((it, i) => {
        let d = ((i - s.pos) % n + n) % n; if (d > n / 2) d -= n;
        const a = d * paso, fuera = Math.abs(a) > Math.PI + .01;
        const z = (Math.cos(a) + 1) / 2; // 1 al frente, 0 atrás
        it.style.visibility = fuera ? 'hidden' : 'visible';
        it.style.transform = `translate(-50%,0) translate(${Math.sin(a) * R}px, ${(z - 1) * 52}px) scale(${.5 + .5 * z * z}) rotateY(${-Math.sin(a) * 34}deg)`;
        it.style.zIndex = String(Math.round(z * 100));
        it.style.opacity = String(.07 + .93 * z * z * z * z);
        it.style.setProperty('--vaiven', `${s.ang * (1 + (i % 3) * .2)}deg`);
        it.classList.toggle('bq-frente', Math.abs(d) < .5);
      });
    };
    const ciclo = () => {
      const s = ctl.current;
      if (s.meta !== null) { const d = s.meta - s.pos; s.pos += d * .11; if (Math.abs(d) < .002) { s.pos = s.meta; s.meta = null; } }
      else if (Math.abs(s.vel) > .0005) { s.pos += s.vel; s.vel *= .94; if (Math.abs(s.vel) < .012) { s.meta = Math.round(s.pos + s.vel * 8); s.vel = 0; } }
      s.vang += -.045 * s.ang - .06 * s.vang - (s.pos - ultimo) * 4; ultimo = s.pos;
      s.ang = Math.max(-6, Math.min(6, s.ang + s.vang));
      pinta();
      setFrente(((Math.round(s.pos) % n) + n) % n);
      raf = s.meta !== null || Math.abs(s.vel) > .0005 || Math.abs(s.ang) > .05 || Math.abs(s.vang) > .05 ? requestAnimationFrame(ciclo) : 0;
    };
    despierta.current = () => { if (!raf) raf = requestAnimationFrame(ciclo); };
    let y = window.scrollY;
    const scroll = () => { const dy = window.scrollY - y; y = window.scrollY; ctl.current.vang += Math.max(-.7, Math.min(.7, dy * .006)); despierta.current(); };
    const medir = new ResizeObserver(() => { ancho = el.clientWidth; pinta(); });
    const ojo = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !visto && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        visto = true; ctl.current.pos -= 1.6; ctl.current.meta = ctl.current.pos + 1.6; ctl.current.vang = 1.5; despierta.current(); // gira solo para invitar
      }
    }, { threshold: .4 });
    medir.observe(el); ojo.observe(el); window.addEventListener('scroll', scroll, { passive: true });
    pinta();
    return () => { cancelAnimationFrame(raf); medir.disconnect(); ojo.disconnect(); window.removeEventListener('scroll', scroll); };
  }, [piezas, n, paso]);

  const ir = (pos: number) => { ctl.current.meta = pos; ctl.current.vel = 0; setTocado(true); despierta.current(); };
  const girar = (d: number) => ir(Math.round(ctl.current.meta ?? ctl.current.pos) + d);
  const haciaFrente = (i: number) => { let d = ((i - ctl.current.pos) % n + n) % n; if (d > n / 2) d -= n; ir(Math.round(ctl.current.pos + d)); };

  // Ratón y dedo: arrastrar gira; con ratón, arrastrar la joya del frente la lleva al probador
  const agarre = useRef<{ x: number; y: number; inicio: number; ux: number; pieza?: Pieza; fantasma?: HTMLElement; movio: boolean } | null>(null);
  const bajar = (e: React.PointerEvent) => {
    if (e.button !== 0 || (e.target as Element).closest('.bq-flecha')) return;
    const id = e.pointerType === 'mouse' ? (e.target as Element).closest<HTMLElement>('.bq-frente [data-agarrar]')?.dataset.agarrar : undefined;
    ctl.current.meta = null; ctl.current.vel = 0;
    agarre.current = {
      x: e.clientX,
      y: e.clientY,
      inicio: ctl.current.pos,
      ux: e.clientX,
      pieza: piezasRef.current.find((pieza) => pieza.id === id),
      movio: false,
    };
  };
  useEffect(() => {
    const porPaso = () =>
      Math.max(120, Math.min((sala.current?.clientWidth ?? 600) * 0.4, 370) * paso);
    const mueve = (evento: PointerEvent) => {
      const actual = agarre.current;
      if (!actual) return;
      if (!actual.movio && Math.hypot(evento.clientX - actual.x, evento.clientY - actual.y) < 8) return;
      actual.movio = true;
      if (actual.pieza?.receta) {
        if (!actual.fantasma) {
          const fantasma = document.createElement("canvas");
          fantasma.className = "bq-fantasma";
          dibujaColgante(fantasma, actual.pieza.receta, actual.pieza.tipo);
          document.body.appendChild(fantasma);
          actual.fantasma = fantasma;
        }
        actual.fantasma.style.translate = `${evento.clientX - 85}px ${evento.clientY - 60}px`;
        destinoRef.current()?.classList.add("bq-recibe");
      } else {
        ctl.current.pos = actual.inicio - (evento.clientX - actual.x) / porPaso();
        ctl.current.vel = -(evento.clientX - actual.ux) / porPaso();
        actual.ux = evento.clientX;
        setTocado(true);
        despierta.current();
      }
    };
    const soltar = (evento: PointerEvent) => {
      const actual = agarre.current;
      if (!actual) return;
      if (actual.fantasma && actual.pieza) {
        const zona = destinoRef.current()?.getBoundingClientRect();
        if (
          zona &&
          evento.clientX > zona.left &&
          evento.clientX < zona.right &&
          evento.clientY > zona.top &&
          evento.clientY < zona.bottom
        ) {
          probarRef.current(actual.pieza);
        }
        actual.fantasma.remove();
        destinoRef.current()?.classList.remove("bq-recibe");
      } else if (Math.abs(ctl.current.vel) < 0.012) {
        ctl.current.meta = Math.round(ctl.current.pos);
        ctl.current.vel = 0;
        despierta.current();
      } else {
        despierta.current();
      }
      window.setTimeout(() => {
        if (agarre.current === actual) agarre.current = null;
      }, 0);
    };
    const cancelar = () => {
      agarre.current?.fantasma?.remove();
      destinoRef.current()?.classList.remove("bq-recibe");
      agarre.current = null;
    };

    window.addEventListener("pointermove", mueve);
    window.addEventListener("pointerup", soltar);
    window.addEventListener("pointercancel", cancelar);
    return () => {
      window.removeEventListener("pointermove", mueve);
      window.removeEventListener("pointerup", soltar);
      window.removeEventListener("pointercancel", cancelar);
      cancelar();
    };
  }, [paso]);

  return (
    <section id={id} className="bq-perchero" role="region" aria-roledescription="carrusel" aria-label={titulo}>
      <header>
        <h2 className="font-serif">{titulo}</h2>
        <span aria-live="polite" aria-atomic="true">
          {n ? frente % n + 1 : 0} de {n}
        </span>
      </header>
      <div
        ref={sala}
        className="bq-sala360"
        role="group"
        aria-label={`Perchero giratorio: ${titulo}`}
        tabIndex={0}
        onPointerDown={bajar}
        onDragStart={(e) => e.preventDefault()}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') {
            e.preventDefault();
            girar(-1);
          }
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            girar(1);
          }
        }}
        onClickCapture={(e) => { if (agarre.current?.movio) { e.preventDefault(); e.stopPropagation(); } }}
      >
        <div aria-hidden className="bq-riel360" />
        {piezas.map((p, i) => {
          const puesta = puestas.some((q) => q.id === p.id), alFrente = i === frente % n;
          return (
            <div
              key={p.id}
              data-lugar
              className="bq-lugar"
              role="group"
              aria-roledescription="diapositiva"
              aria-label={`${i + 1} de ${n}: ${p.nombre}`}
              aria-hidden={!alFrente}
            >
              <div className="bq-percha" onClickCapture={(e) => { if (!alFrente) { e.preventDefault(); e.stopPropagation(); haciaFrente(i); } }}>
                <span aria-hidden className="bq-gancho" />
                {p.receta && (
                  <button type="button" data-agarrar={p.id} onClick={() => onProbar(p)} tabIndex={-1} aria-hidden className="bq-joya">
                    <Colgante p={p} />
                  </button>
                )}
                <article className={`bq-etiqueta ${puesta ? 'bq-puesta' : ''} ${p.receta ? '' : 'bq-sin-joya'}`}>
                  <div className="bq-foto">
                    <img src={p.imagen} alt={p.nombre} loading="lazy" draggable={false} />
                    {p.agotado && <span className="bq-agotado">Agotado</span>}
                  </div>
                  <h3 className="font-serif" title={p.nombre}>
                    <span>
                      {p.href ? (
                        <Link href={p.href} tabIndex={alFrente ? 0 : -1}>
                          {p.nombre}
                        </Link>
                      ) : (
                        p.nombre
                      )}
                    </span>
                  </h3>
                  <p className="bq-precio">{formatMoney(p.precio, p.moneda ?? 'MXN')}</p>
                  <div className="bq-acciones">
                    {p.receta && <button type="button" tabIndex={alFrente ? 0 : -1} onClick={() => onProbar(p)} aria-pressed={puesta} className="bq-probar">{puesta ? 'Puesta ✓' : 'Probar'}</button>}
                    <button
                      type="button"
                      tabIndex={alFrente ? 0 : -1}
                      disabled={p.agotado}
                      onClick={(e) => {
                        const imagen = e.currentTarget.closest('article')?.querySelector('img');
                        onAgregar(p, imagen ?? e.currentTarget);
                      }}
                      aria-label={`Agregar ${p.nombre} a la bolsa`}
                      className="bq-mas"
                    >
                      +
                    </button>
                  </div>
                </article>
              </div>
            </div>
          );
        })}
        <button type="button" className="bq-flecha bq-izq" onClick={() => girar(-1)} aria-label="Girar a la izquierda">‹</button>
        <button type="button" className="bq-flecha bq-der" onClick={() => girar(1)} aria-label="Girar a la derecha">›</button>
      </div>
      <p className={`bq-guia ${tocado ? 'bq-guia-vista' : ''}`}>
        <span aria-hidden="true">☝</span> Arrastra o usa las flechas para girar el perchero 360°
      </p>
    </section>
  );
}
