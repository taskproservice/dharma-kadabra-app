import { densidadLienzo } from './densidad';
/* Motor WebGL mínimo (sin librerías): matrices, geometrías y materiales */
export type M4 = number[];
export const ident = (): M4 => [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1];
export function mul(a: M4, b: M4): M4 {
  const o = new Array(16).fill(0);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c*4+r] += a[k*4+r] * b[c*4+k];
  return o;
}
export const cadenaM = (...m: M4[]) => m.reduce(mul, ident());
export const mover = (x: number, y: number, z: number): M4 => [1,0,0,0, 0,1,0,0, 0,0,1,0, x,y,z,1];
export const escala = (x: number, y = x, z = x): M4 => [x,0,0,0, 0,y,0,0, 0,0,z,0, 0,0,0,1];
export const rotX = (a: number): M4 => [1,0,0,0, 0,Math.cos(a),Math.sin(a),0, 0,-Math.sin(a),Math.cos(a),0, 0,0,0,1];
export const rotY = (a: number): M4 => [Math.cos(a),0,-Math.sin(a),0, 0,1,0,0, Math.sin(a),0,Math.cos(a),0, 0,0,0,1];
export const rotZ = (a: number): M4 => [Math.cos(a),Math.sin(a),0,0, -Math.sin(a),Math.cos(a),0,0, 0,0,1,0, 0,0,0,1];
export function perspectiva(fov: number, asp: number): M4 {
  const f = 1 / Math.tan(fov / 2), n = 1, z = 60;
  return [f/asp,0,0,0, 0,f,0,0, 0,0,(z+n)/(n-z),-1, 0,0,2*z*n/(n-z),0];
}

export type V3 = [number, number, number];
const resta = (a: V3, b: V3): V3 => [a[0]-b[0], a[1]-b[1], a[2]-b[2]];
const cruz = (a: V3, b: V3): V3 => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
const uni = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0]/l, a[1]/l, a[2]/l]; };

export type Geo = { p: Float32Array; n: Float32Array; e: Float32Array; i: Uint16Array };

export function normales(p: Float32Array, i: ArrayLike<number>) {
  const n = new Float32Array(p.length);
  for (let t = 0; t < i.length; t += 3) {
    const [a, b, c] = [i[t]*3, i[t+1]*3, i[t+2]*3];
    const v = cruz([p[b]-p[a], p[b+1]-p[a+1], p[b+2]-p[a+2]], [p[c]-p[a], p[c+1]-p[a+1], p[c+2]-p[a+2]]);
    for (const k of [a, b, c]) { n[k] += v[0]; n[k+1] += v[1]; n[k+2] += v[2]; }
  }
  for (let k = 0; k < n.length; k += 3) { const v = uni([n[k], n[k+1], n[k+2]]); n[k] = v[0]; n[k+1] = v[1]; n[k+2] = v[2]; }
  return n;
}
const geo = (p: number[], i: number[]): Geo => {
  const P = new Float32Array(p), I = new Uint16Array(i);
  return { p: P, n: normales(P, I), e: new Float32Array(P.length), i: I };
};

/* superficie de revolución sobre el eje Y */
export function torno(perfil: [number, number][], lados: number): Geo {
  const p: number[] = [], i: number[] = [];
  perfil.forEach(([r, y]) => { for (let k = 0; k < lados; k++) { const a = k / lados * Math.PI * 2; p.push(Math.cos(a)*r, y, Math.sin(a)*r); } });
  for (let f = 0; f < perfil.length - 1; f++) for (let k = 0; k < lados; k++) {
    const a = f*lados+k, b = f*lados+(k+1)%lados, c = a+lados, d = b+lados;
    i.push(a, c, b, b, c, d);
  }
  return geo(p, i);
}
/* versión facetada (cristales) */
export function facetas(g: Geo): Geo {
  const p: number[] = [], i: number[] = [];
  g.i.forEach((v, k) => { p.push(g.p[v*3], g.p[v*3+1], g.p[v*3+2]); i.push(k); });
  return geo(p, i);
}
export const esfera = (lados = 20): Geo => torno(Array.from({ length: lados/2+1 }, (_, k) => {
  const a = -Math.PI/2 + k / (lados/2) * Math.PI; return [Math.cos(a), Math.sin(a)] as [number, number];
}), lados);

