(() => {
  'use strict';

  /* =========================================================
     126-FRAME SCROLL-DRIVEN EXPLAINABLE AI CORE ASSEMBLY
     Model: Multi-Layer XAI Vision Core (RetinoXAI / Data Science)
     Frames 001-032: Raw Tensor Ingestion & FundaQ-8 Gate
     Frames 033-064: Encoder / Deep Learning Attention Stack
     Frames 065-096: Grad-CAM Explainability & Thermal Focus
     Frames 097-126: Calibrated Decision Output & Digital Twin
     ========================================================= */

  const TOTAL_FRAMES = 126;

  const CHAPTERS = [
    {
      range: [1, 32],
      id: 'ch1',
      theme: 'cyan',
      num: '01 / INGESTION',
      title: 'Raw Input & FundaQ-8 Gate',
      desc: 'Filtering low-quality signals and retinal scans before they reach inference.',
    },
    {
      range: [33, 64],
      id: 'ch2',
      theme: 'violet',
      num: '02 / ENCODER',
      title: 'Deep Learning & Attention Stack',
      desc: 'Structured convolutional and multi-head attention layers lock into alignment.',
    },
    {
      range: [65, 96],
      id: 'ch3',
      theme: 'amber',
      num: '03 / EXPLAIN',
      title: 'Grad-CAM Lesion Focus',
      desc: 'Thermal attribution overlays highlight why each prediction fires.',
    },
    {
      range: [97, 126],
      id: 'ch4',
      theme: 'emerald',
      num: '04 / DECIDE',
      title: 'Decision-Ready Output Core',
      desc: 'Calibrated insights routed to Power BI dashboards and Simulink digital twins.',
    },
  ];

  function clamp01(v) {
    return Math.max(0, Math.min(1, v));
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - clamp01(t), 3);
  }

  function easeInOut(t) {
    t = clamp01(t);
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }

  function lerp(a, b, t) {
    return a + (b - a) * clamp01(t);
  }

  function pseudoRand(seed) {
    const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
    return x - Math.floor(x);
  }

  function initScrollAssembly() {
    const track = document.getElementById('assembly-track');
    const canvas = document.getElementById('core-canvas');
    if (!track || !canvas) return;

    const ctx = canvas.getContext('2d');
    const frameReadout = document.getElementById('frame-readout');
    const progressBar = document.getElementById('assembly-progress');
    const navChapter = document.getElementById('nav-chapter');
    const chapNum = document.getElementById('chap-num');
    const chapTitle = document.getElementById('chap-title');
    const chapDesc = document.getElementById('chap-desc');
    const scrubRange = document.getElementById('frame-scrubber');

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let w = 0;
    let h = 0;
    let currentFrame = reduceMotion ? TOTAL_FRAMES : 1;
    let targetFrame = currentFrame;
    let activeTheme = '';
    let isManualScrub = false;

    // Precompute deterministic tensor particles (raw scattered positions)
    const TOKENS = Array.from({ length: 96 }, (_, i) => ({
      sx: (pseudoRand(i + 1) - 0.5) * 1.9,
      sy: (pseudoRand(i + 101) - 0.5) * 1.7,
      sz: (pseudoRand(i + 201) - 0.5) * 1.2,
      layer: i % 5,
      angle: ((i % 16) / 16) * Math.PI * 2,
      ring: 0.35 + (Math.floor(i / 16) % 3) * 0.22,
      size: 1.8 + pseudoRand(i + 301) * 2.2,
    }));

    // 5 precision neural plates that assemble along the isometric vertical axis
    const LAYERS = [
      { yOff: -120, r: 96, label: 'OUTPUT', colorKey: 'c1', nodes: 8 },
      { yOff: -60, r: 122, label: 'GRAD-CAM', colorKey: 'c2', nodes: 12 },
      { yOff: 0, r: 144, label: 'ATTN CORE', colorKey: 'c1', nodes: 16 },
      { yOff: 60, r: 122, label: 'CONV STACK', colorKey: 'c2', nodes: 12 },
      { yOff: 120, r: 96, label: 'FUNDAQ-8', colorKey: 'c1', nodes: 8 },
    ];

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(320, rect.width);
      h = Math.max(320, rect.height);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function getThemeColors() {
      const s = getComputedStyle(document.documentElement);
      return {
        c1: (s.getPropertyValue('--accent') || '#22d3ee').trim(),
        c2: (s.getPropertyValue('--accent-2') || '#a78bfa').trim(),
        ink: (s.getPropertyValue('--ink') || '#f3f6ff').trim(),
        mute: (s.getPropertyValue('--muted') || '#8c96b8').trim(),
      };
    }

    function applyChapter(frameNum) {
      const ch = CHAPTERS.find((c) => frameNum >= c.range[0] && frameNum <= c.range[1]) || CHAPTERS[0];
      if (ch.theme !== activeTheme) {
        activeTheme = ch.theme;
        document.documentElement.setAttribute('data-scene-theme', ch.theme);
      }
      if (navChapter) navChapter.textContent = ch.num;
      if (chapNum) chapNum.textContent = ch.num;
      if (chapTitle) chapTitle.textContent = ch.title;
      if (chapDesc) chapDesc.textContent = ch.desc;
    }

    function updateScrollTarget() {
      if (reduceMotion || isManualScrub) return;
      const rect = track.getBoundingClientRect();
      const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
      const progressed = clamp01(-rect.top / maxScroll);
      targetFrame = 1 + progressed * (TOTAL_FRAMES - 1);
    }

    function drawIsoRing(cx, cy, rx, ry, rot, stroke, lineWidth, alpha = 1, dashed = false) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineWidth;
      if (dashed) ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    function drawFrame(frameFloat) {
      const frame = Math.max(1, Math.min(TOTAL_FRAMES, Math.round(frameFloat)));
      const p = (frameFloat - 1) / (TOTAL_FRAMES - 1); // 0..1 across 126 frames

      applyChapter(frame);

      if (frameReadout) {
        frameReadout.textContent = `FRAME ${String(frame).padStart(3, '0')} / ${TOTAL_FRAMES}`;
      }
      if (progressBar) {
        progressBar.style.width = `${(p * 100).toFixed(1)}%`;
      }
      if (scrubRange && !isManualScrub) {
        scrubRange.value = String(frame);
      }

      ctx.clearRect(0, 0, w, h);
      const { c1, c2, ink, mute } = getThemeColors();

      const scale = Math.min(w, h) / 680;
      const cx = w * (w > 900 ? 0.56 : 0.5);
      const cy = h * 0.51;

      // Assembly phase progress values
      const pTokens = easeOutCubic(p / 0.34);        // 001 -> 043
      const pPlates = easeInOut((p - 0.14) / 0.42);  // 018 -> 071
      const pHeat = easeInOut((p - 0.44) / 0.32);    // 056 -> 096
      const pHalo = easeOutCubic((p - 0.66) / 0.34); // 084 -> 126
      const yaw = p * Math.PI * 1.65;

      // Ambient central radial aura
      const aura = ctx.createRadialGradient(cx, cy, 10, cx, cy, 290 * scale);
      aura.addColorStop(0, c1 + (pHeat > 0.2 ? '36' : '22'));
      aura.addColorStop(0.45, c2 + '16');
      aura.addColorStop(1, 'transparent');
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, w, h);

      // Outer calibrated gyroscope rings (lock in during phase 3-4)
      if (pPlates > 0.1) {
        drawIsoRing(cx, cy, 225 * scale, 225 * scale * (0.28 + 0.12 * Math.sin(yaw)), yaw * 0.3, c1, 1.1, 0.22 * pPlates, true);
        drawIsoRing(cx, cy, 245 * scale, 245 * scale * (0.34 + 0.08 * Math.cos(yaw)), -yaw * 0.22, c2, 1.2, 0.26 * pHalo, false);
      }

      // Draw central vertical inference spine
      if (pPlates > 0.05) {
        const spLen = 155 * scale * pPlates;
        ctx.save();
        ctx.strokeStyle = c1;
        ctx.globalAlpha = 0.55 * pPlates;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy - spLen);
        ctx.lineTo(cx, cy + spLen);
        ctx.stroke();
        ctx.restore();
      }

      // Collect projected layer nodes for synaptic connections
      const layerPoints = [];

      // Draw 5 isometric neural plates bottom-to-top
      for (let li = LAYERS.length - 1; li >= 0; li--) {
        const layer = LAYERS[li];
        const stagger = clamp01((pPlates - li * 0.1) / 0.55);
        const e = easeOutCubic(stagger);
        const explodeY = (li - 2) * 95 * (1 - e);
        const ly = cy + (layer.yOff + explodeY) * scale;
        const rx = layer.r * scale * (0.65 + 0.35 * e);
        const ry = rx * 0.33;
        const col = layer.colorKey === 'c1' ? c1 : c2;

        // Translucent disc fill
        ctx.save();
        ctx.globalAlpha = 0.09 * e;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.ellipse(cx, ly, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Concentric disc rim
        drawIsoRing(cx, ly, rx, ry, 0, col, 1.6, 0.72 * e);
        drawIsoRing(cx, ly, rx * 0.62, ry * 0.62, 0, col, 0.9, 0.38 * e, true);

        // Compute nodes around plate
        const pts = [];
        for (let ni = 0; ni < layer.nodes; ni++) {
          const a = (ni / layer.nodes) * Math.PI * 2 + yaw * (li % 2 === 0 ? 0.55 : -0.45);
          const px = cx + Math.cos(a) * rx * 0.88;
          const py = ly + Math.sin(a) * ry * 0.88;
          pts.push({ x: px, y: py, z: Math.sin(a) });
        }
        layerPoints[li] = pts;

        // Draw plate nodes
        pts.forEach((pt, idx) => {
          ctx.save();
          ctx.globalAlpha = (0.4 + 0.55 * (pt.z * 0.5 + 0.5)) * e;
          ctx.fillStyle = idx % 3 === 0 ? ink : col;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, (2.2 + (pt.z > 0 ? 1.1 : 0)) * scale, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });

        // Subtle crisp callout label once assembled
        if (e > 0.72 && w > 540) {
          const lx = cx + rx + 22 * scale;
          ctx.save();
          ctx.globalAlpha = clamp01((e - 0.72) / 0.28) * 0.82;
          ctx.strokeStyle = col;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(cx + rx + 4 * scale, ly);
          ctx.lineTo(lx - 4 * scale, ly);
          ctx.stroke();

          ctx.fillStyle = mute;
          ctx.font = `600 ${Math.max(10, Math.round(10.5 * scale))}px "JetBrains Mono", monospace`;
          ctx.textBaseline = 'middle';
          ctx.fillText(layer.label, lx, ly);
          ctx.restore();
        }
      }

      // Draw inter-layer synaptic edges (neural connectivity)
      if (pPlates > 0.3) {
        const edgeAlpha = clamp01((pPlates - 0.3) / 0.5) * 0.28;
        ctx.save();
        ctx.lineWidth = 0.8;
        for (let li = 0; li < LAYERS.length - 1; li++) {
          const aPts = layerPoints[li];
          const bPts = layerPoints[li + 1];
          if (!aPts || !bPts) continue;
          ctx.strokeStyle = li % 2 === 0 ? c1 : c2;
          ctx.globalAlpha = edgeAlpha;
          for (let i = 0; i < aPts.length; i += 2) {
            const p1 = aPts[i];
            const p2 = bPts[(i + 1) % bPts.length];
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
        ctx.restore();
      }

      // Grad-CAM Thermal Focus Core (blooms in Frames 056-096)
      if (pHeat > 0.02) {
        const hr = (42 + 22 * Math.sin(p * Math.PI)) * scale * pHeat;
        const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, hr * 1.9);
        grad.addColorStop(0, `rgba(255, 255, 255, ${0.95 * pHeat})`);
        grad.addColorStop(0.28, `rgba(245, 158, 11, ${0.78 * pHeat})`);
        grad.addColorStop(0.58, `rgba(239, 68, 68, ${0.38 * pHeat})`);
        grad.addColorStop(1, 'transparent');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, hr * 1.9, 0, Math.PI * 2);
        ctx.fill();

        // Precision hexagonal aperture around the Explainability core
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(yaw * 0.4);
        ctx.strokeStyle = ink;
        ctx.globalAlpha = 0.65 * pHeat;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2;
          const x = Math.cos(a) * 34 * scale;
          const y = Math.sin(a) * 34 * scale;
          k === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      }

      // Raw Tensor Particles converging into the neural layers
      TOKENS.forEach((tk) => {
        const layer = LAYERS[tk.layer];
        const a = tk.angle + yaw * 0.6;
        const rx = layer.r * scale * tk.ring;
        const ry = rx * 0.34;
        const tx = cx + Math.cos(a) * rx;
        const ty = cy + layer.yOff * scale + Math.sin(a) * ry;
        const fx = cx + tk.sx * (w * 0.42);
        const fy = cy + tk.sy * (h * 0.42);
        const x = lerp(fx, tx, pTokens);
        const y = lerp(fy, ty, pTokens);

        ctx.save();
        ctx.globalAlpha = lerp(0.55, 0.85, pTokens);
        ctx.fillStyle = tk.layer % 2 === 0 ? c1 : c2;
        ctx.beginPath();
        ctx.arc(x, y, tk.size * scale * lerp(1.2, 0.75, pTokens), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Output telemetry ticks when frame > 96
      if (pHalo > 0.08) {
        const ticks = 48;
        ctx.save();
        ctx.translate(cx, cy);
        for (let i = 0; i < ticks; i++) {
          const a = (i / ticks) * Math.PI * 2 - yaw * 0.15;
          const len = (i % 4 === 0 ? 12 : 5) * scale;
          const r0 = 192 * scale;
          ctx.strokeStyle = i % 4 === 0 ? c1 : mute;
          ctx.globalAlpha = 0.55 * pHalo;
          ctx.lineWidth = i % 4 === 0 ? 1.5 : 1;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
          ctx.lineTo(Math.cos(a) * (r0 + len), Math.sin(a) * (r0 + len));
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    function loop() {
      currentFrame += (targetFrame - currentFrame) * (reduceMotion ? 1 : 0.14);
      drawFrame(currentFrame);
      requestAnimationFrame(loop);
    }

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('scroll', updateScrollTarget, { passive: true });
    updateScrollTarget();

    if (scrubRange) {
      scrubRange.addEventListener('pointerdown', () => { isManualScrub = true; });
      scrubRange.addEventListener('pointerup', () => { isManualScrub = false; });
      scrubRange.addEventListener('input', (e) => {
        isManualScrub = true;
        targetFrame = Number(e.target.value);
        currentFrame = targetFrame;
        drawFrame(currentFrame);
      });
      scrubRange.addEventListener('change', () => {
        setTimeout(() => { isManualScrub = false; }, 120);
      });
    }

    requestAnimationFrame(loop);
  }

  window.addEventListener('DOMContentLoaded', initScrollAssembly);
})();
