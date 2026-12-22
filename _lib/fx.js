/* fx.js - tiny shared WebGL2 stage used by every effect in the library.
   One fullscreen triangle, helpers for programs, textures and ping-pong targets.
   Pauses when off screen or tab hidden; honours prefers-reduced-motion. */
(function () {
  const VS = `#version 300 es
in vec2 p; out vec2 vUv;
void main(){ vUv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;

  const COMMON = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 o;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y); }
float fbm(vec2 p){ float v = 0., a = .5; mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 5; i++){ v += a * noise(p); p = m * p; a *= .5; } return v; }
vec2 cover(vec2 uv, vec2 r, vec2 i){ float s = max(r.x / i.x, r.y / i.y); vec2 sz = i * s; return (uv * r - (r - sz) * .5) / sz; }
`;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  class Stage {
    constructor(canvas, { dpr = 1.5 } = {}) {
      this.c = canvas; this.dprMax = dpr; this.onResize = []; this.time = 0;
      this.section = canvas.closest('section');
      const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
      this.gl = gl; this.ok = !!gl;
      if (!gl) { this.section && this.section.classList.add('no-gl'); return; }
      this.floatOK = !!gl.getExtension('EXT_color_buffer_float');
      const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      this.pointer = { x: .5, y: .5, inside: false };
      const sec = this.section;
      sec.addEventListener('pointermove', (e) => {
        const r = canvas.getBoundingClientRect();
        this.pointer.x = (e.clientX - r.left) / r.width; this.pointer.y = 1 - (e.clientY - r.top) / r.height;
        this.pointer.inside = true; this.onPointer && this.onPointer(this.pointer, e);
      });
      sec.addEventListener('pointerleave', () => { this.pointer.inside = false; this.onLeave && this.onLeave(); });
      sec.addEventListener('pointerdown', (e) => { this.onDown && this.onDown(this.pointer, e); });
      this.resize();
      new ResizeObserver(() => this.resize()).observe(canvas);
      new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; if (this.visible) this._kick(); }, { rootMargin: '80px' }).observe(canvas);
      document.addEventListener('visibilitychange', () => { if (!document.hidden) this._kick(); });
    }
    resize() {
      const d = Math.min(window.devicePixelRatio || 1, this.dprMax);
      const w = Math.max(2, Math.round(this.c.clientWidth * d)), h = Math.max(2, Math.round(this.c.clientHeight * d));
      if (w === this.w && h === this.h) return;
      this.c.width = w; this.c.height = h; this.w = w; this.h = h; this.dpr = d;
      this.onResize.forEach((f) => f(w, h)); this._needsFrame = true; this._kick();
    }
    program(fs) {
      const gl = this.gl;
      const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x);
        if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
      const p = gl.createProgram();
      gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, COMMON + fs));
      gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      p._u = {}; return p;
    }
    /* page speed: link without blocking the main thread where KHR_parallel_shader_compile exists (same program, same result) */
    async programAsync(fs, vs) {
      const gl = this.gl, ext = gl.getExtension('KHR_parallel_shader_compile');
      const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; };
      const p = gl.createProgram(), a = sh(gl.VERTEX_SHADER, vs || VS), b = sh(gl.FRAGMENT_SHADER, vs ? fs : COMMON + fs);
      gl.attachShader(p, a); gl.attachShader(p, b);
      if (!vs) gl.bindAttribLocation(p, 0, 'p');
      gl.linkProgram(p);
      if (ext) while (!gl.getProgramParameter(p, ext.COMPLETION_STATUS_KHR)) await new Promise((r) => setTimeout(r, 16));
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getShaderInfoLog(a) || gl.getShaderInfoLog(b) || gl.getProgramInfoLog(p));
      p._u = {}; return p;
    }
    _upload(tex, src) {
      const gl = this.gl; gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    }
    texture(src) {
      const make = (el) => { const tex = this.gl.createTexture(); this._upload(tex, el);
        return { tex, w: el.naturalWidth || el.width, h: el.naturalHeight || el.height, el }; };
      if (typeof src !== 'string') return Promise.resolve(make(src));
      return new Promise((res, rej) => { const im = new Image(); im.decoding = 'async';
        im.onload = () => res(make(im)); im.onerror = rej; im.src = src; });
    }
    update(t) { this._upload(t.tex, t.el); t.w = t.el.width; t.h = t.el.height; }
    target(w, h) {
      const gl = this.gl, tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
      if (this.floatOK) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
      else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return { tex, fb, w, h, free() { gl.deleteTexture(tex); gl.deleteFramebuffer(fb); } };
    }
    pingpong(w, h) {
      const pp = { read: this.target(w, h), write: this.target(w, h), w, h,
        swap() { const t = this.read; this.read = this.write; this.write = t; },
        free() { this.read.free(); this.write.free(); } };
      return pp;
    }
    draw(p, U, target) {
      const gl = this.gl; gl.useProgram(p);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.fb : null);
      gl.viewport(0, 0, target ? target.w : this.w, target ? target.h : this.h);
      let unit = 0;
      for (const k in U) {
        let loc = p._u[k]; if (loc === undefined) loc = p._u[k] = gl.getUniformLocation(p, k);
        if (loc === null) continue; const v = U[k];
        if (typeof v === 'number') gl.uniform1f(loc, v);
        else if (v && v.tex) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, v.tex); gl.uniform1i(loc, unit++); }
        else if (v.length === 2) gl.uniform2fv(loc, v);
        else if (v.length === 3) gl.uniform3fv(loc, v);
        else if (v.length === 4) gl.uniform4fv(loc, v);
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    start(frame) { this.frame = frame; this._needsFrame = true; this._kick(); }
    _kick() {
      if (this._raf || !this.frame || !this.ok) return;
      const loop = (ts) => {
        this._raf = 0;
        if (!this.visible || document.hidden) { this._last = null; return; }
        const dt = this._last ? Math.min((ts - this._last) / 1000, 0.05) : 1 / 60; this._last = ts;
        if (!reduce) this.time += dt;
        this.frame(this.time, dt); this._needsFrame = false;
        if (!reduce) this._raf = requestAnimationFrame(loop);
      };
      this._raf = requestAnimationFrame(loop);
    }
  }

  /* WorkerHost (page speed): the same pointer / resize / visibility wiring as Stage, but the WebGL drawing runs in a
     Web Worker on an OffscreenCanvas, so the main thread stays free. The worker gets the section's own shaders and
     per-frame code; the main thread only posts changed values (intro progress, pointer, layout). Stage stays the fallback. */
  function workerMain() {
    let gl, canvas, ready = false, visible = false, rafId = 0, last = null, time = 0, st = null, scene = null, VSF = '', COM = '';
    const raf = self.requestAnimationFrame ? (f) => self.requestAnimationFrame(f) : (f) => setTimeout(() => f(performance.now()), 16);
    const sh = (t, src) => { const x = gl.createShader(t); gl.shaderSource(x, src); gl.compileShader(x);
      if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
    const program = (fs, vs) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs || VSF));
      gl.attachShader(p, sh(gl.FRAGMENT_SHADER, vs ? fs : COM + fs)); if (!vs) gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); p._u = {}; return p; };
    const S = {
      w: 2, h: 2, dpr: 1, floatOK: false,
      target(w, h) {
        const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
        if (this.floatOK) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
        else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        return { tex, fb, w, h };
      },
      pingpong(w, h) { return { read: this.target(w, h), write: this.target(w, h), w, h, swap() { const t = this.read; this.read = this.write; this.write = t; } }; },
      draw(p, U, target) {
        gl.useProgram(p); gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.fb : null);
        gl.viewport(0, 0, target ? target.w : this.w, target ? target.h : this.h);
        let unit = 0;
        for (const k in U) {
          let loc = p._u[k]; if (loc === undefined) loc = p._u[k] = gl.getUniformLocation(p, k);
          if (loc === null) continue; const v = U[k];
          if (typeof v === 'number') gl.uniform1f(loc, v);
          else if (v && v.tex) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, v.tex); gl.uniform1i(loc, unit++); }
          else if (v.length === 2) gl.uniform2fv(loc, v); else if (v.length === 3) gl.uniform3fv(loc, v); else if (v.length === 4) gl.uniform4fv(loc, v);
        }
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
    };
    const loop = (ts) => {
      rafId = 0;
      if (!visible) { last = null; return; }
      const dt = last ? Math.min((ts - last) / 1000, 0.05) : 1 / 60; last = ts; time += dt;
      if (st) scene.frame(time, dt, st);
      rafId = raf(loop);
    };
    const kick = () => { if (!rafId && ready) rafId = raf(loop); };
    self.onmessage = async (e) => {
      const m = e.data;
      try {
        if (m.t === 'init') {
          canvas = m.canvas; VSF = m.VS; COM = m.COMMON;
          gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
          if (!gl) { self.postMessage({ t: 'nogl' }); return; }
          S.floatOK = !!gl.getExtension('EXT_color_buffer_float');
          const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
          gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
          gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
          scene = await (0, eval)('(' + m.scene + ')')(gl, S, program, m.init);
          ready = true; self.postMessage({ t: 'ready' }); kick();
        } else if (m.t === 'size') { S.w = canvas.width = m.w; S.h = canvas.height = m.h; S.dpr = m.dpr; kick(); }
        else if (m.t === 's') { st = m.s; kick(); }
        else if (m.t === 'vis') { visible = m.v; if (visible) kick(); }
      } catch (err) { self.postMessage({ t: 'error', msg: String((err && err.message) || err) }); }
    };
  }

  class WorkerHost {
    static supported() { return typeof Worker !== 'undefined' && typeof OffscreenCanvas !== 'undefined' && typeof Blob !== 'undefined' && 'transferControlToOffscreen' in HTMLCanvasElement.prototype; }
    constructor(canvas, { dpr = 1.5 } = {}) {
      this.c = canvas; this.dprMax = dpr; this.onResize = []; this.section = canvas.closest('section'); this.ok = true;
      this.pointer = { x: .5, y: .5, inside: false };
      const sec = this.section;
      sec.addEventListener('pointermove', (e) => {
        const r = canvas.getBoundingClientRect();
        this.pointer.x = (e.clientX - r.left) / r.width; this.pointer.y = 1 - (e.clientY - r.top) / r.height;
        this.pointer.inside = true; this.onPointer && this.onPointer(this.pointer, e);
      });
      sec.addEventListener('pointerleave', () => { this.pointer.inside = false; this.onLeave && this.onLeave(); });
      sec.addEventListener('pointerdown', (e) => { this.onDown && this.onDown(this.pointer, e); });
      const d = Math.min(window.devicePixelRatio || 1, this.dprMax);
      this.w = Math.max(2, Math.round(canvas.clientWidth * d)); this.h = Math.max(2, Math.round(canvas.clientHeight * d)); this.dpr = d;
    }
    /* scene: a self-contained function (gl, S, program, init) => ({ frame(t, dt, state) }) that runs inside the worker */
    start(scene, init, transfer, getState) {
      const off = this.c.transferControlToOffscreen();
      const url = URL.createObjectURL(new Blob(['(' + workerMain.toString() + ')();'], { type: 'text/javascript' }));
      const w = this.w8 = new Worker(url);
      const fail = (msg) => { console.error('[fx worker]', msg); this.section.classList.remove('gl-on'); this.section.classList.add('no-gl'); };
      w.onmessage = (e) => { const m = e.data; if (m.t === 'ready') { this.section.classList.add('gl-on'); URL.revokeObjectURL(url); } else if (m.t === 'nogl' || m.t === 'error') fail(m.msg || 'no webgl2'); };
      w.onerror = (e) => fail(e.message || 'worker error');
      w.postMessage({ t: 'init', canvas: off, VS, COMMON, scene: scene.toString(), init }, [off].concat(transfer || []));
      w.postMessage({ t: 'size', w: this.w, h: this.h, dpr: this.dpr });
      this.getState = getState; this.push();
      new ResizeObserver(() => this.resize()).observe(this.c);
      const vis = () => { const r = this.c.getBoundingClientRect(); return !document.hidden && r.bottom > -80 && r.top < innerHeight + 80; };
      new IntersectionObserver(([e]) => w.postMessage({ t: 'vis', v: e.isIntersecting && !document.hidden }), { rootMargin: '80px' }).observe(this.c);
      document.addEventListener('visibilitychange', () => w.postMessage({ t: 'vis', v: vis() }));
    }
    resize() {
      const d = Math.min(window.devicePixelRatio || 1, this.dprMax);
      const w = Math.max(2, Math.round(this.c.clientWidth * d)), h = Math.max(2, Math.round(this.c.clientHeight * d));
      if (w === this.w && h === this.h) return;
      this.w = w; this.h = h; this.dpr = d;
      this.w8 && this.w8.postMessage({ t: 'size', w, h, dpr: d });
      this.onResize.forEach((f) => f(w, h)); this.push();
    }
    push() { if (!this.w8 || !this.getState) return; const s = this.getState(), k = JSON.stringify(s); if (k !== this._k) { this._k = k; this.w8.postMessage({ t: 's', s }); } }
  }
  window.FX = { Stage, WorkerHost, reduce };
})();
