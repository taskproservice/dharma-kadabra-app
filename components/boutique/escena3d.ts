import { cadenaM, type Motor, esfera, escala, ident, mover, motor, rgb, rotX, rotY, torno, tubo, type Geo, type M4, type Malla, type Material, type V3 } from './gl';

export type Espacio = 'Casa' | 'Negocio' | 'Personal';

function geoCaja(): Geo {
  const p: number[] = [], n: number[] = [], i: number[] = [];
  const caras: [V3, V3, V3][] = [[[0,0,1],[1,0,0],[0,1,0]], [[0,0,-1],[-1,0,0],[0,1,0]], [[1,0,0],[0,0,-1],[0,1,0]], [[-1,0,0],[0,0,1],[0,1,0]], [[0,1,0],[1,0,0],[0,0,-1]], [[0,-1,0],[1,0,0],[0,0,1]]];
  caras.forEach(([N, T, B], f) => {
    for (const [a, b] of [[-1,-1],[1,-1],[1,1],[-1,1]]) { for (let k = 0; k < 3; k++) { p.push(N[k]*.5 + T[k]*a*.5 + B[k]*b*.5); n.push(N[k]); } }
    i.push(f*4, f*4+1, f*4+2, f*4, f*4+2, f*4+3);
  });
  return { p: new Float32Array(p), n: new Float32Array(n), e: new Float32Array(p.length), i: new Uint16Array(i) };
}
const circulo = (r: number, y: number, n = 48): V3[] => Array.from({ length: n }, (_, k) => [Math.cos(k/n*6.2832)*r, y, Math.sin(k/n*6.2832)*r]);
const mat = (hex: string, o: Partial<Material> = {}): Material => ({ color: rgb(hex), ...o });
const aplica = (M: M4, p: V3): V3 => [M[0]*p[0]+M[4]*p[1]+M[8]*p[2]+M[12], M[1]*p[0]+M[5]*p[1]+M[9]*p[2]+M[13], M[2]*p[0]+M[6]*p[1]+M[10]*p[2]+M[14]];
const norm = (v: V3): V3 => { const l = Math.hypot(...v) || 1; return [v[0]/l, v[1]/l, v[2]/l]; };
/* cilindro unitario (de 0 a 1 en Y) puesto entre A y B */
function entre(A: V3, B: V3, r: number): M4 {
  const d: V3 = [B[0]-A[0], B[1]-A[1], B[2]-A[2]], l = Math.hypot(...d) || 1e-4, y = norm(d);
  const o: V3 = Math.abs(y[2]) < .9 ? [0,0,1] : [1,0,0];
  const x = norm([y[1]*o[2]-y[2]*o[1], y[2]*o[0]-y[0]*o[2], y[0]*o[1]-y[1]*o[0]]);
  const z: V3 = [x[1]*y[2]-x[2]*y[1], x[2]*y[0]-x[0]*y[2], x[0]*y[1]-x[1]*y[0]];
  return [x[0]*r,x[1]*r,x[2]*r,0, y[0]*l,y[1]*l,y[2]*l,0, z[0]*r,z[1]*r,z[2]*r,0, A[0],A[1],A[2],1];
}

type Particula = { x: number; y: number; z: number; vx: number; vz: number; vy: number; edad: number; vida: number; s: number };

