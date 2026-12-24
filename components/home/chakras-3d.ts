import * as T from "three";

/**
 * Siete esferas de piedra generadas por shader (sin imágenes).
 * Portado de `docs/fase-3/componentes/chakras3d.js` (la versión de la Fase 3
 * sube la exposición del shader para que las piedras funcionen sobre crema).
 *
 * Devuelve `{ elegir, destroy }`. `elegir(i)` lleva la esfera `i` al centro.
 * El componente que lo monta debe capturar la excepción: si no hay WebGL,
 * `new WebGLRenderer(...)` lanza y la sección cae al respaldo CSS.
 */
import type { Chakra } from "@/lib/chakras";

/** API devuelta por `mountChakras`: mueve la esfera elegida al centro y libera WebGL. */
export type ChakrasApi = { elegir: (i: number) => void; destroy: () => void };

export function mountChakras(
  canvas: HTMLCanvasElement,
  piedras: readonly Pick<Chakra, "c">[],
  alElegir: (i: number) => void,
): ChakrasApi {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  R.setPixelRatio(Math.min(devicePixelRatio, 2));

  const scene = new T.Scene();
  const cam = new T.PerspectiveCamera(30, 1, 0.1, 60);
  cam.position.z = 14;

  const vs = `varying vec3 p, n, w; void main(){ p=position; n=normalize(normalMatrix*normal); vec4 m=modelViewMatrix*vec4(position,1.); w=-m.xyz; gl_Position=projectionMatrix*m; }`;
  const fs = `uniform vec3 a,b,c; uniform float s, hot; varying vec3 p,n,w;
  float h(vec3 q){ return fract(sin(dot(q,vec3(127.1,311.7,74.7)))*43758.5453); }
  float ns(vec3 q){ vec3 i=floor(q), f=fract(q); f=f*f*(3.-2.*f);
    return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),
               mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
  float fbm(vec3 q){ float v=0., k=.5; for(int i=0;i<5;i++){ v+=k*ns(q); q*=2.03; k*=.5; } return v; }
  void main(){
    float m=fbm(p*2.2+s + fbm(p*3.1+s)*1.7);
    vec3 col=mix(a,b,smoothstep(.25,.6,m));
    col=mix(col,c,smoothstep(.62,.82,m));
    vec3 N=normalize(n), V=normalize(w), L=normalize(vec3(-.5,.7,.6));
    float d=max(dot(N,L),0.), sp=pow(max(dot(reflect(-L,N),V),0.),60.), fr=pow(1.-max(dot(N,V),0.),2.5);
    col*=.62+.62*d;
    col+=vec3(1.)*sp*.9 + pow(max(dot(reflect(-normalize(vec3(.6,-.3,.5)),N),V),0.),18.)*c*.35;
    col+=mix(b,c,.6)*fr*(.55+hot*.8);
    gl_FragColor=vec4(col,1.);
  }`;

  const geo = new T.SphereGeometry(1, 64, 48);
  const balls: T.Mesh<T.SphereGeometry, T.ShaderMaterial>[] = piedras.map((q, i) => {
    const u = {
      a: { value: new T.Color(q.c[0]) },
      b: { value: new T.Color(q.c[1]) },
      c: { value: new T.Color(q.c[2]) },
      s: { value: i * 7.3 },
      hot: { value: 0 },
    };
    const m = new T.Mesh(geo, new T.ShaderMaterial({ uniforms: u, vertexShader: vs, fragmentShader: fs }));
    m.userData.i = i;
    scene.add(m);
    return m;
  });

  const ring = new T.Mesh(
    new T.TorusGeometry(1.35, 0.012, 8, 120),
    new T.MeshBasicMaterial({ color: 0xc59b5f }),
  );
  scene.add(ring);

  let sel = 3;
  let W = 1;
  let H = 1;
  let raf = 0;
  let visible = true;
  const t0 = performance.now();
  const ray = new T.Raycaster();
  const ptr = new T.Vector2(9, 9);
  const ctl = new AbortController();

  const size = () => {
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    R.setSize(W, H, false);
    cam.aspect = W / H;
    cam.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(size);
  ro.observe(canvas);
  size();
  const io = new IntersectionObserver(([e]: IntersectionObserverEntry[]) => (visible = e.isIntersecting));
  io.observe(canvas);

  const at = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
    ray.setFromCamera(ptr, cam);
    return ray.intersectObjects(balls)[0]?.object.userData.i ?? -1;
  };

  canvas.addEventListener(
    "pointermove",
    (e: PointerEvent) => (canvas.style.cursor = at(e) >= 0 ? "pointer" : ""),
    { signal: ctl.signal },
  );
  canvas.addEventListener("pointerleave", () => ptr.set(9, 9), { signal: ctl.signal });
  canvas.addEventListener(
    "click",
    (e: PointerEvent) => {
      const i = at(e);
      if (i >= 0) {
        sel = i;
        alElegir(i);
      }
    },
    { signal: ctl.signal },
  );

  const pos: T.Vector3[] = balls.map(() => new T.Vector3());
  let first = true;

  (function loop() {
    raf = requestAnimationFrame(loop);
    if (!visible) return;
    const t = calm ? 0 : (performance.now() - t0) / 1000;
    const hh = Math.tan((cam.fov * Math.PI) / 360) * cam.position.z;
    const hw = hh * cam.aspect;
    const narrow = cam.aspect < 1.1;

    ray.setFromCamera(ptr, cam);
    const over = ray.intersectObjects(balls)[0]?.object.userData.i;

    balls.forEach((m, i) => {
      // La elegida va al centro; las demás, en órbita elíptica.
      const k = (i - sel + 7) % 7;
      const ang = -Math.PI / 2 + ((k - 1) / 6) * Math.PI * 2;
      const size0 = Math.min(hh, hw);
      const goal =
        k === 0
          ? new T.Vector3(0, 0, 1)
          : new T.Vector3(
              Math.cos(ang) * hw * (narrow ? 0.76 : 0.72),
              Math.sin(ang) * hh * (narrow ? 0.66 : 0.7),
              -1,
            );
      const s = (k === 0 ? size0 * (narrow ? 0.42 : 0.46) : size0 * 0.15) * (over === i && k ? 1.2 : 1);
      if (first) {
        pos[i].copy(goal);
        m.scale.setScalar(s);
      }
      pos[i].lerp(goal, calm ? 1 : 0.07);
      m.position.copy(pos[i]);
      m.position.y += Math.sin(t * 0.9 + i) * 0.08;
      m.scale.setScalar(m.scale.x + (s - m.scale.x) * (calm ? 1 : 0.1));
      m.rotation.set(Math.sin(t * 0.2 + i) * 0.3, t * 0.25 + i, 0);
      m.material.uniforms.hot.value = over === i ? 1 : 0;
    });
    first = false;

    ring.position.copy(balls[sel].position);
    ring.scale.setScalar(balls[sel].scale.x);
    ring.rotation.set(1.25, Math.sin(t * 0.4) * 0.3, t * 0.1);
    R.render(scene, cam);
  })();

  return {
    elegir: (i) => {
      sel = i;
    },
    destroy: () => {
      cancelAnimationFrame(raf);
      ctl.abort();
      ro.disconnect();
      io.disconnect();
      geo.dispose();
      balls.forEach((b) => b.material.dispose());
      ring.geometry.dispose();
      ring.material.dispose();
      R.dispose();
    },
  };
}