export function tubo(pts: V3[], radio: number, lados = 8, cerrado = false): Geo {
  const p: number[] = [], i: number[] = [], n = pts.length;
  for (let k = 0; k < n; k++) {
    const a = pts[cerrado ? (k-1+n)%n : Math.max(0, k-1)], b = pts[cerrado ? (k+1)%n : Math.min(n-1, k+1)];
    const t = uni(resta(b, a)), u = uni(cruz(t, Math.abs(t[2]) < .9 ? [0,0,1] : [0,1,0])), v = cruz(t, u);
    for (let j = 0; j < lados; j++) {
      const ang = j / lados * Math.PI * 2, c = Math.cos(ang)*radio, s = Math.sin(ang)*radio;
      p.push(pts[k][0]+u[0]*c+v[0]*s, pts[k][1]+u[1]*c+v[1]*s, pts[k][2]+u[2]*c+v[2]*s);
    }
  }
  for (let k = 0; k < (cerrado ? n : n-1); k++) for (let j = 0; j < lados; j++) {
    const a = k*lados+j, b = k*lados+(j+1)%lados, c = ((k+1)%n)*lados+j, d = ((k+1)%n)*lados+(j+1)%lados;
    i.push(a, b, c, b, d, c);
  }
  return geo(p, i);
}

/* suavizado Catmull-Clark de una malla de cuadros; e = atributos por vértice */
export function suaviza(p: number[][], e: number[][], q: number[][]) {
  const nv = p.length, suma = (...v: number[][]) => v[0].map((_, k) => v.reduce((s, x) => s + x[k], 0) / v.length);
  const P = p.slice(), E = e.slice();
  const caras = q.map((f) => { P.push(suma(...f.map((v) => p[v]))); E.push(suma(...f.map((v) => e[v]))); return P.length - 1; });
  const aristas = new Map<number, { a: number; b: number; f: number[]; id: number }>();
  const clave = (a: number, b: number) => a < b ? a * 70000 + b : b * 70000 + a;
  q.forEach((f, fi) => f.forEach((a, k) => {
    const b = f[(k+1)%4], c = clave(a, b);
    const ar = aristas.get(c) ?? { a, b, f: [], id: -1 }; ar.f.push(fi); aristas.set(c, ar);
  }));
  const vec = Array.from({ length: nv }, () => ({ caras: [] as number[], medios: [] as number[][], borde: [] as number[] }));
  q.forEach((f, fi) => f.forEach((v) => vec[v].caras.push(caras[fi])));
  aristas.forEach((ar) => {
    const medio = suma(p[ar.a], p[ar.b]);
    ar.id = P.length;
    P.push(ar.f.length === 2 ? suma(p[ar.a], p[ar.b], P[caras[ar.f[0]]], P[caras[ar.f[1]]]) : medio);
    E.push(suma(e[ar.a], e[ar.b]));
    vec[ar.a].medios.push(medio); vec[ar.b].medios.push(medio);
    if (ar.f.length === 1) { vec[ar.a].borde.push(ar.b); vec[ar.b].borde.push(ar.a); }
  });
  for (let v = 0; v < nv; v++) {
    const d = vec[v], n = d.medios.length;
    if (!n) continue;
    if (d.borde.length === 2) { P[v] = p[v].map((x, k) => .75*x + .125*(p[d.borde[0]][k] + p[d.borde[1]][k])); continue; }
    if (d.borde.length) continue;
    const F = suma(...d.caras.map((c) => P[c])), R = suma(...d.medios);
    P[v] = p[v].map((x, k) => (F[k] + 2*R[k] + (n-3)*x) / n);
  }
  const Q: number[][] = [];
  q.forEach((f, fi) => f.forEach((v, k) => {
    Q.push([v, aristas.get(clave(v, f[(k+1)%4]))!.id, caras[fi], aristas.get(clave(f[(k+3)%4], v))!.id]);
  }));
  return { p: P, e: E, q: Q };
}

