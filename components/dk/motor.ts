/* Génesis Dharma Kadabra: el cuadro depende del tiempo t (s), el cursor y el scroll */

/** Nombre y color de cada chakra, en orden de abajo hacia arriba. */
export type Chakra = [name: string, color: string];

export const CHAKRAS: Chakra[] = [
  ["Raíz", "#a3211f"],
  ["Sacro", "#dd5a14"],
  ["Plexo solar", "#e7a70f"],
  ["Corazón", "#1f8a5b"],
  ["Garganta", "#2458b8"],
  ["Tercer ojo", "#6432a8"],
  ["Corona", "#cfd0ee"],
];

/** Esfera tocable devuelta por cada cuadro: índice de chakra y caja en píxeles del lienzo. */
export type EsferaTocable = { i: number; x: number; y: number; r: number };

/** Zona libre de texto donde el sistema orbital puede deslizarse. */
export type ZonaLibre = { x: number; y: number; w: number; h: number; m: number };

/** Cuadro dibujado: depende del tiempo (s), cursor (mx/my), progreso de scroll (p) y esfera bajo el cursor. */
export type DibujaGenesis = (
  t: number,
  mx?: number,
  my?: number,
  p?: number,
  sobre?: number,
  zona?: ZonaLibre | null,
) => EsferaTocable[];

/** Punto proyectado al lienzo: posición 2D, profundidad z y factor de perspectiva p. */
type PuntoProyectado = { x: number; y: number; z: number; p: number };

/** Objeto con profundidad: se dibuja tras ordenar por z. */
type CapaProfunda = { z: number; f: () => void };

const RUNAS = "ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ";
const TAU = Math.PI * 2;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (v: number) => {
  v = clamp(v);
  return v * v * (3 - 2 * v);
};
const seg = (t: number, a: number, b: number) => ease((t - a) / (b - a));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a: string, b: string, k: number) => {
  const x = hex(a), y = hex(b);
  return "#" + x.map((v, i) => Math.round(lerp(v, y[i], k)).toString(16).padStart(2, "0")).join("");
};
const rgba = (h: string, a: number) => `rgba(${hex(h).join(",")},${a})`;
function rng(s: number) {
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

function sprite(color: string, seed: number): HTMLCanvasElement {
  const n = 256, c = document.createElement("canvas"); c.width = c.height = n; const g = c.getContext("2d")!;
  const img = g.createImageData(n, n), r = rng(seed), G = 64, grid = Array.from({ length: G * G }, r), base = hex(color);
  const noise = (x: number, y: number) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = ease(x - xi), fy = ease(y - yi),
      q = (i: number, j: number) => grid[((j & 63) * G) + (i & 63)];
    return lerp(lerp(q(xi, yi), q(xi + 1, yi), fx), lerp(q(xi, yi + 1), q(xi + 1, yi + 1), fx), fy);
  };
  for (let py = 0; py < n; py++) for (let px = 0; px < n; px++) {
    const x = (px + .5) / n * 2 - 1, y = (py + .5) / n * 2 - 1, d = x * x + y * y; if (d > 1) continue;
    const z = Math.sqrt(1 - d), u = Math.atan2(x, z) * 3, v = Math.asin(y) * 3;
    const w = noise(u * 2 + 9, v * 2 + 9), m = noise(u * 3 + w * 4, v * 3 + w * 4), vein = Math.pow(1 - Math.abs(m - .5) * 2, 6);
    const light = clamp(-x * .5 - y * .6 + z * .62), shade = .34 + .82 * light, spec = Math.pow(light, 26) * 235, rim = Math.pow(1 - z, 3) * 95;
    const o = (py * n + px) * 4;
    for (let k = 0; k < 3; k++) img.data[o + k] = clamp(base[k] * shade * (.8 + m * .42) + vein * 55 * light + spec + rim, 0, 255);
    img.data[o + 3] = clamp((1 - Math.sqrt(d)) * n / 2, 0, 1) * 255;
  }
  g.putImageData(img, 0, 0); return c;
}

