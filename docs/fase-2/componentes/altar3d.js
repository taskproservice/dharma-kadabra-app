import * as T from 'three';

// Banner 3D. Recibe el <section> raíz y las imágenes. Devuelve destroy().
export function mountAltar(hero, A) {
  const q = s => hero.querySelector(s);
  const stageEl = q('.dk-stage'), canvas = q('canvas'), scenes = [...hero.querySelectorAll('.dk-escena')], dots = [...hero.querySelectorAll('.dk-puntos button')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, fine = matchMedia('(pointer: fine)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = t => t * t * (3 - 2 * t);
  const mouse = { x: 0, y: 0 }, ctl = new AbortController(), sonar = () => {};
  const on = (el, type, fn, o = {}) => el.addEventListener(type, fn, { ...o, signal: ctl.signal });
  const observers = [];
  on(window, 'pointermove', e => { mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = 1 - e.clientY / innerHeight * 2; }, { passive: true });

  // Si algún contenedor impide position:sticky, el banner se compacta a una pantalla
  // y las escenas avanzan solas. Así nunca quedan pantallas en blanco.
  const rompeSticky = () => { for (let n = hero.parentElement; n && n !== document.body && n !== document.documentElement; n = n.parentElement) { const s = getComputedStyle(n); if ([s.overflowX, s.overflowY].some(v => v === 'hidden' || v === 'auto' || v === 'scroll')) return true; }
    return ['hidden', 'auto'].includes(getComputedStyle(document.body).overflowY) && ['hidden', 'auto', 'scroll'].includes(getComputedStyle(document.documentElement).overflowY); };
  const compacto = rompeSticky(); hero.classList.toggle('compacto', compacto);
  let paso = 0, suave = 0, auto = !calm, progress = 0;
  const ir = i => { auto = false; paso = clamp(i, 0, 2); if (!compacto) scrollTo({ top: hero.getBoundingClientRect().top + scrollY + (hero.offsetHeight - stageEl.offsetHeight) * paso / 2, behavior: calm ? 'auto' : 'smooth' }); };
  dots.forEach((d, i) => on(d, 'click', () => ir(i)));
  on(q('[data-prev]'), 'click', () => ir(Math.round(progress * 2) - 1));
  on(q('[data-next]'), 'click', () => ir(Math.round(progress * 2) + 1));
  const reloj = setInterval(() => { if (compacto && auto) paso = (paso + 1) % 3; }, 6000);

  const R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  R.setPixelRatio(Math.min(devicePixelRatio, 2));
  on(canvas, 'webglcontextlost', () => document.body.classList.add('nogl'));
  on(canvas, 'webglcontextrestored', () => document.body.classList.remove('nogl'));
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, .1, 100);
  cam.position.z = 12;
  const light = new T.Vector2(.3, .5);
  const loader = new T.TextureLoader();

  const vs = `varying vec2 v; void main(){v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
  const fs = `uniform sampler2D map; uniform vec2 L, tx; uniform float t, hot, side, seed; varying vec2 v;
  float h(vec2 p){ vec4 c=texture2D(map,p); return dot(c.rgb,vec3(.33))*c.a; }
  void main(){
    vec4 c=texture2D(map,v); if(c.a<.04) discard;
    if(side>.5){ gl_FragColor=vec4(mix(vec3(.45,.32,.17),vec3(.78,.63,.40),v.y)+hot*.08, c.a); return; }
    vec3 n=normalize(vec3((h(v-vec2(tx.x,0.))-h(v+vec2(tx.x,0.)))*2.6,(h(v-vec2(0.,tx.y))-h(v+vec2(0.,tx.y)))*2.6,1.));
    vec3 l=normalize(vec3(L,.75));
    float d=dot(n,l); float s=pow(max(dot(n,normalize(l+vec3(0.,0.,1.))),0.),28.);
    float sweep=smoothstep(.09,0.,abs(v.x+v.y*.6-mod(t*.22+seed,3.2)+.4));
    vec3 col=c.rgb*(.5+.56*d) + vec3(1.,.9,.68)*(s*(.18+hot*.3)+sweep*.14+hot*.05);
    gl_FragColor=vec4(col,c.a);
  }`;

  const shadowTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 4, 64, 64, 64);
    gr.addColorStop(0, 'rgba(90,62,30,.34)'); gr.addColorStop(1, 'rgba(90,62,30,0)');
    x.fillStyle = gr; x.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c);
  })();

  // [x, y, z, size] in fractions of the visible half-width / half-height
  const wide = {
    flor:   [[.26, .02, .2, .58], [-.50, .02, 0, .52], [-.62, -.62, .5, .34]],
    yantra: [[.68, -.08, .7, .66], [.50, .02, 0, .52], [.62, -.60, .5, .36]],
    cuadro: [[.47, .58, -.4, .30], [-.20, .68, -.5, .24], [-.80, .30, -.5, .22]],
    ovalo:  [[.12, .55, -1.2, .30], [.22, .66, -.3, .25], [.82, .28, -.6, .25]],
    gota:   [[.44, -.62, .9, .28], [.60, -.68, .4, .22], [-.20, -.72, .8, .25]],
    rombo:  [[.90, .50, -.6, .26], [.80, -.48, -.2, .22], [.20, -.74, .8, .22]],
    aro:    [[.86, -.66, -.2, .27], [-.82, .46, -.4, .25], [-.42, .70, -1, .23]],
    moneda: [[.10, -.52, -.8, .25], [-.76, -.46, .3, .23], [.42, .70, -1, .22]]
  };
  const tall = {
    flor:   [[-.34, .50, .2, .30], [-.62, .16, 0, .24], [-.60, -.60, .5, .22]],
    yantra: [[.38, .34, .7, .35], [.62, .16, 0, .24], [.60, -.58, .5, .24]],
    cuadro: [[.62, .68, -.4, .16], [-.26, .56, -.5, .13], [-.72, .62, -.5, .12]],
    ovalo:  [[-.04, .76, -1, .17], [.34, .52, -.3, .14], [.74, .54, -.6, .13]],
    gota:   [[-.02, .16, .9, .16], [.34, -.08, .4, .12], [-.20, -.74, .8, .14]],
    rombo:  [[.80, .08, -.4, .14], [.72, -.12, -.2, .12], [.20, -.76, .8, .12]],
    aro:    [[-.76, .18, -.2, .16], [-.72, -.14, -.4, .13], [-.36, .72, -1, .13]],
    moneda: [[-.60, .74, -.8, .15], [-.34, -.08, .3, .12], [.38, .72, -1, .13]]
  };

  const pieces = Object.keys(wide).map((name, i) => {
    const grp = new T.Group(), body = new T.Group();
    const u = { map: { value: null }, L: { value: light }, tx: { value: new T.Vector2(.006, .006) }, t: { value: 0 }, hot: { value: 0 }, seed: { value: i * .41 } };
    const geo = new T.PlaneGeometry(1, 1);
    const mat = side => new T.ShaderMaterial({ uniforms: { ...u, side: { value: side } }, vertexShader: vs, fragmentShader: fs, transparent: true, side: T.DoubleSide });
    const sm = mat(1);
    for (let k = 12; k > 0; k--) { const m = new T.Mesh(geo, sm); m.position.z = -k * .006; m.renderOrder = 1; body.add(m); }
    const face = new T.Mesh(geo, mat(0)); body.add(face);
    const sh = new T.Mesh(geo, new T.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
    sh.position.set(.08, -.14, -.45); sh.scale.setScalar(1.5);
    grp.add(sh, body); scene.add(grp); grp.visible = false;
    loader.load(A[name], tex => {
      const w = tex.image.width, h = tex.image.height, m = Math.max(w, h);
      tex.anisotropy = 8; u.map.value = tex; u.tx.value.set(1.6 / w, 1.6 / h);
      body.scale.set(w / m, h / m, 1); grp.visible = true;
    });
    face.userData.i = i;
    return { name, grp, body, face, u, i, hot: 0, spin: 0 };
  });

  /* merkaba: two interlocked tetrahedra in gold */
  const mer = new T.Group();
  [1, -1].forEach(dir => {
    const geo = new T.TetrahedronGeometry(1);
    geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(1, 1, 1).normalize(), new T.Vector3(0, 1, 0)));
    if (dir < 0) geo.rotateX(Math.PI);
    const edges = new T.EdgesGeometry(geo), p = edges.attributes.position;
    for (let k = 0; k < p.count; k += 2) {
      const a = new T.Vector3().fromBufferAttribute(p, k), b = new T.Vector3().fromBufferAttribute(p, k + 1);
      const c = new T.Mesh(new T.CylinderGeometry(.009, .009, a.distanceTo(b), 6), new T.MeshBasicMaterial({ color: 0xC59B5F, transparent: true }));
      c.position.copy(a).add(b).multiplyScalar(.5); c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.sub(a).normalize()); mer.add(c);
    }
    mer.add(new T.Mesh(geo, new T.MeshBasicMaterial({ color: 0xD9B77E, transparent: true, opacity: .07, side: T.DoubleSide, depthWrite: false })));
  });
  scene.add(mer);

  /* ring of runes orbiting the merkaba */
  const runes = new T.Group(), spinRunes = new T.Group();
  [...'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ'].forEach((ch, i, all) => {
    const c = document.createElement('canvas'); c.width = c.height = 96;
    const x = c.getContext('2d'); x.fillStyle = '#7d5a24'; x.font = '64px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ch, 48, 52);
    const sp = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, opacity: .95 }));
    const a = i / all.length * Math.PI * 2;
    sp.position.set(Math.cos(a) * 1.55, 0, Math.sin(a) * 1.55); sp.scale.setScalar(.2); spinRunes.add(sp);
  });
  [1.42, 1.69].forEach(r => { const m = new T.Mesh(new T.TorusGeometry(r, .004, 6, 120), new T.MeshBasicMaterial({ color: 0xC59B5F, transparent: true, opacity: .55 })); m.rotation.x = Math.PI / 2; runes.add(m); });
  runes.add(spinRunes); scene.add(runes);

  /* floating motes */
  const N = 420, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) pos.set([(Math.random() - .5) * 18, (Math.random() - .5) * 10, (Math.random() - .5) * 7 - 1], i * 3);
  const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pos, 3));
  const motes = new T.Points(pg, new T.PointsMaterial({ color: 0xB88A45, size: .035, transparent: true, opacity: .55, depthWrite: false }));
  scene.add(motes);

  let W = 0, H = 0, hw = 1, hh = 1, layout = wide, hover = -1;
  const ray = new T.Raycaster(), ptr = new T.Vector2(9, 9);
  const size = () => {
    W = stageEl.clientWidth; H = stageEl.clientHeight; R.setSize(W, H, false);
    cam.aspect = W / H; cam.updateProjectionMatrix();
    hh = Math.tan(cam.fov * Math.PI / 360) * cam.position.z; hw = hh * cam.aspect;
    layout = cam.aspect < .95 ? tall : wide;
  };
  const ro = new ResizeObserver(size); ro.observe(stageEl); observers.push(ro); size();
  const toPtr = e => { const r = canvas.getBoundingClientRect(); ptr.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); };
  on(stageEl, 'pointermove', toPtr);
  on(stageEl, 'pointerleave', () => ptr.set(9, 9));
  on(stageEl, 'pointerdown', e => {
    if (e.target.closest('a,button')) return; toPtr(e); ray.setFromCamera(ptr, cam);
    const h = ray.intersectObjects(pieces.map(p => p.face))[0];
    if (h) { pieces[h.object.userData.i].spin += Math.PI * 2; sonar(396, .1); }
  });

  let born;
  const render3d = (t, p) => {
    const s = p * 2, k = Math.min(1, Math.floor(s)), f = ease(clamp((s - k - .08) / .84));
    born ??= t;
    ray.setFromCamera(ptr, cam);
    const hit = ray.intersectObjects(pieces.map(q => q.face))[0], h = hit ? hit.object.userData.i : -1;
    if (h !== hover) { hover = h; if (h >= 0) sonar([396, 417, 432, 528, 639][h % 5]); stageEl.style.cursor = h >= 0 ? 'pointer' : ''; }
    light.set(-.6 + (fine ? mouse.x * .8 : Math.sin(t * .5) * .4), .65 + (fine ? mouse.y * .5 : 0));
    const unit = Math.min(hh, hw * (layout === tall ? 1.7 : .66));
    pieces.forEach(q => {
      const a = layout[q.name][k], b = layout[q.name][k + 1], v = a.map((x, n) => x + (b[n] - x) * f);
      q.hot += ((q.i === hover ? 1 : 0) - q.hot) * .09;
      q.spin *= .94;
      const bob = calm ? 0 : Math.sin(t * .7 + q.i * 1.9) * .07, depth = v[2] + q.hot * .9;
      const persp = (cam.position.z - depth) / cam.position.z;
      q.grp.position.set(v[0] * hw * persp + mouse.x * v[2] * .12, v[1] * hh * persp + bob + mouse.y * v[2] * .08, depth);
      const inT = calm ? 1 : ease(clamp((t - born - q.i * .12) / 1.6)), out = 1 - inT;
      q.grp.position.x *= 1 + out * 1.3; q.grp.position.y *= 1 + out * 1.3; q.grp.position.z -= out * 5;
      q.grp.scale.setScalar(v[3] * unit * (1 + q.hot * .14) * (.3 + .7 * inT));
      q.body.rotation.set(-mouse.y * .22 + Math.sin(t * .4 + q.i) * .08,
        mouse.x * .32 + Math.sin(t * .33 + q.i * 2) * .22 + f * Math.PI * 2 * (q.i % 2 ? 1 : -1) * (calm ? 0 : 1) + q.spin + out * 5, 0);
      q.body.rotation.z = Math.sin(t * .25 + q.i) * .05;
      q.u.t.value = t; q.u.hot.value = q.hot;
    });
    // merkaba journeys: behind the pieces, to the centre, then up
    const tallNow = layout === tall;
    const mk = tallNow ? [[.55, .80, -2.5, .09], [0, .16, -.5, .26], [0, .52, -.5, .15]]
                       : [[.50, .06, -2.6, .50], [0, .02, -.5, .40], [0, .46, -.5, .23]];
    const m = mk[k].map((x, n) => x + (mk[k + 1][n] - x) * f);
    mer.position.set(m[0] * hw, m[1] * hh, m[2]); mer.scale.setScalar(m[3] * unit);
    mer.rotation.set(.18 - mouse.y * .3, (calm ? .6 : t * .18) + p * 6 + mouse.x * .5, 0);
    runes.position.copy(mer.position); runes.scale.copy(mer.scale);
    runes.rotation.set(.42 - mouse.y * .18, 0, -.16 + mouse.x * .12);
    spinRunes.rotation.y = calm ? 0 : -t * .12 - p * 3;
    motes.rotation.y = mouse.x * .06 + p * .5; motes.position.y = (t * (calm ? 0 : .08)) % 1 + p * 1.5;
    cam.position.x = mouse.x * .25; cam.position.y = mouse.y * .18; cam.lookAt(0, 0, 0);
    R.render(scene, cam);
  };

  const t0 = performance.now(); let raf, visible = true;
  const io = new IntersectionObserver(([e]) => visible = e.isIntersecting); io.observe(hero); observers.push(io);
  (function loop() {
    raf = requestAnimationFrame(loop); if (!visible) return;
    if (compacto) { suave += (paso / 2 - suave) * (calm ? 1 : .045); progress = suave; }
    else progress = clamp(-hero.getBoundingClientRect().top / Math.max(1, hero.offsetHeight - stageEl.offsetHeight));
    scenes.forEach((s, i) => { const o = clamp(1.5 - Math.abs(progress * 2 - i) * 2.6); s.style.opacity = o; s.style.visibility = o > .02 ? 'visible' : 'hidden'; });
    const act = Math.round(progress * 2); dots.forEach((d, i) => d.classList.toggle('on', i === act));
    q('[data-cuenta]').textContent = '0' + (act + 1);
    render3d((performance.now() - t0) / 1000, progress);
  })();

  return () => {
    cancelAnimationFrame(raf); clearInterval(reloj); ctl.abort(); observers.forEach(o => o.disconnect());
    scene.traverse(o => { o.geometry?.dispose(); [o.material].flat().forEach(m => { if (!m) return; m.map?.dispose(); m.uniforms?.map.value?.dispose(); m.dispose(); }); });
    R.dispose();
  };
}
