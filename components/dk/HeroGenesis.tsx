'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { CHAKRAS, crearGenesis } from './motor';

const VELOCIDAD_INTRO = 1.6;
const FRECUENCIAS_CHAKRAS = [396, 417, 432, 528, 639];

type Props = {
  hrefColeccion?: string;
  hrefNosotros?: string;
  sonido?: { activo: boolean; alternar: () => void };
  children?: ReactNode;
};

const suave = (valor: number) => {
  const limitado = Math.min(1, Math.max(0, valor));
  return limitado * limitado * (3 - 2 * limitado);
};

export function HeroGenesis({
  hrefColeccion = '/tienda',
  hrefNosotros = '/equipo',
  sonido,
  children,
}: Props) {
  const seccion = useRef<HTMLElement>(null);
  const lienzo = useRef<HTMLCanvasElement>(null);
  const texto = useRef<HTMLDivElement>(null);
  const rotulo = useRef<HTMLDivElement>(null);
  const saltar = useRef<() => void>(() => {});

  useEffect(() => {
    const s = seccion.current;
    const c = lienzo.current;
    const tx = texto.current;
    const et = rotulo.current;
    if (!s || !c || !tx || !et) return;

    const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const yaVisto = () => {
      try {
        return sessionStorage.getItem('dk-genesis') === '1';
      } catch {
        return false;
      }
    };

    let t = quieto ? 14 : yaVisto() ? 12.2 : 0;
    let introPersistido = false;
    let anterior = 0;
    let raf = 0;
    let enViewport = false;
    let visible = false;
    let vivo = true;
    let mx = 0;
    let my = 0;
    let sobre = -1;
    let dibuja: ReturnType<typeof crearGenesis> | null = null;
    let tocables: { i: number; x: number; y: number; r: number }[] = [];
    let zonaLibre = { x: 0, y: 0, w: 1, h: 1 };

    const pintar = (delta: number) => {
      if (!dibuja) return;
      const progreso = quieto
        ? 0
        : Math.min(
            1,
            Math.max(0, -s.getBoundingClientRect().top / Math.max(1, s.offsetHeight - innerHeight)),
          );
      t += delta * VELOCIDAD_INTRO * (scrollY > 40 && t < 13.2 ? 5 : 1);
      tocables = dibuja(t, mx, my, progreso, sobre, {
        ...zonaLibre,
        m: suave((t - 10.8) / 2),
      });
      s.style.setProperty(
        '--nombre',
        String(quieto ? 0 : suave((t - 9.8) / 0.8) * (1 - suave((t - 11.4) / 0.7))),
      );
      s.style.setProperty('--fin', String(suave((t - 12) / 1.2)));
      s.style.setProperty('--p', String(progreso));
      s.dataset.fase = t < 12 ? 'intro' : 'lista';
      if (t > 13.2 && !introPersistido) {
        introPersistido = true;
        try {
          sessionStorage.setItem('dk-genesis', '1');
        } catch {
          // El almacenamiento puede estar deshabilitado; la animación sigue funcionando.
        }
      }

      const esfera = tocables.find((objeto) => objeto.i === sobre);
      et.style.opacity = esfera ? '1' : '0';
      if (esfera && c.width > 0) {
        const escala = c.clientWidth / c.width;
        et.textContent = CHAKRAS[esfera.i][0];
        et.style.translate = `calc(${esfera.x * escala}px - 50%) ${(esfera.y - esfera.r) * escala - 38}px`;
      }
    };

    const saltarIntro = () => {
      t = Math.max(t, 13.2);
      pintar(0);
    };
    saltar.current = saltarIntro;

    const medir = () => {
      const densidad = Math.min(devicePixelRatio || 1, 2);
      const ancho = c.clientWidth;
      const alto = c.clientHeight;
      if (!ancho || !alto) return;

      c.width = Math.round(ancho * densidad);
      c.height = Math.round(alto * densidad);

      const cabecera = parseFloat(getComputedStyle(s).getPropertyValue('--dk-cab')) || 100;
      const escritorio = matchMedia('(min-width: 900px) and (min-aspect-ratio: 11/10)').matches;
      const inicioZona = escritorio ? tx.offsetLeft + tx.offsetWidth : 0;
      const altoZona = escritorio ? alto - cabecera : Math.max(150, tx.offsetTop - cabecera);
      zonaLibre = {
        x: inicioZona * densidad,
        y: cabecera * densidad,
        w: Math.max(1, (ancho - inicioZona) * densidad),
        h: Math.max(1, altoZona * densidad),
      };
      pintar(0);
    };

    const buscarEsfera = (evento: PointerEvent) => {
      const rect = c.getBoundingClientRect();
      if (!rect.width || !c.width) return -1;
      const escala = c.width / rect.width;
      const x = (evento.clientX - rect.left) * escala;
      const y = (evento.clientY - rect.top) * escala;
      return (
        tocables.find((objeto) => Math.hypot(objeto.x - x, objeto.y - y) < Math.max(objeto.r * 1.3, 22 * escala))?.i ??
        -1
      );
    };

    const mover = (evento: PointerEvent) => {
      if (quieto || evento.pointerType !== 'mouse') return;
      mx = evento.clientX / innerWidth - 0.5;
      my = evento.clientY / innerHeight - 0.5;
      const siguiente = buscarEsfera(evento);
      if (siguiente >= 0 && siguiente !== sobre) {
        window.dispatchEvent(
          new CustomEvent('dk:bowl', { detail: { frequency: FRECUENCIAS_CHAKRAS[siguiente % FRECUENCIAS_CHAKRAS.length] } }),
        );
      }
      sobre = siguiente;
      c.style.cursor = sobre >= 0 ? 'pointer' : '';
    };

    const salir = () => {
      sobre = -1;
      c.style.cursor = '';
      et.style.opacity = '0';
    };

    const tocar = (evento: PointerEvent) => {
      if (t < 12) {
        saltarIntro();
        return;
      }
      const indice = buscarEsfera(evento);
      if (indice < 0) return;
      window.dispatchEvent(new CustomEvent('dk:bowl', { detail: { frequency: 396, volume: 0.1 } }));
      window.dispatchEvent(new CustomEvent('dk:chakra', { detail: { i: indice } }));
      document.getElementById('chakras')?.scrollIntoView({ behavior: quieto ? 'auto' : 'smooth' });
    };

    const ciclo = (ahora: number) => {
      raf = 0;
      if (!vivo || !visible || quieto || document.hidden) return;
      const delta = anterior ? Math.min(0.05, (ahora - anterior) / 1000) : 0;
      anterior = ahora;
      pintar(delta);
      raf = requestAnimationFrame(ciclo);
    };

    const programar = () => {
      if (vivo && visible && !quieto && !document.hidden && !raf) {
        anterior = 0;
        raf = requestAnimationFrame(ciclo);
      }
    };

    const pausar = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      anterior = 0;
    };

    const sincronizarVisibilidad = () => {
      visible = enViewport && !document.hidden;
      if (visible) programar();
      else pausar();
    };

    const ojo = new IntersectionObserver(([entrada]) => {
      enViewport = entrada.isIntersecting;
      sincronizarVisibilidad();
    });
    const cambiosTamano = new ResizeObserver(medir);
    const cambioPestana = () => sincronizarVisibilidad();
    const fuente =
      getComputedStyle(document.documentElement).getPropertyValue('--font-runas').trim() || '"Noto Sans Runic"';

    Promise.resolve(document.fonts.load(`20px ${fuente}`, 'ᚠ'))
      .catch(() => [])
      .then(() => {
        if (!vivo) return;
        if (!c.getContext('2d')) {
          s.dataset.fase = 'lista';
          s.style.setProperty('--fin', '1');
          return;
        }

        dibuja = crearGenesis(c, fuente);
        medir();
        ojo.observe(s);
        cambiosTamano.observe(c);
        cambiosTamano.observe(tx);
        document.addEventListener('visibilitychange', cambioPestana);
        c.addEventListener('pointermove', mover);
        c.addEventListener('pointerleave', salir);
        c.addEventListener('pointerup', tocar);
        if (quieto) pintar(0);
      });

    return () => {
      vivo = false;
      saltar.current = () => {};
      pausar();
      ojo.disconnect();
      cambiosTamano.disconnect();
      document.removeEventListener('visibilitychange', cambioPestana);
      c.removeEventListener('pointermove', mover);
      c.removeEventListener('pointerleave', salir);
      c.removeEventListener('pointerup', tocar);
    };
  }, []);

  return (
    <section ref={seccion} data-fase="intro" className="dk-hero">
      <div className="dk-hero-camara">
        <canvas
          ref={lienzo}
          role="img"
          aria-label="Las esferas de los siete chakras forman un sistema alrededor de la estrella de Dharma Kadabra"
          className="absolute inset-0 h-full w-full touch-pan-y"
        />
        {children}
        <div ref={rotulo} aria-hidden className="dk-rotulo" />

        <div aria-hidden className="dk-hero-nombre">
          <p className="font-serif">
            <span className="text-[#2C221E]">DHARMA</span>{' '}
            <span className="dk-oro-vivo">KADABRA</span>
          </p>
          <p className="font-sans">Talismanes maestros · Registros Akáshicos</p>
        </div>

        <div ref={texto} className="dk-texto" onFocus={() => saltar.current()}>
          <p className="dk-ceja font-sans">Escucha lo que tu alma ya sabe</p>
          <h1 className="font-serif">
            Tu camino interior merece ser <em>escuchado.</em>
          </h1>
          <p className="dk-parrafo font-sans">
            Rituales, lecturas y acompañamiento consciente para cada etapa.
          </p>
          <div className="dk-botones font-sans">
            <a href={hrefColeccion} data-dk="iman" className="dk-lleno">
              Explorar colección →
            </a>
            <a href={hrefNosotros} data-dk="iman" className="dk-linea">
              Quiénes somos
            </a>
          </div>
          <p className="dk-lema font-serif">Conecta · Transforma · Armoniza</p>
        </div>

        {sonido && (
          <button
            type="button"
            onClick={sonido.alternar}
            aria-pressed={sonido.activo}
            aria-label={sonido.activo ? 'Silenciar' : 'Activar sonido'}
            title={sonido.activo ? 'Silenciar' : 'Activar sonido'}
            className="dk-sonido"
          >
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z" />
              {sonido.activo ? (
                <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />
              ) : (
                <path d="m16 10 4 4m0-4-4 4" />
              )}
            </svg>
          </button>
        )}
        <button type="button" onClick={() => saltar.current()} className="dk-saltar font-sans">
          Saltar intro
        </button>
      </div>
    </section>
  );
}
