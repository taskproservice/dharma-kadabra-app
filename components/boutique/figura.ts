import type { StoreCurrency } from "@/modules/holistic-store/types";

/** Una pieza real del inventario público, adaptada a la vista del probador. */
export type Pieza = {
  id: string;
  nombre: string;
  precio: number;
  moneda: StoreCurrency;
  imagen: string;
  tipo: "pulsera" | "cadena";
  href?: string;
  agotado?: boolean;
  /** Solo existe para las piezas cuya composición visual fue definida. */
  receta?: Receta;
};


export type Dije = "medalla" | "om" | "pluma" | "borla" | "punta" | "nudo";
export type Receta = {
  base: string[];                                  // materiales que se repiten
  centro?: { material: string; n: number };        // cuentas distintas al frente
  dije?: { tipo: Dije; color?: string };
  hilo?: string;                                   // color del cordón
  soloHilo?: boolean;                              // pulsera de hilo, casi sin cuentas
};

export const MATERIAL: Record<string, string> = {
  tigre: '#9a641f', onix: '#2a2528', coral: '#c32a20', lapis: '#24429a', turquesa: '#3ca8a2', cuarzo: '#e9e6e4',
  champan: '#e6c793', citrino: '#dd9a1c', amatista: '#7d53aa', granate: '#64181a', madera: '#5c3319', sandalo: '#8d5b37',
  rojo: '#b8161c', plata: '#c3c7cd', oro: '#d6ac55', perla: '#efe5d5', turmalina: '#1b191b', sodalita: '#2c3d6e',
};

export function secuencia(r: Receta, n: number): string[] {
  const lista = Array.from({ length: n }, (_, i) => r.base[i % r.base.length]);
  if (r.centro) {
    const ini = -Math.floor(r.centro.n / 2);
    for (let k = 0; k < r.centro.n; k++) lista[(ini + k + n) % n] = r.centro.material;
  }
  return lista; // el índice 0 es el frente
}

const cache = new Map<string, HTMLCanvasElement>();
export function cuenta(material: string): HTMLCanvasElement {
  let c = cache.get(material);
  if (c) return c;
  c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d')!, color = MATERIAL[material] ?? material;
  g.save(); g.beginPath(); g.arc(32, 32, 30, 0, 7); g.clip();
  g.fillStyle = color; g.fillRect(0, 0, 64, 64);
  if (material === 'tigre') { // vetas del ojo de tigre
    g.lineWidth = 5;
    [['#e8b24a', 24], ['#4a2a10', 36], ['#c98a2c', 45]].forEach(([col, y]) => {
      g.strokeStyle = col as string; g.beginPath(); g.moveTo(-4, (y as number) + 8); g.quadraticCurveTo(30, (y as number) - 9, 68, y as number); g.stroke();
    });
  }
  const s = g.createRadialGradient(22, 18, 2, 32, 32, 34);
  s.addColorStop(0, 'rgba(255,255,255,.85)'); s.addColorStop(.22, 'rgba(255,255,255,.18)');
  s.addColorStop(.6, 'rgba(0,0,0,.08)'); s.addColorStop(1, 'rgba(0,0,0,.6)');
  g.fillStyle = s; g.fillRect(0, 0, 64, 64); g.restore();
  cache.set(material, c);
  return c;
}

