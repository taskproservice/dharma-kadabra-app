'use client';
import { useEffect, useRef, useState } from 'react';
import { cadenaM, esfera, escala, mover, motor, normales, rgb, rotX, rotY, rotZ, tubo, type Geo, type Malla, type Material, type Motor, type V3 } from './gl';
import { enlaceContacto } from './AMedida';
import './boutique.css';

/* La "probadita": nunca se muestra el nombre ni el significado de la piedra */
const PROBADITAS: Record<string, string> = {
  'Protección': 'Has estado sosteniendo más de lo que te toca. Tu amuleto quiere recordarte dónde empieza tu espacio.',
  'Abundancia': 'Algo en ti ya está listo para recibir. Falta soltar la prisa con la que lo pides.',
  'Amor': 'Lo que buscas afuera está pidiendo que primero te hables con más ternura.',
  'Claridad': 'La respuesta no está lejos; hay demasiado ruido alrededor de ella.',
  'Fuerza': 'No necesitas endurecerte. Tu fuerza de este momento es volver a ti.',
  'Calma': 'Tu energía pide una pausa que sí te permitas tomar.',
  'Nuevo comienzo': 'Una puerta se está cerrando para que la otra pueda verse.',
};

/* trazos de las piedras, en un cuadro de -1 a 1 */
const TRAZOS: number[][][] = [
  [[-.3,-1,-.3,1],[-.3,.2,.45,.9],[-.3,-.3,.45,.4]],
  [[0,-1,0,1],[0,.1,-.55,.85],[0,.1,.55,.85]],
  [[-.55,-1,-.55,1,.55,-1,.55,1,-.55,-1]],
  [[0,-1,0,1,.55,.45,-.55,-.45,0,-1]],
  [[-.4,-1,-.4,1,.45,.55,-.4,.1,.45,-1]],
  [[0,1,.55,.2,-.5,-1],[0,1,-.55,.2,.5,-1]],
  [[-.55,-1,.55,1],[.55,-1,-.55,1]],
  [[0,-1,0,1,-.55,.4],[0,1,.55,.4]],
  [[.35,1,-.35,.2,.35,-.2,-.35,-1]],
];
const PIEDRAS: [string, string, number][] = [
  ['#1d1a1e', '#4a4450', .5], ['#5b3b86', '#c3a6e0', .7], ['#4a2a10', '#c98a2c', 1], ['#1f3a7a', '#7d93c9', .6], ['#2f6b55', '#9fd0b4', .7],
  ['#7a2a22', '#c96a4d', .6], ['#b9a68d', '#f4ead9', .5], ['#35393f', '#8f98a3', .8], ['#8a5a22', '#f0c56a', .5],
];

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