/* ---------- sombreadores ---------- */
const VS = `attribute vec3 p,n,e; uniform mat4 M,V,Pm; varying vec3 vP,vN,vO,vE;
void main(){ vec4 w=M*vec4(p,1.); vec4 c=V*w; vP=c.xyz; vN=mat3(V)*mat3(M)*n; vO=p; vE=e; gl_Position=Pm*c; }`;
const RUIDO = `precision highp float; varying vec3 vP,vN,vO,vE;
float h(vec3 q){ return fract(sin(dot(q,vec3(127.1,311.7,74.7)))*43758.5453); }
float ruido(vec3 q){ vec3 i=floor(q),f=fract(q); f=f*f*(3.-2.*f);
 return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
const vec3 L1=vec3(-.45,.62,.64), L2=vec3(.78,.05,.45);`;
const FS_PIEL = RUIDO + `uniform vec3 tono; uniform float brazo, boca, x0, genero; uniform vec3 aros;
void main(){
 vec3 N=normalize(vN), E=normalize(-vP);
 float poro=ruido(vO*70.), mancha=ruido(vO*7.)*.6+ruido(vO*17.)*.4;
 N=normalize(N+(vec3(ruido(vO*48.),ruido(vO*48.+7.),ruido(vO*48.+13.))-.5)*.11);
 vec3 base=tono*(0.955+.09*mancha)*(0.985+.03*poro);
 base*=mix(vec3(1.),vec3(1.025,.965,.96),smoothstep(.55,.8,ruido(vO*3.3))*.7);
 float roj=vE.x, una=brazo>.5?smoothstep(.42,.72,vE.y):0.;
 base=mix(base,base*(brazo>.5?vec3(1.02,.87,.86):vec3(.93,.58,.60)),roj);
 base=mix(base,mix(tono,vec3(.93,.67,.64),.45)*1.04,una);
 float d=dot(N,L1), w=clamp((d+.42)/1.42,0.,1.);
 vec3 luz=vec3(1.02,.97,.93)*w*.86+vec3(.46,.40,.38)+vec3(1.,.86,.72)*max(dot(N,L2),0.)*.16;
 vec3 col=base*luz;
 col+=base*vec3(.075,.012,0.)*(1.-smoothstep(0.,.55,abs(d-.02))); // luz que atraviesa la piel
 vec3 H=normalize(L1+E);
 col+=vec3(1.,.95,.9)*(pow(max(dot(N,H),0.),mix(22.,90.,una))*mix(.075+.05*poro,.45,una));
 col+=vec3(1.,.9,.8)*pow(1.-max(dot(N,E),0.),3.)*.13;
 col*=mix(1.,vE.z,.85);
 float a=1.;
 if(brazo>.5){
  a=smoothstep(x0+.04,x0+.75,vO.x);
  for(int k=0;k<3;k++){ float x=k==0?aros.x:(k==1?aros.y:aros.z); col*=1.-.30*(1.-smoothstep(.015,.085,abs(vO.x-x+.012))); }
 } else {
  float ax=abs(vO.x);
  float escote=genero<.5 ? -1.02+.62*ax*ax : -.80+.55*ax*ax;
  float tela=1.-smoothstep(-.012,.012,vO.y-escote);
  vec3 t=vec3(.19,.145,.128)*(.62+.6*w)*(0.93+.14*ruido(vO*90.));
  t+=vec3(.5,.38,.22)*(1.-smoothstep(0.,.03,abs(vO.y-escote+.028)))*.55;
  col=mix(col,t,tela);
  a=smoothstep(-1.68,-1.15,vO.y)*(1.-smoothstep(1.45,2.25,ax))*(1.-smoothstep(boca+.04,boca+.34,vO.y));
 }
 gl_FragColor=vec4(col*a,a);
}`;
const FS_GEMA = RUIDO + `uniform vec3 color, veta; uniform float metal, bandas, claro, semilla;
void main(){
 vec3 N=normalize(vN), E=normalize(-vP), R=reflect(-E,N);
 vec3 c=color;
 float r=ruido(vO*2.6+semilla);
 c=mix(c,veta,bandas*smoothstep(.25,.85,sin(vO.y*7.+r*3.+vO.x*2.+semilla)*.5+.5));
 c*=.86+.28*ruido(vO*5.+semilla*3.);
 float d=max(dot(N,L1),0.), f=pow(1.-max(dot(N,E),0.),3.);
 vec3 entorno=mix(vec3(.16,.10,.07),vec3(1.,.95,.86),smoothstep(-.35,.85,R.y))+vec3(.5,.4,.25)*pow(max(R.x,0.),3.);
 vec3 col=c*(.34+.78*d)+entorno*(.10+.5*f);
 col=mix(col,c*entorno*1.25,metal);
 col+=c*claro*(.35+.4*max(dot(N,-L1),0.));
 col+=vec3(1.,.97,.92)*(pow(max(dot(N,normalize(L1+E)),0.),70.)*.9+pow(max(dot(N,normalize(L2+E)),0.),40.)*.25);
 gl_FragColor=vec4(col,1.);
}`;