export function dibujaDije(g: CanvasRenderingContext2D, tipo: Dije, color: string | undefined, x: number, y: number, s: number) {
  const col = MATERIAL[color ?? ''] ?? color ?? MATERIAL.oro;
  g.save(); g.translate(x, y); g.scale(s, s); g.lineCap = 'round'; g.lineJoin = 'round';
  g.shadowColor = 'rgba(40,20,10,.35)'; g.shadowBlur = 8; g.shadowOffsetY = 4;
  if (tipo === 'medalla' || tipo === 'om' || tipo === 'nudo') {
    const f = g.createRadialGradient(-7, -7, 2, 0, 0, 24);
    f.addColorStop(0, '#fff6dd'); f.addColorStop(.35, col); f.addColorStop(1, '#5d4320');
    g.fillStyle = f; g.beginPath(); g.arc(0, 14, tipo === 'nudo' ? 10 : 19, 0, 7); g.fill();
    g.shadowColor = 'transparent'; g.strokeStyle = 'rgba(60,35,10,.65)'; g.lineWidth = 1.6;
    g.beginPath(); g.arc(0, 14, tipo === 'nudo' ? 6 : 13, 0, 7); g.stroke();
    if (tipo === 'om') { g.fillStyle = '#3a2410'; g.font = '18px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ॐ', 0, 15); }
    else if (tipo === 'medalla') { g.beginPath(); g.moveTo(0, 6); g.lineTo(0, 22); g.moveTo(-7, 12); g.lineTo(7, 12); g.stroke(); }
  } else if (tipo === 'pluma') {
    g.rotate(1.35); g.fillStyle = '#c9ccd2';
    g.beginPath(); g.moveTo(0, -30); g.quadraticCurveTo(15, -8, 0, 30); g.quadraticCurveTo(-15, -8, 0, -30); g.fill();
    g.shadowColor = 'transparent'; g.strokeStyle = '#6d727a'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, -28); g.lineTo(0, 28);
    for (let i = -18; i < 20; i += 6) { g.moveTo(0, i); g.lineTo(9, i - 6); g.moveTo(0, i); g.lineTo(-9, i - 6); }
    g.stroke();
  } else if (tipo === 'borla') {
    g.fillStyle = col; g.beginPath(); g.arc(0, 7, 9, 0, 7); g.fill();
    g.strokeStyle = col; g.lineWidth = 2.2;
    for (let i = -7; i <= 7; i++) { g.beginPath(); g.moveTo(i * .6, 12); g.quadraticCurveTo(i * 1.5, 38, i * 2, 58 - Math.abs(i)); g.stroke(); }
    g.strokeStyle = MATERIAL.oro; g.lineWidth = 4; g.beginPath(); g.moveTo(-7, 14); g.lineTo(7, 14); g.stroke();
  } else { // punta de cristal
    const f = g.createLinearGradient(-12, 0, 12, 0);
    f.addColorStop(0, '#ffffff'); f.addColorStop(.45, col); f.addColorStop(1, '#4b3a52');
    g.fillStyle = f; g.beginPath(); g.moveTo(-9, 8); g.lineTo(9, 8); g.lineTo(12, 40); g.lineTo(0, 62); g.lineTo(-12, 40); g.closePath(); g.fill();
    g.shadowColor = 'transparent'; g.fillStyle = MATERIAL.oro; g.fillRect(-10, 1, 20, 10);
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-3, 12); g.lineTo(-4, 41); g.lineTo(0, 60); g.stroke();
  }
  g.restore();
}

/* Silueta colgante para el perchero (170 × 230 lógicos) */
export function dibujaColgante(c: HTMLCanvasElement, r: Receta, tipo: 'pulsera' | 'cadena') {
  const d = Math.min(window.devicePixelRatio || 1, 2);
  c.width = 170 * d; c.height = 230 * d;
  const g = c.getContext('2d')!;
  g.setTransform(d, 0, 0, d, 0, 0);
  const cadena = tipo === 'cadena', n = r.soloHilo ? 7 : cadena ? 46 : 22;
  const punto = (u: number) => { // u: 0 = abajo al centro
    const a = u * Math.PI * 2;
    if (!cadena) return { x: 85 + Math.sin(a) * 52, y: 80 + Math.cos(a) * 58 };
    return { x: 85 + Math.sin(a) * 50 * (1 - .45 * Math.max(0, -Math.cos(a))), y: 76 + Math.cos(a) * 70 };
  };
  g.strokeStyle = MATERIAL[r.hilo ?? ''] ?? r.hilo ?? '#4a3426'; g.lineWidth = r.soloHilo ? 3.5 : 2;
  g.beginPath(); for (let i = 0; i <= 80; i++) { const p = punto(i / 80); i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y); } g.stroke();
  const colores = secuencia(r, n), rad = cadena ? 4.6 : 8;
  colores.forEach((m, i) => {
    const u = r.soloHilo ? (i - 3) * .028 : i / n, p = punto(u), k = r.soloHilo ? 4.5 : rad;
    g.drawImage(cuenta(m), p.x - k, p.y - k, k * 2, k * 2);
  });
  if (r.dije) { const p = punto(0); dibujaDije(g, r.dije.tipo, r.dije.color, p.x, p.y - 4, cadena ? .9 : .8); }
}


