(() => {
  // Professional Monochrome Black & White AI Graphical Model, Capability Radar & Console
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
      this.scrollPct = 0;

      // 5 isometric AI graphical model layers (RetinoXAI & Agentic AI pipeline)
      this.layers = [
        { yOff: -98, r: 74, label: 'XAI OUT', nodes: 6 },
        { yOff: -49, r: 96, label: 'GRAD-CAM', nodes: 10 },
        { yOff: 0, r: 114, label: 'ATTN / MCP', nodes: 14 },
        { yOff: 49, r: 96, label: 'CONV', nodes: 10 },
        { yOff: 98, r: 74, label: 'FUNDAQ-8', nodes: 6 },
      ];

      this.cycleOffset = 0;
      this.pulseUntil = 0;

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
      window.addEventListener('scroll', () => {
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        this.scrollPct = Math.min(1, Math.max(0, window.scrollY / max));
      }, { passive: true });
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
        box.addEventListener('click', () => {
          if (this.mode === 'neural-orb') {
            this.cycleOffset = performance.now();
          }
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
        if (mode === 'neural-orb') this.hudLabel.textContent = 'AI GRAPHICAL MODEL · INTERACTIVE';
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

    getMonoPalette() {
      const isLight = document.documentElement.getAttribute('data-theme') === 'mono-light';
      return isLight
        ? { fg: '#111111', mid: '#525252', faint: 'rgba(0,0,0,0.14)', fill: 'rgba(0,0,0,0.04)' }
        : { fg: '#f5f5f5', mid: '#9e9e9e', faint: 'rgba(255,255,255,0.16)', fill: 'rgba(255,255,255,0.04)' };
    }

    animate(now) {
      if (this.ctx && this.w && this.h) {
        if (this.mode === 'neural-orb') this.drawModel(now);
        else if (this.mode === 'skill-radar') this.drawRadar(now);
        else this.ctx.clearRect(0, 0, this.w, this.h);
      }
      requestAnimationFrame((t) => this.animate(t));
    }

    drawModel(now) {
      const ctx = this.ctx;
      const w = this.w;
      const h = this.h;
      ctx.clearRect(0, 0, w, h);

      const { fg, mid, faint, fill } = this.getMonoPalette();
      const cx = w / 2;
      const cy = h / 2;
      const scale = Math.min(w, h) / 360;

      // 7.6s cycle: 0..0.28 discarding/scattering, 0.28..0.60 joining/assembling, 0.60..1.0 locked AI model
      const elapsed = Math.max(0, now - this.cycleOffset);
      const phase = (elapsed % 7600) / 7600;
      const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

      let scatter = 0;
      let stateLabel = 'LOCKED · XAI + MCP MODEL';
      if (phase < 0.26) {
        scatter = easeInOut(phase / 0.26);
        stateLabel = 'DISCARDING · TOKEN PRUNING';
      } else if (phase < 0.58) {
        scatter = 1 - easeInOut((phase - 0.26) / 0.32);
        stateLabel = 'JOINING · ASSEMBLING CORE';
      } else {
        scatter = 0;
        stateLabel = 'LOCKED · RETINOXAI + MCP';
      }

      const yaw = now * 0.00055 + this.scrollPct * Math.PI * 1.4 + (this.pointer.active ? (this.pointer.x - 0.5) * 1.4 : 0);
      const explode = scatter * 38 + (this.pointer.active ? Math.abs(this.pointer.y - 0.5) * 16 : 3 * Math.sin(now * 0.0012));
      const assembleAlpha = 1 - scatter * 0.65;

      // Subtle architectural outer gyroscope rings
      ctx.save();
      ctx.strokeStyle = faint;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.ellipse(cx, cy, (148 + scatter * 22) * scale, (52 + scatter * 18) * scale, Math.sin(yaw * 0.3) * 0.25 + scatter * 0.35, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // Central vertical inference spine (fades during discard, locks in when joined)
      ctx.save();
      ctx.strokeStyle = mid;
      ctx.lineWidth = 1.2;
      ctx.globalAlpha = 0.5 * assembleAlpha;
      ctx.beginPath();
      ctx.moveTo(cx, cy - (118 + scatter * 24) * scale);
      ctx.lineTo(cx, cy + (118 + scatter * 24) * scale);
      ctx.stroke();
      ctx.restore();

      const allPts = [];

      // Draw 5 isometric wireframe neural plates that discard outward & re-join
      this.layers.forEach((layer, li) => {
        const layerSeed = li * 1.91 + 0.7;
        const driftX = Math.sin(layerSeed * 3.1 + now * 0.0008) * scatter * 44 * scale;
        const driftY = Math.cos(layerSeed * 2.3 + now * 0.0007) * scatter * 18 * scale;
        const lcx = cx + driftX;
        const ly = cy + (layer.yOff + (li - 2) * explode * 0.45) * scale + driftY;
        const rx = layer.r * (1 - scatter * 0.14) * scale;
        const ry = rx * 0.34;

        ctx.save();
        ctx.globalAlpha = assembleAlpha;
        ctx.fillStyle = fill;
        ctx.strokeStyle = li === 2 ? fg : mid;
        ctx.lineWidth = li === 2 ? 1.5 : 1;
        ctx.beginPath();
        ctx.ellipse(lcx, ly, rx, ry, scatter * (li - 2) * 0.18, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Inner dashed guide ring
        ctx.strokeStyle = faint;
        ctx.lineWidth = 0.8;
        ctx.setLineDash([3, 4]);
        ctx.beginPath();
        ctx.ellipse(lcx, ly, rx * 0.6, ry * 0.6, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Layer label when assembled
        if (scatter < 0.45) {
          ctx.fillStyle = mid;
          ctx.globalAlpha = (1 - scatter / 0.45) * 0.85;
          ctx.font = `600 ${Math.max(8, Math.round(9 * scale))}px "JetBrains Mono", monospace`;
          ctx.textAlign = 'left';
          ctx.fillText(layer.label, lcx + rx + 8 * scale, ly + 3 * scale);
        }
        ctx.restore();

        // Layer nodes (discard outward individually, then stream back to join)
        const pts = [];
        for (let i = 0; i < layer.nodes; i++) {
          const a = (i / layer.nodes) * Math.PI * 2 + yaw * (li % 2 === 0 ? 1 : -0.8);
          const baseX = lcx + Math.cos(a) * rx * 0.88;
          const baseY = ly + Math.sin(a) * ry * 0.88;

          const nodeAngle = (i * 2.399 + li * 1.1) + now * 0.0004;
          const discardR = (58 + ((i * 29 + li * 17) % 65)) * scatter * scale;
          const x = baseX + Math.cos(nodeAngle) * discardR;
          const y = baseY + Math.sin(nodeAngle) * discardR * 0.72;

          const depth = Math.sin(a);
          pts.push({ x, y, depth });

          ctx.save();
          ctx.fillStyle = fg;
          ctx.globalAlpha = (0.35 + 0.65 * (depth * 0.5 + 0.5)) * (1 - scatter * 0.25);
          ctx.beginPath();
          ctx.arc(x, y, (depth > 0 ? 2.6 : 1.7) * scale, 0, Math.PI * 2);
          ctx.fill();

          // Tiny trailing discard vector tick when scattering/joining
          if (scatter > 0.06) {
            ctx.strokeStyle = mid;
            ctx.lineWidth = 0.75;
            ctx.globalAlpha = scatter * 0.55;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(baseX, baseY);
            ctx.stroke();
          }
          ctx.restore();
        }
        allPts.push(pts);
      });

      // Crisp inter-layer synaptic wireframe edges + upward inference pulse when joined
      ctx.save();
      ctx.strokeStyle = mid;
      ctx.lineWidth = 0.7;
      ctx.globalAlpha = 0.3 * assembleAlpha;
      for (let li = 0; li < allPts.length - 1; li++) {
        const a = allPts[li];
        const b = allPts[li + 1];
        for (let i = 0; i < a.length; i += 2) {
          const p1 = a[i];
          const p2 = b[(i + 1) % b.length];
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        }
      }
      ctx.restore();

      // Clean monochrome central core reticle
      ctx.save();
      ctx.strokeStyle = fg;
      ctx.lineWidth = 1.2;
      ctx.globalAlpha = 0.78 * assembleAlpha;
      ctx.translate(cx, cy);
      ctx.rotate(yaw * 0.45 + scatter * 1.1);
      const ret = (11 + scatter * 8) * scale;
      ctx.strokeRect(-ret, -ret, ret * 2, ret * 2);
      ctx.restore();

      // Subtle monochrome state readout inside viewport
      ctx.save();
      ctx.fillStyle = mid;
      ctx.font = `600 9.5px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.globalAlpha = 0.85;
      ctx.fillText(`${stateLabel} · CLICK TO RE-CYCLE`, cx, h - 12);
      ctx.restore();
    }

    drawRadar(now) {
      const ctx = this.ctx;
      const w = this.w;
      const h = this.h;
      ctx.clearRect(0, 0, w, h);

      const { fg, mid, faint } = this.getMonoPalette();
      const cx = w / 2;
      const cy = h / 2;
      const maxR = Math.min(w, h) * 0.31;
      const n = this.radarAxes.length;

      ctx.strokeStyle = faint;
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

      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      this.radarAxes.forEach((ax, i) => {
        const a = (i / n) * Math.PI * 2 - Math.PI / 2;
        ctx.strokeStyle = faint;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a) * maxR, cy + Math.sin(a) * maxR);
        ctx.stroke();

        ctx.fillStyle = fg;
        ctx.fillText(ax.label, cx + Math.cos(a) * (maxR + 28), cy + Math.sin(a) * (maxR + 20));
      });

      const breathe = 0.96 + Math.sin(now * 0.0022) * 0.025;
      ctx.beginPath();
      this.radarAxes.forEach((ax, i) => {
        const a = (i / n) * Math.PI * 2 - Math.PI / 2;
        const r = maxR * ax.val * breathe;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.globalAlpha = 0.14;
      ctx.fillStyle = fg;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = fg;
      ctx.lineWidth = 2;
      ctx.stroke();

      this.radarAxes.forEach((ax, i) => {
        const a = (i / n) * Math.PI * 2 - Math.PI / 2;
        const r = maxR * ax.val * breathe;
        ctx.fillStyle = i % 2 === 0 ? fg : mid;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 3.6, 0, Math.PI * 2);
        ctx.fill();
      });
    }
  };
})();
