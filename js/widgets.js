(() => {
  // Interactive Labs & Background Particle Constellation
  window.Portfolio = window.Portfolio || {};

  function initBackgroundConstellation() {
  return; // Clean monochrome background without floating dots
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w = 0;
  let h = 0;
  const mouse = { x: -9999, y: -9999 };

  const nodes = Array.from({ length: 48 }, () => ({
    x: Math.random(),
    y: Math.random(),
    vx: (Math.random() - 0.5) * 0.0004,
    vy: (Math.random() - 0.5) * 0.0004,
    r: 1.4 + Math.random() * 1.8,
  }));

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

    function themeColors() {
      const s = getComputedStyle(document.documentElement);
      return {
        c1: (s.getPropertyValue('--accent') || '#00f5d4').trim(),
        c2: (s.getPropertyValue('--accent-2') || '#ff3d8b').trim(),
      };
    }

    function frame() {
      ctx.clearRect(0, 0, w, h);
      const { c1, c2 } = themeColors();
      const pts = nodes.map((n) => {
        n.x = (n.x + n.vx + 1) % 1;
        n.y = (n.y + n.vy + 1) % 1;
        return { x: n.x * w, y: n.y * h, r: n.r };
      });

      for (let i = 0; i < pts.length; i++) {
        const a = pts[i];
        for (let j = i + 1; j < pts.length; j++) {
          const b = pts[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 135) {
            ctx.globalAlpha = (1 - dist / 135) * 0.18;
            ctx.strokeStyle = c1;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        const md = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        if (md < 160) {
          ctx.globalAlpha = (1 - md / 160) * 0.4;
          ctx.strokeStyle = c2;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }

        ctx.globalAlpha = 0.52;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      requestAnimationFrame(frame);
    }
  requestAnimationFrame(frame);
}

// LAB 1: RetinoXAI Grad-CAM & FundaQ-8 Quality Filter
function initRetinoLab() {
  const canvas = document.getElementById('retinax-canvas');
  const badge = document.getElementById('fundaq-badge');
  const coord = document.getElementById('gradcam-coord');
  const btn = document.getElementById('toggle-quality-btn');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let highQuality = true;
  let lens = { x: 225, y: 112, active: false };
  const lesions = [
    { x: 225, y: 105, r: 28, intensity: 0.92 },
    { x: 158, y: 145, r: 20, intensity: 0.72 },
    { x: 248, y: 142, r: 16, intensity: 0.65 },
  ];

  canvas.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    lens.x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    lens.y = ((e.clientY - rect.top) / rect.height) * canvas.height;
    lens.active = true;
    coord.textContent = `Lens (${Math.round(lens.x)}, ${Math.round(lens.y)})`;
  });

  canvas.addEventListener('pointerleave', () => {
    lens.active = false;
    coord.textContent = highQuality ? 'XAI Lens Active' : 'Inference Blocked';
  });

  btn?.addEventListener('click', () => {
    highQuality = !highQuality;
    if (highQuality) {
      badge.textContent = 'FundaQ-8: PASS (0.94)';
      badge.className = 'hud-ok';
      coord.textContent = 'XAI Lens Active';
    } else {
      badge.textContent = 'FundaQ-8: FILTERED (0.31)';
      badge.className = 'hud-warn';
      coord.textContent = 'Low-Quality Scan Rejected';
    }
  });

  function draw(now) {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Fundus background
    ctx.fillStyle = '#05070e';
    ctx.fillRect(0, 0, w, h);

    const cx = w / 2;
    const cy = h / 2;
    const R = 92;

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.clip();

    const grad = ctx.createRadialGradient(cx - 35, cy, 10, cx, cy, R);
    grad.addColorStop(0, highQuality ? '#b8421f' : '#583028');
    grad.addColorStop(0.6, highQuality ? '#6e1c14' : '#3b1c1a');
    grad.addColorStop(1, '#1d0708');
    ctx.fillStyle = grad;
    ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

    // Optic disc
    ctx.fillStyle = highQuality ? 'rgba(255, 224, 155, 0.85)' : 'rgba(255, 224, 155, 0.35)';
    ctx.beginPath();
    ctx.arc(cx - 42, cy + 4, 18, 0, Math.PI * 2);
    ctx.fill();

    // Retinal vessels
    ctx.strokeStyle = highQuality ? 'rgba(130, 14, 18, 0.85)' : 'rgba(130, 14, 18, 0.35)';
    ctx.lineWidth = highQuality ? 2.2 : 5;
    [
      [cx - 42, cy + 4, cx + 10, cy - 35, cx + 65, cy - 22],
      [cx - 42, cy + 4, cx + 8, cy + 38, cx + 68, cy + 28],
      [cx - 42, cy + 4, cx - 12, cy - 55, cx + 25, cy - 72],
      [cx - 42, cy + 4, cx - 10, cy + 56, cx + 30, cy + 68],
    ].forEach(([x0, y0, x1, y1, x2, y2]) => {
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(x1, y1, x2, y2);
      ctx.stroke();
    });

    // Grad-CAM thermal overlay inside lens or pulsing hotspot
    const lx = lens.active ? lens.x : cx + 32 + Math.sin(now * 0.0016) * 20;
    const ly = lens.active ? lens.y : cy - 8 + Math.cos(now * 0.0016) * 14;

    if (highQuality) {
      lesions.forEach((ls) => {
        const d = Math.hypot(lx - ls.x, ly - ls.y);
        const vis = Math.max(0.28, 1 - d / 110);
        const hg = ctx.createRadialGradient(ls.x, ls.y, 2, ls.x, ls.y, ls.r * 1.4);
        hg.addColorStop(0, `rgba(255, 45, 85, ${0.82 * vis})`);
        hg.addColorStop(0.5, `rgba(255, 183, 3, ${0.55 * vis})`);
        hg.addColorStop(1, 'rgba(0, 245, 212, 0)');
        ctx.fillStyle = hg;
        ctx.beginPath();
        ctx.arc(ls.x, ls.y, ls.r * 1.4, 0, Math.PI * 2);
        ctx.fill();
      });
    } else {
      // Simulated motion blur / haze
      ctx.fillStyle = 'rgba(200, 210, 225, 0.28)';
      ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
    }

    ctx.restore();

    // Lens reticle
    ctx.strokeStyle = highQuality ? '#00f5d4' : '#ff3d8b';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(lx, ly, 26, 0, Math.PI * 2);
    ctx.stroke();

    if (!highQuality) {
      ctx.fillStyle = 'rgba(255, 61, 139, 0.9)';
      ctx.font = '700 12px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('BLOCKED PRE-INFERENCE', cx, cy + 4);
    }

    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
}

// LAB 2: Industrial Energy Anomaly Telemetry
function initTelemetryLab() {
  const canvas = document.getElementById('telemetry-canvas');
  const errEl = document.getElementById('forecast-err');
  const statusEl = document.getElementById('anomaly-status');
  const btn = document.getElementById('inject-anomaly-btn');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const N = 46;
  const forecast = [];
  const actual = [];
  let t = 0;
  let spikeTimer = 0;

  for (let i = 0; i < N; i++) {
    const f = 55 + Math.sin(i * 0.28) * 18;
    forecast.push(f);
    actual.push(f + (Math.random() - 0.5) * 5);
  }

  btn?.addEventListener('click', () => {
    spikeTimer = 18;
  });

  setInterval(() => {
    t += 0.28;
    const f = 55 + Math.sin(t + N * 0.28) * 18 + Math.cos(t * 0.5) * 6;
    let a = f + (Math.random() - 0.5) * 5;
    if (spikeTimer > 0) {
      a += spikeTimer > 12 ? 36 : -26;
      spikeTimer--;
      errEl.textContent = '19.4%';
      statusEl.textContent = 'ANOMALY DETECTED';
      statusEl.className = 'hud-warn';
    } else {
      errEl.textContent = `${(1.2 + Math.random() * 1.4).toFixed(1)}%`;
      statusEl.textContent = 'NOMINAL';
      statusEl.className = 'hud-ok';
    }
    forecast.shift();
    forecast.push(f);
    actual.shift();
    actual.push(a);
  }, 180);

  function render() {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Subtle grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.lineWidth = 1;
    for (let y = 30; y < h; y += 36) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    const mapY = (v) => h - 18 - ((v - 10) / 100) * (h - 36);
    const stepX = w / (N - 1);

    // Forecast confidence band
    ctx.fillStyle = 'rgba(0, 245, 212, 0.08)';
    ctx.beginPath();
    forecast.forEach((v, i) => {
      const x = i * stepX;
      const y = mapY(v + 9);
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    for (let i = N - 1; i >= 0; i--) {
      ctx.lineTo(i * stepX, mapY(forecast[i] - 9));
    }
    ctx.closePath();
    ctx.fill();

    // Forecast dashed line
    ctx.save();
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = '#00f5d4';
    ctx.lineWidth = 2;
    ctx.beginPath();
    forecast.forEach((v, i) => {
      const x = i * stepX;
      const y = mapY(v);
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.restore();

    // Actual line + anomaly dots
    ctx.strokeStyle = '#ffb703';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    actual.forEach((v, i) => {
      const x = i * stepX;
      const y = mapY(v);
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.stroke();

    actual.forEach((v, i) => {
      if (Math.abs(v - forecast[i]) > 14) {
        ctx.fillStyle = '#ff3d8b';
        ctx.beginPath();
        ctx.arc(i * stepX, mapY(v), 5, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    requestAnimationFrame(render);
  }
  requestAnimationFrame(render);
}

// LAB 3: Curio Quest Mini 2D Platformer
function initCurioMiniGame(onCollect) {
  const canvas = document.getElementById('curio-canvas');
  const scoreEl = document.getElementById('curio-score');
  const msgEl = document.getElementById('curio-msg');
  const resetBtn = document.getElementById('reset-curio-btn');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const groundY = 166;
  let player = { x: 46, y: groundY, vy: 0, onGround: true };
  let worldX = 0;
  let collected = 0;

  const checkpoints = [
    { x: 160, y: 120, label: 'SQL', hit: false },
    { x: 290, y: 98, label: 'PY', hit: false },
    { x: 420, y: 118, label: 'XAI', hit: false },
    { x: 550, y: 94, label: 'MCP', hit: false },
  ];

  function reset() {
    player = { x: 46, y: groundY, vy: 0, onGround: true };
    worldX = 0;
    collected = 0;
    checkpoints.forEach((c) => (c.hit = false));
    scoreEl.textContent = '0 / 4';
    msgEl.textContent = 'Tap or press Space to jump!';
  }

  function jump() {
    if (player.onGround) {
      player.vy = -8.6;
      player.onGround = false;
    }
  }

  canvas.addEventListener('pointerdown', jump);
  canvas.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code === 'ArrowUp') {
      e.preventDefault();
      jump();
    }
  });
  resetBtn?.addEventListener('click', reset);

  function loop() {
    const w = canvas.width;
    const h = canvas.height;

    // Auto-scroll smoothly
    worldX = (worldX + 1.8) % 640;

    // Physics
    player.vy += 0.42;
    player.y += player.vy;
    if (player.y >= groundY) {
      player.y = groundY;
      player.vy = 0;
      player.onGround = true;
    }

    ctx.clearRect(0, 0, w, h);

    // Stars
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    for (let i = 0; i < 18; i++) {
      const sx = ((i * 73 - worldX * 0.4) % w + w) % w;
      const sy = 20 + (i * 37) % 100;
      ctx.fillRect(sx, sy, 2, 2);
    }

    // Platform ground
    ctx.fillStyle = '#131b36';
    ctx.fillRect(0, groundY, w, h - groundY);
    ctx.fillStyle = '#00f5d4';
    ctx.fillRect(0, groundY, w, 3);

    // Checkpoints
    checkpoints.forEach((cp) => {
      const sx = ((cp.x - worldX + 640) % 640) - 40;
      if (sx > -30 && sx < w + 30) {
        if (!cp.hit && Math.abs(sx - player.x) < 22 && Math.abs(cp.y - (player.y - 14)) < 26) {
          cp.hit = true;
          collected++;
          scoreEl.textContent = `${collected} / 4`;
          msgEl.textContent = collected === 4 ? 'Level Cleared! 🎉' : `Unlocked ${cp.label}!`;
          if (onCollect) onCollect();
        }

        ctx.save();
        ctx.fillStyle = cp.hit ? 'rgba(255, 255, 255, 0.16)' : '#ffb703';
        ctx.beginPath();
        ctx.arc(sx, cp.y, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = cp.hit ? '#888' : '#060811';
        ctx.font = '700 9px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(cp.label, sx, cp.y + 3);
        ctx.restore();
      }
    });

    // Player block hero
    ctx.save();
    ctx.fillStyle = '#ff3d8b';
    ctx.shadowColor = '#ff3d8b';
    ctx.shadowBlur = 12;
    ctx.fillRect(player.x - 11, player.y - 24, 22, 24);
    ctx.fillStyle = '#fff';
    ctx.fillRect(player.x + 2, player.y - 19, 4, 4);
    ctx.restore();

    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}

  window.Portfolio.Widgets = {
    initBackgroundConstellation,
    initRetinoLab,
    initTelemetryLab,
    initCurioMiniGame,
  };
})();