/* Leídas de las fotos actuales. La marca debe confirmarlas pieza por pieza. */
const t = ['tigre'];
export const RECETAS: Record<string, Receta> = {
  'Pulsera de Ojo de Tigre con Citrino': { base: t, centro: { material: 'citrino', n: 5 } },
  'Pulsera Roja del Nudo Celta': { base: ['onix'], hilo: 'rojo', soloHilo: true, dije: { tipo: 'nudo', color: 'plata' } },
  'Pulsera de Protección Triple': { base: ['onix', 'tigre', 'granate'] },
  'Pulsera de Ojo de Tigre con Medalla de San Benito': { base: t, dije: { tipo: 'medalla', color: 'oro' } },
  'Pulsera de Ojo de Tigre con Pluma de Plata': { base: t, dije: { tipo: 'pluma' } },
  'Pulsera de Ojo de Tigre con Cuarzo Champagne': { base: t, centro: { material: 'champan', n: 5 } },
  'Pulsera de Ojo de Tigre con Lapislázuli': { base: t, centro: { material: 'lapis', n: 3 } },
  'Pulsera de Ojo de Tigre con Coral Rojo': { base: t, centro: { material: 'coral', n: 3 } },
  'Pulsera de Ojo de Tigre con Turquesa': { base: t, centro: { material: 'turquesa', n: 3 } },
  'Pulsera de Ojo de Tigre': { base: t },
  'Collar de Cuarzo Esmerilado y Om de Plata': { base: ['cuarzo'], dije: { tipo: 'om', color: 'plata' } },
  'Mala Tibetano de Granate y Borla Carmesí': { base: ['granate'], dije: { tipo: 'borla', color: 'rojo' } },
  'Collar de Amatista': { base: ['onix', 'tigre'], dije: { tipo: 'punta', color: 'amatista' } },
  'Collar Mala del Loto Sagrado': { base: ['madera'], dije: { tipo: 'borla', color: 'rojo' } },
  'Cadena Dorada con Punta de Cuarzo Cristal': { base: ['oro', 'perla'], dije: { tipo: 'punta', color: 'cuarzo' } },
  'Collar de Turmalina Negra y Perla Solar': { base: ['turmalina', 'perla'], dije: { tipo: 'punta', color: 'turmalina' } },
  'Collar de Cuarzo Maestro y Medallón Om': { base: ['cuarzo', 'cuarzo', 'coral'], dije: { tipo: 'om', color: 'turquesa' } },
  'Collar de Sodalita Real y Sándalo': { base: ['sodalita', 'sandalo'], dije: { tipo: 'punta', color: 'sodalita' } },
  'Cadena de Luz Lunar con Cuarzo Blanco': { base: ['perla', 'oro'], dije: { tipo: 'punta', color: 'cuarzo' } },
  'Collar de Ojo de Tigre y San Benito': { base: t, dije: { tipo: 'medalla', color: 'oro' } },
};



export type Genero = 'mujer' | 'hombre';
export const TONOS = ['#F3D3BD', '#E6B896', '#CD9871', '#AC7552', '#835338', '#573322'];
export const ANCHO = 800, ALTO = 560;
const WX = 420, CY = 275;

const tinte = (hex: string, k: number) => { // k<0 oscurece, k>0 aclara
  const v = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return `rgb(${v.map((x) => Math.round(k < 0 ? x * (1 + k) : x + (255 - x) * k)).join(',')})`;
};

