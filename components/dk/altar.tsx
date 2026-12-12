/**
 * Altar 3D · Dharma Kadabra 2027
 *
 * Port fiel de la sección `<script>` del prototipo de Claude (`main.js`).
 * Conserva, valor por valor:
 *
 * - El shader de relieve falso (`vs`/`fs`): deriva una normal del alfa de la
 *   textura, calcula luz difusa + especular y un barrido dorado periódico.
 *   Los 12 planos apilados detrás del frontal son el «grosor» del talismán.
 * - Las dos coreografías (`wide` / `tall`) con 3 posiciones por pieza, que se
 *   recorren con el scroll de un hero de 320vh.
 * - La merkaba (dos tetraedros entrelazados con aristas de cilindros) y el
 *   anillo de runas orbitando.
 * - El halo del cursor, el polvo dorado y las ondas de clic en canvas 2D.
 * - Los botones magnéticos y el tilt con brillo.
 *
 * Decisiones propias (no estaban en el prototipo):
 *
 * - `three` se importa con `await import("three")` dentro del efecto, así el
 *   HTML inicial no carga 600 KB que solo sirven para animar.
 * - Con `prefers-reduced-motion: reduce` no se pinta nada de esto: el hero
 *   muestra la versión estática (el fallback que ya existía).
 * - Si WebGL falla o el contexto se pierde, se cae al fallback sin romper la
 *   página. El prototipo lo hacía con la clase `nogl` en el `<body>`.
 */

"use client";

import { useEffect, useRef, useState } from "react";
import type * as THREE from "three";

/** ¿El visitante pidió menos movimiento? Es una preferencia, no un adorno. */
function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function useReducedMotion() {
  // Arranca en `true` para no montar el 3D hasta saberlo: así el servidor y el
  // primer render del cliente coinciden y no hay parpadeo.
  const [reduced, setReduced] = useState(true);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  return reduced;
}

/* -------------------------------------------------------------------------- */
/*  Shader del prototipo (sin cambios)                                         */
/* -------------------------------------------------------------------------- */

const VERTEX_SHADER = `
varying vec2 v;
void main(){
  v = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
}`;

const FRAGMENT_SHADER = `
uniform sampler2D map;
uniform vec2 L, tx;
uniform float t, hot, side, seed;
varying vec2 v;

float h(vec2 p){ vec4 c = texture2D(map, p); return dot(c.rgb, vec3(.33)) * c.a; }

void main(){
  vec4 c = texture2D(map, v);
  if (c.a < .04) discard;

  // Canto: degradado café→oro en lugar de la textura, para dar grosor.
  if (side > .5) {
    gl_FragColor = vec4(mix(vec3(.45,.32,.17), vec3(.78,.63,.40), v.y) + hot * .08, c.a);
    return;
  }

  // Normal derivada del alfa: el truco de relieve del prototipo.
  vec3 n = normalize(vec3(
    (h(v - vec2(tx.x, 0.)) - h(v + vec2(tx.x, 0.))) * 2.6,
    (h(v - vec2(0., tx.y)) - h(v + vec2(0., tx.y))) * 2.6,
    1.
  ));
  vec3 l = normalize(vec3(L, .75));
  float d = dot(n, l);
  float s = pow(max(dot(n, normalize(l + vec3(0., 0., 1.))), 0.), 28.);
  float sweep = smoothstep(.09, 0., abs(v.x + v.y * .6 - mod(t * .22 + seed, 3.2) + .4));

  vec3 col = c.rgb * (.62 + .52 * d) + vec3(1., .9, .68) * (s * (.35 + hot * .5) + sweep * .22 + hot * .06);
  gl_FragColor = vec4(col, c.a);
}`;

/** Posiciones `[x, y, z, size]` en fracciones del medio ancho/alto visible. */
const WIDE: Record<string, number[][]> = {
  flor: [[.26, .02, .2, .58], [-.50, .02, 0, .52], [-.62, -.62, .5, .34]],
  yantra: [[.68, -.08, .7, .66], [.50, .02, 0, .52], [.62, -.60, .5, .36]],
  cuadro: [[.47, .58, -.4, .30], [-.20, .68, -.5, .24], [-.80, .30, -.5, .22]],
  ovalo: [[.12, .55, -1.2, .30], [.22, .66, -.3, .25], [.82, .28, -.6, .25]],
  gota: [[.44, -.62, .9, .28], [.60, -.68, .4, .22], [-.20, -.72, .8, .25]],
  rombo: [[.90, .50, -.6, .26], [.80, -.48, -.2, .22], [.20, -.74, .8, .22]],
  aro: [[.86, -.66, -.2, .27], [-.82, .46, -.4, .25], [-.42, .70, -1, .23]],
  moneda: [[.10, -.52, -.8, .25], [-.76, -.46, .3, .23], [.42, .70, -1, .22]],
};

