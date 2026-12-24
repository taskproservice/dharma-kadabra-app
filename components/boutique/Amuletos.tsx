'use client';
import { useEffect, useRef, useState } from 'react';
import { cadenaM, esfera, escala, mover, motor, normales, rgb, rotX, rotY, rotZ, tubo, type Geo, type Malla, type Material, type Motor, type V3 } from './gl';
import { enlaceContacto } from './AMedida';
import { BRAND_EMAIL } from '@/lib/brand';
import './boutique.css';

/* Mensajes de intención del previo: acompañan la runa elegida. */
const PROBADITAS = {
  'Protección': 'Has estado sosteniendo más de lo que te toca. Tu amuleto quiere recordarte dónde empieza tu espacio.',
  'Abundancia': 'Algo en ti ya está listo para recibir. Falta soltar la prisa con la que lo pides.',
  'Amor': 'Lo que buscas afuera está pidiendo que primero te hables con más ternura.',
  'Claridad': 'La respuesta no está lejos; hay demasiado ruido alrededor de ella.',
  'Fuerza': 'No necesitas endurecerte. Tu fuerza de este momento es volver a ti.',
  'Calma': 'Tu energía pide una pausa que sí te permitas tomar.',
  'Nuevo comienzo': 'Una puerta se está cerrando para que la otra pueda verse.',
} as const;
type Intencion = keyof typeof PROBADITAS;

/* Trazos de las 24 runas del previo, en un cuadro de -1 a 1. */
const TRAZOS: number[][][] = [
  [[0,-1,0,1],[0,.35,.6,.9],[0,-.15,.6,.4]],
  [[-.5,-1,-.5,1,.5,.5,.5,-1]],
  [[-.1,-1,-.1,1],[-.1,.5,.55,0,-.1,-.5]],
  [[-.3,-1,-.3,1],[-.3,.9,.5,.4],[-.3,.2,.5,-.3]],
  [[-.4,-1,-.4,1,.4,.45,-.4,-.05,.45,-1]],
  [[.45,.6,-.45,0,.45,-.6]],
  [[-.6,-1,.6,1],[.6,-1,-.6,1]],
  [[-.3,-1,-.3,1,.45,.5,-.3,0]],
  [[-.45,-1,-.45,1],[.45,-1,.45,1],[-.45,.3,.45,-.3]],
  [[0,-1,0,1],[-.5,-.35,.5,.35]],
  [[0,-1,0,1]],
  [[-.15,.9,-.55,.4,-.15,-.1],[.15,-.9,.55,-.4,.15,.1]],
  [[0,-1,0,1],[0,1,.5,.5],[0,-1,-.5,-.5]],
  [[-.4,-1,-.4,1],[-.4,.8,.45,.45,-.4,.1],[-.4,.1,.45,-.25,-.4,-.6]],
  [[0,-1,0,1],[0,.1,-.55,.85],[0,.1,.55,.85]],
  [[.35,1,-.35,.25,.35,-.25,-.35,-1]],
  [[0,-1,0,1],[-.55,.45,0,1,.55,.45]],
  [[-.4,-1,-.4,1,.4,.5,-.4,0,.4,-.5,-.4,-1]],
  [[-.5,-1,-.5,1,0,.4,.5,1,.5,-1]],
  [[-.5,-1,-.5,1,.5,-1,.5,1],[-.5,1,0,.2,.5,1]],
  [[-.2,-1,-.2,1,.4,.5]],
  [[0,1,.5,0,0,-1,-.5,0,0,1]],
  [[-.55,-1,-.55,1,.55,-1,.55,1,-.55,-1]],
  [[0,1,.55,.35,0,-.3,-.55,.35,0,1],[-.55,-1,0,-.3,.55,-1]]
];
const PIEDRAS: [string, string, number][] = [
  ['#1d1a1e', '#4a4450', .5], ['#5b3b86', '#c3a6e0', .7], ['#4a2a10', '#c98a2c', 1], ['#1f3a7a', '#7d93c9', .6], ['#2f6b55', '#9fd0b4', .7],
  ['#7a2a22', '#c96a4d', .6], ['#b9a68d', '#f4ead9', .5], ['#35393f', '#8f98a3', .8], ['#8a5a22', '#f0c56a', .5],
];

const INTENCION_PIEDRAS: Record<Intencion, readonly number[]> = {
  'Protección': [14, 2, 12],
  'Abundancia': [0, 11, 23],
  'Amor': [6, 7, 17],
  'Claridad': [5, 3, 15],
  'Fuerza': [1, 16, 19],
  'Calma': [10, 20, 21],
  'Nuevo comienzo': [22, 4, 13],
};

