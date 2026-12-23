'use client';
import { useEffect, useRef, useState } from 'react';
import { cadenaM, escala, mover, motor, normales, rgb, rotX, rotY, suaviza, tubo, type Geo, type M4, type Malla, type Motor, type V3 } from './gl';
import { cuentas, dije, kit, material, type Kit } from './joyas3d';
import { MATERIAL, type Receta } from './joyas';
import { formatMoney, orderTotals } from '@/lib/whatsapp-order';
import type { Pieza } from './tipos';

export const TONOS = ['#EBCDBA', '#D9AF95', '#BF9078', '#9D7059', '#76503D', '#503528'];
type Genero = 'mujer' | 'hombre';
type Cuerpo = { s: number; v: string; q: string; e: string };
type Brazo = Cuerpo & { lo: number[]; perfil: { x: number; c: number[]; r: number[] }[] };
type Busto = Cuerpo & {
  boca: number;
  cuello: { y: number; rx: number; z: number; rz: number };
  alto: { x: number[]; y: number[]; h: number[] };
};
type Datos = {
  brazo_mujer: Brazo;
  brazo_hombre: Brazo;
  busto_mujer: Busto;
  busto_hombre: Busto;
};

const bytes = (value: string) => Uint8Array.from(atob(value), (character) => character.charCodeAt(0)).buffer;

