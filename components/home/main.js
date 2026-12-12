import * as T from "three";

/**
 * Efectos de la página principal · portado de `fuente/main.js` del prototipo 2027.
 *
 * `mount(A)` arranca todo y devuelve `destroy()`.
 * `A` = { nombre: urlDeImagen } para los nodos con `[data-img]`.
 *
 * Cambios respecto al original, según `INSTRUCCIONES.md` §6:
 *  - Fuera el manejador de `[data-demo]`, la función `toast()` y el `#toast`.
 *    Los CTA ahora son enlaces reales del sitio, no avisos de prototipo.
 *  - Fuera el manejador falso de `#news`: el newsletter lo maneja React.
 *  - Los nodos opcionales se buscan de forma segura: si una sección no está en
 *    el DOM, el efecto se omite en vez de romper todo el montaje.
 *
 * El resto (altar 3D, merkaba, runas, polvo, inclinaciones, palabras del
 * manifiesto, escenas ligadas al scroll, hilo de avance) es idéntico al fuente.
 */
export function mount(A) {
  const ctl = new AbortController();
  const on = (target, type, fn, opts = {}) =>
    target?.addEventListener(type, fn, { ...opts, signal: ctl.signal });
  const observers = [];
  let raf = 0;
  let teardown3d = () => {};

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (t) => t * t * (3 - 2 * t);
  const mouse = { x: 0, y: 0, px: innerWidth / 2, py: innerHeight / 2 };

  /* ---------- imagen ---------- */
  $$("[data-img]").forEach((el) => {
    const src = A[el.dataset.img];
    if (!src) return;
    if (el.tagName === "IMG") el.src = src;
    else el.style.backgroundImage = `url(${src})`;
  });

  /* ---------- cuenco tibetano opcional ---------- */
  let ac;
  let sound = false;
  let last = 0;
  function bowl(f = 432, vol = 0.05) {
    if (!sound || !ac || ac.currentTime - last < 0.18) return;
    last = ac.currentTime;
    [1, 2.76, 5.4].forEach((h, i) => {
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.frequency.value = f * h;
      g.gain.setValueAtTime(0, last);
      g.gain.linearRampToValueAtTime(vol / (i * 3 + 1), last + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, last + 2.4 - i * 0.6);
      o.connect(g).connect(ac.destination);
      o.start();
      o.stop(last + 2.5);
    });
  }
  on($("#snd"), "click", (e) => {
    sound = !sound;
    ac ||= new AudioContext();
    ac.resume();
    e.currentTarget.setAttribute("aria-pressed", sound);
    const label = $("#snd span");
    if (label) label.textContent = sound ? "Sonido activo" : "Activar sonido";
    bowl(432, 0.08);
  });

  /* ---------- luz del cursor y polvo dorado ---------- */
  const fx = $("#fx");
  const g = fx?.getContext("2d");
  const halo = $("#halo");
  let dust = [];
  const sizeFx = () => {
    if (!fx) return;
    fx.width = innerWidth;
    fx.height = innerHeight;
  };
  on(window, "resize", sizeFx);
  sizeFx();

  function spark(x, y, n, v) {
    if (calm) return;
    while (n--)
      dust.push({
        x,
        y,
        vx: (Math.random() - 0.5) * v,
        vy: (Math.random() - 0.65) * v,
        l: 1,
        r: 1 + Math.random() * 2.6,
      });
    dust = dust.slice(-160);
  }

  on(
    window,
    "pointermove",
    (e) => {
      mouse.px = e.clientX;
      mouse.py = e.clientY;
      mouse.x = (e.clientX / innerWidth) * 2 - 1;
      mouse.y = -((e.clientY / innerHeight) * 2 - 1);
      if (halo) halo.style.transform = `translate(${e.clientX}px,${e.clientY}px)`;
      if (e.pointerType === "mouse" && Math.random() < 0.55) spark(e.clientX, e.clientY, 1, 1.2);
    },
    { passive: true },
  );

  let waves = [];
  on(
    window,
    "pointerdown",
    (e) => {
      spark(e.clientX, e.clientY, 22, 5);
      if (!calm) waves.push({ x: e.clientX, y: e.clientY, l: 1 });
    },
    { passive: true },
  );

  function star(x, y, r) {
    g.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const q = i % 2 ? r * 0.35 : r * 2;
      g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
    }
    g.fill();
  }

  /* ---------- inclinación, brillo y botones magnéticos ---------- */
  if (fine && !calm) {
    $$(".tilt").forEach((el) => {
      on(el, "pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        el.style.setProperty("--rx", `${(0.5 - y) * 9}deg`);
        el.style.setProperty("--ry", `${(x - 0.5) * 11}deg`);
        el.style.setProperty("--mx", `${x * 100}%`);
        el.style.setProperty("--my", `${y * 100}%`);
      });
      on(el, "pointerenter", () => bowl(528, 0.025));
      on(el, "pointerleave", () => {
        el.style.setProperty("--rx", "0deg");
        el.style.setProperty("--ry", "0deg");
      });
    });
    $$(".btn").forEach((b) => {
      on(b, "pointermove", (e) => {
        const r = b.getBoundingClientRect();
        b.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.18}px ${
          (e.clientY - r.top - r.height / 2) * 0.28
        }px`;
      });
      on(b, "pointerleave", () => (b.style.translate = "0px 0px"));
    });
  }

  /* ---------- manifiesto: palabras que se iluminan ---------- */
  const man = $("#frase");
  if (man) {
    man.innerHTML = [...man.childNodes]
      .map((n) =>
        n.textContent
          .trim()
          .split(/\s+/)
          .map((w) => `<span class="w${n.nodeName === "EM" ? " em" : ""}">${w}</span>`)
          .join(" "),
      )
      .join(" ");
  }
  const words = man ? $$(".w", man) : [];

  /*
   * Fase 3: la cabecera ya no usa anclas con scroll-spy (el menú de `Menu.jsx`
   * navega entre rutas), así que aquí no se observan secciones ni se reparte la
   * clase `on`. `observers` sigue existiendo para el hilo y el manifiesto.
   */

  /* ---------- altar 3D ---------- */
  const hero = $("#inicio");
  const stageEl = $("#stage");
  const canvas = $("#gl");
  const scenes = $$(".scene");
  const dots = $$("#steps button");
  let progress = 0;

  if (!hero || !stageEl || !canvas) {
    return () => {
      ctl.abort();
      observers.forEach((o) => o.disconnect());
    };
  }

  /*
   * Fase 3: el banner vive en UNA pantalla, como el `altar3d.js` nuevo.
   *
   * Antes `#inicio` medía 320vh y las tres escenas se recorrían con el scroll;
   * el dueño lo rechazó porque dejaba pantallas vacías bajo el altar. Ahora las
   * escenas avanzan solas cada 6 s, o al tocar los puntos y las flechas, sin
   * altura extra y sin desplazar la página.
   */
  hero.classList.add("compacto");
  let paso = 0;
  let auto = !calm;

  const ir = (i) => {
    auto = false;
    paso = clamp(i, 0, 2);
  };
  dots.forEach((d, i) => on(d, "click", () => ir(i)));
  on($("#prev"), "click", () => ir(Math.round(progress * 2) - 1));
  on($("#next"), "click", () => ir(Math.round(progress * 2) + 1));

  const reloj = setInterval(() => {
    if (auto) paso = (paso + 1) % 3;
  }, 6000);

  let render3d = () => {};
  try {
    const R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
    R.setPixelRatio(Math.min(devicePixelRatio, 2));
    on(canvas, "webglcontextlost", (e) => {
      e.preventDefault();
      document.body.classList.add("nogl");
    });
    on(canvas, "webglcontextrestored", () => document.body.classList.remove("nogl"));

    const scene = new T.Scene();
    const cam = new T.PerspectiveCamera(32, 1, 0.1, 100);
    cam.position.z = 12;
    const light = new T.Vector2(0.3, 0.5);
    const loader = new T.TextureLoader();

    const vs = `varying vec2 v; void main(){v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
    const fs = `uniform sampler2D map; uniform vec2 L, tx; uniform float t, hot, side, seed, isBack; varying vec2 v;
  float h(vec2 p){ vec4 c=texture2D(map,p); return dot(c.rgb,vec3(.33))*c.a; }
  void main(){
    vec4 c=texture2D(map,v);
    // Umbral bajo a propósito: los .webp llevan bordes suaves y con .04 se
    // recortaban las puntas y los filos finos de la piedra.
    if(c.a<.02) discard;
    // Canto (las capas que dan grosor): metal pulido, de gris claro a blanco,
    // con una banda de brillo. Ya no es un color plano.
    if(side>.5){
      float sheen=smoothstep(.10,.34,v.y)*(1.-smoothstep(.46,.78,v.y));
      vec3 metal=mix(vec3(.60,.58,.54),vec3(.97,.96,.93),v.y)+sheen*.24;
      gl_FragColor=vec4(metal*(.90+.10*hot), c.a*.9); return;
    }
    vec3 n=normalize(vec3((h(v-vec2(tx.x,0.))-h(v+vec2(tx.x,0.)))*2.6,(h(v-vec2(0.,tx.y))-h(v+vec2(0.,tx.y)))*2.6,1.));
    // La cara trasera está girada 180° en Y: su eje local X apunta al revés que
    // el de la cámara, así que se espeja la luz para que el reflejo coincida con
    // el del frente al girar la moneda.
    vec2 Ls = isBack>.5 ? vec2(-L.x, L.y) : L;
    vec3 l=normalize(vec3(Ls,.75));
    // Exponente 32: reflejo más cerrado, lectura de cristal pulido.
    float d=dot(n,l); float s=pow(max(dot(n,normalize(l+vec3(0.,0.,1.))),0.),32.);
    float sweep=smoothstep(.09,0.,abs(v.x+v.y*.6-mod(t*.22+seed,3.2)+.4));
    // Fórmula original: la textura se multiplica por la luz y conserva su
    // contraste real. Nada de color plano.
    vec3 col=c.rgb*(.62+.52*d) + vec3(1.,.9,.68)*(s*(.35+hot*.5)+sweep*.22+hot*.06);
    gl_FragColor=vec4(col,c.a);
  }`;

    const shadowTex = (() => {
      const c = document.createElement("canvas");
      c.width = c.height = 128;
      const x = c.getContext("2d");
      const gr = x.createRadialGradient(64, 64, 4, 64, 64, 64);
      gr.addColorStop(0, "rgba(74,53,30,.42)");
      gr.addColorStop(1, "rgba(74,53,30,0)");
      x.fillStyle = gr;
      x.fillRect(0, 0, 128, 128);
      return new T.CanvasTexture(c);
    })();

    // [x, y, z, tamaño] como fracción del semiancho / semialto visible
    const wide = {
      flor: [[0.26, 0.02, 0.2, 0.58], [-0.5, 0.02, 0, 0.52], [-0.62, -0.62, 0.5, 0.34]],
      yantra: [[0.68, -0.08, 0.7, 0.66], [0.5, 0.02, 0, 0.52], [0.62, -0.6, 0.5, 0.36]],
      cuadro: [[0.47, 0.58, -0.4, 0.3], [-0.2, 0.68, -0.5, 0.24], [-0.8, 0.3, -0.5, 0.22]],
      ovalo: [[0.12, 0.55, -1.2, 0.3], [0.22, 0.66, -0.3, 0.25], [0.82, 0.28, -0.6, 0.25]],
      gota: [[0.44, -0.62, 0.9, 0.28], [0.6, -0.68, 0.4, 0.22], [-0.2, -0.72, 0.8, 0.25]],
      rombo: [[0.9, 0.5, -0.6, 0.26], [0.8, -0.48, -0.2, 0.22], [0.2, -0.74, 0.8, 0.22]],
      aro: [[0.86, -0.66, -0.2, 0.27], [-0.82, 0.46, -0.4, 0.25], [-0.42, 0.7, -1, 0.23]],
      moneda: [[0.1, -0.52, -0.8, 0.25], [-0.76, -0.46, 0.3, 0.23], [0.42, 0.7, -1, 0.22]],
    };
    const tall = {
      flor: [[-0.34, 0.5, 0.2, 0.3], [-0.62, 0.16, 0, 0.24], [-0.6, -0.6, 0.5, 0.22]],
      yantra: [[0.38, 0.34, 0.7, 0.35], [0.62, 0.16, 0, 0.24], [0.6, -0.58, 0.5, 0.24]],
      cuadro: [[0.62, 0.68, -0.4, 0.16], [-0.26, 0.56, -0.5, 0.13], [-0.72, 0.62, -0.5, 0.12]],
      ovalo: [[-0.04, 0.76, -1, 0.17], [0.34, 0.52, -0.3, 0.14], [0.74, 0.54, -0.6, 0.13]],
      gota: [[-0.02, 0.16, 0.9, 0.16], [0.34, -0.08, 0.4, 0.12], [-0.2, -0.74, 0.8, 0.14]],
      rombo: [[0.8, 0.08, -0.4, 0.14], [0.72, -0.12, -0.2, 0.12], [0.2, -0.76, 0.8, 0.12]],
      aro: [[-0.76, 0.18, -0.2, 0.16], [-0.72, -0.14, -0.4, 0.13], [-0.36, 0.72, -1, 0.13]],
      moneda: [[-0.6, 0.74, -0.8, 0.15], [-0.34, -0.08, 0.3, 0.12], [0.38, 0.72, -1, 0.13]],
    };

    const pieces = Object.keys(wide).map((name, i) => {
      const grp = new T.Group();
      const body = new T.Group();
      const u = {
        map: { value: null },
        L: { value: light },
        tx: { value: new T.Vector2(0.006, 0.006) },
        t: { value: 0 },
        hot: { value: 0 },
        seed: { value: i * 0.41 },
      };
      const geo = new T.PlaneGeometry(1, 1);
      const mat = (side, back = 0) =>
        new T.ShaderMaterial({
          uniforms: { ...u, side: { value: side }, isBack: { value: back } },
          vertexShader: vs,
          fragmentShader: fs,
          transparent: true,
          side: T.DoubleSide,
        });
      /*
        El canto se dibuja ANTES que la cara (renderOrder 1 < 2). Con el orden
        anterior (canto 1 y cara 0 por defecto) el canto se pintaba ENCIMA de
        la textura y la dejaba como una mancha plana en cuanto la pieza giraba.
      */
      const sm = mat(1);
      for (let k = 12; k > 0; k--) {
        const m = new T.Mesh(geo, sm);
        m.position.z = -k * 0.006;
        m.renderOrder = 1;
        body.add(m);
      }
      const face = new T.Mesh(geo, mat(0, 0));
      face.renderOrder = 2;
      body.add(face);

      /*
        Cara trasera: mismo plano, misma textura y mismo shader, girada 180° en
        Y y pegada al fondo de la pila (12 capas × 0.006 = 0.072). Sin ella, al
        girar la moneda se veía el interior del canto en vez de la piedra.
        renderOrder 0 para que se dibuje la primera: siempre está detrás.
      */
      const faceBack = new T.Mesh(geo, mat(0, 1));
      faceBack.rotation.y = Math.PI;
      faceBack.position.z = -0.072;
      faceBack.renderOrder = 0;
      body.add(faceBack);
      const sh = new T.Mesh(
        geo,
        new T.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }),
      );
      sh.position.set(0.08, -0.14, -0.45);
      sh.scale.setScalar(1.5);
      grp.add(sh, body);
      scene.add(grp);
      grp.visible = false;
      loader.load(
        A[name],
        (tex) => {
          if (!tex.image || !tex.image.width) {
            console.warn(`[home] textura sin imagen: ${name} (${A[name]})`);
            return;
          }
          const w = tex.image.width;
          const h = tex.image.height;
          const m = Math.max(w, h);
          tex.anisotropy = 8;
          u.map.value = tex;
          u.tx.value.set(1.6 / w, 1.6 / h);
          body.scale.set(w / m, h / m, 1);
          // La pieza solo aparece con su textura cargada: nunca un plano liso.
          grp.visible = true;
        },
        undefined,
        () => console.warn(`[home] no se pudo cargar la textura: ${name} (${A[name]})`),
      );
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
    [..."ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ"].forEach((ch, i, all) => {
      const c = document.createElement("canvas");
      c.width = c.height = 96;
      const x = c.getContext("2d");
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
    for (let i = 0; i < N; i++)
      pos.set(
        [(Math.random() - 0.5) * 18, (Math.random() - 0.5) * 10, (Math.random() - 0.5) * 7 - 1],
        i * 3,
      );
    const pg = new T.BufferGeometry();
    pg.setAttribute("position", new T.BufferAttribute(pos, 3));
    // Polvo muy tenue: sobre el crema limpio, más densidad se lee como suciedad.
    const motes = new T.Points(
      pg,
      new T.PointsMaterial({
        color: 0xc9a267,
        size: 0.024,
        transparent: true,
        opacity: 0.3,
        depthWrite: false,
      }),
    );
    scene.add(motes);

    let W = 0;
    let H = 0;
    let hw = 1;
    let hh = 1;
    let layout = wide;
    let hover = -1;
    const ray = new T.Raycaster();
    const ptr = new T.Vector2(9, 9);

    const size = () => {
      W = stageEl.clientWidth;
      H = stageEl.clientHeight;
      R.setSize(W, H, false);
      cam.aspect = W / H;
      cam.updateProjectionMatrix();
      hh = Math.tan((cam.fov * Math.PI) / 360) * cam.position.z;
      hw = hh * cam.aspect;
      layout = cam.aspect < 0.95 ? tall : wide;
    };
    const ro = new ResizeObserver(size);
    ro.observe(stageEl);
    observers.push(ro);
    size();

    const toPtr = (e) => {
      const r = canvas.getBoundingClientRect();
      ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    };
    on(stageEl, "pointermove", toPtr);
    on(stageEl, "pointerleave", () => ptr.set(9, 9));
    on(stageEl, "pointerdown", (e) => {
      if (e.target.closest("a,button")) return;
      toPtr(e);
      ray.setFromCamera(ptr, cam);
      const h = ray.intersectObjects(pieces.map((p) => p.face))[0];
      if (h) {
        pieces[h.object.userData.i].spin += Math.PI * 2;
        bowl(396, 0.1);
      }
    });

    let born;
    teardown3d = () => {
      scene.traverse((o) => {
        o.geometry?.dispose();
        [o.material].flat().forEach((m) => {
          if (!m) return;
          m.map?.dispose();
          m.uniforms?.map.value?.dispose();
          m.dispose();
        });
      });
      R.dispose();
    };

    render3d = (t, p) => {
      const s = p * 2;
      const k = Math.min(1, Math.floor(s));
      const f = ease(clamp((s - k - 0.08) / 0.84));
      born ??= t;
      ray.setFromCamera(ptr, cam);
      const hit = ray.intersectObjects(pieces.map((q) => q.face))[0];
      const h = hit ? hit.object.userData.i : -1;
      if (h !== hover) {
        hover = h;
        if (h >= 0) bowl([396, 417, 432, 528, 639][h % 5]);
        stageEl.style.cursor = h >= 0 ? "pointer" : "";
      }
      light.set(fine ? mouse.x * 1.3 : Math.sin(t * 0.5), fine ? mouse.y * 1.1 : 0.5);
      const unit = Math.min(hh, hw * (layout === tall ? 1.7 : 0.66));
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
          v[0] * hw * persp + mouse.x * v[2] * 0.12,
          v[1] * hh * persp + bob + mouse.y * v[2] * 0.08,
          depth,
        );
        const inT = calm ? 1 : ease(clamp((t - born - q.i * 0.12) / 1.6));
        const out = 1 - inT;
        q.grp.position.x *= 1 + out * 1.3;
        q.grp.position.y *= 1 + out * 1.3;
        q.grp.position.z -= out * 5;
        q.grp.scale.setScalar(v[3] * unit * (1 + q.hot * 0.14) * (0.3 + 0.7 * inT));
        q.body.rotation.set(
          -mouse.y * 0.22 + Math.sin(t * 0.4 + q.i) * 0.08,
          mouse.x * 0.32 +
            Math.sin(t * 0.33 + q.i * 2) * 0.22 +
            f * Math.PI * 2 * (q.i % 2 ? 1 : -1) * (calm ? 0 : 1) +
            q.spin +
            out * 5,
          0,
        );
        q.body.rotation.z = Math.sin(t * 0.25 + q.i) * 0.05;
        q.u.t.value = t;
        q.u.hot.value = q.hot;
      });
      // merkaba: viaja detrás de las piezas, al centro y luego arriba
      const tallNow = layout === tall;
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
      mer.rotation.set(0.18 - mouse.y * 0.3, (calm ? 0.6 : t * 0.18) + p * 6 + mouse.x * 0.5, 0);
      runes.position.copy(mer.position);
      runes.scale.copy(mer.scale);
      runes.rotation.set(0.42 - mouse.y * 0.18, 0, -0.16 + mouse.x * 0.12);
      spinRunes.rotation.y = calm ? 0 : -t * 0.12 - p * 3;
      motes.rotation.y = mouse.x * 0.06 + p * 0.5;
      motes.position.y = (t * (calm ? 0 : 0.08)) % 1 + p * 1.5;
      cam.position.x = mouse.x * 0.25;
      cam.position.y = mouse.y * 0.18;
      cam.lookAt(0, 0, 0);
      R.render(scene, cam);
    };
  } catch {
    document.body.classList.add("nogl");
  }

  /* ---------- bucle principal ---------- */
  const clock = new T.Clock();
  const countEl = $("#count");
  const hilo = $("#hilo");
  const pars = $$(".par");

  function loop() {
    const t = clock.getElapsedTime();
    // Acercamiento suave a la escena elegida: nunca salta de golpe.
    progress += (paso / 2 - progress) * (calm ? 1 : 0.045);
    scenes.forEach((s, i) => {
      const o = clamp(1.5 - Math.abs(progress * 2 - i) * 2.6);
      s.style.opacity = o;
      s.style.visibility = o > 0.02 ? "visible" : "hidden";
      s.style.translate = `0 ${(i - progress * 2) * 40}px`;
    });
    const act = Math.round(progress * 2);
    dots.forEach((d, i) => d.classList.toggle("on", i === act));
    if (countEl) countEl.textContent = "0" + (act + 1);
    if (hero.getBoundingClientRect().bottom > 0) render3d(t, progress);

    if (man) {
      const r = man.getBoundingClientRect();
      const lit = calm
        ? words.length
        : clamp((innerHeight * 0.88 - r.top) / (innerHeight * 0.55)) * words.length;
      words.forEach((w, i) => w.classList.toggle("lit", i < lit));
    }
    if (!calm)
      pars.forEach((el) => {
        const b = el.parentElement.getBoundingClientRect();
        if (b.bottom > 0 && b.top < innerHeight)
          el.style.transform = `translate3d(${mouse.x * -8}px,${
            (b.top + b.height / 2 - innerHeight / 2) * -0.07
          }px,0) scale(1.14)`;
      });

    if (g) {
      g.clearRect(0, 0, fx.width, fx.height);
      dust = dust.filter((d) => (d.l -= 0.018) > 0);
      dust.forEach((d) => {
        d.x += d.vx;
        d.y += d.vy;
        d.vy += 0.015;
        g.fillStyle = `rgba(184,136,62,${d.l})`;
        star(d.x, d.y, d.r * d.l);
      });
      waves = waves.filter((w) => (w.l -= 0.022) > 0);
      waves.forEach((w) =>
        [1, 0.6].forEach((k) => {
          g.strokeStyle = `rgba(197,155,95,${w.l * 0.8})`;
          g.lineWidth = 1.5 * w.l;
          g.beginPath();
          g.arc(w.x, w.y, (1 - w.l) * 130 * k, 0, Math.PI * 2);
          g.stroke();
        }),
      );
    }
    if (hilo)
      hilo.style.scale = `${clamp(
        scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight),
      )} 1`;
    raf = requestAnimationFrame(loop);
  }
  loop();

  return function destroy() {
    cancelAnimationFrame(raf);
    clearInterval(reloj);
    ctl.abort();
    observers.forEach((o) => o.disconnect());
    teardown3d();
    ac?.close();
  };
}