/**
 * Motor del héroe «Génesis»: devuelve la función que dibuja un cuadro del
 * lienzo según el tiempo de la animación. Cada llamada devuelve las esferas
 * tocables (chakras visibles y su caja en píxeles).
 */
export function crearGenesis(canvas: HTMLCanvasElement, fuenteRunas = '"Noto Sans Runic"'): DibujaGenesis {
  const g = canvas.getContext("2d")!;
  const sprites = CHAKRAS.map((c, i) => sprite(c[1], 101 + i * 37));
  const minis = sprites.map((sp) => { let c: HTMLCanvasElement = sp; for (const n of [128, 64]) { const m = document.createElement("canvas"); m.width = m.height = n; const x = m.getContext("2d")!; x.imageSmoothingQuality = "high"; x.drawImage(c, 0, 0, n, n); c = m; } return c; });
  const r = rng(7);
  const polvo = Array.from({ length: 520 }, () => ({ a: r() * TAU, d: r(), y: r() - .5, s: r(), v: .3 + r() }));
  const lunas = Array.from({ length: 84 }, (_, i) => ({ k: i % 7, a: r() * TAU, dr: (r() - .5) * .34, y: (r() - .5) * .3, s: .025 + r() * .05, v: .85 + r() * .3 }));
  const RAD = (i: number) => 1.55 + i * .43;
  const BORN = (i: number) => 3.4 + i * .55;
  const ang = (i: number, t: number) => i * 2.4 + (t - BORN(i)) * (.34 - i * .028);

  function draw(t: number, mx = 0, my = 0, p = 0, sobre = -1, zona: ZonaLibre | null = null): EsferaTocable[] {
    const tocables: EsferaTocable[] = [];
    const W = canvas.width, H = canvas.height, port = H > W * 1.05;
    let U = port ? W * .47 / 4.3 : Math.min(W * .45 / 4.3, H * .20);
    const crema = seg(t, 9.2, 11.6);               // llegada a la marca
    const cielo = seg(t, 5.2, 9.2);                // azul -> azul cielo
    let cx = W / 2, cy = H * lerp(.5, port ? .39 : .41, seg(t, 8.5, 11.5));
    let pitch = lerp(port ? 1.12 : .78, port ? 1.0 : .37, seg(t, 6, 11)) + my * .06 + p * .75;
    if (zona && zona.m > 0) { // el sistema se desliza al espacio libre de texto
      const giro = clamp(Math.asin(Math.min(.95, zona.h / zona.w * .9)), .38, 1.02);
      const uz = Math.min(zona.w * .47 / 4.3, zona.h * .43 / (4.3 * Math.sin(giro) + .35));
      cx = lerp(cx, zona.x + zona.w / 2, zona.m); cy = lerp(cy, zona.y + zona.h / 2, zona.m);
      U = lerp(U, uz, zona.m); pitch = lerp(pitch, giro + my * .06 + p * .75, zona.m);
    }
    const yaw = lerp(-.5, 0, seg(t, 0, 11)) + mx * .12 + p * 1.1;
    const zoom = lerp(port ? 1.08 : 1.02, 1, seg(t, 2, 8.5)) * (1 + p * .6);
    const P = (x: number, y: number, z: number): PuntoProyectado => {
      const X = x * Math.cos(yaw) + z * Math.sin(yaw), Z = -x * Math.sin(yaw) + z * Math.cos(yaw);
      const Y = y * Math.cos(pitch) - Z * Math.sin(pitch), D = y * Math.sin(pitch) + Z * Math.cos(pitch);
      const pp = 14 / (14 - D); return { x: cx + X * U * pp * zoom, y: cy - Y * U * pp * zoom, z: D, p: pp * zoom };
    };
    const path = (pts: Array<{ x: number; y: number }>) => { g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)); };

    /* cielo */
    const top = mix('#285890', '#78b4e4', cielo), mid = mix('#3f7bbd', '#a9d3f0', cielo), bot = mix('#62a0d6', '#dcedf7', cielo);
    let bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, top); bg.addColorStop(.55, mid); bg.addColorStop(1, bot);
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    if (crema > 0) { // la luz nace del centro y cubre todo de crema, sin grises intermedios
      const R = Math.hypot(W, H) * crema * 1.35 + 1;
      const l = g.createRadialGradient(cx, cy, 0, cx, cy, R);
      l.addColorStop(0, '#fffdf8'); l.addColorStop(.55, '#f8f5f0'); l.addColorStop(1, 'rgba(248,245,240,0)');
      g.fillStyle = l; g.fillRect(0, 0, W, H);
      const f = g.createLinearGradient(0, H * .55, 0, H); f.addColorStop(0, 'rgba(240,230,214,0)'); f.addColorStop(1, `rgba(240,230,214,${crema})`);
      g.fillStyle = f; g.fillRect(0, 0, W, H);
    }
    const oro = mix('#ffe7b0', '#c59b5f', crema), hilo = mix('#ffffff', '#c59b5f', crema);

    /* polvo estelar que se arremolina */
    const junta = seg(t, .2, 4);
    polvo.forEach(o => {
      const d = lerp(2 + o.d * 8, .3 + o.d * 5.2, junta), a = o.a + t * .28 * o.v * (1.6 - o.d) + junta * 1.6 / (.4 + o.d);
      const q = P(Math.cos(a) * d, o.y * lerp(3, .35, junta), Math.sin(a) * d);
      const al = seg(t, 0, 1.2) * (.25 + .6 * Math.abs(Math.sin(t * o.v * 2 + o.a))) * (1 - crema * .55);
      g.fillStyle = rgba(mix('#ffffff', '#c59b5f', crema), al);
      g.beginPath(); g.arc(q.x, q.y, (.6 + o.s * 1.7) * q.p * U / 170, 0, TAU); g.fill();
    });

    /* flor de la vida en el plano (símbolo) */
    const flor = seg(t, 10.8, 13);
    if (flor > 0) { g.strokeStyle = rgba('#c59b5f', .17 * flor); g.lineWidth = Math.max(1, U / 150);
      const cs: Array<[number, number]> = [[0, 0], ...Array.from({ length: 6 }, (_, i) => [Math.cos(i * TAU / 6 + t * .03), Math.sin(i * TAU / 6 + t * .03)] as [number, number])];
      cs.forEach(([a, b]) => { path(Array.from({ length: 61 }, (_, i) => P(a * .66 + Math.cos(i / 60 * TAU) * .66, -.95, b * .66 + Math.sin(i / 60 * TAU) * .66))); g.stroke(); }); }

    /* órbitas */
    CHAKRAS.forEach((_c, i) => {
      const k = seg(t, BORN(i) + .5, BORN(i) + 2.6); if (k <= 0) return;
      path(Array.from({ length: 145 }, (_, j) => { const a = ang(i, t) - j / 144 * TAU * k; return P(Math.cos(a) * RAD(i), 0, Math.sin(a) * RAD(i)); }));
      g.strokeStyle = rgba(hilo, lerp(.34, .42, crema)); g.lineWidth = Math.max(1, U / 150); g.stroke();
    });

    /* la cola que une las esferas: sigue una espiral y luego enlaza planeta con planeta */
    const cab = clamp((t - 2.9) / (BORN(6) - 2.9)) * 6;           // índice que alcanza el cometa
    const suelta = seg(t, 6.8, 9);
    const nodo = (u: number): PuntoProyectado => { // punto continuo entre la esfera floor(u) y la siguiente
      const i = Math.min(5, Math.floor(u)), f = u - i, A = ang(i, t), B = ang(i + 1, t);
      const dA = ((B - A) % TAU + TAU) % TAU;
      const a = A + dA * f, rad = lerp(RAD(i), RAD(i + 1), f);
      return P(Math.cos(a) * rad, Math.sin(f * Math.PI) * .22 * (1 - suelta * .6), Math.sin(a) * rad);
    };
    if (t > 2.9) {
      const inicio = seg(t, 2.9, BORN(0));
      const pts: PuntoProyectado[] = [];
      if (cab === 0) { for (let j = 0; j <= 40; j++) { const f = j / 40 * inicio, a = ang(0, t) - (1 - f) * 3.2; pts.push(P(Math.cos(a) * RAD(0) * f, 0, Math.sin(a) * RAD(0) * f)); } }
      else { for (let j = 0; j <= 40; j++) { const f = j / 40, a = ang(0, t) - (1 - f) * 3.2; pts.push(P(Math.cos(a) * RAD(0) * f, 0, Math.sin(a) * RAD(0) * f)); }
        for (let j = 1; j <= 240; j++) { const u = j / 240 * 6; if (u > cab) break; pts.push(nodo(u)); } }
      const vida = 1 - seg(t, 9.6, 11.8) * .55;
      g.lineJoin = 'round'; g.lineCap = 'butt';
      const tramo = Math.max(2, Math.ceil(pts.length / 14));
      for (const [w, al] of [[.14, .08], [.06, .18], [.02, .85]] as Array<[number, number]>) {
        for (let j = 0; j < pts.length - 1; j += tramo) {
          const k = Math.min(1, (j + tramo) / pts.length);
          g.strokeStyle = rgba(oro, al * (.25 + .75 * k) * vida); g.lineWidth = w * U * (.3 + .7 * k) * pts[j].p;
          path(pts.slice(j, j + tramo + 1)); g.stroke();
        }
      }
      if (t < BORN(6) + .4) { const h = pts[pts.length - 1]; halo(h.x, h.y, U * .5 * (1 - seg(t, BORN(6), BORN(6) + .4)), '#fff6dd', .95); }
    }

    /* objetos con profundidad */
    const cosas: CapaProfunda[] = [];
    lunas.forEach(m => {
      const k = seg(t, BORN(m.k) + .15, BORN(m.k) + 1.4); if (k <= 0) return;
      const a = ang(m.k, t) * m.v + m.a, rad = RAD(m.k) + m.dr, q = P(Math.cos(a) * rad * k + Math.cos(ang(m.k, t)) * RAD(m.k) * (1 - k), m.y * k, Math.sin(a) * rad * k + Math.sin(ang(m.k, t)) * RAD(m.k) * (1 - k));
      cosas.push({ z: q.z, f: () => { const d = m.s * U * q.p * 2; g.drawImage(d < 64 ? minis[m.k] : sprites[m.k], q.x - d / 2, q.y - d / 2, d, d); } });
    });
    CHAKRAS.forEach((c, i) => {
      const k = clamp((t - BORN(i)) / .8); if (k <= 0) return;
      const a = ang(i, t), q = P(Math.cos(a) * RAD(i), 0, Math.sin(a) * RAD(i));
      const pop = 1 + Math.sin(k * Math.PI) * .45, rs = (.2 + [.02, .04, .07, .1, .04, .02, .05][i]) * U * q.p * ease(k * 1.6) * pop * (port ? 1.12 : 1) * (sobre === i ? 1.3 : 1);
      tocables.push({ i, x: q.x, y: q.y, r: rs });
      cosas.push({ z: q.z, f: () => {
        halo(q.x, q.y, rs * 2.5, mix(c[1], '#ffffff', .45), sobre === i ? .85 : lerp(.55, .22, crema));
        if (crema > 0) { g.fillStyle = `rgba(90,62,30,${.13 * crema})`; g.beginPath(); g.ellipse(q.x, q.y + rs * 1.55, rs * .85, rs * .2, 0, 0, TAU); g.fill(); }
        g.drawImage(sprites[i], q.x - rs, q.y - rs, rs * 2, rs * 2);
        if (k < 1) { g.strokeStyle = rgba('#ffffff', (1 - k) * .9); g.lineWidth = 2; g.beginPath(); g.arc(q.x, q.y, rs * (1 + k * 2.4), 0, TAU); g.stroke(); }
      } });
    });

    /* triángulos invertidos (estrella tetraédrica de la marca) */
    const nace = seg(t, 1.3, 3.6);
    if (nace > 0) {
      const A = (port ? 1.38 : 1.12) * lerp(.4, 1, nace), spin = lerp(Math.min(t, 12) * .5, Math.PI * 11 / 6 + Math.sin((t - 12) * .55) * .16, seg(t, 8.5, 11.8));
      [1, -1].forEach(s => {
        const V = [P(0, s * A, 0), ...[0, 1, 2].map(j => { const a = spin + j * TAU / 3 + (s < 0 ? Math.PI : 0); return P(Math.cos(a) * A * .943, -s * A / 3, Math.sin(a) * A * .943); })];
        ([[0, 1, 2], [0, 2, 3], [0, 3, 1], [1, 2, 3]] as const).forEach(F => {
          const z = F.reduce<number>((n, j) => n + V[j].z, 0) / 3;
          cosas.push({ z, f: () => { path(F.map(j => V[j])); g.closePath();
            g.fillStyle = rgba(mix('#fff0cc', '#d9b57c', crema), .10 * nace); g.fill();
            g.strokeStyle = rgba(mix('#ffe7b0', '#b88a48', crema), .92 * nace); g.lineWidth = Math.max(1.2, U / 85); g.lineJoin = 'round';
            g.setLineDash(nace < 1 ? [U * 3 * nace, U * 3] : []); g.stroke(); g.setLineDash([]); } });
        });
      });
    }
    const marca = seg(t, 10.3, 12);   // los dos triángulos invertidos, nítidos al final
    if (marca > 0) { const A = port ? 1.38 : 1.12;
      [1, -1].forEach(s => { const V = [P(0, s * A, 0), P(-A * .816, -s * A / 3, 0), P(A * .816, -s * A / 3, 0)];
        cosas.push({ z: .3, f: () => { path(V); g.closePath(); g.strokeStyle = rgba('#a87c3c', .9 * marca); g.lineWidth = Math.max(1.5, U / 60); g.lineJoin = 'round'; g.stroke(); } }); }); }
    halo(cx, cy, U * 1.7 * seg(t, .4, 2.2) * (1 + .06 * Math.sin(t * 3)), '#fff3d2', lerp(.75, .35, seg(t, 3, 6)));

    /* anillo de runas */
    const run = seg(t, 9.8, 12);
    if (run > 0) { const R = port ? 1.5 : 1.33;
      [R - .13, R + .13].forEach(rad => { path(Array.from({ length: 97 }, (_, i) => { const a = i / 96 * TAU * run; return P(Math.cos(a) * rad, 0, Math.sin(a) * rad); })); g.strokeStyle = rgba('#c59b5f', .55 * run); g.lineWidth = Math.max(1, U / 170); g.stroke(); });
      [...RUNAS].forEach((ch, i) => { const a = i / 24 * TAU - t * .16, q = P(Math.cos(a) * R, 0, Math.sin(a) * R);
        cosas.push({ z: q.z, f: () => { g.fillStyle = rgba('#7a5a24', run * clamp(.6 + q.z * .3, .3, 1)); g.font = `${U * .2 * q.p}px ${fuenteRunas}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, q.x, q.y); } }); });
    }
    cosas.sort((a, b) => a.z - b.z).forEach(o => o.f());

    return tocables;
  }
  function halo(x: number, y: number, rad: number, color: string, al: number) {
    if (rad <= 0 || al <= 0) return; const h = g.createRadialGradient(x, y, 0, x, y, rad);
    h.addColorStop(0, rgba(color, al)); h.addColorStop(.4, rgba(color, al * .35)); h.addColorStop(1, rgba(color, 0));
    g.fillStyle = h; g.beginPath(); g.arc(x, y, rad, 0, TAU); g.fill();
  }
  return draw;
}