export function crearEscena(c: HTMLCanvasElement) {
  const g0 = motor(c);
  if (!g0) return null;
  const g: Motor = g0;
  const k = {
    caja: g.sube(geoCaja()), bola: g.sube(esfera(16)), nube: g.sube(esfera(12)),
    cil: g.sube(torno([[.001,0],[1,0],[1,1],[.001,1]], 16)),
    torso: g.sube(torno([[.001,0],[.9,.03],[1,.25],[.93,.55],[.72,.86],[.5,1],[.001,1.02]], 20)),
    cuenco: g.sube(torno([[.001,0],[.5,0],[.8,.2],[1,.7],[.9,.76],[.001,.5]], 18)),
    cono: g.sube(torno([[.6,0],[1.25,1]], 14)),
    falda: g.sube(torno([[1,0],[.97,.05],[.78,.4],[.62,.75],[.5,.97],[.001,1]], 24)),
    torsoF: g.sube(torno([[.001,0],[.78,.02],[.74,.2],[.9,.5],[.92,.65],[.82,.85],[.5,.97],[.001,1]], 22)),
    cabello: g.sube(torno([[.001,-1],[.55,-.93],[.95,-.5],[1,-.12],[.001,0]], 14)),
    anillo: g.sube(tubo(circulo(1, 0), .018, 6, true)),
  };
  const P = new Array<Particula>();
  let acum = 0, previa: Espacio | '' = '', t0 = 0;
  const M0 = ident();

  const caja = (M: M4, x: number, y: number, z: number, w: number, h: number, d: number, m: Material) => g.gema(k.caja, cadenaM(M, mover(x, y, z), escala(w, h, d)), m);
  const bola = (M: M4, x: number, y: number, z: number, sx: number, sy: number, sz: number, m: Material) => g.gema(k.bola, cadenaM(M, mover(x, y, z), escala(sx, sy, sz)), m);
  const cil = (M: M4, x: number, y: number, z: number, r: number, h: number, m: Material) => g.gema(k.cil, cadenaM(M, mover(x, y, z), escala(r, h, r)), m);
  const sombra = (x: number, z: number, r: number) => g.humo(k.nube, cadenaM(mover(x, .012, z), escala(r, .01, r * .75)), { color: [0, 0, 0], alpha: .5 });

  /* una persona de pie: si camina, avanza; si `copal`, lleva la copalera y suelta humo */
  function persona(base: M4, o: { t: number; camina: boolean; mujer: boolean; piel: string; ropa: string; pantalon: string; pelo: string; copal: boolean }): V3 | null {
    const ph = o.t * 4.6, sw = o.camina ? Math.sin(ph) : 0;
    const bob = o.camina ? Math.abs(Math.sin(ph)) * .018 : Math.sin(o.t * 1.5) * .006;
    const B = cadenaM(base, mover(0, bob, 0));
    const pi = mat(o.piel), ro = mat(o.ropa), pa = mat(o.pantalon), pe = mat(o.pelo), sombraPiel = mat('#c48e6a');
    const oscuro = mat('#2a1c14');
    for (const s of [-1, 1]) {
      const lift = o.camina ? Math.max(0, -s * Math.cos(ph)) * .05 : 0, z = s * sw * (o.mujer ? .17 : .2);
      if (o.mujer) {
        g.gema(k.cil, cadenaM(B, entre([s*.075, .66, z * .35], [s*.082, .07 + lift, z], .04)), pi);
        bola(B, s*.083, .04 + lift, z + .045, .04, .027, .095, pi);                      // pie descalzo
      } else {
        g.gema(k.cil, cadenaM(B, entre([s*.1, .95, 0], [s*.1, .07 + lift, z], .07)), pa);
        bola(B, s*.1, .04 + lift, z + .04, .075, .05, .12, mat('#2a201b'));
      }
      const S: V3 = [s*.22, 1.41, 0];
      const mano: V3 = s === 1 ? (o.copal ? [.2, 1.02 + Math.sin(o.t * 2) * .012, .32] : [.25, .8, .04])
        : (o.copal ? [-.28, 1.1 + .15 * Math.sin(o.t * 2.2), .3 + .1 * Math.cos(o.t * 2.2)] : [-.25, .8, .04]);
      const cod: V3 = [(S[0]+mano[0])/2 + s*.06, (S[1]+mano[1])/2 - .07, (S[2]+mano[2])/2 - .05];
      g.gema(k.cil, cadenaM(B, entre(S, cod, .04)), o.mujer ? ro : ro);
      if (o.mujer) {                                                                    // manga de campana
        const m2: V3 = [cod[0] + (mano[0]-cod[0])*.62, cod[1] + (mano[1]-cod[1])*.62, cod[2] + (mano[2]-cod[2])*.62];
        g.gema(k.cono, cadenaM(B, entre(cod, m2, .06)), ro);
        g.gema(k.cil, cadenaM(B, entre(m2, mano, .027)), pi);
      } else g.gema(k.cil, cadenaM(B, entre(cod, mano, .033)), pi);
      bola(B, S[0] * .93, S[1] - .01, 0, .04, .05, .04, ro);
      bola(B, mano[0], mano[1], mano[2], .036, .046, .02, pi);                           // palma
      bola(B, mano[0] - s*.03, mano[1] + .01, mano[2] + .012, .014, .03, .014, pi);       // pulgar
    }
    if (o.mujer) {
      const vuelo = o.camina ? 1 + .06 * Math.sin(ph * 2) : 1;
      g.gema(k.falda, cadenaM(B, mover(0, .62, 0), escala(.3 * vuelo, .42, .26 * vuelo)), ro);
      g.gema(k.torsoF, cadenaM(B, mover(0, .98, 0), escala(.2, .52, .13)), ro);
      bola(B, 0, 1.44, .082, .04, .085, .03, pi);                                        // escote en V
    } else g.gema(k.torso, cadenaM(B, mover(0, .92, 0), escala(.24, .62, .16)), ro);
    g.gema(k.cil, cadenaM(B, entre([0, 1.49, 0], [0, 1.62, .005], .036)), pi);             // cuello
    bola(B, 0, 1.695, 0, .098, .115, .104, pi);                                          // cráneo
    bola(B, 0, 1.645, .014, .08, .08, .086, pi);                                         // mandíbula
    bola(B, 0, 1.68, .103, .013, .018, .016, sombraPiel);                                // nariz
    bola(B, 0, 1.63, .094, .024, .008, .011, mat('#b5524f'));                            // labios
    for (const s of [-1, 1]) {
      bola(B, s*.04, 1.708, .092, .017, .011, .009, mat('#f4efe6')); bola(B, s*.04, 1.708, .099, .008, .008, .005, oscuro);
      caja(B, s*.04, 1.737, .094, .036, .005, .006, oscuro);                              // cejas
      bola(B, s*.097, 1.69, 0, .011, .02, .01, pi);                                       // orejas
    }
    if (o.mujer) {
      bola(B, 0, 1.73, -.026, .113, .115, .108, pe);                                      // cabello arriba
      const sacude = o.camina ? .1 + .08 * Math.sin(ph) : .03;
      g.gema(k.cabello, cadenaM(B, mover(0, 1.76, -.07), rotX(sacude), escala(.125, .5, .075)), pe);
      g.gema(k.cabello, cadenaM(B, mover(0, 1.5, -.062), rotX(sacude * 1.2), escala(.1, .3, .06)), mat('#d7bb86'));   // puntas claras
      for (const s of [-1, 1]) bola(B, s*.1, 1.65, .035, .024, .1, .04, pe);               // mechones al frente
      for (let i = 0; i <= 12; i++) { const u = i / 12; bola(B, (u - .5) * .2, 1.455 - .14 * (1 - Math.abs(2*u - 1)), .1 + .012, .011, .011, .011, mat('#4a2a1a')); } // collar
      bola(B, 0, 1.3, .118, .024, .024, .012, mat('#c59b5f', { metal: .85 }));
    } else bola(B, 0, 1.73, -.012, .106, .1, .104, pe);
    if (!o.copal) return null;
    g.gema(k.cuenco, cadenaM(B, mover(.2, .97 + Math.sin(o.t * 2) * .012, .32), escala(.15, .17, .15)), mat('#b98a3e', { metal: .85 }));
    bola(B, .2, 1.1 + Math.sin(o.t * 2) * .012, .32, .05, .03, .05, mat('#ff7a2a', { claro: 1 }));
    return aplica(B, [.2, 1.16, .32]);
  }

  function cuarto(esp: Espacio, t: number) {
    const M = M0;
    if (esp === 'Casa') {
      caja(M, 0, -.05, 0, 6.4, .1, 5.4, mat('#b98f62'));
      caja(M, 0, 1.3, -2.7, 6.4, 2.6, .12, mat('#f3ebdd')); caja(M, -3.2, 1.3, 0, .12, 2.6, 5.4, mat('#ece2d1'));
      caja(M, 0, .04, -.2, 3, .03, 2.1, mat('#c9a066'));                           // tapete
      caja(M, -.6, .26, -2.2, 2.2, .42, .85, mat('#a98466')); caja(M, -.6, .72, -2.55, 2.2, .52, .2, mat('#9a7658')); // sofá
      caja(M, -1.8, .42, -2.2, .2, .7, .85, mat('#9a7658')); caja(M, .6, .42, -2.2, .2, .7, .85, mat('#9a7658'));
      caja(M, -.6, .5, -1.2, 1, .06, .55, mat('#6b4a2f'));                           // mesa
      for (const [x, z] of [[-.95,-1.4],[-.25,-1.4],[-.95,-1],[-.25,-1]]) caja(M, x, .24, z, .06, .48, .06, mat('#4f3622'));
      bola(M, -.6, .62, -1.2, .08, .08, .08, mat('#c59b5f', { metal: .8 }));
      caja(M, 1.6, 1.5, -2.63, 1.3, 1.2, .05, mat('#fff7e4', { claro: 1 })); caja(M, 1.6, 1.5, -2.62, .05, 1.2, .07, mat('#ddd0b8')); caja(M, 1.6, 1.5, -2.62, 1.3, .05, .07, mat('#ddd0b8')); // ventana
      caja(M, -.6, 1.7, -2.63, .9, .6, .04, mat('#7a5a24')); caja(M, -.6, 1.7, -2.6, .78, .48, .03, mat('#e6d5b4')); // cuadro
      cil(M, 2.5, 0, -2.2, .24, .38, mat('#9a6a45'));
      [[2.5,.75,-2.2,.3],[2.35,.95,-2.15,.22],[2.65,1,-2.25,.22]].forEach(([x, y, z, r]) => bola(M, x, y, z, r, r*1.2, r, mat('#4d7a52')));
      cil(M, -2.7, 0, -1.2, .02, 1.5, mat('#4f3622')); bola(M, -2.7, 1.6, -1.2, .2, .17, .2, mat('#ffe6b0', { claro: 1 }));
    } else if (esp === 'Negocio') {
      caja(M, 0, -.05, 0, 6.4, .1, 5.4, mat('#d6c8b4'));
      caja(M, 0, 1.3, -2.7, 6.4, 2.6, .12, mat('#f1e8d8')); caja(M, -3.2, 1.3, 0, .12, 2.6, 5.4, mat('#e8dcc8'));
      caja(M, 0, 2.2, -2.6, 2.2, .34, .05, mat('#c59b5f', { metal: .7 }));            // letrero
      for (const y of [.7, 1.3, 1.9]) caja(M, -1.7, y, -2.5, 2.4, .05, .3, mat('#7a5232'));
      const col = ['#7d53aa', '#dd9a1c', '#e9e6e4', '#24429a', '#c32a20', '#3ca8a2'];
      for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) bola(M, -2.6 + i * .36, .8 + r * .6, -2.5, .09, .09 + (i % 2) * .05, .09, mat(col[(i + r) % 6], { claro: .25 }));
      caja(M, 1.2, .5, -1.9, 2.3, 1, .6, mat('#6b4a2f')); caja(M, 1.2, 1.02, -1.9, 2.4, .05, .7, mat('#e6d5b4'));  // mostrador
      caja(M, 1.7, 1.12, -1.9, .3, .15, .22, mat('#2C221E'));
      for (let i = 0; i < 5; i++) bola(M, .55 + i * .22, 1.1, -1.8, .06, .06, .06, mat(col[i], { claro: .25 }));
      caja(M, -.7, .4, -.9, 1.3, .06, .8, mat('#7a5232'));                             // mesa de exhibición
      for (const [x, z] of [[-1.3,-1.25],[-.1,-1.25],[-1.3,-.55],[-.1,-.55]]) caja(M, x, .2, z, .06, .4, .06, mat('#4f3622'));
      for (let i = 0; i < 6; i++) bola(M, -1.1 + i * .22, .5, -.9 + (i % 2) * .2, .07, .07, .07, mat(col[i], { claro: .25 }));
      for (const x of [-1.2, 0, 1.2]) { cil(M, x, 2.05, -1.2, .008, .55, mat('#4f3622')); bola(M, x, 2.02, -1.2, .16, .13, .16, mat('#ffe6b0', { claro: 1 })); }
      caja(M, -3.12, 1.1, 1.2, .05, 2.2, 1.4, mat('#cfe6ea', { claro: .6 }));         // vidrio de la puerta
    } else {
      cil(M, 0, -.02, 0, 2.4, .1, mat('#3a2c25'));
      cil(M, 0, .08, 0, 2.2, .02, mat('#c59b5f', { metal: .8 }));
      sombra(0, 0, .5);
      for (const r of [1.1, 1.85]) g.gema(k.anillo, cadenaM(mover(0, .12 + Math.sin(t * 1.5 + r) * .01, 0), escala(r)), mat('#f1d9a4', { metal: .6, claro: .9 }));
      for (let i = 0; i < 6; i++) { const a = i / 6 * 6.2832 + .3; cil(M, Math.cos(a) * 2, .1, Math.sin(a) * 2, .05, .24, mat('#efe5d5')); bola(M, Math.cos(a) * 2, .4 + Math.sin(t * 7 + i) * .012, Math.sin(a) * 2, .03, .05, .03, mat('#ffb84a', { claro: 1 })); }
    }
  }

  return {
    dibuja(esp: Espacio, tiempo: number, yaw: number, quieto: boolean) {
      if (esp !== previa) { previa = esp; P.length = 0; t0 = tiempo; acum = 0; }
      const t = quieto ? 7 : tiempo - t0, dt = quieto ? 0 : Math.min(.05, Math.max(0, t - ((c as unknown as { _t?: number })._t ?? t)));
      (c as unknown as { _t?: number })._t = t;
      const asp = (c.clientWidth || 1) / (c.clientHeight || 1), fov = .7, tg = Math.tan(fov / 2);
      const personal = esp === 'Personal', hw = personal ? 2.5 : 3.5, hh = personal ? 1.55 : 1.85;
      const dist = Math.max(hw / (tg * asp), hh / tg) * 1.12;
      const V = cadenaM(mover(0, 0, -dist), rotX(.42), rotY(yaw), mover(0, personal ? -.85 : -1.05, 0));
      g.empieza(V, fov);
      cuarto(esp, t);
      // sahumadora
      const cfg = esp === 'Casa' ? { cx: 0, cz: .7, rx: 1.7, rz: .7 } : esp === 'Negocio' ? { cx: .1, cz: .9, rx: 1.9, rz: .6 } : { cx: 0, cz: 0, rx: 1.45, rz: 1.45 };
      const a = t * .42, px = cfg.cx + Math.cos(a) * cfg.rx, pz = cfg.cz + Math.sin(a) * cfg.rz;
      const yawP = Math.atan2(-Math.sin(a) * cfg.rx, Math.cos(a) * cfg.rz);
      sombra(px, pz, .32);
      const origen = persona(cadenaM(mover(px, 0, pz), rotY(yawP)), { t, camina: true, mujer: true, piel: '#d9a67f', ropa: '#f8f3ea', pantalon: '#f8f3ea', pelo: '#b8935e', copal: true });
      if (personal) { // la persona que recibe la limpieza
        persona(cadenaM(mover(0, 0, 0), rotY(.4)), { t, camina: false, mujer: false, piel: '#e3b192', ropa: '#9fb7c9', pantalon: '#2C221E', pelo: '#4a3326', copal: false });
        g.humo(k.nube, cadenaM(mover(0, .95, 0), escala(.75, 1.1, .75)), { color: [1, .84, .5], alpha: .12 + .03 * Math.sin(t * 2) });
      }
      // humo
      if (origen && !quieto) { acum += dt * 36; while (acum >= 1) { acum--; const r = Math.random(); P.push({ x: origen[0] + (r - .5) * .04, y: origen[1], z: origen[2] + (Math.random() - .5) * .04, vx: (r - .5) * .06, vz: (Math.random() - .5) * .06, vy: .2 + r * .12, edad: 0, vida: 4.5 + r * 1.8, s: Math.random() * 6 }); } }
      if (quieto && !P.length) for (let i = 0; i < 60; i++) { const f = i / 60; P.push({ x: px + Math.sin(i) * .25, y: 1.2 + f * 1.2, z: pz + Math.cos(i * 1.7) * .25, vx: 0, vz: 0, vy: 0, edad: f * 3, vida: 5, s: i }); }
      for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.edad += dt; p.x += (p.vx + Math.sin(p.edad * 1.3 + p.s) * .05) * dt; p.z += (p.vz + Math.cos(p.edad * 1.1 + p.s) * .05) * dt; p.y += p.vy * dt; if (p.edad > p.vida) P.splice(i, 1); }
      const zv = (p: Particula) => V[2]*p.x + V[6]*p.y + V[10]*p.z + V[14];
      [...P].sort((u, w) => zv(u) - zv(w)).forEach((p) => {
        const f = p.edad / p.vida, s = .05 + f * .42;
        g.humo(k.nube, cadenaM(mover(p.x, p.y, p.z), escala(s)), { color: [.94, .92, .88], alpha: .34 * Math.min(1, f * 7) * (1 - f) });
      });
    },
    libera() { Object.values(k).forEach((m: Malla) => g.libera(m)); g.fin(); },
  };
}