type P = [number, number];
function dedo(g: CanvasRenderingContext2D, a: P, b: P, c: P, r0: number, r1: number, tono: string) {
  const en = (t: number): P => [(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * b[0] + t * t * c[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * b[1] + t * t * c[1]];
  // borde suave que separa un dedo de otro
  for (const [extra, color] of [[1.6, tinte(tono, -.28)], [0, tono]] as const) {
    g.fillStyle = color;
    for (let i = 0; i <= 40; i++) { const p = en(i / 40); g.beginPath(); g.arc(p[0], p[1], r0 + (r1 - r0) * (i / 40) + extra, 0, 7); g.fill(); }
  }
  g.fillStyle = tinte(tono, .09);
  for (let i = 4; i <= 36; i++) { const p = en(i / 40); g.beginPath(); g.arc(p[0], p[1] - r0 * .22, (r0 + (r1 - r0) * (i / 40)) * .5, 0, 7); g.fill(); }
  const p = en(.93), q = en(1), ang = Math.atan2(q[1] - p[1], q[0] - p[0]);
  g.fillStyle = tinte(tono, .18); g.beginPath(); g.ellipse(p[0], p[1] - r1 * .2, r1 * .85, r1 * .5, ang, 0, 7); g.fill();
}

function brazo(tono: string, gen: Genero) {
  const lienzo = document.createElement('canvas'); lienzo.width = ANCHO + 90; lienzo.height = ALTO;
  const g = lienzo.getContext('2d')!; g.translate(90, 0);
  const h = gen === 'mujer' ? 52 : 66;
  dedo(g, [WX + 40, CY + h * .45], [WX + 92, CY + h * 1.3], [WX + 165, CY + h * 1.45], h * .42, h * .22, tono); // pulgar
  g.fillStyle = tono; g.beginPath();
  g.moveTo(-90, CY - h * 1.8);
  g.bezierCurveTo(150, CY - h * 1.6, 300, CY - h * .92, WX, CY - h);
  g.bezierCurveTo(WX + 50, CY - h * 1.06, WX + 90, CY - h * 1.12, WX + 165, CY - h * .98);
  g.quadraticCurveTo(WX + 200, CY, WX + 150, CY + h);
  g.bezierCurveTo(WX + 100, CY + h * 1.16, WX + 40, CY + h * .95, WX, CY + h);
  g.bezierCurveTo(300, CY + h * 1.05, 150, CY + h * 1.9, -90, CY + h * 2);
  g.closePath(); g.fill();
  dedo(g, [WX + 140, CY + h * .7], [WX + 205, CY + h * .86], [WX + 238, CY + h * 1.18], h * .23, h * .16, tono);
  dedo(g, [WX + 152, CY + h * .28], [WX + 250, CY + h * .34], [WX + 296, CY + h * .8], h * .26, h * .18, tono);
  dedo(g, [WX + 158, CY - h * .22], [WX + 272, CY - h * .24], [WX + 334, CY + h * .24], h * .27, h * .19, tono);
  dedo(g, [WX + 152, CY - h * .7], [WX + 260, CY - h * .82], [WX + 326, CY - h * .4], h * .27, h * .19, tono);
  g.globalCompositeOperation = 'source-atop';
  const s = g.createLinearGradient(0, CY - h * 1.3, 0, CY + h * 1.5);
  s.addColorStop(0, 'rgba(255,238,222,.34)'); s.addColorStop(.42, 'rgba(255,238,222,0)'); s.addColorStop(1, 'rgba(60,22,8,.36)');
  g.fillStyle = s; g.fillRect(-90, 0, ANCHO + 90, ALTO);
  g.globalCompositeOperation = 'source-over';
  return lienzo;
}

function busto(tono: string, gen: Genero) {
  const lienzo = document.createElement('canvas'); lienzo.width = ANCHO; lienzo.height = ALTO;
  const g = lienzo.getContext('2d')!, cx = 400, n = gen === 'mujer' ? 60 : 82, s = gen === 'mujer' ? 245 : 315;
  const contorno = () => {
    g.beginPath(); g.moveTo(cx - n, -10); g.lineTo(cx - n * .98, 150);
    g.bezierCurveTo(cx - n * 1.05, 235, cx - s * .75, 232, cx - s, 320);
    g.quadraticCurveTo(cx - s - 34, 380, cx - s - 40, ALTO); g.lineTo(cx + s + 40, ALTO);
    g.quadraticCurveTo(cx + s + 34, 380, cx + s, 320);
    g.bezierCurveTo(cx + s * .75, 232, cx + n * 1.05, 235, cx + n * .98, 150);
    g.lineTo(cx + n, -10); g.closePath();
  };
  g.fillStyle = tono; contorno(); g.fill(); g.save(); contorno(); g.clip();
  const luz = g.createLinearGradient(cx - s, 0, cx + s, 0);
  luz.addColorStop(0, 'rgba(60,22,8,.34)'); luz.addColorStop(.35, 'rgba(255,238,222,.14)'); luz.addColorStop(.6, 'rgba(255,238,222,.06)'); luz.addColorStop(1, 'rgba(60,22,8,.4)');
  g.fillStyle = luz; g.fillRect(0, 0, ANCHO, ALTO);
  const men = g.createRadialGradient(cx, -40, 10, cx, -10, 150);
  men.addColorStop(0, 'rgba(60,22,8,.5)'); men.addColorStop(1, 'rgba(60,22,8,0)'); g.fillStyle = men; g.fillRect(0, 0, ANCHO, 190);
  g.strokeStyle = 'rgba(80,35,15,.2)'; g.lineWidth = 5; g.lineCap = 'round'; // clavículas
  [-1, 1].forEach((l) => { g.beginPath(); g.moveTo(cx + l * 26, 272); g.quadraticCurveTo(cx + l * s * .4, 290, cx + l * s * .7, 260); g.stroke(); });
  // prenda en tinta
  g.fillStyle = '#2C221E'; g.beginPath(); g.moveTo(0, 430);
  g.lineTo(cx - s * .6, 365); g.bezierCurveTo(cx - s * .45, 540, cx + s * .45, 540, cx + s * .6, 365);
  g.lineTo(ANCHO, 430); g.lineTo(ANCHO, ALTO); g.lineTo(0, ALTO); g.closePath(); g.fill();
  g.restore();
  return lienzo;
}

const base = new Map<string, HTMLCanvasElement>();
function figura(tipo: 'pulsera' | 'cadena', tono: string, gen: Genero) {
  const k = tipo + tono + gen;
  if (!base.has(k)) base.set(k, tipo === 'pulsera' ? brazo(tono, gen) : busto(tono, gen));
  return base.get(k)!;
}

function aroPulsera(g: CanvasRenderingContext2D, r: Receta, x: number, gen: Genero, giro: number, frente: boolean) {
  const ry = (gen === 'mujer' ? 52 : 66) + 8, n = r.soloHilo ? 40 : 34;
  const punto = (a: number) => ({ x: x + Math.cos(a) * ry * .42, y: CY + 3 + Math.sin(a) * ry, z: Math.cos(a) });
  g.strokeStyle = MATERIAL[r.hilo ?? ''] ?? r.hilo ?? '#4a3426'; g.lineWidth = r.soloHilo ? 6 : 3;
  g.beginPath(); g.ellipse(x, CY + 3, ry * .42, ry, 0, frente ? -Math.PI / 2 : Math.PI / 2, frente ? Math.PI / 2 : Math.PI * 1.5); g.stroke();
  if (frente) { // sombra sobre la piel
    g.strokeStyle = 'rgba(60,22,8,.22)'; g.lineWidth = 9; g.beginPath(); g.ellipse(x + 8, CY + 7, ry * .38, ry * .9, 0, -1.3, 1.3); g.stroke();
  }
  if (!r.soloHilo) secuencia(r, n)
    .map((m, i) => ({ m, p: punto(giro + (i / n) * Math.PI * 2) }))
    .filter((o) => (o.p.z >= 0) === frente)
    .sort((a, b) => a.p.z - b.p.z)
    .forEach(({ m, p }) => { const k = 10.5 + p.z * 2; g.drawImage(cuenta(m), p.x - k, p.y - k, k * 2, k * 2); });
  const d = punto(giro);
  if (r.dije && (d.z >= 0) === frente) dibujaDije(g, r.dije.tipo, r.dije.color, d.x, d.y - 14, 1.05);
}

function collar(g: CanvasRenderingContext2D, r: Receta, gen: Genero, vaiven: number, caida: number) {
  const cx = 400, n = gen === 'mujer' ? 60 : 82, fondo = 405 * caida;
  const lado = (s: number, t: number) => {
    const u = 1 - t, a: P = [cx + s * n * .96, 120], b: P = [cx + s * n * 1.25, 270], c: P = [cx + s * 70, fondo], d: P = [cx + vaiven, fondo];
    return [0, 1].map((i) => u * u * u * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t * t * t * d[i]) as P;
  };
  const colores = secuencia(r, 76);
  [-1, 1].forEach((s) => {
    g.strokeStyle = MATERIAL[r.hilo ?? ''] ?? r.hilo ?? '#4a3426'; g.lineWidth = 2;
    g.beginPath(); for (let i = 0; i <= 40; i++) { const p = lado(s, i / 40); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.stroke();
    for (let i = 0; i <= 33; i++) { // cuentas a distancia pareja
      const p = lado(s, i / 33);
      g.drawImage(cuenta(colores[s < 0 ? (33 - i) % 76 : (76 - (33 - i)) % 76]), p[0] - 6.5, p[1] - 6.5, 13, 13);
    }
  });
  if (r.dije) dibujaDije(g, r.dije.tipo, r.dije.color, cx + vaiven, fondo + 2, 1.25);
}

export function dibujaProbador(g: CanvasRenderingContext2D, o: {
  tipo: 'pulsera' | 'cadena'; recetas: Receta[]; tono: string; genero: Genero; giro: number; entrada: number;
}) {
  g.clearRect(0, 0, ANCHO, ALTO);
  const falta = 1 - o.entrada;
  if (o.tipo === 'cadena') {
    g.drawImage(figura('cadena', o.tono, o.genero), 0, 0);
    if (o.recetas[0]) collar(g, o.recetas[0], o.genero, Math.sin(o.giro * 3) * 6, .55 + .45 * o.entrada);
    return;
  }
  g.save(); g.translate(335, CY); g.scale(1.25, 1.25); g.translate(-WX + 14, -CY - 6); // acercamiento a la muñeca
  // cada pulsera nueva entra deslizando desde la mano
  const aros = o.recetas.map((r, i) => ({ r, x: WX - 4 - i * 44 + (i === o.recetas.length - 1 ? falta * 300 : 0) }));
  aros.forEach((a) => aroPulsera(g, a.r, a.x, o.genero, o.giro, false));
  g.drawImage(figura('pulsera', o.tono, o.genero), -90, 0);
  aros.forEach((a) => aroPulsera(g, a.r, a.x, o.genero, o.giro, true));
  g.restore();
}