export function Amuletos({ correo = 'hola@dharmakadabra.mx', whatsapp }: { correo?: string; whatsapp?: string }) {
  const lienzo = useRef<HTMLCanvasElement>(null);
  const [intencion, setIntencion] = useState<string | null>(null);
  const [elegida, setElegida] = useState<number | null>(null);
  const [fallo, setFallo] = useState(false);
  const vivo = useRef({ elegida: null as number | null, giro: 0, vel: .0022, desde: 0, lista: false });
  vivo.current.elegida = elegida; vivo.current.lista = !!intencion;

  const elegir = (i: number) => { if (!intencion) return; vivo.current.desde = performance.now(); setElegida(i); };
  const elegirRef = useRef(elegir); elegirRef.current = elegir;

  useEffect(() => {
    const c = lienzo.current;
    if (!c) return;
    if (typeof IntersectionObserver === "undefined") {
      setFallo(true);
      return;
    }
    let g: Motor | null = null;
    let raf = 0;
    let visible = false;
    let piedras: { cuerpo: Malla; trazos: Malla[] }[] = [];
    let polvo: Malla;
    const recursos: Malla[] = [];
    const zoom = PIEDRAS.map(() => 0);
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
      if (!arrastre && s.elegida === null && !quieto) s.giro += s.vel;
      s.vel += (.0022 - s.vel) * .04;
      const fov = .5, tg = Math.tan(fov/2), dist = Math.max(5.3 / (tg * asp), 3.4 / tg);
      g.empieza(cadenaM(mover(0, 0, -dist), rotX(.36)), fov);
      for (let k = 0; k < 150; k++) { // anillo de polvo dorado
        const a = k / 150 * 6.2832 + s.giro * .6 + Math.sin(k * 7.3) * .05, r = 4.4 + Math.sin(k * 12.9) * .5;
        g.gema(polvo, cadenaM(mover(Math.sin(a)*r, Math.sin(k*3.7)*.09, Math.cos(a)*r), escala(.012 + (k % 7) * .004)), { color: [.86, .68, .36], metal: .6, claro: .5 });
      }
      centros = piedras.map((pz, i) => {
        const a = i / piedras.length * 6.2832 + s.giro;
        if (quieto) zoom[i] = s.elegida === i ? 1 : 0;
        else zoom[i] += ((s.elegida === i ? 1 : 0) - zoom[i]) * .07;
        const z = zoom[i], R = 4.4;
        const x = Math.sin(a) * R * (1 - z);
        const pz3 = Math.cos(a) * R * (1 - z) + z * 1.4;
        const y = quieto ? z * 0.35 : Math.sin(t / 900 + i * 2) * 0.13 * (1 - z) + z * 0.35;
        const tam = (.62 + z * 1.05) * (s.elegida !== null && s.elegida !== i ? 1 - .35 * zoom[s.elegida] : 1);
        const vuelta = !quieto && s.elegida === i ? Math.pow(1 - Math.min(1, (t - s.desde) / 1600), 3) * 12.566 : 0;
        const giroPiedra = quieto ? 0 : Math.sin(t / 1300 + i * 1.7) * (s.elegida === i ? .35 : .65) + vuelta;
        const M = cadenaM(mover(x, y, pz3), rotX(-.36), rotY(giroPiedra), rotZ(Math.sin(i * 5.1) * .12 * (1 - z)), escala(tam));
        const [c1, c2, b] = PIEDRAS[i % PIEDRAS.length];
        const mat: Material = { color: rgb(c1), veta: rgb(c2), bandas: b, semilla: i * 9.1 };
        g!.gema(pz.cuerpo, M, mat);
        pz.trazos.forEach((tr) => g!.gema(tr, M, { color: [.93, .74, .4], metal: .75, claro: .25 }));
        // posición en pantalla para el toque
        const cs = Math.cos(.36), sn = Math.sin(.36), vy = y*cs - pz3*sn, vz = y*sn + pz3*cs - dist, f = h / 2 / tg / -vz;
        return { x: w/2 + x*f, y: h/2 - vy*f, r: tam * 1.1 * f };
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
        if (!g) throw new Error("WebGL no está disponible.");
        piedras = PIEDRAS.map((_, i) => {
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
      arrastre = { x: evento.clientX, x0: evento.clientX };
      c.setPointerCapture(evento.pointerId);
    };
    const mueve = (e: PointerEvent) => {
      if (!arrastre) return;
      const d = (e.clientX - arrastre.x) * .006; arrastre.x = e.clientX;
      if (vivo.current.elegida === null) { vivo.current.giro += d; vivo.current.vel = d; }
    };
    const suelta = (e: PointerEvent) => {
      if (arrastre && Math.abs(e.clientX - arrastre.x0) < 8) {
        const b = c.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
        let mejor = -1, dm = 1e9;
        centros.forEach((p, i) => { const d = Math.hypot(p.x - x, p.y - y); if (d < Math.max(p.r, 26) && d < dm) { dm = d; mejor = i; } });
        if (mejor >= 0) elegirRef.current(mejor);
      }
      arrastre = null;
    };
    const cancela = () => { arrastre = null; };
    c.addEventListener('pointerdown', bajar); c.addEventListener('pointermove', mueve);
    c.addEventListener('pointerup', suelta); c.addEventListener('pointercancel', cancela);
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

  return (
    <section className="bq-amuletos" aria-labelledby="amuletos">
      <p className="bq-ceja">Un amuleto, no un adorno</p>
      <h2 id="amuletos" className="font-serif">Deja que tu runa <em>te elija.</em></h2>
      <p className="bq-sub">{!intencion ? 'Primero, en silencio: ¿qué necesitas hoy?' : elegida === null ? 'Respira. Gira el anillo y toca la piedra que te llame.' : 'Te eligió.'}</p>
      <div className="bq-necesito" role="group" aria-label="¿Qué necesitas hoy?">
        {Object.keys(PROBADITAS).map((x) => <button key={x} type="button" aria-pressed={intencion === x} onClick={() => { setIntencion(x); setElegida(null); }}>{x}</button>)}
      </div>
      <div className="bq-orbita">
        <canvas
          ref={lienzo}
          role="img"
          aria-label="Anillo de piedras grabadas que gira"
          aria-hidden={fallo}
        />
        {fallo ? (
          <div className="bq-piedras-fallback" role="group" aria-label="Elige una piedra">
            {PIEDRAS.map(([color], indice) => (
              <button
                key={indice}
                type="button"
                disabled={!intencion}
                aria-label={`Elegir la piedra ${indice + 1}`}
                aria-pressed={elegida === indice}
                onClick={() => elegir(indice)}
                style={{ background: `radial-gradient(circle at 35% 28%, ${color} 0 25%, #171313 100%)` }}
              >
                {indice + 1}
              </button>
            ))}
          </div>
        ) : intencion && elegida === null ? (
          <div className="sr-only">
            {PIEDRAS.map((_, indice) => (
              <button key={indice} type="button" onClick={() => elegir(indice)}>
                Elegir la piedra {indice + 1}
              </button>
            ))}
          </div>
        ) : null}
        {fallo ? (
          <p className="bq-fallback-nota" role="status">
            La vista 3D no está disponible aquí; puedes elegir una piedra de la lista.
          </p>
        ) : null}
      </div>
      {elegida !== null && intencion && (
        <div className="bq-probadita" aria-live="polite">
          <p className="font-serif">{PROBADITAS[intencion]}</p>
          <p>Lo demás es privado. Se te revela a ti, cuando tu amuleto se intencione a mano con tu energía.</p>
          <a className="bq-comprar" href={enlaceContacto('Quiero mi amuleto', texto, correo, whatsapp)}>Quiero mi amuleto</a>
          <button type="button" onClick={() => setElegida(null)} className="bq-enlace">Volver al anillo</button>
        </div>
      )}
    </section>
  );
}