function piedra(semilla: number) {
  const radio = (x: number, y: number, z: number) => 1 + .09*Math.sin(x*3.1 + semilla) * Math.cos(y*2.7 + semilla*2) + .06*Math.sin(z*4.3 + x*2 + semilla*3);
  const base = esfera(40), p = new Float32Array(base.p);
  for (let i = 0; i < p.length; i += 3) { const r = radio(p[i], p[i+1], p[i+2]); p[i] *= r*.86; p[i+1] *= r*1.06; p[i+2] *= r*.56; }
  const cuerpo: Geo = { p, n: normales(p, base.i), e: base.e, i: base.i };
  const sobre = (x: number, y: number): V3 => {
    let z = Math.sqrt(Math.max(0, 1 - (x/.86)**2 - (y/1.06)**2));
    const r = radio(x/.86, y/1.06, z); z = Math.sqrt(Math.max(0, 1 - (x/.86/r)**2 - (y/1.06/r)**2));
    return [x, y, z * r * .56 + .012];
  };
  const trazos = TRAZOS[semilla % TRAZOS.length].map((t) => {
    const pts: V3[] = [];
    for (let k = 0; k < t.length - 2; k += 2) for (let j = 0; j <= 12; j++) {
      pts.push(sobre((t[k] + (t[k+2]-t[k])*j/12) * .42, (t[k+1] + (t[k+3]-t[k+1])*j/12) * .55));
    }
    return tubo(pts, .036, 8);
  });
  return { cuerpo, trazos };
}

