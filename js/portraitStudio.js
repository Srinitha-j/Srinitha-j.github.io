(() => {
  // Interactive Innovative Portrait Showcase ("Kinetic Identity Prism")
  window.Portfolio = window.Portfolio || {};

  window.Portfolio.PortraitStudio = class PortraitStudio {
    constructor() {
      this.viewport = document.getElementById('prism-viewport');
      this.card = document.getElementById('prism-card');
      this.layerEdited = document.getElementById('prism-layer-edited');
      this.editedImg = document.getElementById('prism-edited-img');
      this.divider = document.getElementById('prism-divider');
      this.lensRing = document.getElementById('prism-lens');
      this.scanBeam = document.getElementById('prism-scan-beam');
      this.canvas = document.getElementById('prism-fx-canvas');
      this.ctx = this.canvas?.getContext('2d');
      this.modeSelect = document.getElementById('portrait-mode-select');
      this.statusLabel = document.getElementById('prism-hud-label');
      this.chips = document.querySelectorAll('.orbital-chip');

      this.mode = 'prism-split';
      this.pointer = { x: 0.52, y: 0.48, active: false };
      this.smooth = { x: 0.52, y: 0.48 };
      this.nodes = Array.from({ length: 22 }, () => ({
        x: Math.random(),
        y: Math.random(),
        vx: (Math.random() - 0.5) * 0.0012,
        vy: (Math.random() - 0.5) * 0.0012,
        r: 1.5 + Math.random() * 2,
      }));

      this.bindEvents();
      this.applyMode('prism-split');
      this.resize();
      window.addEventListener('resize', () => this.resize());
      requestAnimationFrame((t) => this.animate(t));
    }

    bindEvents() {
      if (!this.viewport) return;

      this.viewport.addEventListener('pointermove', (e) => {
        const rect = this.viewport.getBoundingClientRect();
        this.pointer.x = Math.max(0.05, Math.min(0.95, (e.clientX - rect.left) / rect.width));
        this.pointer.y = Math.max(0.05, Math.min(0.95, (e.clientY - rect.top) / rect.height));
        this.pointer.active = true;
      });

      this.viewport.addEventListener('pointerleave', () => {
        this.pointer.active = false;
      });

      this.modeSelect?.addEventListener('change', (e) => {
        this.applyMode(e.target.value);
      });
    }

    applyMode(mode) {
      this.mode = mode;
      this.viewport?.setAttribute('data-prism-mode', mode);

      if (mode === 'prism-split') {
        if (this.editedImg) this.editedImg.src = 'assets/srinitha-cyber.jpg';
        if (this.statusLabel) this.statusLabel.textContent = 'PRISM SPLIT · DRAG OR HOVER';
      } else if (mode === 'neural-lens') {
        if (this.editedImg) this.editedImg.src = 'assets/srinitha-neural.jpg';
        if (this.statusLabel) this.statusLabel.textContent = 'XAI NEURAL LENS · MOVE CURSOR';
      } else if (mode === 'holo-3d') {
        if (this.editedImg) this.editedImg.src = 'assets/srinitha-cyber.jpg';
        if (this.statusLabel) this.statusLabel.textContent = '3D HOLOGRAM TELEMETRY · ACTIVE';
      } else {
        if (this.editedImg) this.editedImg.src = 'assets/srinitha-portrait.jpg';
        if (this.statusLabel) this.statusLabel.textContent = 'STUDIO PORTRAIT · AMBIENT GLOW';
      }
    }

    resize() {
      if (!this.canvas || !this.viewport) return;
      const rect = this.viewport.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.max(300, Math.floor(rect.width * dpr));
      this.canvas.height = Math.max(300, Math.floor(rect.height * dpr));
      this.ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.w = rect.width;
      this.h = rect.height;
    }

    animate(now) {
      // Gentle idle sweep when pointer is not hovering
      const targetX = this.pointer.active ? this.pointer.x : 0.5 + Math.sin(now * 0.0009) * 0.22;
      const targetY = this.pointer.active ? this.pointer.y : 0.45 + Math.cos(now * 0.0011) * 0.14;

      this.smooth.x += (targetX - this.smooth.x) * 0.14;
      this.smooth.y += (targetY - this.smooth.y) * 0.14;

      const px = (this.smooth.x * 100).toFixed(2);
      const py = (this.smooth.y * 100).toFixed(2);

      if (this.layerEdited) {
        if (this.mode === 'prism-split') {
          this.layerEdited.style.clipPath = `inset(0 0 0 ${px}%)`;
          if (this.divider) this.divider.style.left = `${px}%`;
        } else if (this.mode === 'neural-lens') {
          this.layerEdited.style.clipPath = `circle(24% at ${px}% ${py}%)`;
          if (this.lensRing) {
            this.lensRing.style.left = `${px}%`;
            this.lensRing.style.top = `${py}%`;
          }
        } else if (this.mode === 'holo-3d') {
          this.layerEdited.style.clipPath = 'inset(0 0 0 0)';
        } else {
          this.layerEdited.style.clipPath = 'inset(0 0 0 100%)';
        }
      }

      // Subtle 3D tilt & orbital chip parallax
      if (this.card) {
        const rx = ((0.5 - this.smooth.y) * 8).toFixed(2);
        const ry = ((this.smooth.x - 0.5) * 9).toFixed(2);
        this.card.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg)`;
      }

      this.chips.forEach((chip, i) => {
        const depth = (i % 2 === 0 ? 1 : -1) * 10;
        const ox = ((this.smooth.x - 0.5) * depth).toFixed(1);
        const oy = ((this.smooth.y - 0.5) * depth).toFixed(1);
        chip.style.transform = `translate3d(${ox}px, ${oy}px, 0)`;
      });

      this.drawFX(now);
      requestAnimationFrame((t) => this.animate(t));
    }

    drawFX(now) {
      const ctx = this.ctx;
      if (!ctx || !this.w || !this.h) return;
      ctx.clearRect(0, 0, this.w, this.h);

      const s = getComputedStyle(document.documentElement);
      const c1 = (s.getPropertyValue('--accent') || '#00f5d4').trim();
      const c2 = (s.getPropertyValue('--accent-2') || '#ff3d8b').trim();

      const pts = this.nodes.map((n) => {
        n.x = (n.x + n.vx + 1) % 1;
        n.y = (n.y + n.vy + 1) % 1;
        return { x: n.x * this.w, y: n.y * this.h, r: n.r };
      });

      const mx = this.smooth.x * this.w;
      const my = this.smooth.y * this.h;

      for (let i = 0; i < pts.length; i++) {
        const a = pts[i];
        const md = Math.hypot(a.x - mx, a.y - my);
        if (md < 120) {
          ctx.globalAlpha = (1 - md / 120) * 0.65;
          ctx.strokeStyle = i % 2 === 0 ? c1 : c2;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(mx, my);
          ctx.stroke();
        }
        ctx.globalAlpha = 0.55;
        ctx.fillStyle = i % 2 === 0 ? c1 : '#ffffff';
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (this.mode === 'holo-3d' || this.mode === 'neural-lens') {
        const scanY = ((now * 0.08) % (this.h + 60)) - 30;
        const grad = ctx.createLinearGradient(0, scanY - 18, 0, scanY + 18);
        grad.addColorStop(0, 'transparent');
        grad.addColorStop(0.5, c1);
        grad.addColorStop(1, 'transparent');
        ctx.globalAlpha = 0.35;
        ctx.fillStyle = grad;
        ctx.fillRect(0, scanY - 18, this.w, 36);
        ctx.globalAlpha = 1;
      }
    }
  };
})();