const TALL: Record<string, number[][]> = {
  flor: [[-.34, .50, .2, .30], [-.62, .16, 0, .24], [-.60, -.60, .5, .22]],
  yantra: [[.38, .34, .7, .35], [.62, .16, 0, .24], [.60, -.58, .5, .24]],
  cuadro: [[.62, .68, -.4, .16], [-.26, .56, -.5, .13], [-.72, .62, -.5, .12]],
  ovalo: [[-.04, .76, -1, .17], [.34, .52, -.3, .14], [.74, .54, -.6, .13]],
  gota: [[-.02, .16, .9, .16], [.34, -.08, .4, .12], [-.20, -.74, .8, .14]],
  rombo: [[.80, .08, -.4, .14], [.72, -.12, -.2, .12], [.20, -.76, .8, .12]],
  aro: [[-.76, .18, -.2, .16], [-.72, -.14, -.4, .13], [-.36, .72, -1, .13]],
  moneda: [[-.60, .74, -.8, .15], [-.34, -.08, .3, .12], [.38, .72, -1, .13]],
};

const RUNES = [..."ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ"];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => t * t * (3 - 2 * t);

/* -------------------------------------------------------------------------- */
/*  Hero 3D                                                                    */
/* -------------------------------------------------------------------------- */

export type AltarProps = {
  /** Ruta pública de cada talismán, por clave (`flor`, `yantra`, …). */
  images: Record<string, string>;
  /** Se dispara cuando el 3D ya pintó su primer fotograma. */
  onReady?: () => void;
  /** Se dispara si WebGL no está disponible o el contexto se pierde. */
  onFallback?: () => void;
};

