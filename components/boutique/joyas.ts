import { densidadLienzo } from './densidad';
export type Dije = 'medalla' | 'om' | 'pluma' | 'borla' | 'punta' | 'nudo';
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
  const d = densidadLienzo();
  c.width = 170 * d; c.height = 230 * d;
  const g = c.getContext('2d')!;
  g.setTransform(d, 0, 0, d, 0, 0);
  g.imageSmoothingQuality = 'high';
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
