(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function initParticleFooter() {
    const sec = document.getElementById('pf-dune-hero') || document.getElementById('pf-dune-footer');
    const canvas = document.getElementById('pf-dune-canvas');
    if (!sec || !canvas) return;

    const headline = sec.querySelector('.pf-headline');
    const fades = sec.querySelectorAll('.pf-subcopy, .pf-cta-row, .pf-col, .pf-legal');
    const themeBtns = sec.querySelectorAll('[data-pf-theme]');
    const headerThemeSelect = document.getElementById('bg-theme-select');
    const glowRange = document.getElementById('pf-glow-range');
    const windRange = document.getElementById('pf-wind-range');
    const copyBtn = document.getElementById('pf-copy-email');
    const replayBtn = document.getElementById('replay-portal-btn');

    // Split headline words for GSAP stagger reveal
    if (headline && !headline.dataset.split) {
      headline.dataset.split = '1';
      [...headline.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              frag.appendChild(document.createTextNode(part));
            } else {
              const s = document.createElement('span');
              s.className = 'pf-word';
              s.textContent = part;
              frag.appendChild(s);
            }
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) {
          n.classList.add('pf-word');
        }
      });
    }

    const words = sec.querySelectorAll('.pf-word');
    const hasGsap = typeof window.gsap !== 'undefined';

    const state = {
      intro: reduceMotion ? 1 : 0,
      glow: 1.0,
      wind: 1.0,
      ptrX: -9999,
      ptrY: -9999,
      ptrOn: 0,
      rippleT: -10,
      rippleX: 0,
      rippleY: 0,
      time: 0,
    };

    // GSAP Intro triggered when footer scrolls into view
    let introPlayed = reduceMotion;
    function playIntro() {
      if (introPlayed) return;
      introPlayed = true;
      if (!hasGsap) {
        state.intro = 1;
        return;
      }
      const tl = window.gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.to(state, { intro: 1, duration: 3.4, ease: 'power2.inOut' }, 0)
        .fromTo(
          words,
          { color: '#333333', y: 16, autoAlpha: 0 },
          { color: '#f2f2f2', y: 0, autoAlpha: 1, duration: 0.65, stagger: 0.08 },
          1.15
        )
        .fromTo(
          fades,
          { y: 14, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.7, stagger: 0.07 },
          1.35
        );
    }

    if (!reduceMotion && hasGsap) {
      window.gsap.set([words, fades], { autoAlpha: 0 });
    }

    const portalEl = document.getElementById('opening-portal');
    if (portalEl && portalEl.style.display !== 'none') {
      window.addEventListener('portfolio:entered', playIntro, { once: true });
    } else {
      new IntersectionObserver(
        (entries, obs) => {
          if (entries.some((e) => e.isIntersecting)) {
            playIntro();
            obs.disconnect();
          }
        },
        { threshold: 0.1 }
      ).observe(sec);
    }

    // Smooth pointer ripple & repulsion
    const qx = hasGsap ? window.gsap.quickTo(state, 'ptrX', { duration: 0.35, ease: 'power3.out' }) : (v) => { state.ptrX = v; };
    const qy = hasGsap ? window.gsap.quickTo(state, 'ptrY', { duration: 0.35, ease: 'power3.out' }) : (v) => { state.ptrY = v; };

    sec.addEventListener('pointermove', (e) => {
      const rect = sec.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (state.ptrOn < 0.05) {
        state.ptrX = x;
        state.ptrY = y;
      }
      qx(x);
      qy(y);
      if (hasGsap) {
        window.gsap.to(state, { ptrOn: 1, duration: 0.25, overwrite: 'auto' });
      } else {
        state.ptrOn = 1;
      }
    });

    sec.addEventListener('pointerdown', (e) => {
      const rect = sec.getBoundingClientRect();
      state.rippleX = e.clientX - rect.left;
      state.rippleY = e.clientY - rect.top;
      state.rippleT = state.time;
    });

    sec.addEventListener('pointerleave', () => {
      if (hasGsap) {
        window.gsap.to(state, { ptrOn: 0, duration: 0.7, ease: 'power2.out', overwrite: 'auto' });
      } else {
        state.ptrOn = 0;
      }
    });

    // Optional Theme Builder footer controls
    function syncThemeButtons(theme) {
      themeBtns.forEach((b) => b.classList.toggle('active', b.dataset.pfTheme === theme));
    }
    syncThemeButtons(document.documentElement.getAttribute('data-theme') || 'mono-dark');

    themeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const theme = btn.dataset.pfTheme;
        document.documentElement.setAttribute('data-theme', theme);
        if (headerThemeSelect) headerThemeSelect.value = theme;
        syncThemeButtons(theme);
      });
    });

    headerThemeSelect?.addEventListener('change', (e) => syncThemeButtons(e.target.value));
    glowRange?.addEventListener('input', (e) => { state.glow = parseFloat(e.target.value) || 1.0; });
    windRange?.addEventListener('input', (e) => { state.wind = parseFloat(e.target.value) || 1.0; });

    copyBtn?.addEventListener('click', async () => {
      const toast = document.getElementById('toast');
      try {
        await navigator.clipboard.writeText('jsrinitha05@gmail.com');
        if (toast) {
          toast.textContent = 'Copied jsrinitha05@gmail.com to clipboard!';
          toast.classList.add('show');
          setTimeout(() => toast.classList.remove('show'), 2500);
        }
      } catch {
        window.location.href = 'mailto:jsrinitha05@gmail.com';
      }
    });

    replayBtn?.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'instant' });
      window.location.reload();
    });

    // WebGL2 Particle Scene: Kite Flyer on a Glowing Dune
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) {
      sec.classList.add('pf-no-gl');
      return;
    }

    // Build ~42,000 points procedurally (type: 0 = flyer/string/kite, 1 = glowing dune, 2 = stars)
    const isSmall = window.innerWidth < 720;
    const N_DUNE = isSmall ? 18000 : 32000;
    const N_FIG = isSmall ? 3200 : 5200;
    const N_KITE = isSmall ? 2600 : 4200;
    const N_STAR = isSmall ? 200 : 380;
    const N = N_DUNE + N_FIG + N_KITE + N_STAR;

    // Attributes per point: aPos (u, v), aMeta (type + lum, seed)
    const posArr = new Float32Array(N * 2);
    const metaArr = new Float32Array(N * 2);
    let idx = 0;

    function pushPt(u, v, type, lum) {
      posArr[idx * 2] = u;
      posArr[idx * 2 + 1] = v;
      metaArr[idx * 2] = type + Math.min(0.999, Math.max(0.01, lum));
      metaArr[idx * 2 + 1] = Math.random();
      idx++;
    }

    // Dune crest height function in normalized [0..1] space
    const duneY = (u) => 0.62 - 0.11 * Math.exp(-Math.pow((u - 0.22) / 0.22, 2)) + 0.12 * u;

    // 1. Glowing sand dune
    for (let i = 0; i < N_DUNE; i++) {
      const u = Math.random();
      const crest = duneY(u);
      // Concentrate points near the glowing crest
      const depth = Math.pow(Math.random(), 2.1) * 0.42;
      const v = crest + depth;
      const lum = Math.max(0.08, 1.0 - depth * 2.5) * (0.55 + 0.45 * Math.random());
      pushPt(u, v, 1, lum);
    }

    // 2. Kite flyer standing on the dune crest (around u = 0.19)
    const figU = 0.19;
    const feetV = duneY(figU) + 0.005;
    for (let i = 0; i < N_FIG; i++) {
      const r = Math.random();
      let u = figU;
      let v = feetV;
      let lum = 0.75 + 0.24 * Math.random();
      if (r < 0.14) {
        // Head
        const ang = Math.random() * Math.PI * 2;
        const rad = Math.sqrt(Math.random()) * 0.011;
        u = figU + Math.cos(ang) * rad * 0.75;
        v = feetV - 0.105 + Math.sin(ang) * rad;
      } else if (r < 0.52) {
        // Torso / coat
        const t = Math.random();
        u = figU + (Math.random() - 0.5) * (0.014 + t * 0.012);
        v = feetV - 0.092 + t * 0.052;
      } else if (r < 0.78) {
        // Legs planted on dune
        const leg = Math.random() < 0.5 ? -1 : 1;
        const t = Math.random();
        u = figU + leg * (0.004 + t * 0.008) + (Math.random() - 0.5) * 0.005;
        v = feetV - 0.042 + t * 0.042;
      } else {
        // Raised arm reaching toward hand (0.215, feetV - 0.095)
        const t = Math.random();
        u = figU + 0.006 + t * 0.019 + (Math.random() - 0.5) * 0.004;
        v = feetV - 0.080 - t * 0.016 + (Math.random() - 0.5) * 0.004;
      }
      pushPt(u, v, 0, lum);
    }

    // 3. Kite string, diamond kite & flowing tail
    const handU = 0.215;
    const handV = feetV - 0.096;
    const kiteU = 0.54;
    const kiteV = 0.14;
    for (let i = 0; i < N_KITE; i++) {
      const r = Math.random();
      if (r < 0.42) {
        // Catenary string from hand to kite
        const t = Math.random();
        const sag = Math.sin(t * Math.PI) * 0.028;
        const u = handU + (kiteU - handU) * t + (Math.random() - 0.5) * 0.002;
        const v = handV + (kiteV - handV) * t + sag + (Math.random() - 0.5) * 0.002;
        pushPt(u, v, 0, 0.7 + 0.28 * Math.random());
      } else if (r < 0.78) {
        // Diamond kite body
        const a = (Math.random() - 0.5) * 2;
        const b = (Math.random() - 0.5) * (1 - Math.abs(a)) * 2;
        const u = kiteU + a * 0.026 - b * 0.014;
        const v = kiteV + a * 0.014 + b * 0.032;
        pushPt(u, v, 0, 0.85 + 0.14 * Math.random());
      } else {
        // Flowing tail
        const t = Math.random();
        const u = kiteU + 0.018 + t * 0.12 + (Math.random() - 0.5) * 0.004;
        const v = kiteV + 0.025 + Math.sin(t * 7.5) * 0.016 + t * 0.03;
        pushPt(u, v, 0, 0.65 + 0.3 * Math.random());
      }
    }

    // 4. Twinkling stars
    for (let i = 0; i < N_STAR; i++) {
      pushPt(Math.random(), Math.pow(Math.random(), 1.35) * 0.56, 2, 0.35 + 0.64 * Math.random());
    }

    const VS = `#version 300 es
      precision highp float;
      in vec2 aPos;
      in vec2 aMeta;
      uniform vec2 uRes;
      uniform float uTime;
      uniform float uIntro;
      uniform float uDpr;
      uniform float uGlow;
      uniform float uWind;
      uniform vec2 uPtr;
      uniform float uPtrOn;
      uniform vec2 uRipPos;
      uniform float uRipT;
      uniform float uTextTop;
      out float vAlpha;
      out float vSize;

      float hash(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      void main() {
        float type = floor(aMeta.x);
        float lum = fract(aMeta.x);
        float sd = aMeta.y;
        float t = uTime * uWind;

        vec2 p = aPos * uRes;
        float alpha = lum;
        float size = 1.1 + lum * 0.8;

        if (type < 0.5) {
          // Kite flyer, string & kite: sway in wind
          float f = clamp((aPos.x - 0.215) / 0.34, 0.0, 1.0);
          p += pow(f, 1.35) * vec2(sin(t * 0.8) * 9.0 + sin(t * 1.9) * 2.5, cos(t * 0.65) * 11.0);
          if (aPos.x > 0.55) {
            p.y += sin(aPos.x * 55.0 - t * 3.4) * 6.0;
          }
          alpha = (0.35 + 0.65 * lum) * (0.78 + 0.22 * sin(t * (1.5 + 2.5 * sd) + sd * 50.0));
          size = 1.15 + 0.6 * lum;
        } else if (type < 1.5) {
          // Glowing dune: sand grains drift sideways
          float ph = fract(t * (0.04 + 0.05 * sd) + sd * 13.7);
          p.x += (ph - 0.5) * uRes.x * 0.025;
          p.y += sin(p.x * 0.02 + t * 0.7 + sd * 6.28) * 1.8;
          alpha = (0.18 + 0.82 * lum * lum) * sin(3.14159 * ph) * uGlow;
          size = 1.0 + 0.9 * lum;
        } else {
          // Stars
          p.x = mod(p.x + t * (1.8 + 3.2 * sd), uRes.x);
          alpha = (0.16 + 0.55 * lum) * (0.5 + 0.5 * sin(t * (0.8 + 1.8 * sd) + sd * 40.0));
          size = 1.0 + lum * 0.85;
        }

        // GSAP intro: fly in from scattered noise
        float delay = sd * 0.38 + (type < 0.5 ? 0.18 : 0.0);
        float e = smoothstep(delay, delay + 0.52, uIntro * 1.18);
        e = e * e * (3.0 - 2.0 * e);
        vec2 from = vec2(hash(vec2(sd, 1.7)), hash(vec2(sd, 9.1))) * uRes * 1.2 - uRes * 0.1;
        vec2 bend = vec2(hash(vec2(sd, 3.3)) - 0.5, hash(vec2(sd, 5.5)) - 0.5) * 220.0 * sin(3.14159 * e);
        p = mix(from, p, e) + bend;

        // Pointer ripple & smooth radial push
        vec2 dPtr = p - uPtr;
        float rPtr = length(dPtr);
        float rad = max(75.0, min(160.0, uRes.x * 0.09));
        if (rPtr > 0.01 && uPtrOn > 0.01) {
          float wave = exp(-rPtr * rPtr / (rad * rad)) * uPtrOn;
          float rippleWave = sin(rPtr * 0.09 - uTime * 7.0) * 0.35 + 1.0;
          vec2 dir = normalize(dPtr + vec2(-dPtr.y, dPtr.x) * (sd - 0.5) * 0.6);
          p += dir * wave * rippleWave * 28.0 * e;
          alpha *= (1.0 + wave * 0.7);
        }

        // Click ripple ring
        float age = uTime - uRipT;
        if (age > 0.0 && age < 1.8) {
          float cr = length(p - uRipPos);
          float ringDist = abs(cr - age * 260.0);
          float boost = exp(-ringDist * ringDist / 900.0) * (1.0 - age / 1.8);
          if (cr > 0.01) p += normalize(p - uRipPos) * boost * 18.0;
          alpha += boost * 0.55;
        }

        // Keep lower text/columns readable
        alpha *= mix(1.0, 0.28, smoothstep(uTextTop - 90.0, uTextTop + 45.0, p.y));
        alpha *= mix(0.25, 1.0, e);

        vAlpha = alpha;
        vSize = size * uDpr;
        gl_PointSize = max(vSize, 1.0);
        gl_Position = vec4(p.x / uRes.x * 2.0 - 1.0, 1.0 - p.y / uRes.y * 2.0, 0.0, 1.0);
      }
    `;

    const FS = `#version 300 es
      precision highp float;
      in float vAlpha;
      in float vSize;
      out vec4 o;
      void main() {
        float r = length(gl_PointCoord - 0.5);
        float m = vSize < 2.0 ? 1.0 : smoothstep(0.5, 0.14, r);
        o = vec4(vec3(vAlpha * m), 1.0);
      }
    `;

    function compile(type, src) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
      return sh;
    }

    let prog;
    try {
      prog = gl.createProgram();
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, VS));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FS));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    } catch (err) {
      console.error('[ParticleFooter]', err);
      sec.classList.add('pf-no-gl');
      return;
    }

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);

    const posBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
    gl.bufferData(gl.ARRAY_BUFFER, posArr, gl.STATIC_DRAW);
    const locPos = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(locPos);
    gl.vertexAttribPointer(locPos, 2, gl.FLOAT, false, 0, 0);

    const metaBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, metaBuf);
    gl.bufferData(gl.ARRAY_BUFFER, metaArr, gl.STATIC_DRAW);
    const locMeta = gl.getAttribLocation(prog, 'aMeta');
    gl.enableVertexAttribArray(locMeta);
    gl.vertexAttribPointer(locMeta, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);

    const uRes = gl.getUniformLocation(prog, 'uRes');
    const uTime = gl.getUniformLocation(prog, 'uTime');
    const uIntro = gl.getUniformLocation(prog, 'uIntro');
    const uDpr = gl.getUniformLocation(prog, 'uDpr');
    const uGlow = gl.getUniformLocation(prog, 'uGlow');
    const uWind = gl.getUniformLocation(prog, 'uWind');
    const uPtr = gl.getUniformLocation(prog, 'uPtr');
    const uPtrOn = gl.getUniformLocation(prog, 'uPtrOn');
    const uRipPos = gl.getUniformLocation(prog, 'uRipPos');
    const uRipT = gl.getUniformLocation(prog, 'uRipT');
    const uTextTop = gl.getUniformLocation(prog, 'uTextTop');

    let w = 2;
    let h = 2;
    let dpr = 1;
    let textTop = 360;
    const colsEl = sec.querySelector('.pf-cols');

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const cw = Math.max(2, sec.clientWidth);
      const ch = Math.max(2, sec.clientHeight);
      w = cw;
      h = ch;
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
      if (colsEl) {
        textTop = colsEl.getBoundingClientRect().top - sec.getBoundingClientRect().top;
      }
    }
    resize();
    new ResizeObserver(resize).observe(sec);

    let visible = false;
    let rafId = 0;
    let lastTs = 0;

    function render(ts) {
      rafId = 0;
      if (!visible || document.hidden) {
        lastTs = 0;
        return;
      }
      const dt = lastTs ? Math.min((ts - lastTs) / 1000, 0.05) : 1 / 60;
      lastTs = ts;
      if (!reduceMotion) state.time += dt;

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(11 / 255, 11 / 255, 11 / 255, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);

      gl.useProgram(prog);
      gl.uniform2f(uRes, w, h);
      gl.uniform1f(uTime, state.time);
      gl.uniform1f(uIntro, state.intro);
      gl.uniform1f(uDpr, dpr);
      gl.uniform1f(uGlow, state.glow);
      gl.uniform1f(uWind, state.wind);
      gl.uniform2f(uPtr, state.ptrX, state.ptrY);
      gl.uniform1f(uPtrOn, state.ptrOn);
      gl.uniform2f(uRipPos, state.rippleX, state.rippleY);
      gl.uniform1f(uRipT, state.rippleT);
      gl.uniform1f(uTextTop, textTop);

      gl.bindVertexArray(vao);
      gl.drawArrays(gl.POINTS, 0, N);
      gl.bindVertexArray(null);
      gl.disable(gl.BLEND);

      if (!reduceMotion) rafId = requestAnimationFrame(render);
    }

    function kick() {
      if (!rafId && visible && !document.hidden) rafId = requestAnimationFrame(render);
    }

    new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) kick();
      },
      { rootMargin: '120px' }
    ).observe(sec);

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) kick();
    });

    sec.classList.add('pf-gl-on');
  }

  window.Portfolio = window.Portfolio || {};
  window.Portfolio.initParticleFooter = initParticleFooter;
})();