export function Altar3D({ images, onReady, onFallback }: AltarProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const fxRef = useRef<HTMLCanvasElement | null>(null);
  const haloRef = useRef<HTMLDivElement | null>(null);
  const reduced = useReducedMotion();
  const [failed, setFailed] = useState(false);

  /*
    Con movimiento reducido, el CSS muestra el respaldo estático (`dk-calm`).
    La clase ya viene puesta por el script del <head>, así que aquí solo se
    reacciona a CAMBIOS de la preferencia. Si se tocara en el primer render se
    vería un parpadeo: el estado arranca en `true` (para no montar el 3D antes
    de saberlo) y la clase se quitaría un instante después.
  */
  const calmSynced = useRef(false);
  useEffect(() => {
    if (!calmSynced.current) {
      calmSynced.current = true;
      return;
    }
    document.documentElement.classList.toggle("dk-calm", reduced);
  }, [reduced]);

  // WebGL roto → el respaldo toma el relevo.
  useEffect(() => {
    document.documentElement.classList.toggle("dk-nogl", failed);
  }, [failed]);

  useEffect(() => {
    if (reduced) return;
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    const fx = fxRef.current;
    if (!canvas || !stage || !fx) return;

    let disposed = false;
    const ctl = new AbortController();
    const signal = ctl.signal;
    const observers: Array<{ disconnect(): void }> = [];
    let raf = 0;
    let teardown3d = () => {};

    const state = { mouse: { x: 0, y: 0 } };
    const ctx2d = fx.getContext("2d");

    (async () => {
      let T: typeof THREE;
      try {
        T = await import("three");
      } catch {
        if (!disposed) setFailed(true);
        return;
      }
      if (disposed) return;

      const fine = window.matchMedia("(pointer: fine)").matches;
      const calm = prefersReducedMotion();

      /* ---------------- halo y polvo ---------------- */
      const sizeFx = () => {
        fx.width = window.innerWidth;
        fx.height = window.innerHeight;
      };
      sizeFx();
      window.addEventListener("resize", sizeFx, { signal });

      let dust: Array<{ x: number; y: number; vx: number; vy: number; l: number; r: number }> = [];
      let waves: Array<{ x: number; y: number; l: number }> = [];

      const spark = (x: number, y: number, n: number, v: number) => {
        if (calm) return;
        while (n--) {
          dust.push({
            x,
            y,
            vx: (Math.random() - 0.5) * v,
            vy: (Math.random() - 0.65) * v,
            l: 1,
            r: 1 + Math.random() * 2.6,
          });
        }
        dust = dust.slice(-160);
      };

      window.addEventListener(
        "pointermove",
        (e) => {
          state.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
          state.mouse.y = -((e.clientY / window.innerHeight) * 2 - 1);
          if (haloRef.current) {
            haloRef.current.style.transform = `translate(${e.clientX}px,${e.clientY}px)`;
          }
          if (e.pointerType === "mouse" && Math.random() < 0.55) spark(e.clientX, e.clientY, 1, 1.2);
        },
        { passive: true, signal },
      );

      window.addEventListener(
        "pointerdown",
        (e) => {
          spark(e.clientX, e.clientY, 22, 5);
          if (!calm) waves.push({ x: e.clientX, y: e.clientY, l: 1 });
        },
        { passive: true, signal },
      );

      const star = (x: number, y: number, r: number) => {
        if (!ctx2d) return;
        ctx2d.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          const q = i % 2 ? r * 0.35 : r * 2;
          ctx2d.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
        }
        ctx2d.fill();
      };

      /* ---------------- three ---------------- */
      let render3d: (t: number, p: number) => void = () => {};

      try {
        const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

        const onLost = () => {
          document.body.classList.add("dk-nogl");
          onFallback?.();
        };
        const onRestored = () => document.body.classList.remove("dk-nogl");
        canvas.addEventListener("webglcontextlost", onLost, { signal });
        canvas.addEventListener("webglcontextrestored", onRestored, { signal });

        const scene = new T.Scene();
        const cam = new T.PerspectiveCamera(32, 1, 0.1, 100);
        cam.position.z = 12;
        const light = new T.Vector2(0.3, 0.5);
        const loader = new T.TextureLoader();

        // Sombra suave bajo cada pieza (canvas 2D → textura).
        const shadowTex = (() => {
          const c = document.createElement("canvas");
          c.width = c.height = 128;
          const x = c.getContext("2d")!;
          const gr = x.createRadialGradient(64, 64, 4, 64, 64, 64);
          gr.addColorStop(0, "rgba(90,62,30,.34)");
          gr.addColorStop(1, "rgba(90,62,30,0)");
          x.fillStyle = gr;
          x.fillRect(0, 0, 128, 128);
          return new T.CanvasTexture(c);
        })();

        const pieces = Object.keys(WIDE).map((name, i) => {
          const grp = new T.Group();
          const body = new T.Group();
          const u = {
            map: { value: null as THREE.Texture | null },
            L: { value: light },
            tx: { value: new T.Vector2(0.006, 0.006) },
            t: { value: 0 },
            hot: { value: 0 },
            seed: { value: i * 0.41 },
          };
          const geo = new T.PlaneGeometry(1, 1);
          const mat = (side: number) =>
            new T.ShaderMaterial({
              uniforms: { ...u, side: { value: side } },
              vertexShader: VERTEX_SHADER,
              fragmentShader: FRAGMENT_SHADER,
              transparent: true,
              side: T.DoubleSide,
            });

          // 12 copias hacia atrás dan el canto del talismán.
          const sideMat = mat(1);
          for (let k = 12; k > 0; k--) {
            const m = new T.Mesh(geo, sideMat);
            m.position.z = -k * 0.006;
            m.renderOrder = 1;
            body.add(m);
          }
          const face = new T.Mesh(geo, mat(0));
          body.add(face);

          const sh = new T.Mesh(
            geo,
            new T.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }),
          );
          sh.position.set(0.08, -0.14, -0.45);
          sh.scale.setScalar(1.5);
          grp.add(sh, body);
          scene.add(grp);
          grp.visible = false;

          const url = images[name];
          if (url) {
            loader.load(url, (tex) => {
              if (disposed) return;
              const w = (tex.image as HTMLImageElement).width;
              const h = (tex.image as HTMLImageElement).height;
              const m = Math.max(w, h);
              tex.anisotropy = 8;
              u.map.value = tex;
              u.tx.value.set(1.6 / w, 1.6 / h);
              body.scale.set(w / m, h / m, 1);
              grp.visible = true;
            });
          }
          face.userData.i = i;
          return { name, grp, body, face, u, i, hot: 0, spin: 0 };
        });

        /* merkaba: dos tetraedros entrelazados en oro */
        const mer = new T.Group();
        [1, -1].forEach((dir) => {
          const geo = new T.TetrahedronGeometry(1);
          geo.applyQuaternion(
            new T.Quaternion().setFromUnitVectors(
              new T.Vector3(1, 1, 1).normalize(),
              new T.Vector3(0, 1, 0),
            ),
          );
          if (dir < 0) geo.rotateX(Math.PI);
          const edges = new T.EdgesGeometry(geo);
          const p = edges.attributes.position;
          for (let k = 0; k < p.count; k += 2) {
            const a = new T.Vector3().fromBufferAttribute(p, k);
            const b = new T.Vector3().fromBufferAttribute(p, k + 1);
            const c = new T.Mesh(
              new T.CylinderGeometry(0.009, 0.009, a.distanceTo(b), 6),
              new T.MeshBasicMaterial({ color: 0xc59b5f, transparent: true }),
            );
            c.position.copy(a).add(b).multiplyScalar(0.5);
            c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.sub(a).normalize());
            mer.add(c);
          }
          mer.add(
            new T.Mesh(
              geo,
              new T.MeshBasicMaterial({
                color: 0xd9b77e,
                transparent: true,
                opacity: 0.07,
                side: T.DoubleSide,
                depthWrite: false,
              }),
            ),
          );
        });
        scene.add(mer);

        /* anillo de runas orbitando la merkaba */
        const runes = new T.Group();
        const spinRunes = new T.Group();
        RUNES.forEach((ch, i, all) => {
          const c = document.createElement("canvas");
          c.width = c.height = 96;
          const x = c.getContext("2d")!;
          x.fillStyle = "#7d5a24";
          x.font = "64px serif";
          x.textAlign = "center";
          x.textBaseline = "middle";
          x.fillText(ch, 48, 52);
          const sp = new T.Sprite(
            new T.SpriteMaterial({
              map: new T.CanvasTexture(c),
              transparent: true,
              depthWrite: false,
              opacity: 0.95,
            }),
          );
          const a = (i / all.length) * Math.PI * 2;
          sp.position.set(Math.cos(a) * 1.55, 0, Math.sin(a) * 1.55);
          sp.scale.setScalar(0.2);
          spinRunes.add(sp);
        });
        [1.42, 1.69].forEach((r) => {
          const m = new T.Mesh(
            new T.TorusGeometry(r, 0.004, 6, 120),
            new T.MeshBasicMaterial({ color: 0xc59b5f, transparent: true, opacity: 0.55 }),
          );
          m.rotation.x = Math.PI / 2;
          runes.add(m);
        });
        runes.add(spinRunes);
        scene.add(runes);

        /* motas flotantes */
        const N = 420;
        const pos = new Float32Array(N * 3);
        for (let i = 0; i < N; i++) {
          pos.set(
            [
              (Math.random() - 0.5) * 18,
              (Math.random() - 0.5) * 10,
              (Math.random() - 0.5) * 7 - 1,
            ],
            i * 3,
          );
        }
        const pg = new T.BufferGeometry();
        pg.setAttribute("position", new T.BufferAttribute(pos, 3));
        const motes = new T.Points(
          pg,
          new T.PointsMaterial({
            color: 0xb88a45,
            size: 0.035,
            transparent: true,
            opacity: 0.55,
            depthWrite: false,
          }),
        );
        scene.add(motes);

        let hw = 1;
        let hh = 1;
        let layout = WIDE;
        let hover = -1;
        const ray = new T.Raycaster();
        const ptr = new T.Vector2(9, 9);

        const size = () => {
          const W = stage.clientWidth;
          const H = stage.clientHeight;
          renderer.setSize(W, H, false);
          cam.aspect = W / H;
          cam.updateProjectionMatrix();
          hh = Math.tan((cam.fov * Math.PI) / 360) * cam.position.z;
          hw = hh * cam.aspect;
          layout = cam.aspect < 0.95 ? TALL : WIDE;
        };
        const ro = new ResizeObserver(size);
        ro.observe(stage);
        observers.push(ro);
        size();

        const toPtr = (e: PointerEvent) => {
          const r = canvas.getBoundingClientRect();
          ptr.set(
            ((e.clientX - r.left) / r.width) * 2 - 1,
            -((e.clientY - r.top) / r.height) * 2 + 1,
          );
        };
        stage.addEventListener("pointermove", toPtr, { signal });
        stage.addEventListener("pointerleave", () => ptr.set(9, 9), { signal });

        // Tocar un talismán lo hace girar una vuelta completa.
        stage.addEventListener(
          "pointerdown",
          (e) => {
            if ((e.target as HTMLElement).closest("a,button")) return;
            toPtr(e);
            ray.setFromCamera(ptr, cam);
            const hit = ray.intersectObjects(pieces.map((p) => p.face))[0];
            if (hit) pieces[hit.object.userData.i as number].spin += Math.PI * 2;
          },
          { signal },
        );

        teardown3d = () => {
          scene.traverse((o) => {
            const mesh = o as THREE.Mesh;
            mesh.geometry?.dispose();
            const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
            mats.forEach((m) => {
              if (!m) return;
              const mm = m as THREE.MeshBasicMaterial & {
                uniforms?: Record<string, { value?: { dispose?: () => void } }>;
              };
              (mm.map as THREE.Texture | null)?.dispose?.();
              mm.uniforms?.map?.value?.dispose?.();
              m.dispose();
            });
          });
          renderer.dispose();
        };

        render3d = (t, p) => {
          const s = p * 2;
          const k = Math.min(1, Math.floor(s));
          const f = ease(clamp((s - k - 0.08) / 0.84));

          ray.setFromCamera(ptr, cam);
          const hit = ray.intersectObjects(pieces.map((q) => q.face))[0];
          const h = hit ? (hit.object.userData.i as number) : -1;
          if (h !== hover) {
            hover = h;
            stage.style.cursor = h >= 0 ? "pointer" : "";
          }

          light.set(
            fine ? state.mouse.x * 1.3 : Math.sin(t * 0.5),
            fine ? state.mouse.y * 1.1 : 0.5,
          );

          const unit = Math.min(hh, hw * (layout === TALL ? 1.7 : 0.66));

          pieces.forEach((q) => {
            const a = layout[q.name][k];
            const b = layout[q.name][k + 1];
            const v = a.map((x, n) => x + (b[n] - x) * f);

            q.hot += ((q.i === hover ? 1 : 0) - q.hot) * 0.09;
            q.spin *= 0.94;

            const bob = calm ? 0 : Math.sin(t * 0.7 + q.i * 1.9) * 0.07;
            const depth = v[2] + q.hot * 0.9;
            const persp = (cam.position.z - depth) / cam.position.z;

            q.grp.position.set(
              v[0] * hw * persp + state.mouse.x * v[2] * 0.12,
              v[1] * hh * persp + bob + state.mouse.y * v[2] * 0.08,
              depth,
            );

            q.grp.scale.setScalar(v[3] * unit * (1 + q.hot * 0.14));
            q.body.rotation.set(
              -state.mouse.y * 0.22 + Math.sin(t * 0.4 + q.i) * 0.08,
              state.mouse.x * 0.32 +
                Math.sin(t * 0.33 + q.i * 2) * 0.22 +
                f * Math.PI * 2 * (q.i % 2 ? 1 : -1) +
                q.spin,
              0,
            );
            q.body.rotation.z = Math.sin(t * 0.25 + q.i) * 0.05;
            q.u.t.value = t;
            q.u.hot.value = q.hot;
          });

          // La merkaba viaja detrás → centro → arriba con el scroll.
          const tallNow = layout === TALL;
          const mk = tallNow
            ? [
                [0.55, 0.8, -2.5, 0.09],
                [0, 0.16, -0.5, 0.26],
                [0, 0.52, -0.5, 0.15],
              ]
            : [
                [0.5, 0.06, -2.6, 0.5],
                [0, 0.02, -0.5, 0.4],
                [0, 0.46, -0.5, 0.23],
              ];
          const m = mk[k].map((x, n) => x + (mk[k + 1][n] - x) * f);
          mer.position.set(m[0] * hw, m[1] * hh, m[2]);
          mer.scale.setScalar(m[3] * unit);
          mer.rotation.set(0.18 - state.mouse.y * 0.3, t * 0.18 + p * 6 + state.mouse.x * 0.5, 0);
          runes.position.copy(mer.position);
          runes.scale.copy(mer.scale);
          runes.rotation.set(0.42 - state.mouse.y * 0.18, 0, -0.16 + state.mouse.x * 0.12);
          spinRunes.rotation.y = -t * 0.12 - p * 3;
          motes.rotation.y = state.mouse.x * 0.06 + p * 0.5;
          motes.position.y = ((t * 0.08) % 1) + p * 1.5;
          cam.position.x = state.mouse.x * 0.25;
          cam.position.y = state.mouse.y * 0.18;
          cam.lookAt(0, 0, 0);
          renderer.render(scene, cam);
        };

        onReady?.();
      } catch {
        document.body.classList.add("dk-nogl");
        if (!disposed) setFailed(true);
      }

      /* ---------------- bucle ---------------- */
      const clock = new T.Clock();
      const heroEl = document.getElementById("inicio");
      const stageEl = document.getElementById("dk-stage");

      const loop = () => {
        const t = clock.getElapsedTime();

        // Progreso 0→1 del hero de 320vh con el stage pegado arriba.
        let progress = 0;
        if (heroEl && stageEl) {
          progress = clamp(
            -heroEl.getBoundingClientRect().top /
              Math.max(1, heroEl.offsetHeight - stageEl.offsetHeight),
          );
        }
        if ((heroEl?.getBoundingClientRect().bottom ?? 0) > 0) render3d(t, progress);

        const bar = document.getElementById("dk-hilo");
        if (bar) {
          const total = document.documentElement.scrollHeight - window.innerHeight;
          bar.style.scale = `${clamp(window.scrollY / Math.max(1, total))} 1`;
        }

        if (ctx2d) {
          ctx2d.clearRect(0, 0, fx.width, fx.height);
          dust = dust.filter((d) => (d.l -= 0.018) > 0);
          dust.forEach((d) => {
            d.x += d.vx;
            d.y += d.vy;
            d.vy += 0.015;
            ctx2d.fillStyle = `rgba(184,136,62,${d.l})`;
            star(d.x, d.y, d.r * d.l);
          });
          waves = waves.filter((w) => (w.l -= 0.022) > 0);
          waves.forEach((w) =>
            [1, 0.6].forEach((kk) => {
              ctx2d.strokeStyle = `rgba(197,155,95,${w.l * 0.8})`;
              ctx2d.lineWidth = 1.5 * w.l;
              ctx2d.beginPath();
              ctx2d.arc(w.x, w.y, (1 - w.l) * 130 * kk, 0, Math.PI * 2);
              ctx2d.stroke();
            }),
          );
        }

        raf = requestAnimationFrame(loop);
      };
      loop();
    })();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ctl.abort();
      observers.forEach((o) => o.disconnect());
      teardown3d();
    };
  }, [reduced, images, onReady, onFallback]);

  /*
    La barra de lectura y el halo se montan siempre: son la firma visual del
    prototipo y no dependen de WebGL. Solo el canvas de polvo (y el shader de
    partículas) queda fuera con `prefers-reduced-motion`.
  */
  return (
    <>
      {/* Polvo dorado y ondas de clic: canvas 2D a pantalla completa. */}
      <canvas
        id="fx"
        ref={fxRef}
        aria-hidden="true"
        hidden={reduced}
        className="pointer-events-none fixed inset-0 z-[60]"
      />
      {/* Halo que sigue al cursor. */}
      <div
        id="halo"
        ref={haloRef}
        aria-hidden="true"
        hidden={reduced}
        className="pointer-events-none fixed -left-[260px] -top-[260px] z-40 h-[520px] w-[520px] rounded-full mix-blend-soft-light"
        style={{
          background:
            "radial-gradient(circle,rgba(255,214,140,.38),rgba(255,214,140,.1) 35%,transparent 68%)",
        }}
      />
      {/* Barra de progreso de lectura. */}
      <div
        id="dk-hilo"
        aria-hidden="true"
        className="fixed inset-x-0 top-0 z-[80] h-[3px] origin-left scale-x-0 bg-[linear-gradient(90deg,#765421,#C59B5F,#f0d9a8)]"
      />
      <div
        id="dk-stage"
        ref={stageRef}
        className="absolute inset-0"
        style={{ touchAction: "pan-y" }}
      >
        <canvas
          id="gl"
          ref={canvasRef}
          aria-label="Talismanes flotando en 3D. Pasa el cursor o tócalos."
          className={failed ? "hidden" : "absolute inset-0 h-full w-full"}
        />
      </div>
    </>
  );
}
