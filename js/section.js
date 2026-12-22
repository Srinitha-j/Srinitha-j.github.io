/* section.js - 04-particle-footer "Kite line".
   A kite flyer on a sand hill rebuilt from tens of thousands of points sampled from our own render (img/kite-hill.webp).
   Load: points fly in from scattered noise and assemble, then the headline words light up one by one.
   Idle: the figure shimmers, the string and kite sway in the wind (tail ripples), hill points stream sideways like blown sand,
   a few stars twinkle. On phones the string and kite are folded in around the hand so the whole scene fits.
   Cursor: a GSAP-smoothed pointer pushes points away (gaussian falloff); a GPU spring simulation lets them bounce back. */
const { Stage, reduce } = window.FX;

(async function particleFooter() {
  const sec = document.querySelector('#pf');
  const h2 = sec.querySelector('.say h2');
  const canvas = sec.querySelector('canvas');

  /* ---------- words (DOM part runs even without WebGL) ---------- */
  const wrapWords = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((t) => {
          if (!t) return;
          if (/^\s+$/.test(t)) { frag.append(t); return; }
          const s = document.createElement('span'); s.className = 'w'; s.textContent = t; frag.append(s);
        });
        n.replaceWith(frag);
      } else if (n.classList && n.classList.contains('hi')) n.classList.add('w');
    });
  };
  wrapWords(h2);
  const words = [...h2.querySelectorAll('.w')];
  const fades = sec.querySelectorAll('.say p, .cta, .cols > *, .legal');

  /* page speed: GSAP's ticker naps 2.6 s after the intro ends and after the last input, and wakes on any input
     (pointer, touch, key, wheel, focus), so nothing ticks on the main thread while the scene just idles.
     ScrollTrigger is not used here: if a host page loads it with no triggers, it is switched off. */
  let introDone = reduce, nap = 0;
  const napSoon = () => { clearTimeout(nap); nap = setTimeout(() => gsap.ticker.sleep(), 2600); };
  ['pointermove', 'pointerdown', 'touchstart', 'keydown', 'wheel', 'focusin'].forEach((ev) =>
    window.addEventListener(ev, () => { gsap.ticker.wake(); if (introDone) napSoon(); }, { passive: true, capture: true }));
  sec.addEventListener('pointerleave', () => { gsap.ticker.wake(); if (introDone) napSoon(); });
  const stOff = () => { if (window.ScrollTrigger && ScrollTrigger.getAll().length === 0) ScrollTrigger.disable(); };
  if (document.readyState === 'complete') stOff(); else window.addEventListener('load', stOff);
  if (reduce) napSoon();

  const intro = { p: reduce ? 1 : 0 };
  if (!reduce) {
    gsap.set(words, { color: '#2c2c2c' });
    const tl = gsap.timeline({ paused: true, delay: .15, onComplete: () => { introDone = true; napSoon(); } });
    tl.to(intro, { p: 1, duration: 4.2, ease: 'power1.inOut' }, 0)
      .from(fades, { autoAlpha: 0, y: 12, duration: 1, ease: 'expo.out', stagger: .06 }, 1.1);
    words.forEach((w, i) => {
      const hi = w.classList.contains('hi');
      const at = 2.6 + i * .13;
      tl.to(w, { color: '#ffffff', duration: .4, ease: 'power2.out' }, at);
      if (!hi) tl.to(w, { color: '#8d8d8d', duration: 1.1, ease: 'power2.inOut' }, at + .55);
    });
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        gsap.ticker.wake();
        tl.play();
        io.disconnect();
      }
    }, { threshold: 0.15 });
    io.observe(sec);
  }

  /* page speed: long setup work is split into short tasks (same result, no visual change) */
  const yieldNow = () => (window.scheduler && scheduler.yield) ? scheduler.yield() : new Promise((r) => setTimeout(r, 0));

  /* page speed: where the browser supports it the WebGL drawing runs in a Web Worker (OffscreenCanvas) so the main thread
     stays free; same shaders, same uniforms, same frames. The main-thread Stage is the fallback (and the reduced-motion path). */
  const useWorker = !reduce && !!FX.WorkerHost && FX.WorkerHost.supported() && !/[?&]fx=main\b/.test(location.search);
  const S = useWorker ? new FX.WorkerHost(canvas, { dpr: 1.5 }) : new Stage(canvas, { dpr: 1.5 });
  if (!S.ok) return;

  /* ---------- sample the source render into points ---------- */
  const img = new Image(); img.decoding = 'async'; img.src = 'img/kite-hill.webp';
  await img.decode();
  const SW = 1400, SH = 700;
  const cv = document.createElement('canvas'); cv.width = SW; cv.height = SH;
  const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(img, 0, 0, SW, SH);
  const px = new Uint8ClampedArray(SW * SH * 4);
  for (let y0 = 0; y0 < SH; y0 += 140) { px.set(cx.getImageData(0, y0, SW, Math.min(140, SH - y0)).data, y0 * SW * 4); await yieldNow(); }

  // hill crest (image uv); anything bright above it is the subject: figure, string, kite + tail
  const CR = [[0, 610], [150, 575], [250, 545], [330, 532], [420, 535], [520, 550], [640, 580], [800, 615], [1000, 650],
    [1200, 690], [1400, 725], [1600, 760], [1774, 790]].map(([a, b]) => [a / 1774, b / 887]);
  const crest = (u) => { for (let i = 1; i < CR.length; i++) if (u <= CR[i][0]) {
    const t = (u - CR[i - 1][0]) / (CR[i][0] - CR[i - 1][0]); return CR[i - 1][1] + t * (CR[i][1] - CR[i - 1][1]); } return CR[CR.length - 1][1]; };
  const K = { hand: [.211, .489], anchor: [.774, .103], feet: .6, head: .475, kiteTop: .035, figX: .19 };
  const cdfF = new Float64Array(SW * SH), cdfD = new Float64Array(SW * SH);
  let tF = 0, tD = 0;
  const crestX = new Float64Array(SW);
  for (let x = 0; x < SW; x++) { const u = x / SW; crestX[x] = crest(u) - ((u > .165 && u < .225) ? .004 : .03); }
  for (let y = 0; y < SH; y++) {
    const v = y / SH, fade = 1 - smooth(.78, 1, v);
    for (let x = 0; x < SW; x++) {
      const i = y * SW + x, L = px[i * 4] / 255;
      const fig = L > .12 && v < crestX[x];
      if (fig) tF += Math.pow(L, 1.2); else tD += Math.pow(Math.max(L - .05, 0), 1.7) * fade;
      cdfF[i] = tF; cdfD[i] = tD;
    }
    if ((y & 15) === 15) await yieldNow();
  }
  function smooth(a, b, x) { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  const pick = (cdf, tot) => { const r = Math.random() * tot; let lo = 0, hi = cdf.length - 1;
    while (lo < hi) { const m = (lo + hi) >> 1; if (cdf[m] < r) lo = m + 1; else hi = m; } return lo; };

  const small = innerWidth < 720;
  const NF = small ? 5200 : 9500, ND = small ? 26000 : 54000, NS = small ? 220 : 420;
  const N = NF + ND + NS, side = Math.ceil(Math.sqrt(N));
  const data = new Float32Array(side * side * 4);
  let k = 0;
  const put = (u, v, type, lum) => { data[k++] = u; data[k++] = v; data[k++] = type + Math.min(lum, .999); data[k++] = Math.random(); };
  for (let n = 0; n < NF; n++) { if ((n & 4095) === 4095) await yieldNow(); const i = pick(cdfF, tF); put((i % SW + Math.random()) / SW, ((i / SW | 0) + Math.random()) / SH, 0, px[i * 4] / 255); }
  for (let n = 0; n < ND; n++) { if ((n & 4095) === 4095) await yieldNow(); const i = pick(cdfD, tD); put((i % SW + Math.random()) / SW, ((i / SW | 0) + Math.random()) / SH, 1, px[i * 4] / 255); }
  for (let n = 0; n < NS; n++) put(Math.random(), Math.pow(Math.random(), 1.3) * .62, 2, Math.random());
  for (let n = N; n < side * side; n++) put(-9, -9, 3, 0);

  /* ---------- shared GLSL: where a point rests (css px, y down) ---------- */
  const REST = `
uniform vec2 uRes, uOrigin, uHand, uAnchor, uAnchorN, uRot; uniform float uImgW, uDuneSX, uS, uKS, uHandU, uAnchorU;
vec2 rot2(vec2 v){ return vec2(uRot.x * v.x - uRot.y * v.y, uRot.y * v.x + uRot.x * v.y); }
vec2 restPos(vec4 d){
  float type = floor(d.z);
  if (type > 1.5) return d.xy * uRes;                                   // stars: section space
  vec2 uv = d.xy;
  if (type > .5) uv.x = .5 + (uv.x - .5) * uDuneSX;                     // hill stretched to always reach the edges
  vec2 p = uOrigin + uv * vec2(uImgW, uImgW * .5);
  if (type < .5 && uv.x > uHandU) {                                     // string + kite: re-aimed around the hand (identity on desktop)
    if (uv.x < uAnchorU) p = uHand + rot2(p - uHand) * uS;
    else p = uAnchorN + rot2(p - uAnchor) * uKS;
  }
  return p;
}`;

  /* spring simulation: state = (offset.xy, velocity.xy) in css px */
  const SIM_FS = REST + `
uniform sampler2D uData, uState; uniform vec2 uPtr; uniform float uDt, uRad, uForce;
void main(){
  ivec2 tc = ivec2(gl_FragCoord.xy);
  vec4 d = texelFetch(uData, tc, 0), s = texelFetch(uState, tc, 0);
  vec2 q = restPos(d) + s.xy - uPtr; float r = length(q);
  vec2 dir = r > .01 ? q / r : vec2(0., -1.);
  dir = normalize(dir + vec2(-dir.y, dir.x) * (d.w - .5) * .9);        // a little swirl so the scatter is not a clean ring
  float f = exp(-r * r / (uRad * uRad)) * uForce * (.55 + .9 * d.w);
  vec2 acc = dir * f - 36. * s.xy - 4.6 * s.zw;
  vec2 v = s.zw + acc * uDt;
  o = vec4(s.xy + v * uDt, v);
}`;

  /* point-sprite program (own draw call, gl.POINTS, no attributes: everything comes from texelFetch) */
  const VS = `#version 300 es
precision highp float;
uniform sampler2D uData, uState; uniform float uSide, uTime, uIntro, uDpr, uTextTop, uSim, uRad, uForce; uniform vec2 uPtr;
out float vA; out float vS;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y); }
${REST}
void main(){
  int side = int(uSide); ivec2 tc = ivec2(gl_VertexID % side, gl_VertexID / side);
  vec4 d = texelFetch(uData, tc, 0);
  float type = floor(d.z), lum = fract(d.z), sd = d.w, t = uTime;
  if (type > 2.5) { gl_Position = vec4(2., 2., 0., 1.); gl_PointSize = 0.; vA = 0.; return; }
  vec2 p = restPos(d);
  float a, size;
  float sc = clamp(uImgW / 1500., .55, 1.4);
  if (type < .5) {                                   // subject: shimmer; string + kite sway, tail ripples
    p += (vec2(noise(vec2(sd * 91., t * .9)), noise(vec2(sd * 57. + 4., t * .9))) - .5) * 1.6 * sc;
    float f = clamp((d.x - uHandU) / (uAnchorU - uHandU), 0., 1.);
    float kw = max(uKS, .45);
    p += pow(f, 1.4) * vec2(sin(t * .7) * 7. + sin(t * 1.9) * 2., cos(t * .55) * 10. + sin(t * 1.3) * 3.) * sc * kw;
    float tail = smoothstep(uAnchorU + .03, .99, d.x);
    p.y += tail * sin(d.x * 70. - t * 3.2) * 5. * sc * kw;
    a = (.28 + .72 * lum) * (.72 + .28 * sin(t * (1.6 + 3. * sd) + sd * 60.));
    size = 1.05 + .55 * lum;
  } else if (type < 1.5) {                           // dune: grains stream sideways and fade at both ends of their run
    float ph = fract(t * (.035 + .05 * sd) + sd * 13.7);
    p.x += (ph - .5) * uImgW * (.018 + .02 * fract(sd * 7.3));
    p.y += (noise(vec2(p.x * .02, t * .4 + sd)) - .5) * 2.2 * sc;
    a = (.16 + .8 * lum * lum) * sin(3.14159 * ph);
    size = .95 + .9 * lum;
  } else {                                           // stars
    p.x = mod(p.x + t * (2. + 4. * sd), uRes.x);
    a = (.15 + .55 * lum) * (.5 + .5 * sin(t * (.7 + 2. * sd) + sd * 40.));
    size = 1. + lum * .9;
  }
  // load: fly in from scattered noise
  float delay = sd * .38 + (type < .5 ? .22 : 0.) + (type > 1.5 ? .3 : 0.);
  float e = smoothstep(delay, delay + .5, uIntro); e = e * e * (3. - 2. * e);
  vec2 from = vec2(hash(vec2(sd, 1.7)), hash(vec2(sd, 9.1))) * uRes * vec2(1.3, 1.1) - uRes * vec2(.15, .05);
  vec2 bend = vec2(hash(vec2(sd, 3.3)) - .5, hash(vec2(sd, 5.5)) - .5) * 260. * sin(3.14159 * e);
  // cursor push: spring-simulated offset, or a stateless push when float targets are unavailable
  vec2 off;
  if (uSim > .5) off = texelFetch(uState, tc, 0).xy;
  else { vec2 q = p - uPtr; float r = length(q); off = r > .01 ? q / r * exp(-r * r / (uRad * uRad)) * uForce / 36. : vec2(0.); }
  p = mix(from, p, e) + bend + off * e;
  a *= mix(.35, 1., e) * (1. + min(length(off) * .03, 1.2));
  // keep the type area calm
  a *= mix(1., .22, smoothstep(uTextTop - 110., uTextTop + 40., p.y));
  vS = size * uDpr; vA = a;
  gl_PointSize = max(vS, 1.);
  gl_Position = vec4(p.x / uRes.x * 2. - 1., 1. - p.y / uRes.y * 2., 0., 1.);
}`;
  const FS = `#version 300 es
precision highp float;
in float vA; in float vS; out vec4 o;
void main(){
  float r = length(gl_PointCoord - .5);
  float m = vS < 2. ? 1. : smoothstep(.5, .15, r);
  o = vec4(vec3(vA * m), 1.);
}`;

  /* ---------- layout: kite flyer on the left, headline in the open sky on the right ---------- */
  const L = { W: 1, H: 1, imgW: 1, ox: 0, oy: 0, duneSX: 1, textTop: 1, hand: [0, 0], anchor: [0, 0], anchorN: [0, 0], rot: [1, 0], s: 1, ks: 1 };
  const colsEl = sec.querySelector('.cols'), sayEl = sec.querySelector('.say');
  function layout() {
    const r = sec.getBoundingClientRect(); const W = r.width, H = r.height;
    const mobile = W < 720;
    const sayTop = sayEl.getBoundingClientRect().top - r.top, colsTop = colsEl.getBoundingClientRect().top - r.top;
    let imgW, ox, feet;
    const top = Math.max(mobile ? 44 : 40, H * (mobile ? .055 : .045));
    if (mobile) {
      feet = sayTop - Math.max(56, H * .066);
      imgW = Math.min(W * 2.6, (feet - top - 40) / ((K.feet - K.head) * .5));
      ox = W * .3 - K.hand[0] * imgW;
    } else {
      feet = colsTop - Math.max(150, H * .21);
      imgW = Math.min(W * 1.02, (feet - top) / ((K.feet - K.kiteTop) * .5));
      ox = W / 2 - imgW * .5;
      if (imgW < W * .8) ox = W * .06 - K.figX * imgW + (W * .8 - imgW) * .1;
    }
    const oy = feet - K.feet * imgW * .5;
    const hand = [ox + K.hand[0] * imgW, oy + K.hand[1] * imgW * .5];
    const anchor = [ox + K.anchor[0] * imgW, oy + K.anchor[1] * imgW * .5];
    let anchorN = anchor;
    if (mobile) anchorN = [Math.min(W * .7, W - 120), top + 34];
    const ov = [anchor[0] - hand[0], anchor[1] - hand[1]], nv = [anchorN[0] - hand[0], anchorN[1] - hand[1]];
    const s = Math.hypot(...nv) / Math.hypot(...ov), th = Math.atan2(nv[1], nv[0]) - Math.atan2(ov[1], ov[0]);
    Object.assign(L, { W, H, imgW, ox, oy, hand, anchor, anchorN, s, rot: [Math.cos(th), Math.sin(th)], ks: mobile ? Math.min(1, s * 1.5) : 1,
      textTop: mobile ? sayTop - 6 : colsTop - 24, duneSX: Math.max(1, W * 1.04 / imgW) });
  }
  layout();
  S.onResize.push(layout);
  document.fonts && document.fonts.ready.then(() => { layout(); S.push && S.push(); });

  /* ---------- pointer: GSAP-smoothed position + strength ---------- */
  const ptr = { x: -999, y: -999, on: 0 };
  const qx = gsap.quickTo(ptr, 'x', { duration: .5, ease: 'power3' }), qy = gsap.quickTo(ptr, 'y', { duration: .5, ease: 'power3' });
  S.onPointer = (p) => {
    const x = p.x * L.W, y = (1 - p.y) * L.H;
    if (ptr.on < .01) { gsap.set(ptr, { x, y }); qx(x); qy(y); } else { qx(x); qy(y); }
    gsap.to(ptr, { on: 1, duration: .35, overwrite: 'auto' });
  };
  S.onLeave = () => gsap.to(ptr, { on: 0, duration: .8, ease: 'power2.out', overwrite: 'auto' });

  const state = () => ({ L, ptr: { x: ptr.x, y: ptr.y, on: ptr.on }, intro: intro.p });
  const init = { side, N, data, SIM_FS, VS, FS, handU: K.hand[0] + .003, anchorU: K.anchor[0] };
  if (useWorker) {
    S.start(particleScene, init, [data.buffer], state);
    gsap.ticker.add(() => S.push());
  } else {
    const scene = await particleScene(S.gl, S, (fs, vs) => S.programAsync(fs, vs), init);
    sec.classList.add('gl-on');
    S.start((t, dt) => scene.frame(t, dt, state()));
  }
})().catch((e) => { console.error(e); document.querySelector('#pf').classList.add('no-gl'); });

