(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function initRingTunnelFooter() {
    const sec = document.getElementById('vantor-footer');
    const canvas = document.getElementById('vt-tunnel-canvas');
    if (!sec || !canvas) return;

    const headline = sec.querySelector('.vt-headline');
    const subcopy = sec.querySelector('.vt-subcopy');
    const ctaWrap = sec.querySelector('.vt-cta-row');
    const cols = sec.querySelectorAll('.vt-col');
    const legal = sec.querySelector('.vt-legal');
    const ctaBtns = sec.querySelectorAll('.vt-cta-btn');

    // Split headline into animated spans while preserving nested markup
    if (headline && !headline.dataset.split) {
      headline.dataset.split = '1';
      const nodes = [...headline.childNodes];
      nodes.forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              frag.appendChild(document.createTextNode(part));
            } else {
              const span = document.createElement('span');
              span.className = 'vt-word';
              span.textContent = part;
              frag.appendChild(span);
            }
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) {
          n.classList.add('vt-word');
        }
      });
    }

    const words = sec.querySelectorAll('.vt-word');

    // Shared animation state
    const state = {
      intro: reduceMotion ? 1 : 0,
      tiltX: 0,
      tiltY: 0,
      warp: 0,
      glow: 1.0,
      speed: 1.0,
      time: 0,
    };

    // GSAP Intro + Smooth Cursor Tilt + CTA Hover Warp
    const hasGsap = typeof window.gsap !== 'undefined';
    let introPlayed = reduceMotion;

    function playIntro() {
      if (introPlayed) return;
      introPlayed = true;
      if (!hasGsap) {
        state.intro = 1;
        return;
      }
      const tl = window.gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.to(state, { intro: 1, duration: 1.5, ease: 'power2.out' }, 0)
        .fromTo(
          words,
          { y: 26, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.75, stagger: 0.07 },
          0.12
        )
        .fromTo(
          [subcopy, ctaWrap],
          { y: 18, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.7, stagger: 0.1 },
          0.36
        )
        .fromTo(
          cols,
          { y: 16, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.65, stagger: 0.07 },
          0.48
        )
        .fromTo(
          legal,
          { y: 10, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.55 },
          0.68
        );
    }

    if (!reduceMotion && hasGsap) {
      window.gsap.set([words, subcopy, ctaWrap, cols, legal], { autoAlpha: 0 });
    }

    const introObs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          playIntro();
          introObs.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    introObs.observe(sec);

    // Cursor tilt
    const setTiltX = hasGsap
      ? window.gsap.quickTo(state, 'tiltX', { duration: 0.65, ease: 'power3.out' })
      : (v) => { state.tiltX = v; };
    const setTiltY = hasGsap
      ? window.gsap.quickTo(state, 'tiltY', { duration: 0.65, ease: 'power3.out' })
      : (v) => { state.tiltY = v; };

    sec.addEventListener('pointermove', (e) => {
      const rect = sec.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      setTiltX(Math.max(-1, Math.min(1, nx)));
      setTiltY(Math.max(-1, Math.min(1, ny)));
    });

    sec.addEventListener('pointerleave', () => {
      setTiltX(0);
      setTiltY(0);
    });

    // CTA Hover Warp
    function setWarp(target) {
      if (hasGsap) {
        window.gsap.to(state, {
          warp: target,
          duration: target > 0 ? 0.45 : 0.75,
          ease: target > 0 ? 'power2.out' : 'power3.out',
          overwrite: 'auto',
        });
      } else {
        state.warp = target;
      }
    }

    ctaBtns.forEach((btn) => {
      btn.addEventListener('pointerenter', () => setWarp(1));
      btn.addEventListener('pointerleave', () => setWarp(0));
      btn.addEventListener('focus', () => setWarp(1));
      btn.addEventListener('blur', () => setWarp(0));
    });

    // Optional Theme Builder controls in footer
    const themeBtns = sec.querySelectorAll('[data-vt-theme]');
    const glowSlider = document.getElementById('vt-glow-range');
    const speedSlider = document.getElementById('vt-speed-range');
    const headerThemeSelect = document.getElementById('bg-theme-select');

    function syncThemeButtons(theme) {
      themeBtns.forEach((b) => {
        b.classList.toggle('active', b.dataset.vtTheme === theme);
      });
    }

    syncThemeButtons(document.documentElement.getAttribute('data-theme') || 'mono-dark');

    themeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const theme = btn.dataset.vtTheme;
        document.documentElement.setAttribute('data-theme', theme);
        if (headerThemeSelect) headerThemeSelect.value = theme;
        syncThemeButtons(theme);
      });
    });

    headerThemeSelect?.addEventListener('change', (e) => {
      syncThemeButtons(e.target.value);
    });

    glowSlider?.addEventListener('input', (e) => {
      state.glow = parseFloat(e.target.value) || 1.0;
    });

    speedSlider?.addEventListener('input', (e) => {
      state.speed = parseFloat(e.target.value) || 1.0;
    });

    // Footer copy email button
    const footerCopyBtn = document.getElementById('vt-copy-email');
    footerCopyBtn?.addEventListener('click', async () => {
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

    // WebGL2 Ring Tunnel Renderer (with WebGL1 fallback)
    const gl =
      canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }) ||
      canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });

    if (!gl) {
      sec.classList.add('vt-no-gl');
      return;
    }

    const isGL2 = typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext;

    const vsSource = isGL2
      ? `#version 300 es
         in vec2 aPos;
         out vec2 vUv;
         void main() {
           vUv = aPos * 0.5 + 0.5;
           gl_Position = vec4(aPos, 0.0, 1.0);
         }`
      : `attribute vec2 aPos;
         varying vec2 vUv;
         void main() {
           vUv = aPos * 0.5 + 0.5;
           gl_Position = vec4(aPos, 0.0, 1.0);
         }`;

    const fsSource = isGL2
      ? `#version 300 es
         precision highp float;
         in vec2 vUv;
         out vec4 fragColor;
         uniform vec2 uRes;
         uniform float uTime;
         uniform float uIntro;
         uniform vec2 uTilt;
         uniform float uWarp;
         uniform float uGlow;

         float hash(float n) { return fract(sin(n) * 43758.5453123); }

         void main() {
           vec2 aspect = vec2(uRes.x / max(uRes.y, 1.0), 1.0);
           vec2 p = (vUv - 0.5) * aspect;

           // Cursor tilt shifts vanishing center & adds subtle perspective skew
           vec2 center = vec2(uTilt.x * 0.14, -uTilt.y * 0.10);
           p -= center;
           p.x += p.y * uTilt.x * 0.08;
           p.y -= p.x * uTilt.y * 0.06;

           // CTA hover warp pulls viewer into the tunnel
           float fov = 1.0 + uWarp * 0.35;
           p /= fov;

           float r = length(p);
           float a = atan(p.y, p.x);

           // Streaming rings along perspective depth
           float rings = 0.0;
           float halo = 0.0;
           const int COUNT = 18;
           for (int i = 0; i < COUNT; i++) {
             float fi = float(i);
             float z = fract(fi / float(COUNT) - uTime * (0.24 + uWarp * 0.28));
             float depth = mix(0.08, 2.2, z * z);
             float ringR = 0.24 / depth;

             // Subtle organic breathing on each ring
             float wobble = sin(a * 4.0 + uTime * 0.8 + fi * 0.9) * 0.0025 * (1.0 + uWarp);
             float d = abs(r - (ringR + wobble));

             float thickness = mix(0.0018, 0.0065, 1.0 - z) * (1.0 + uWarp * 0.45);
             float fade = smoothstep(0.0, 0.18, z) * smoothstep(1.0, 0.45, z);

             // Crisp bright ring core + soft monochrome halo
             float core = exp(-d / max(thickness, 0.0005)) * fade;
             float soft = exp(-d / max(thickness * 7.5, 0.004)) * fade * 0.32;

             // Subtle segmented tick marks on alternating rings
             float ticks = mix(0.75, 1.0, smoothstep(-0.2, 0.6, sin(a * 24.0 + fi * 1.7)));
             rings += core * ticks;
             halo += soft;
           }

           // Radial tunnel streaks during warp
           float streak = pow(max(0.0, sin(a * 36.0 + uTime * 1.2)), 10.0) * smoothstep(0.06, 0.45, r) * uWarp * 0.25;

           // Vignette & center calm
           float vig = smoothstep(1.25, 0.2, length((vUv - 0.5) * aspect));
           float intensity = (rings * 0.82 + halo * 0.95 + streak) * uIntro * uGlow * vig;

           // Pure monochrome dark ground (#070708) with silver-white luminous rings
           vec3 bg = vec3(0.027, 0.027, 0.031);
           vec3 ringCol = vec3(0.95, 0.96, 0.98);
           vec3 col = bg + ringCol * clamp(intensity, 0.0, 1.15);

           fragColor = vec4(col, 1.0);
         }`
      : `precision highp float;
         varying vec2 vUv;
         uniform vec2 uRes;
         uniform float uTime;
         uniform float uIntro;
         uniform vec2 uTilt;
         uniform float uWarp;
         uniform float uGlow;

         void main() {
           vec2 aspect = vec2(uRes.x / max(uRes.y, 1.0), 1.0);
           vec2 p = (vUv - 0.5) * aspect;
           vec2 center = vec2(uTilt.x * 0.14, -uTilt.y * 0.10);
           p -= center;
           float fov = 1.0 + uWarp * 0.35;
           p /= fov;

           float r = length(p);
           float a = atan(p.y, p.x);

           float rings = 0.0;
           float halo = 0.0;
           for (int i = 0; i < 16; i++) {
             float fi = float(i);
             float z = fract(fi / 16.0 - uTime * (0.24 + uWarp * 0.28));
             float depth = mix(0.08, 2.2, z * z);
             float ringR = 0.24 / depth;
             float d = abs(r - ringR);
             float thickness = mix(0.002, 0.0065, 1.0 - z);
             float fade = smoothstep(0.0, 0.18, z) * smoothstep(1.0, 0.45, z);
             rings += exp(-d / max(thickness, 0.0005)) * fade;
             halo += exp(-d / max(thickness * 7.0, 0.004)) * fade * 0.3;
           }

           float vig = smoothstep(1.25, 0.2, length((vUv - 0.5) * aspect));
           float intensity = (rings * 0.8 + halo * 0.9) * uIntro * uGlow * vig;
           vec3 bg = vec3(0.027, 0.027, 0.031);
           vec3 col = bg + vec3(0.95, 0.96, 0.98) * clamp(intensity, 0.0, 1.15);
           gl_FragColor = vec4(col, 1.0);
         }`;

    function compile(type, src) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        throw new Error(gl.getShaderInfoLog(sh) || 'Shader compile error');
      }
      return sh;
    }

    let prog;
    try {
      prog = gl.createProgram();
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, vsSource));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fsSource));
      gl.bindAttribLocation(prog, 0, 'aPos');
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        throw new Error(gl.getProgramInfoLog(prog) || 'Program link error');
      }
    } catch (err) {
      console.error('[RingTunnelFooter]', err);
      sec.classList.add('vt-no-gl');
      return;
    }

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, 'uRes');
    const uTime = gl.getUniformLocation(prog, 'uTime');
    const uIntro = gl.getUniformLocation(prog, 'uIntro');
    const uTilt = gl.getUniformLocation(prog, 'uTilt');
    const uWarp = gl.getUniformLocation(prog, 'uWarp');
    const uGlow = gl.getUniformLocation(prog, 'uGlow');

    let w = 2;
    let h = 2;
    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const cw = Math.max(2, Math.round(canvas.clientWidth * dpr));
      const ch = Math.max(2, Math.round(canvas.clientHeight * dpr));
      if (cw !== w || ch !== h) {
        w = canvas.width = cw;
        h = canvas.height = ch;
      }
    }
    resize();
    new ResizeObserver(resize).observe(canvas);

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
      if (!reduceMotion) {
        state.time += dt * state.speed * (1 + state.warp * 1.45);
      }

      gl.viewport(0, 0, w, h);
      gl.useProgram(prog);
      gl.uniform2f(uRes, w, h);
      gl.uniform1f(uTime, state.time);
      gl.uniform1f(uIntro, state.intro);
      gl.uniform2f(uTilt, state.tiltX, state.tiltY);
      gl.uniform1f(uWarp, state.warp);
      gl.uniform1f(uGlow, state.glow);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      if (!reduceMotion) {
        rafId = requestAnimationFrame(render);
      }
    }

    function kick() {
      if (!rafId && visible && !document.hidden) {
        rafId = requestAnimationFrame(render);
      }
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

    sec.classList.add('vt-gl-on');
  }

  window.Portfolio = window.Portfolio || {};
  window.Portfolio.initRingTunnelFooter = initRingTunnelFooter;
})();