export function Amuletos({ correo = BRAND_EMAIL, whatsapp }: { correo?: string; whatsapp?: string }) {
  const lienzo = useRef<HTMLCanvasElement>(null);
  const [intencion, setIntencion] = useState<Intencion | null>(null);
  const [elegida, setElegida] = useState<number | null>(null);
  const [fallo, setFallo] = useState(false);
  const vivo = useRef({
    activas: [] as readonly number[],
    elegida: null as number | null,
    giro: 0,
    vel: .0022,
    desde: 0,
    objetivo: null as number | null,
  });
  vivo.current.activas = intencion ? INTENCION_PIEDRAS[intencion] : [];
  vivo.current.elegida = elegida;

  const elegir = (indice: number) => {
    if (!intencion || !INTENCION_PIEDRAS[intencion].includes(indice)) return;
    vivo.current.objetivo = null;
    vivo.current.desde = performance.now();
    setElegida(indice);
  };
  const elegirRef = useRef(elegir);
  elegirRef.current = elegir;

  const girar = (direccion: -1 | 1) => {
    if (elegida !== null) return;
    const actual = vivo.current.objetivo ?? vivo.current.giro;
    vivo.current.vel = 0;
    vivo.current.objetivo = actual + direccion * (Math.PI * 2 / TRAZOS.length);
  };

  useEffect(() => {
    const c = lienzo.current;
    if (!c) return;
    if (typeof IntersectionObserver === 'undefined') {
      setFallo(true);
      return;
    }
    let g: Motor | null = null;
    let raf = 0;
    let visible = false;
    let piedras: { cuerpo: Malla; trazos: Malla[] }[] = [];
    let polvo: Malla;
    const recursos: Malla[] = [];
    const zoom = TRAZOS.map(() => 0);
    let centros: { x: number; y: number; r: number }[] = [];
    const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let arrastre: { x: number; x0: number } | null = null;
    const cuadro = (t: number) => {
      if (!visible || !g) {
        raf = 0;
        return;
      }
      raf = requestAnimationFrame(cuadro);
      const s = vivo.current, w = c.clientWidth, h = c.clientHeight, asp = w / h || 1;
      if (!arrastre && s.objetivo !== null) {
        const diferencia = s.objetivo - s.giro;
        if (quieto || Math.abs(diferencia) < .002) {
          s.giro = s.objetivo;
          s.objetivo = null;
          s.vel = .0022;
        } else {
          s.giro += diferencia * .12;
        }
      } else if (!arrastre && s.elegida === null && !quieto) {
        s.giro += s.vel;
      }
      if (!quieto && s.objetivo === null) s.vel += (.0022 - s.vel) * .04;
      else if (quieto) s.vel = 0;

      const fov = .5, tg = Math.tan(fov / 2), dist = Math.max(6.2 / (tg * asp), 3.8 / tg);
      g.empieza(cadenaM(mover(0, 0, -dist), rotX(.36)), fov);
      for (let k = 0; k < 150; k++) { // anillo de polvo dorado
        const a = k / 150 * 6.2832 + s.giro * .6 + Math.sin(k * 7.3) * .05, r = 4.4 + Math.sin(k * 12.9) * .5;
        g.gema(polvo, cadenaM(mover(Math.sin(a) * r, Math.sin(k * 3.7) * .09, Math.cos(a) * r), escala(.012 + (k % 7) * .004)), { color: [.86, .68, .36], metal: .6, claro: .5 });
      }
      centros = piedras.map((pz, i) => {
        const a = i / piedras.length * 6.2832 + s.giro;
        if (quieto) zoom[i] = s.elegida === i ? 1 : 0;
        else zoom[i] += ((s.elegida === i ? 1 : 0) - zoom[i]) * .07;
        const z = zoom[i], R = 4.4;
        const x = Math.sin(a) * R * (1 - z);
        const pz3 = Math.cos(a) * R * (1 - z) + z * 1.4;
        const y = quieto ? z * .35 : Math.sin(t / 900 + i * 2) * .13 * (1 - z) + z * .35;
        const esActiva = s.activas.length === 0 || s.activas.includes(i);
        const pulso = s.activas.length > 0 && esActiva ? Math.sin(t / 450 + i) * .05 : 0;
        const escalaBase = s.activas.length > 0 ? (esActiva ? .66 + pulso : .3) : .5;
        const tam = (escalaBase + z * 1.05) * (s.elegida !== null && s.elegida !== i ? 1 - .35 * zoom[s.elegida] : 1);
        const vuelta = !quieto && s.elegida === i ? Math.pow(1 - Math.min(1, (t - s.desde) / 1600), 3) * 12.566 : 0;
        const giroPiedra = quieto ? 0 : Math.sin(t / 1300 + i * 1.7) * (s.elegida === i ? .35 : .65) + vuelta;
        const M = cadenaM(mover(x, y, pz3), rotX(-.36), rotY(giroPiedra), rotZ(Math.sin(i * 5.1) * .12 * (1 - z)), escala(tam));
        const [c1, c2, bandas] = PIEDRAS[i % PIEDRAS.length];
        const atenuacion = s.activas.length > 0 && !esActiva && s.elegida === null ? .3 : 1;
        const mat: Material = {
          color: rgb(c1).map((canal) => canal * atenuacion) as V3,
          veta: rgb(c2).map((canal) => canal * atenuacion) as V3,
          bandas,
          semilla: i * 9.1,
          claro: s.activas.length > 0 && esActiva && s.elegida === null ? .35 : 0,
        };
        g!.gema(pz.cuerpo, M, mat);
        pz.trazos.forEach((tr) => g!.gema(tr, M, { color: [.93, .74, .4], metal: .75, claro: .25 }));
        // Centro de cada piedra en pantalla para seleccionar con toque.
        const cs = Math.cos(.36), sn = Math.sin(.36), vy = y * cs - pz3 * sn, vz = y * sn + pz3 * cs - dist, f = h / 2 / tg / -vz;
        return { x: w / 2 + x * f, y: h / 2 - vy * f, r: tam * 1.1 * f };
      });
    };
    const sube = (geometria: Geo) => {
      const malla = g!.sube(geometria);
      recursos.push(malla);
      return malla;
    };
    const inicia = () => {
      if (g) return;
      try {
        g = motor(c);
        if (!g) throw new Error('WebGL no está disponible.');
        piedras = TRAZOS.map((_, i) => {
          const gema = piedra(i);
          return {
            cuerpo: sube(gema.cuerpo),
            trazos: gema.trazos.map(sube),
          };
        });
        polvo = sube(esfera(8));
      } catch {
        if (g) {
          recursos.forEach((malla) => g?.libera(malla));
          recursos.length = 0;
          g.fin();
          g = null;
        }
        setFallo(true);
      }
    };
    const ojo = new IntersectionObserver(([entrada]) => {
      visible = Boolean(entrada?.isIntersecting);
      if (visible) {
        inicia();
        if (g && !raf) raf = requestAnimationFrame(cuadro);
      } else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    }, { rootMargin: '200px' });
    ojo.observe(c);
    const bajar = (evento: PointerEvent) => {
      if (evento.button !== 0) return;
      vivo.current.objetivo = null;
      arrastre = { x: evento.clientX, x0: evento.clientX };
      c.setPointerCapture(evento.pointerId);
    };
    const mueve = (e: PointerEvent) => {
      if (!arrastre) return;
      const d = (e.clientX - arrastre.x) * .006;
      arrastre.x = e.clientX;
      if (vivo.current.elegida === null) {
        vivo.current.giro += d;
        vivo.current.vel = d;
      }
    };
    const suelta = (e: PointerEvent) => {
      if (arrastre && Math.abs(e.clientX - arrastre.x0) < 8) {
        const b = c.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
        const disponibles = vivo.current.activas;
        let mejor = -1, dm = 1e9;
        centros.forEach((p, i) => {
          if (!disponibles.includes(i)) return;
          const d = Math.hypot(p.x - x, p.y - y);
          if (d < Math.max(p.r, 26) && d < dm) { dm = d; mejor = i; }
        });
        if (mejor >= 0) elegirRef.current(mejor);
      }
      arrastre = null;
    };
    const cancela = () => { arrastre = null; };
    c.addEventListener('pointerdown', bajar);
    c.addEventListener('pointermove', mueve);
    c.addEventListener('pointerup', suelta);
    c.addEventListener('pointercancel', cancela);
    return () => {
      cancelAnimationFrame(raf);
      ojo.disconnect();
      c.removeEventListener('pointerdown', bajar);
      c.removeEventListener('pointermove', mueve);
      c.removeEventListener('pointerup', suelta);
      c.removeEventListener('pointercancel', cancela);
      if (g) {
        recursos.forEach((malla) => g?.libera(malla));
        g.fin();
      }
    };
  }, []);

  const texto = `Hola, quiero mi amuleto.\nLo que necesito: ${intencion}\nPiedra que me llamó: la número ${(elegida ?? 0) + 1}`;
  const copyEstado = !intencion
    ? 'Primero, en silencio: ¿qué necesitas hoy?'
    : elegida === null
      ? 'Se iluminaron las piedras que hablan de lo que necesitas. Toca la que te llame.'
      : 'Te eligió.';

  return (
    <section className="bq-amuletos" aria-labelledby="amuletos">
      <p className="bq-ceja">Un amuleto, no un adorno</p>
      <h2 id="amuletos" className="font-serif">Deja que tu runa <em>te elija.</em></h2>
      <p className="bq-sub" aria-live="polite">{copyEstado}</p>
      <div className="bq-necesito" role="group" aria-label="¿Qué necesitas hoy?">
        {(Object.keys(PROBADITAS) as Intencion[]).map((nombre) => (
          <button
            key={nombre}
            type="button"
            aria-pressed={intencion === nombre}
            onClick={() => { setIntencion(nombre); setElegida(null); }}
          >
            {nombre}
          </button>
        ))}
      </div>
      <div className="bq-orbita">
        <canvas
          ref={lienzo}
          role="img"
          aria-label={elegida === null
            ? 'Anillo orbital de 24 runas grabadas. Puedes girarlo y elegir una piedra.'
            : `Runa elegida, piedra ${elegida + 1} para ${intencion}. ${intencion ? PROBADITAS[intencion] : ''}`}
          aria-hidden={fallo}
        />
        {!fallo && elegida === null && (
          <>
            <button className="bq-flecha bq-flecha--izquierda" type="button" aria-label="Girar las runas hacia la izquierda" onClick={() => girar(-1)}>
              <span aria-hidden="true">‹</span>
            </button>
            <button className="bq-flecha bq-flecha--derecha" type="button" aria-label="Girar las runas hacia la derecha" onClick={() => girar(1)}>
              <span aria-hidden="true">›</span>
            </button>
          </>
        )}
        {fallo ? (
          <div className="bq-piedras-fallback" role="group" aria-label="Elige una runa">
            {TRAZOS.map((_, indice) => {
              const color = PIEDRAS[indice % PIEDRAS.length][0];
              const disponible = Boolean(intencion && INTENCION_PIEDRAS[intencion].includes(indice));
              return (
                <button
                  key={indice}
                  type="button"
                  disabled={!disponible}
                  aria-label={`Elegir la runa ${indice + 1}`}
                  aria-pressed={elegida === indice}
                  onClick={() => elegir(indice)}
                  style={{ background: `radial-gradient(circle at 35% 28%, ${color} 0 25%, #171313 100%)` }}
                >
                  {indice + 1}
                </button>
              );
            })}
          </div>
        ) : intencion && elegida === null ? (
          <div className="sr-only" role="group" aria-label={`Runas disponibles para ${intencion}`}>
            {INTENCION_PIEDRAS[intencion].map((indice) => (
              <button key={indice} type="button" onClick={() => elegir(indice)}>
                Elegir la runa {indice + 1} para {intencion}
              </button>
            ))}
          </div>
        ) : null}
        {fallo && (
          <p className="bq-fallback-nota" role="status">
            La vista 3D no está disponible aquí; puedes elegir una piedra de la lista.
          </p>
        )}
      </div>
      {elegida !== null && intencion && (
        <div className="bq-probadita" aria-live="polite">
          <p className="font-serif">
            <span className="bq-runa-elegida">Runa elegida · piedra {elegida + 1} · {intencion}</span>
            {PROBADITAS[intencion]}
          </p>
          <p>Lo demás es privado. Se te revela a ti, cuando tu amuleto se intencione a mano con tu energía.</p>
          <a className="bq-comprar" href={enlaceContacto('Quiero mi amuleto', texto, correo, whatsapp)}>Quiero mi amuleto</a>
          <button type="button" onClick={() => setElegida(null)} className="bq-enlace">Volver al anillo</button>
        </div>
      )}
    </section>
  );
}