/* The drawing part of the scene, self-contained (no outer variables) so the same code runs in the worker (WorkerHost)
   or on the main thread (Stage). program() may be sync (worker) or async (main thread, parallel shader compile). */
async function particleScene(gl, S, program, init) {
  const { side, N, data, SIM_FS, VS, FS, handU, anchorU } = init;
  const dataTex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, dataTex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, side, side, 0, gl.RGBA, gl.FLOAT, data);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  const uData = { tex: dataTex };
  const sim = S.floatOK ? await program(SIM_FS) : null;
  const pp = sim ? S.pingpong(side, side) : null;
  const pts = await program(FS, VS);
  const vao = gl.createVertexArray();
  const locs = {};
  const setU = (name, v) => { let l = locs[name]; if (l === undefined) l = locs[name] = gl.getUniformLocation(pts, name);
    if (l === null) return; if (typeof v === 'number') gl.uniform1f(l, v); else gl.uniform2fv(l, v); };
  gl.clearColor(11 / 255, 11 / 255, 11 / 255, 1);
  return {
    frame(t, dt, st) {
      const L = st.L, ptr = st.ptr;
      const setGeo = (f) => { f('uHand', L.hand); f('uAnchor', L.anchor); f('uAnchorN', L.anchorN); f('uRot', L.rot);
        f('uS', L.s); f('uKS', L.ks); f('uHandU', handU); f('uAnchorU', anchorU); };
      const rad = Math.max(70, Math.min(150, L.W * .078));
      const force = 36 * rad * .5 * ptr.on;
      const P = [ptr.x, ptr.y];
      if (sim) {
        const U = { uData, uState: pp.read, uRes: [L.W, L.H], uOrigin: [L.ox, L.oy], uImgW: L.imgW, uDuneSX: L.duneSX,
          uPtr: P, uDt: Math.min(dt, 1 / 30), uRad: rad, uForce: force };
        setGeo((k, v) => { U[k] = v; });
        S.draw(sim, U, pp.write);
        pp.swap();
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, S.w, S.h);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(pts);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, dataTex); gl.uniform1i(gl.getUniformLocation(pts, 'uData'), 0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, sim ? pp.read.tex : dataTex); gl.uniform1i(gl.getUniformLocation(pts, 'uState'), 1);
      setU('uSide', side); setU('uTime', t); setU('uIntro', st.intro * 1.2); setU('uDpr', S.dpr); setU('uTextTop', L.textTop);
      setU('uSim', sim ? 1 : 0); setU('uRad', rad); setU('uForce', force); setU('uPtr', P);
      setU('uRes', [L.W, L.H]); setU('uOrigin', [L.ox, L.oy]); setU('uImgW', L.imgW); setU('uDuneSX', L.duneSX);
      setGeo(setU);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
      gl.bindVertexArray(vao);
      gl.drawArrays(gl.POINTS, 0, N);
      gl.bindVertexArray(null);
      gl.disable(gl.BLEND);
    },
  };
}