const FS_HUMO = RUIDO + `uniform vec3 color; uniform float alpha;
void main(){ float f=pow(max(dot(normalize(vN),normalize(-vP)),0.),1.7); f*=.8+.4*ruido(vO*2.2);
 gl_FragColor=vec4(color*alpha*f, alpha*f); }`;

export type Material = { color: V3; veta?: V3; metal?: number; bandas?: number; claro?: number; semilla?: number };
export const rgb = (hex: string): V3 => [1, 3, 5].map((k) => parseInt(hex.slice(k, k+2), 16) / 255) as V3;
export type Malla = { b: WebGLBuffer[]; cuenta: number };

export function motor(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) return null;
  const maximo: number = gl.getParameter(gl.MAX_RENDERBUFFER_SIZE);
  const shaders: WebGLShader[] = [];
  const programs: WebGLProgram[] = [];
  const prog = (fs: string) => {
    const p = gl.createProgram();
    if (!p) throw new Error('No se pudo crear el programa WebGL.');
    programs.push(p);
    for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]] as const) {
      const o = gl.createShader(t);
      if (!o) throw new Error('No se pudo crear un shader WebGL.');
      shaders.push(o);
      gl.shaderSource(o, s);
      gl.compileShader(o);
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) {
        throw new Error(gl.getShaderInfoLog(o) ?? 'No se pudo compilar el shader WebGL.');
      }
      gl.attachShader(p, o);
    }
    ['p', 'n', 'e'].forEach((a, k) => gl.bindAttribLocation(p, k, a));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(p) ?? 'No se pudo enlazar el programa WebGL.');
    }
    const u = new Map<string, WebGLUniformLocation | null>();
    return { p, u: (n: string) => { if (!u.has(n)) u.set(n, gl.getUniformLocation(p, n)); return u.get(n)!; } };
  };
  let piel: ReturnType<typeof prog>;
  let gema: ReturnType<typeof prog>;
  let humoP: ReturnType<typeof prog> | null = null;
  try {
    piel = prog(FS_PIEL);
    gema = prog(FS_GEMA);
  } catch (error) {
    shaders.forEach((shader) => gl.deleteShader(shader));
    programs.forEach((program) => gl.deleteProgram(program));
    throw error;
  }
  let V = ident(), Pm = ident();
  const sube = (g: Geo): Malla => ({
    cuenta: g.i.length,
    b: [g.p, g.n, g.e, g.i].map((d, k) => {
      const b = gl.createBuffer()!, t = k === 3 ? gl.ELEMENT_ARRAY_BUFFER : gl.ARRAY_BUFFER;
      gl.bindBuffer(t, b); gl.bufferData(t, d, gl.STATIC_DRAW); return b;
    }),
  });
  const pinta = (m: Malla) => {
    for (let k = 0; k < 3; k++) { gl.bindBuffer(gl.ARRAY_BUFFER, m.b[k]); gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, 3, gl.FLOAT, false, 0, 0); }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.b[3]); gl.drawElements(gl.TRIANGLES, m.cuenta, gl.UNSIGNED_SHORT, 0);
  };
  const usa = (s: typeof piel, M: M4) => {
    gl.useProgram(s.p);
    gl.uniformMatrix4fv(s.u('M'), false, M); gl.uniformMatrix4fv(s.u('V'), false, V); gl.uniformMatrix4fv(s.u('Pm'), false, Pm);
  };
  return {
    sube,
    libera(m: Malla) { m.b.forEach((b) => gl.deleteBuffer(b)); },
    empieza(vista: M4, fov: number) {
      // Se respeta el límite de la GPU sin deformar: ambos lados se escalan igual.
      const d = Math.min(densidadLienzo(), maximo / Math.max(canvas.clientWidth, canvas.clientHeight, 1));
      const w = Math.round(canvas.clientWidth * d), h = Math.round(canvas.clientHeight * d);
      if (w && (canvas.width !== w || canvas.height !== h)) { canvas.width = w; canvas.height = h; }
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
      V = vista; Pm = perspectiva(fov, canvas.width / canvas.height || 1);
    },
    piel(m: Malla, M: M4, o: { tono: V3; brazo: boolean; boca?: number; x0?: number; genero: number; aros?: V3 }) {
      usa(piel, M);
      gl.uniform3fv(piel.u('tono'), o.tono); gl.uniform1f(piel.u('brazo'), o.brazo ? 1 : 0);
      gl.uniform1f(piel.u('boca'), o.boca ?? 9); gl.uniform1f(piel.u('x0'), o.x0 ?? -9);
      gl.uniform1f(piel.u('genero'), o.genero); gl.uniform3fv(piel.u('aros'), o.aros ?? [9, 9, 9]);
      gl.colorMask(false, false, false, false); pinta(m); gl.colorMask(true, true, true, true); // primero profundidad
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); pinta(m); gl.disable(gl.BLEND);
    },
    gema(m: Malla, M: M4, t: Material) {
      usa(gema, M);
      gl.uniform3fv(gema.u('color'), t.color); gl.uniform3fv(gema.u('veta'), t.veta ?? t.color);
      gl.uniform1f(gema.u('metal'), t.metal ?? 0); gl.uniform1f(gema.u('bandas'), t.bandas ?? 0);
      gl.uniform1f(gema.u('claro'), t.claro ?? 0); gl.uniform1f(gema.u('semilla'), t.semilla ?? 0);
      pinta(m);
    },
    humo(m: Malla, M: M4, o: { color: V3; alpha: number }) {
      const programa = humoP ?? (humoP = prog(FS_HUMO));
      usa(programa, M);
      gl.uniform3fv(programa.u('color'), o.color);
      gl.uniform1f(programa.u('alpha'), o.alpha);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      pinta(m);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    },
    fin() {
      shaders.forEach((shader) => gl.deleteShader(shader));
      programs.forEach((program) => gl.deleteProgram(program));
    },
  };
}
export type Motor = NonNullable<ReturnType<typeof motor>>;
