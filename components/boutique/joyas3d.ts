import { cadenaM, escala, esfera, facetas, mover, rgb, rotX, rotZ, torno, tubo, type M4, type Malla, type Material, type Motor, type V3 } from './gl';
import { MATERIAL, secuencia, type Receta } from './joyas';

export function material(nombre: string, semilla = 0): Material {
  const color = rgb(MATERIAL[nombre] ?? (nombre.startsWith('#') ? nombre : '#888888'));
  const m: Material = { color, semilla };
  if (nombre === 'tigre') return { ...m, color: rgb('#5a3210'), veta: rgb('#d99a32'), bandas: 1 };
  if (nombre === 'oro' || nombre === 'plata') return { ...m, metal: .85 };
  if (['cuarzo', 'champan', 'citrino', 'amatista', 'perla'].includes(nombre)) return { ...m, claro: .28, veta: rgb('#ffffff'), bandas: .18 };
  if (['lapis', 'turquesa', 'sodalita', 'madera', 'sandalo'].includes(nombre)) return { ...m, veta: [color[0]*.55, color[1]*.55, color[2]*.6], bandas: .55 };
  return m;
}

export function kit(g: Motor) {
  const bola = g.sube(esfera(20));
  const punta = g.sube(facetas(torno([[0, -1.9], [.55, -1.35], [.62, 0], [0, .05]], 6)));
  const borla = g.sube(torno([[0, 0], [.28, -.05], [.4, -.5], [.75, -2.4], [0, -2.3]], 18));
  const circulo = (r: number, n = 32): V3[] => Array.from({ length: n }, (_, k) => [Math.cos(k/n*6.2832)*r, Math.sin(k/n*6.2832)*r, 0]);
  const aro = g.sube(tubo(circulo(1), .14, 10, true));
  return { bola, punta, borla, aro };
}
export type Kit = ReturnType<typeof kit>;

/* dije colgando del punto (0,0,0), de frente */
export function dije(g: Motor, k: Kit, r: Receta, M: M4) {
  const d = r.dije!;
  const color = d.color ?? (d.tipo === 'pluma' ? 'plata' : 'oro');
  const m = material(color), oro = material('oro');
  const en = (malla: Malla, t: Material, ...ms: M4[]) => g.gema(malla, cadenaM(M, ...ms), t);
  en(k.aro, color === 'plata' ? material('plata') : oro, mover(0, -.018, 0), escala(.022));
  if (d.tipo === 'medalla' || d.tipo === 'om') {
    const metal = color === 'turquesa' ? material('plata') : m;
    en(k.bola, metal, mover(0, -.115, 0), escala(.08, .08, .018));
    en(k.aro, metal, mover(0, -.115, .012), escala(.072));
    if (d.tipo === 'om') en(k.bola, material(color === 'turquesa' ? 'turquesa' : 'onix'), mover(0, -.115, .014), escala(.036, .036, .016));
    else { en(k.bola, material('onix'), mover(0, -.115, .016), escala(.008, .046, .008)); en(k.bola, material('onix'), mover(0, -.104, .016), escala(.032, .008, .008)); }
  } else if (d.tipo === 'nudo') {
    [-.022, .022].forEach((x) => en(k.aro, m, mover(x, -.02, .01), escala(.028)));
  } else if (d.tipo === 'pluma') {
    en(k.bola, material('plata'), mover(0, -.14, 0), escala(.042, .12, .012));
    en(k.bola, material('onix'), mover(0, -.14, .012), escala(.004, .11, .004));
  } else if (d.tipo === 'borla') {
    en(k.bola, m, mover(0, -.075, 0), escala(.045));
    en(k.borla, m, mover(0, -.105, 0), escala(.085, .085, .06));
    en(k.aro, oro, mover(0, -.108, 0), rotX(1.5708), escala(.034));
  } else {
    en(k.bola, oro, mover(0, -.052, 0), escala(.035, .03, .035));
    en(k.punta, { ...m, claro: .35 }, mover(0, -.07, 0), rotZ(0), escala(.075));
  }
}

/* cuentas y materiales de una pieza repartidas sobre un recorrido */
export const cuentas = (r: Receta, n: number) => secuencia(r, n);
