(() => {
  // Interactive Hero Showcase: 3D Neural Sphere, Skill Radar & AI Telemetry Console
  window.Portfolio = window.Portfolio || {};

  window.Portfolio.HeroShowcase = class HeroShowcase {
    constructor() {
      this.canvas = document.getElementById('hero-viz-canvas');
      this.ctx = this.canvas?.getContext('2d');
      this.modeSelect = document.getElementById('hero-viz-select');
      this.hudLabel = document.getElementById('hero-viz-label');
      this.terminalBox = document.getElementById('hero-terminal');
      this.card = document.getElementById('hero-viz-card');

      this.mode = 'neural-orb';
      this.pointer = { x: 0.5, y: 0.5, active: false };
      this.rot = { x: 0.2, y: 0 };

      // Fibonacci sphere points for 3D Neural Orb
      const N = 64;
      this.spherePts = Array.from({ length: N }, (_, i) => {
        const phi = Math.acos(1 - (2 * (i + 0.5)) / N);
        const theta = Math.PI * (1 + Math.sqrt(5)) * i;
        return {
          x: Math.cos(theta) * Math.sin(phi),
          y: Math.sin(theta) * Math.sin(phi),
          z: Math.cos(phi),
        };
      });

      this.radarAxes = [
        { label: 'Python & SQL', val: 0.94 },
        { label: 'Explainable AI', val: 0.92 },
        { label: 'Power BI & BI', val: 0.93 },
        { label: 'AI Agents / MCP', val: 0.89 },
        { label: 'MATLAB / Simulink', val: 0.88 },
        { label: 'React & Web', val: 0.86 },
      ];

      this.bindEvents();
      this.resize();
      window.addEventListener('resize', () => this.resize());
      requestAnimationFrame((t) => this.animate(t));
    }

    bindEvents() {
      const box = this.canvas?.parentElement;
      if (box) {
        box.addEventListener('pointermove', (e) => {
          const rect = box.getBoundingClientRect();
          this.pointer.x = (e.clientX - rect.left) / rect.width;
          this.pointer.y = (e.clientY - rect.top) / rect.height;
          this.pointer.active = true;
        });
        box.addEventListener('pointerleave', () => {
          this.pointer.active = false;
        });
      }

      this.modeSelect?.addEventListener('change', (e) => {
        this.applyMode(e.target.value);
      });
    }

    applyMode(mode) {
      this.mode = mode;
      if (this.terminalBox) {
        this.terminalBox.classList.toggle('hidden', mode !== 'terminal');
      }
      if (this.hudLabel) {
        if (mode === 'neural-orb') this.hudLabel.textContent = '3D NEURAL SPHERE · INTERACTIVE';
        else if (mode === 'skill-radar') this.hudLabel.textContent = 'CAPABILITY RADAR · DATA & AI';
        else this.hudLabel.textContent = 'LIVE TELEMETRY CONSOLE';
      }
    }

    resize() {
      if (!this.canvas || !this.canvas.parentElement) return;
      const rect = this.canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.max(300, Math.floor(rect.width * dpr));
      this.canvas.height = Math.max(300, Math.floor(rect.height * dpr));
      this.ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.w = rect.width;
      this.h = rect.height;
    }

    getColors() {
      const s = getComputedStyle(document.documentElement);
      return {
        c1: (s.getPropertyValue('--accent') || '#00f5d4').trim(),
        c2: (s.getPropertyValue('--accent-2') || '#ff3d8b').trim(),
        c3: (s.getPropertyValue('--accent-3') || '#ffb703').trim(),
      };
    }

    animate(now) {
      if (this.ctx && this.w && this.h) {
        if (this.mode === 'neural-orb') this.drawOrb(now);
        else if (this.mode === 'skill-radar') this.drawRadar(now);
        else this.ctx.clearRect(0, 0, this.w, this.h);
      }

      if (this.card) {
        const tx = this.pointer.active ? (0.5 - this.pointer.y) * 6 : 0;
        const ty = this.pointer.active ? (this.pointer.x - 0.5) * 6 : 0;
        this.card.style.transform = `perspective(1000px) rotateX(${tx.toFixed(2)}deg) rotateY(${ty.toFixed(2)}deg)`;
      }

      requestAnimationFrame((t) => this.animate(t));
    }

    drawOrb(now) {
      const ctx = this.ctx;
      const w = this.w;
      const h = this.h;
      ctx.clearRect(0, 0, w, h);

      const { c1, c2, c3 } = this.getColors();
      const cx = w / 2;
      const cy = h / 2;
      const radius = Math.min(w, h) * 0.34;

      // Subtle glow core
      const core = ctx.createRadialGradient(cx, cy, 8, cx, cy, radius * 1.25);
      core.addColorStop(0, c1 + '33');
      core.addColorStop(0.55, c2 + '18');
      core.addColorStop(1, 'transparent');
      ctx.fillStyle = core;
      ctx.fillRect(0, 0, w, h);

      const speedX = this.pointer.active ? (this.pointer.y - 0.5) * 0.04 : 0.004;
      const speedY = this.pointer.active ? (this.pointer.x - 0.5) * 0.05 : 0.008;
      this.rot.x += speedX;
      this.rot.y += speedY;

      const cosX = Math.cos(this.rot.x);
      const sinX = Math.sin(this.rot.x);
      const cosY = Math.cos(this.rot.y);
      const sinY = Math.sin(this.rot.y);

      const projected = this.spherePts.map((p, idx) => {
        const x1 = p.x * cosY - p.z * sinY;
        const z1 = p.z * cosY + p.x * sinY;
        const y2 = p.y * cosX - z1 * sinX;
        const z2 = z1 * cosX + p.y * sinX;
        const scale = 2.4 / (2.4 - z2);
        return {
          sx: cx + x1 * radius * scale,
          sy: cy + y2 * radius * scale,
          z: z2,
          scale,
          idx,
        };
      });

      // Synaptic connections
      for (let i = 0; i < projected.length; i++) {
        const a = projected[i];
        for (let j = i + 1; j < projected.length; j++) {
          const b = projected[j];
          const d = Math.hypot(a.sx - b.sx, a.sy - b.sy);
          if (d < radius * 0.52) {
            const alpha = (1 - d / (radius * 0.52)) * 0.32 * ((a.z + b.z + 2) / 4);
            ctx.globalAlpha = Math.max(0.04, alpha);
            ctx.strokeStyle = i % 2 === 0 ? c1 : c2;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(b.sx, b.sy);
            ctx.stroke();
          }
        }
      }

      // Orbiting nodes
      projected
        .slice()
        .sort((a, b) => a.z - b.z)
        .forEach((p) => {
          const pulse = 1 + Math.sin(now * 0.004 + p.idx) * 0.25;
          ctx.globalAlpha = Math.max(0.25, (p.z + 1.2) / 2.2);
          ctx.fillStyle = p.idx % 3 === 0 ? c2 : p.idx % 3 === 1 ? c1 : c3;
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, 2.3 * p.scale * pulse, 0, Math.PI * 2);
          ctx.fill();
        });
      ctx.globalAlpha = 1;
    }

    drawRadar(now) {
      const ctx = this.ctx;
      const w = this.w;
      const h = this.h;
      ctx.clearRect(0, 0, w, h);

      const { c1, c2 } = this.getColors();
      const cx = w / 2;
      const cy = h / 2;
      const maxR = Math.min(w, h) * 0.32;
      const n = this.radarAxes.length;

      // Concentric rings
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.lineWidth = 1;
      for (let ring = 1; ring <= 4; ring++) {
        const r = (maxR * ring) / 4;
        ctx.beginPath();
        for (let i = 0; i <= n; i++) {
          const a = (i / n) * Math.PI * 2 - Math.PI / 2;
          const x = cx + Math.cos(a) * r;
          const y = cy + Math.sin(a) * r;
          i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // Axis spokes & labels
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      this.radarAxes.forEach((ax, i) => {
        const a = (i / n) * Math.PI * 2 - Math.PI / 2;
        const x = cx + Math.cos(a) * maxR;
        const y = cy + Math.sin(a) * maxR;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(x, y);
        ctx.stroke();

        const lx = cx + Math.cos(a) * (maxR + 28);
        const ly = cy + Math.sin(a) * (maxR + 22);
        ctx.fillStyle = '#e5ebff';
        ctx.fillText(ax.label, lx, ly);
      });

      // Animated radar polygon
      const breathe = 0.96 + Math.sin(now * 0.0025) * 0.03;
      ctx.beginPath();
      this.radarAxes.forEach((ax, i) => {
        const a = (i / n) * Math.PI * 2 - Math.PI / 2;
        const r = maxR * ax.val * breathe;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.globalAlpha = 0.25;
      ctx.fillStyle = c1;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = c1;
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Vertex dots
      this.radarAxes.forEach((ax, i) => {
        const a = (i / n) * Math.PI * 2 - Math.PI / 2;
        const r = maxR * ax.val * breathe;
        ctx.fillStyle = i % 2 === 0 ? c1 : c2;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 4, 0, Math.PI * 2);
        ctx.fill();
      });
    }
  };
})();
