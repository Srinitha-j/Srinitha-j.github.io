(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function initOpeningPortal() {
    const portal = document.getElementById('opening-portal');
    const canvas = document.getElementById('portal-tunnel-canvas');
    if (!portal) return;

    const promptEl = portal.querySelector('.portal-prompt');
    const nameWrap = portal.querySelector('.portal-name-wrap');
    const nameEl = portal.querySelector('.portal-name');
    const roleEl = portal.querySelector('.portal-role');
    const seamEl = portal.querySelector('.portal-seam');
    const leftDoor = portal.querySelector('.portal-door-left');
    const rightDoor = portal.querySelector('.portal-door-right');
    const skipBtn = portal.querySelector('.portal-skip');

    if (reduceMotion) {
      portal.remove();
      document.body.classList.remove('portal-locked');
      window.dispatchEvent(new CustomEvent('portfolio:entered'));
      return;
    }

    document.body.classList.add('portal-locked');

    const hasGsap = typeof window.gsap !== 'undefined';
    const state = {
      intro: 0,
      tiltX: 0,
      tiltY: 0,
      warp: 0,
      spiralTwist: 1.0,
      time: 0,
      triggered: false,
      closed: false,
    };

    if (hasGsap) {
      window.gsap.to(state, { intro: 1, duration: 1.2, ease: 'power2.out' });
      window.gsap.fromTo(
        promptEl,
        { y: 14, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.7, delay: 0.25, ease: 'power3.out' }
      );
    } else {
      state.intro = 1;
    }

    // Cursor / pointer tilt
    const setTiltX = hasGsap
      ? window.gsap.quickTo(state, 'tiltX', { duration: 0.6, ease: 'power3.out' })
      : (v) => { state.tiltX = v; };
    const setTiltY = hasGsap
      ? window.gsap.quickTo(state, 'tiltY', { duration: 0.6, ease: 'power3.out' })
      : (v) => { state.tiltY = v; };

    portal.addEventListener('pointermove', (e) => {
      if (state.closed) return;
      const rect = portal.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      setTiltX(Math.max(-1, Math.min(1, nx)));
      setTiltY(Math.max(-1, Math.min(1, ny)));
    });

    function finishPortal() {
      if (state.closed) return;
      state.closed = true;
      document.body.classList.remove('portal-locked');
      portal.style.display = 'none';
      portal.setAttribute('aria-hidden', 'true');
      window.dispatchEvent(new CustomEvent('portfolio:entered'));
    }

    function triggerEnter(e) {
      if (e && e.target && e.target.closest('.portal-skip')) return;
      if (state.triggered || state.closed) return;
      state.triggered = true;
      portal.classList.add('is-entering');

      if (!hasGsap) {
        if (nameWrap) nameWrap.style.opacity = '1';
        setTimeout(() => {
          portal.classList.add('is-splitting');
          setTimeout(finishPortal, 700);
        }, 750);
        return;
      }

      const tl = window.gsap.timeline();

      // 1. Warp the spiral & fade out the touch prompt
      tl.to(state, { warp: 1.25, spiralTwist: 2.2, duration: 0.65, ease: 'power2.inOut' }, 0)
        .to(promptEl, { autoAlpha: 0, scale: 0.9, duration: 0.25, ease: 'power2.in' }, 0)

        // 2. Reveal SRINITHA J in the center
        .set(nameWrap, { autoAlpha: 1 }, 0.16)
        .fromTo(
          nameEl,
          { scale: 0.84, letterSpacing: '0.26em', autoAlpha: 0, filter: 'blur(8px)' },
          { scale: 1, letterSpacing: '0.08em', autoAlpha: 1, filter: 'blur(0px)', duration: 0.62, ease: 'power3.out' },
          0.18
        )
        .fromTo(
          roleEl,
          { y: 12, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.45, ease: 'power2.out' },
          0.38
        )

        // 3. Flash the vertical split seam right before breaking in two
        .fromTo(
          seamEl,
          { scaleY: 0, autoAlpha: 0 },
          { scaleY: 1, autoAlpha: 1, duration: 0.28, ease: 'power2.out' },
          0.92
        )

        // 4. Break into two halves and slide open into the portfolio
        .add(() => {
          portal.classList.add('is-splitting');
        }, 1.15)
        .to(nameWrap, { autoAlpha: 0, duration: 0.05 }, 1.15)
        .to(seamEl, { autoAlpha: 0, duration: 0.25 }, 1.18)
        .to(canvas, { autoAlpha: 0, duration: 0.35, ease: 'power2.out' }, 1.15)
        .to(leftDoor, { xPercent: -102, duration: 0.85, ease: 'power4.inOut' }, 1.16)
        .to(rightDoor, { xPercent: 102, duration: 0.85, ease: 'power4.inOut' }, 1.16)
        .add(finishPortal, 2.02);
    }

    portal.addEventListener('click', triggerEnter);
    portal.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        triggerEnter();
      }
    });

    skipBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      finishPortal();
    });

    // Optional Replay Intro button in footer
    const replayBtn = document.getElementById('replay-portal-btn');
    replayBtn?.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'instant' });
      window.location.reload();
    });

    // WebGL2 Glowing Spiral + Ring Tunnel
    if (!canvas) return;
    const gl =
      canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }) ||
      canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });

    if (!gl) {
      portal.classList.add('portal-no-gl');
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
         uniform float uTwist;

         void main() {
           vec2 aspect = vec2(uRes.x / max(uRes.y, 1.0), 1.0);
           vec2 p = (vUv - 0.5) * aspect;

           vec2 center = vec2(uTilt.x * 0.12, -uTilt.y * 0.09);
           p -= center;
           p /= (1.0 + uWarp * 0.35);

           float r = length(p);
           float a = atan(p.y, p.x);

           // Spiral arms + streaming perspective rings
           float rings = 0.0;
           float halo = 0.0;
           const int COUNT = 18;
           for (int i = 0; i < COUNT; i++) {
             float fi = float(i);
             // Spiral phase shifts angle slightly per ring
             float spiralShift = (a / 6.2831853) * 0.16 * uTwist;
             float z = fract(fi / float(COUNT) - uTime * (0.26 + uWarp * 0.32) + spiralShift);
             float depth = mix(0.08, 2.25, z * z);
             float ringR = 0.25 / depth;

             float d = abs(r - ringR);
             float thickness = mix(0.0018, 0.0068, 1.0 - z) * (1.0 + uWarp * 0.45);
             float fade = smoothstep(0.0, 0.18, z) * smoothstep(1.0, 0.42, z);

             float core = exp(-d / max(thickness, 0.0005)) * fade;
             float soft = exp(-d / max(thickness * 7.2, 0.004)) * fade * 0.34;
             float ticks = mix(0.76, 1.0, smoothstep(-0.2, 0.6, sin(a * 20.0 + fi * 1.5 - uTime * 1.4)));

             rings += core * ticks;
             halo += soft;
           }

           // Logarithmic spiral guide line
           float logSpiral = abs(sin(log(max(r, 0.002)) * 5.0 - a * 2.0 - uTime * 2.2));
           float spiralGlow = exp(-logSpiral * 7.0) * smoothstep(0.03, 0.55, r) * 0.26;

           float vig = smoothstep(1.28, 0.16, length((vUv - 0.5) * aspect));
           float intensity = (rings * 0.85 + halo + spiralGlow) * uIntro * vig;

           vec3 bg = vec3(0.027, 0.027, 0.031);
           vec3 col = bg + vec3(0.95, 0.96, 0.98) * clamp(intensity, 0.0, 1.2);
           fragColor = vec4(col, 1.0);
         }`
      : `precision highp float;
         varying vec2 vUv;
         uniform vec2 uRes;
         uniform float uTime;
         uniform float uIntro;
         uniform vec2 uTilt;
         uniform float uWarp;
         uniform float uTwist;

         void main() {
           vec2 aspect = vec2(uRes.x / max(uRes.y, 1.0), 1.0);
           vec2 p = (vUv - 0.5) * aspect;
           p -= vec2(uTilt.x * 0.12, -uTilt.y * 0.09);
           p /= (1.0 + uWarp * 0.35);

           float r = length(p);
           float a = atan(p.y, p.x);

           float rings = 0.0;
           float halo = 0.0;
           for (int i = 0; i < 16; i++) {
             float fi = float(i);
             float spiralShift = (a / 6.2831853) * 0.16 * uTwist;
             float z = fract(fi / 16.0 - uTime * (0.26 + uWarp * 0.32) + spiralShift);
             float depth = mix(0.08, 2.25, z * z);
             float ringR = 0.25 / depth;
             float d = abs(r - ringR);
             float thickness = mix(0.002, 0.0068, 1.0 - z);
             float fade = smoothstep(0.0, 0.18, z) * smoothstep(1.0, 0.42, z);
             rings += exp(-d / max(thickness, 0.0005)) * fade;
             halo += exp(-d / max(thickness * 7.0, 0.004)) * fade * 0.32;
           }

           float vig = smoothstep(1.28, 0.16, length((vUv - 0.5) * aspect));
           float intensity = (rings * 0.85 + halo) * uIntro * vig;
           vec3 bg = vec3(0.027, 0.027, 0.031);
           vec3 col = bg + vec3(0.95, 0.96, 0.98) * clamp(intensity, 0.0, 1.2);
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
      console.error('[OpeningPortal]', err);
      portal.classList.add('portal-no-gl');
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
    const uTwist = gl.getUniformLocation(prog, 'uTwist');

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

    let lastTs = 0;
    function render(ts) {
      if (state.closed) return;
      const dt = lastTs ? Math.min((ts - lastTs) / 1000, 0.05) : 1 / 60;
      lastTs = ts;
      if (!document.hidden) {
        state.time += dt * (1 + state.warp * 1.6);
        gl.viewport(0, 0, w, h);
        gl.useProgram(prog);
        gl.uniform2f(uRes, w, h);
        gl.uniform1f(uTime, state.time);
        gl.uniform1f(uIntro, state.intro);
        gl.uniform2f(uTilt, state.tiltX, state.tiltY);
        gl.uniform1f(uWarp, state.warp);
        gl.uniform1f(uTwist, state.spiralTwist);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      requestAnimationFrame(render);
    }

    requestAnimationFrame(render);
  }

  window.Portfolio = window.Portfolio || {};
  window.Portfolio.initOpeningPortal = initOpeningPortal;
})();