function esRegistro(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function esCuerpo(value: unknown): value is Cuerpo {
  return (
    esRegistro(value) &&
    typeof value.s === "number" &&
    typeof value.v === "string" &&
    typeof value.q === "string" &&
    typeof value.e === "string"
  );
}

function esBrazo(value: unknown): value is Brazo {
  if (!esCuerpo(value) || !esRegistro(value)) return false;
  const brazo = value as Record<string, unknown>;
  return Array.isArray(brazo.lo) && Array.isArray(brazo.perfil) && brazo.perfil.length > 1;
}

function esBusto(value: unknown): value is Busto {
  if (!esCuerpo(value) || !esRegistro(value)) return false;
  const busto = value as Record<string, unknown>;
  const cuello = busto.cuello;
  const alto = busto.alto;
  return (
    typeof busto.boca === "number" &&
    esRegistro(cuello) &&
    esRegistro(alto) &&
    Array.isArray(alto.x) &&
    Array.isArray(alto.y) &&
    Array.isArray(alto.h)
  );
}

function validaDatos(value: unknown): value is Datos {
  if (!esRegistro(value)) return false;
  return (
    esBrazo(value.brazo_mujer) &&
    esBrazo(value.brazo_hombre) &&
    esBusto(value.busto_mujer) &&
    esBusto(value.busto_hombre)
  );
}
function malla(c: Cuerpo): Geo {
  const v = new Int16Array(bytes(c.v));
  const q = new Uint16Array(bytes(c.q));
  const e = new Uint8Array(bytes(c.e));
  if (v.length === 0 || q.length === 0 || v.length % 3 !== 0 || e.length !== v.length || q.length % 4 !== 0) {
    throw new Error("La geometría del cuerpo está incompleta.");
  }

  const cantidadVertices = v.length / 3;
  for (const indice of q) {
    if (indice >= cantidadVertices) throw new Error("La geometría contiene índices inválidos.");
  }

  let p: number[][] = [];
  let atributos: number[][] = [];
  let caras: number[][] = [];
  for (let i = 0; i < v.length; i += 3) {
    p.push([v[i] * c.s, v[i + 1] * c.s, v[i + 2] * c.s]);
    atributos.push([e[i] / 255, e[i + 1] / 255, e[i + 2] / 255]);
  }
  for (let i = 0; i < q.length; i += 4) caras.push([q[i], q[i + 1], q[i + 2], q[i + 3]]);
  for (let paso = 0; paso < 2; paso++) {
    ({ p, e: atributos, q: caras } = suaviza(p, atributos, caras));
  }
  if (p.length > 65_535) throw new Error("El modelo excede el tamaño admitido.");

  const posiciones = new Float32Array(p.flat());
  const indices: number[] = [];
  caras.forEach(([a, b, c, d]) => indices.push(a, b, c, a, c, d));
  const indicesTriangulo = new Uint16Array(indices);
  return {
    p: posiciones,
    n: normales(posiciones, indicesTriangulo),
    e: new Float32Array(atributos.flat()),
    i: indicesTriangulo,
  };
}

/* punto de la pulsera: abraza el contorno real de la muñeca */
function enMuneca(b: Brazo, x: number, ang: number, extra: number): V3 {
  const l = b.perfil;
  let i = 0; while (i < l.length - 2 && x < l[i+1].x) i++;
  const t = Math.max(0, Math.min(1, (l[i].x - x) / (l[i].x - l[i+1].x)));
  const n = l[0].r.length, u = ((ang + Math.PI) / (Math.PI*2) * n % n + n) % n, k = Math.floor(u), f = u - k;
  const radio = (s: typeof l[0]) => s.r[k % n]*(1-f) + s.r[(k+1) % n]*f;
  const r = radio(l[i])*(1-t) + radio(l[i+1])*t + extra;
  return [x, l[i].c[0]*(1-t) + l[i+1].c[0]*t + Math.cos(ang)*r, l[i].c[1]*(1-t) + l[i+1].c[1]*t + Math.sin(ang)*r];
}

/* recorrido del collar sobre el pecho (s: 0 = nuca, 1 = dije) */
function enCuello(b: Busto, lado: number, s: number): V3 {
  const { cuello: c, alto: a } = b;
  const fondo = -.74, t = s, u = 1 - t;
  const bz = (p0: number, p1: number, p2: number, p3: number) => u*u*u*p0 + 3*u*u*t*p1 + 3*u*t*t*p2 + t*t*t*p3;
  const x = lado * bz(c.rx + .03, c.rx * 1.22, c.rx * .72, 0), y = bz(c.y, c.y * .1, fondo, fondo);
  const [x0, x1, nx] = a.x, [y0, y1, ny] = a.y;
  const i = Math.max(0, Math.min(nx - 1.001, (x - x0) / (x1 - x0) * (nx - 1))), j = Math.max(0, Math.min(ny - 1.001, (y - y0) / (y1 - y0) * (ny - 1)));
  const h = (di: number, dj: number) => a.h[(Math.floor(j) + dj) * nx + Math.floor(i) + di];
  let z = -9;
  const fi = i % 1, fj = j % 1, v = [h(0,0), h(1,0), h(0,1), h(1,1)];
  const max = Math.max(...v), w = v.map((q) => q < -8 ? max : q);
  z = (w[0]*(1-fi) + w[1]*fi)*(1-fj) + (w[2]*(1-fi) + w[3]*fi)*fj;
  const mezcla = Math.min(1, s / .22);
  return [x, y, (c.z * (1 - mezcla) + (z + .05) * mezcla)];
}

type Props = {
  tipo: "pulsera" | "cadena";
  onTipo: (tipo: "pulsera" | "cadena") => void;
  puestas: Pieza[];
  abierto: boolean;
  modelo: string;
  aviso?: string;
  onCerrar: () => void;
  onQuitar: (pieza: Pieza) => void;
  onAgregar: (pieza: Pieza, origen?: Element) => void;
};

export function Probador({
  tipo,
  onTipo,
  puestas,
  abierto,
  modelo,
  aviso = "",
  onCerrar,
  onQuitar,
  onAgregar,
}: Props) {
  const lienzo = useRef<HTMLCanvasElement>(null);
  const [genero, setGenero] = useState<Genero>('mujer');
  const [tono, setTono] = useState(2);
  const [datos, setDatos] = useState<Datos | null>(null);
  const [fallo, setFallo] = useState(false);
  const [pedir, setPedir] = useState(false);
  const [movil, setMovil] = useState(false);
  const botonCerrar = useRef<HTMLButtonElement>(null);
  const vivo = useRef({ tipo, genero, tono, puestas, entrada: 1, giro: 0, inercia: 0 });
  const clave = puestas.map((p) => p.id).join();
  const anterior = useRef(clave);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 1023px)");
    const sincronizar = () => setMovil(media.matches);
    sincronizar();
    media.addEventListener("change", sincronizar);
    return () => media.removeEventListener("change", sincronizar);
  }, []);

  useEffect(() => {
    if (!movil || !abierto) return;
    const anteriorFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    botonCerrar.current?.focus();
    return () => anteriorFocus?.focus();
  }, [movil, abierto]);

  useEffect(() => {
    if (!movil || !abierto) return;
    const panel = lienzo.current?.closest<HTMLElement>("#probador");
    if (!panel) return;
    const atrapaTab = (evento: KeyboardEvent) => {
      if (evento.key !== "Tab") return;
      const enfocados = Array.from(
        panel.querySelectorAll<HTMLElement>(
          'button:not(:disabled), a[href], input:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((elemento) => elemento.getClientRects().length > 0);
      const primero = enfocados[0];
      const ultimo = enfocados[enfocados.length - 1];
      if (!primero || !ultimo) return;
      if (evento.shiftKey && (document.activeElement === primero || !panel.contains(document.activeElement))) {
        evento.preventDefault();
        ultimo.focus();
      } else if (!evento.shiftKey && (document.activeElement === ultimo || !panel.contains(document.activeElement))) {
        evento.preventDefault();
        primero.focus();
      }
    };
    panel.addEventListener("keydown", atrapaTab);
    return () => panel.removeEventListener("keydown", atrapaTab);
  }, [movil, abierto]);

  Object.assign(vivo.current, { tipo, genero, tono, puestas });
  useEffect(() => { if (clave !== anterior.current && clave.length >= anterior.current.length) vivo.current.entrada = 0; anterior.current = clave; }, [clave]);
  useEffect(() => { vivo.current.giro = 0; vivo.current.inercia = 0; }, [tipo]);

  // el cuerpo 3D se descarga solo cuando el probador está cerca de verse
  useEffect(() => {
    const c = lienzo.current;
    if (!c) return;
    if (typeof IntersectionObserver === "undefined") {
      setPedir(true);
      return;
    }
    const ojo = new IntersectionObserver(
      ([entrada]) => {
        if (entrada?.isIntersecting) {
          setPedir(true);
          ojo.disconnect();
        }
      },
      { rootMargin: "600px" },
    );
    ojo.observe(c);
    return () => ojo.disconnect();
  }, []);
  useEffect(() => { if (abierto) setPedir(true); }, [abierto]);
  useEffect(() => {
    if (!pedir) return;
    const controller = new AbortController();
    setDatos(null);
    setFallo(false);

    fetch(modelo, { signal: controller.signal })
      .then((respuesta) => {
        if (!respuesta.ok) throw new Error("No se pudo cargar el modelo 3D.");
        return respuesta.json() as Promise<unknown>;
      })
      .then((contenido) => {
        if (!validaDatos(contenido)) throw new Error("El modelo 3D no tiene el formato esperado.");
        setDatos(contenido);
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setFallo(true);
      });

    return () => controller.abort();
  }, [pedir, modelo]);

  useEffect(() => {
    const c = lienzo.current;
    if (!c || !datos) return;
    let g: Motor | null = null;
    try { g = motor(c); } catch { g = null; }
    if (!g) { setFallo(true); return; }
    const gl = g, k: Kit = kit(gl);
    const cuerpos = new Map<string, Malla>(), cordones = new Map<string, Malla>();
    const cuerpo = (nombre: keyof Datos) => {
      if (!cuerpos.has(nombre)) cuerpos.set(nombre, gl.sube(malla(datos[nombre])));
      return cuerpos.get(nombre)!;
    };
    const cordon = (id: string, pts: () => V3[], cerrado: boolean) => {
      if (!cordones.has(id)) cordones.set(id, gl.sube(tubo(pts(), .009, 6, cerrado)));
      return cordones.get(id)!;
    };
    const hilo = (r: Receta) => ({ color: rgb(MATERIAL[r.hilo ?? ''] ?? r.hilo ?? '#3b2a1f') });

    function pulsera(M: M4, b: Brazo, gen: Genero, r: Receta, id: string, i: number, falta: number) {
      const x = -.035 - i * .115, extra = .036 + falta * .12, dx = falta * 1.7;
      const T = cadenaM(M, mover(dx, 0, 0));
      gl.gema(cordon(`${gen}${id}${i}`, () => Array.from({ length: 64 }, (_, j) => enMuneca(b, x, j/64*6.2832, .026)), true), cadenaM(T, escala(1)), hilo(r));
      const radio = r.soloHilo ? .024 : .04;
      let largo = 0, ant = enMuneca(b, x, 0, extra);
      for (let j = 1; j <= 40; j++) { const p = enMuneca(b, x, j/40*6.2832, extra); largo += Math.hypot(p[1]-ant[1], p[2]-ant[2]); ant = p; }
      const n = r.soloHilo ? 7 : Math.round(largo / (radio*1.98));
      cuentas(r, n).forEach((m, j) => {
        const ang = Math.PI/2 + (r.soloHilo ? (j - 3) * .14 : j/n*6.2832);
        const p = enMuneca(b, x, ang, r.soloHilo ? extra - .008 : extra);
        gl.gema(k.bola, cadenaM(T, mover(...p), escala(radio)), material(m, j * 1.7 + i * 11));
      });
      if (r.dije) { const p = enMuneca(b, x, Math.PI/2 + .02, extra + .045); dije(gl, k, r, cadenaM(T, mover(p[0], p[1], p[2]), escala(1.05))); }
    }

    function collar(M: M4, b: Busto, gen: Genero, r: Receta, id: string, caida: number) {
      const baja = (p: V3): V3 => [p[0], p[1] + (1 - caida) * .55, p[2] + (1 - caida) * .2];
      for (const lado of [-1, 1]) {
        const pts = Array.from({ length: 90 }, (_, j) => enCuello(b, lado, j/89));
        gl.gema(cordon(`${gen}${id}${lado}c`, () => pts, false), cadenaM(M, mover(0, (1-caida)*.55, (1-caida)*.2)), hilo(r));
        const radio = .034;
        let recorrido = radio * 2;
        let j = 0;
        const lista = cuentas(r, 64);
        for (let s = 1; s < pts.length; s++) {
          const a = pts[s-1], z = pts[s], d = Math.hypot(z[0]-a[0], z[1]-a[1], z[2]-a[2]);
          while (recorrido + d >= radio * 2) {
            const t = (radio*2 - recorrido) / d;
            const p: V3 = [a[0]+(z[0]-a[0])*t, a[1]+(z[1]-a[1])*t, a[2]+(z[2]-a[2])*t];
            gl.gema(k.bola, cadenaM(M, mover(...baja(p)), escala(radio)), material(lista[j % lista.length], j * 1.3 + lado));
            j++; recorrido -= radio * 2;
          }
          recorrido += d;
        }
      }
      const f = baja(enCuello(b, 1, 1));
      if (r.dije) dije(gl, k, r, cadenaM(M, mover(f[0], f[1] - .01, f[2] + .025), escala(1.75)));
      else gl.gema(k.bola, cadenaM(M, mover(...f), escala(.055)), material(r.base[0]));
    }

    let raf = 0;
    let visible = false;
    let t0 = 0;
    let arrastre: number | null = null;
    const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cuadro = (t: number) => {
      if (!visible) {
        raf = 0;
        return;
      }
      try {
        const v = vivo.current, dt = t0 ? Math.min(50, t - t0) : 16; t0 = t;
      v.entrada = quieto ? 1 : Math.min(1, v.entrada + dt / 850);
      if (quieto) v.inercia = 0; // sin deslizamiento con «reducir movimiento»
      else if (arrastre === null) { v.giro += v.inercia; v.inercia *= .93; }
      const falta = Math.pow(1 - v.entrada, 3), vaiven = quieto ? 0 : Math.sin(t / 1900);
      const recetas = v.puestas.flatMap((p) => (p.receta ? [[p.id, p.receta] as const] : []));
      const asp = (c.clientWidth || 1) / (c.clientHeight || 1), fov = .42, tg = Math.tan(fov / 2);
      const gen = v.genero, tonoRgb = rgb(TONOS[v.tono]), num = gen === 'mujer' ? 0 : 1;
      if (v.tipo === "pulsera") {
        const brazoClave: "brazo_mujer" | "brazo_hombre" =
          gen === "mujer" ? "brazo_mujer" : "brazo_hombre";
        const b = datos[brazoClave];
        const medio = gen === 'mujer' ? 1.56 : 1.86; // medio ancho visible
        const dist = Math.max(medio / (tg * asp), 1.05 / tg);
        gl.empieza(cadenaM(mover(0, 0, -dist)), fov);
        const M = cadenaM(mover(gen === 'mujer' ? -.17 : -.24, .06, 0), rotY(-.22 + vaiven * .06), rotX(.12 + v.giro), mover(0, .02, 0));
        const aros: V3 = [9, 9, 9];
        recetas.forEach((_, i) => { aros[i] = -.035 - i * .115 + (i === recetas.length - 1 ? falta * 1.7 : 0); });
        gl.piel(cuerpo(brazoClave), M, { tono: tonoRgb, brazo: true, x0: b.lo[0], genero: num, aros });
        recetas.forEach(([id, r], i) => pulsera(M, b, gen, r, id, i, i === recetas.length - 1 ? falta : 0));
      } else {
        const bustoClave: "busto_mujer" | "busto_hombre" =
          gen === "mujer" ? "busto_mujer" : "busto_hombre";
        const b = datos[bustoClave];
        const dist = Math.max(1.62 / tg, 1.6 / (tg * asp));
        gl.empieza(cadenaM(mover(0, .02, -dist)), fov);
        const giro = Math.max(-1.1, Math.min(1.1, v.giro + vaiven * .12));
        v.giro = Math.max(-1.1, Math.min(1.1, v.giro));
        const M = cadenaM(rotY(giro), mover(0, 0, -.1));
        gl.piel(cuerpo(bustoClave), M, { tono: tonoRgb, brazo: false, boca: b.boca, genero: num });
        if (recetas[0]) collar(M, b, gen, recetas[0][1], recetas[0][0], 1 - falta);
      }
        raf = requestAnimationFrame(cuadro);
      } catch {
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        visible = false;
        setFallo(true);
      }
    };
    const bajar = (e: PointerEvent) => { arrastre = e.clientX; c.setPointerCapture(e.pointerId); vivo.current.inercia = 0; };
    const mueve = (e: PointerEvent) => {
      if (arrastre === null) return;
      const d = (e.clientX - arrastre) * .012; arrastre = e.clientX; vivo.current.giro += d; vivo.current.inercia = d;
    };
    const sube = () => { arrastre = null; };
    const ojo = new IntersectionObserver(([entrada]) => {
      visible = Boolean(entrada?.isIntersecting);
      if (visible && !raf) raf = requestAnimationFrame(cuadro);
      else if (!visible && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    });
    ojo.observe(c);
    c.addEventListener('pointerdown', bajar);
    c.addEventListener('pointermove', mueve);
    c.addEventListener('pointerup', sube);
    c.addEventListener('pointercancel', sube);
    return () => {
      cancelAnimationFrame(raf); ojo.disconnect();
      c.removeEventListener('pointerdown', bajar); c.removeEventListener('pointermove', mueve);
      c.removeEventListener('pointerup', sube); c.removeEventListener('pointercancel', sube);
      [...cuerpos.values(), ...cordones.values(), ...Object.values(k)].forEach((m) => gl.libera(m));
      gl.fin();
    };
  }, [datos]);

  const disponibles = puestas.filter((pieza) => !pieza.agotado);
  const total = orderTotals(
    disponibles.map((pieza) => ({
      id: pieza.id,
      name: pieza.nombre,
      price: pieza.precio,
      quantity: 1,
      currency: pieza.moneda ?? "MXN",
    })),
  )
    .map(([moneda, importe]) => formatMoney(importe, moneda))
    .join(" + ");

  return (
    <aside
      id="probador"
      aria-label="Probador de joyería"
      role={movil && abierto ? "dialog" : "region"}
      aria-modal={movil && abierto ? true : undefined}
      aria-hidden={movil && !abierto ? true : undefined}
      className={`bq-probador ${abierto ? "bq-abierto" : ""}`}
    >
      <button
        ref={botonCerrar}
        type="button"
        onClick={onCerrar}
        className="bq-cerrar"
        aria-label="Cerrar probador"
      >
        ×
      </button>
      <p className="bq-titulo font-serif">Toca y prueba</p>
      <div className="bq-generos" role="group" aria-label="Género y zona para probar">
        {(['mujer', 'hombre'] as const).map((x) => (
          <button key={x} type="button" aria-pressed={genero === x} onClick={() => setGenero(x)}>{x === 'mujer' ? 'Mujer' : 'Hombre'}</button>
        ))}
        <span aria-hidden />
        {(['pulsera', 'cadena'] as const).map((x) => (
          <button key={x} type="button" aria-pressed={tipo === x} onClick={() => onTipo(x)}>{x === 'pulsera' ? 'Muñeca' : 'Cuello'}</button>
        ))}
      </div>
      <div className="bq-escena">
        <canvas ref={lienzo} role="img" aria-label={puestas.length ? `Vista ilustrativa: ${puestas.map((p) => p.nombre).join(', ')}` : 'Probador'} />
        {!datos ? (
          <p className="bq-cargando" role="status">
            {fallo ? "Tu navegador no pudo abrir la vista 3D." : "Preparando el probador…"}
          </p>
        ) : null}
        {datos && <span aria-hidden className="bq-360">↻ 360° · arrastra para girar</span>}
      </div>
      <div role="group" aria-label="Tono de piel" className="bq-tonos">
        {TONOS.map((c, i) => <button key={c} type="button" aria-label={`Tono ${i + 1}`} aria-pressed={tono === i} onClick={() => setTono(i)} style={{ background: c }} />)}
      </div>
      <div className="bq-resumen">
        {puestas.length > 0 ? (
          <>
            <ul>
              {puestas.map((pieza) => (
                <li key={pieza.id}>
                  <img src={pieza.imagen} alt="" />
                  <span>{pieza.nombre}</span>
                  <button
                    type="button"
                    onClick={() => onQuitar(pieza)}
                    aria-label={`Quitar ${pieza.nombre}`}
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
            <button
              type="button"
              className="bq-comprar"
              disabled={!disponibles.length}
              onClick={(evento) =>
                disponibles.forEach((pieza) => onAgregar(pieza, evento.currentTarget))
              }
            >
              {disponibles.length === 0
                ? "Sin piezas disponibles"
                : disponibles.length > 1
                  ? `Agregar las ${disponibles.length}`
                  : "Agregar a la bolsa"}
              {total ? ` · ${total}` : ""}
            </button>
          </>
        ) : (
          <p className="bq-vacio">
            Elige una pieza de {tipo === "pulsera" ? "arriba y mírala en tu muñeca" : "los collares y mírala en tu cuello"}.
          </p>
        )}
        {aviso ? <p className="bq-aviso">{aviso}</p> : null}
        <p className="bq-nota">
          {tipo === "pulsera" ? "Puedes combinar hasta 3. " : ""}
          Vista ilustrativa: la foto muestra la pieza real.
        </p>
      </div>
    </aside>
  );
}
