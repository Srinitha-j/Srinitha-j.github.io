// Choreographed Dance Stage & Canvas FX Engine
window.Portfolio = window.Portfolio || {};

const POSES = [
  'assets/dance/pose1.png', // Beat Drop Snap
  'assets/dance/pose2.png', // Climax Hook Step
  'assets/dance/pose3.png', // Celebration Hands-Up
  'assets/dance/pose4.png', // Swagger Point Finale
];

// Each step: [poseIndex, flipX, offsetX(px), bounceY(px), tiltDeg, scaleX, scaleY, label]
const ROUTINES = {
  climax: [
    [0, false, -14, 0, -3, 1.0, 1.0, 'BEAT SNAP!'],
    [1, false, 18, -10, 2.5, 1.03, 0.96, 'HOOK STEP!'],
    [1, true, -18, -12, -2.5, 1.03, 0.96, 'HOOK FLIP!'],
    [2, false, 10, -16, 3, 1.0, 1.02, 'CLIMAX RISE!'],
    [2, true, -10, -14, -3, 1.0, 1.02, 'HANDS UP!'],
    [3, false, 12, -6, 4, 1.02, 0.98, 'SWAGGER POINT!'],
    [0, true, -12, -8, -3, 1.0, 0.98, 'GROOVE SNAP!'],
    [3, true, 0, -12, -4, 1.04, 1.0, 'SCENE FINALE!'],
  ],
  groove: [
    [0, false, -10, -4, -2, 1.0, 1.0, 'SNAP LEFT'],
    [0, true, 10, -6, 2, 1.0, 1.0, 'SNAP RIGHT'],
    [2, false, 8, -14, 3, 1.01, 1.02, 'CELEBRATE!'],
    [3, false, -6, -6, -2, 1.02, 0.98, 'POINT!'],
  ],
  bounce: [
    [1, false, -16, -12, -3, 1.03, 0.95, 'BOUNCE L'],
    [1, true, 16, -12, 3, 1.03, 0.95, 'BOUNCE R'],
    [0, false, -6, -8, -1.5, 1.01, 0.97, 'POP!'],
    [0, true, 6, -8, 1.5, 1.01, 0.97, 'DROP!'],
  ],
  freestyle: [
    [3, false, 14, -8, 4, 1.02, 0.99, 'SWAGGER!'],
    [2, true, -14, -18, -4, 1.0, 1.03, 'JUMP!'],
    [1, false, 0, -10, 0, 1.05, 0.94, 'WIDE GROOVE!'],
    [0, true, -12, -6, -3, 1.0, 1.0, 'FREESTYLE!'],
    [2, false, 12, -16, 3, 1.01, 1.02, 'ENERGY!'],
    [3, true, -10, -8, -4, 1.03, 0.99, 'LOCK IT!'],
  ],
};

window.Portfolio.DanceStage = class DanceStage {
  constructor() {
    this.stageCard = document.getElementById('stage-card');
    this.rig = document.getElementById('dancer-rig');
    this.mainImg = document.getElementById('dancer-main');
    this.ghostCyan = document.getElementById('ghost-cyan');
    this.ghostPink = document.getElementById('ghost-pink');
    this.reflectionImg = document.getElementById('dancer-reflection');
    this.hypeToast = document.getElementById('hype-toast');
    this.miniImg = document.getElementById('mini-dancer-img');
    this.miniStatus = document.getElementById('mini-status');
    this.canvas = document.getElementById('stage-fx-canvas');
    this.ctx = this.canvas.getContext('2d');

    this.routineName = 'climax';
    this.stepIdx = 0;
    this.bpm = 126;
    this.isDancing = true;
    this.audioSynced = false;
    this.lastBeatMs = performance.now();
    this.beatEnergy = 0;
    this.particles = [];
    this.glyphs = ['♪', '⚡', '★', '∑', 'λ', '✦'];

    // Spring-interpolated visual state
    this.cur = { x: 0, y: 0, rot: 0, sx: 1, sy: 1 };
    this.target = { x: 0, y: 0, rot: 0, sx: 1, sy: 1, flip: false };

    this.preloadPoses();
    this.resizeCanvas();
    window.addEventListener('resize', () => this.resizeCanvas());
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  preloadPoses() {
    POSES.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }

  resizeCanvas() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.max(300, Math.floor(rect.width * dpr));
    this.canvas.height = Math.max(300, Math.floor(rect.height * dpr));
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.w = rect.width;
    this.h = rect.height;
  }

  setRoutine(name) {
    if (ROUTINES[name]) {
      this.routineName = name;
      this.stepIdx = 0;
      this.advanceStep(true);
    }
  }

  setBpm(bpm) {
    this.bpm = Math.max(88, Math.min(156, Number(bpm) || 126));
    if (this.miniStatus) {
      this.miniStatus.textContent = `${this.isDancing ? 'Vibing' : 'Paused'} · ${this.bpm} BPM`;
    }
  }

  setAudioSynced(active) {
    this.audioSynced = active;
  }

  togglePlay() {
    this.isDancing = !this.isDancing;
    if (this.miniStatus) {
      this.miniStatus.textContent = `${this.isDancing ? 'Vibing' : 'Paused'} · ${this.bpm} BPM`;
    }
    return this.isDancing;
  }

  advanceStep(showToast = false) {
    const seq = ROUTINES[this.routineName] || ROUTINES.climax;
    const step = seq[this.stepIdx % seq.length];
    this.stepIdx = (this.stepIdx + 1) % seq.length;

    const [poseIdx, flipX, ox, by, tilt, sx, sy, label] = step;
    const src = POSES[poseIdx];

    if (this.mainImg.getAttribute('src') !== src) {
      this.mainImg.src = src;
      this.ghostCyan.src = src;
      this.ghostPink.src = src;
      this.reflectionImg.src = src;
      if (this.miniImg) this.miniImg.src = src;
    }

    this.target = {
      x: ox,
      y: by,
      rot: tilt,
      sx: flipX ? -sx : sx,
      sy,
      flip: flipX,
    };

    this.beatEnergy = 1;
    this.lastBeatMs = performance.now();

    // Flash ghost trails & card border pulse
    this.ghostCyan.style.opacity = '0.52';
    this.ghostPink.style.opacity = '0.48';
    this.ghostCyan.style.transform = `translateX(calc(-50% - 14px)) scaleX(${flipX ? -1 : 1})`;
    this.ghostPink.style.transform = `translateX(calc(-50% + 14px)) scaleX(${flipX ? -1 : 1})`;
    this.stageCard.classList.add('beat-hit');

    setTimeout(() => {
      this.ghostCyan.style.opacity = '0';
      this.ghostPink.style.opacity = '0';
      this.stageCard.classList.remove('beat-hit');
    }, 150);

    // Spawn ambient glyph particle on beat
    this.spawnParticles(this.w * (0.35 + Math.random() * 0.3), this.h * 0.72, 2, false);

    if (showToast) this.flashHype(label);
  }

  flashHype(text) {
    if (!this.hypeToast) return;
    this.hypeToast.textContent = text;
    this.hypeToast.classList.add('show');
    clearTimeout(this.hypeTimer);
    this.hypeTimer = setTimeout(() => this.hypeToast.classList.remove('show'), 950);
  }

  triggerBurst(label = 'CLIMAX BURST!') {
    this.spawnParticles(this.w * 0.5, this.h * 0.48, 26, true);
    this.beatEnergy = 1.4;
    this.flashHype(label);
  }

  spawnParticles(x, y, count, confetti = false) {
    const colors = ['#00f5d4', '#ff3d8b', '#ffb703', '#38bdf8', '#ffffff'];
    for (let i = 0; i < count; i++) {
      const angle = confetti ? Math.random() * Math.PI * 2 : -Math.PI / 2 + (Math.random() - 0.5) * 1.1;
      const speed = confetti ? 2.5 + Math.random() * 5.2 : 0.9 + Math.random() * 1.8;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (confetti ? 1.5 : 0.5),
        life: 1,
        decay: confetti ? 0.018 + Math.random() * 0.014 : 0.012 + Math.random() * 0.01,
        size: confetti ? 5 + Math.random() * 6 : 12 + Math.random() * 6,
        color: colors[Math.floor(Math.random() * colors.length)],
        glyph: confetti ? null : this.glyphs[Math.floor(Math.random() * this.glyphs.length)],
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.2,
      });
    }
  }

  animate(now) {
    const beatIntervalMs = (60 / this.bpm) * 1000;

    // Auto-step when dancing freely (when audio isn't driving exact beats)
    if (this.isDancing && !this.audioSynced && now - this.lastBeatMs >= beatIntervalMs) {
      this.advanceStep(false);
    }

    // Continuous sub-beat groove bounce
    const phase = ((now - this.lastBeatMs) / beatIntervalMs) * Math.PI * 2;
    const grooveY = this.isDancing ? Math.sin(phase) * 7 : 0;
    const grooveSquash = this.isDancing ? Math.cos(phase) * 0.025 : 0;

    // Smooth spring lerp
    const k = 0.24;
    this.cur.x += (this.target.x - this.cur.x) * k;
    this.cur.y += (this.target.y + grooveY - this.cur.y) * k;
    this.cur.rot += (this.target.rot - this.cur.rot) * k;

    const targetSx = Math.sign(this.target.sx || 1) * (Math.abs(this.target.sx) + grooveSquash);
    const targetSy = this.target.sy - grooveSquash;
    this.cur.sx += (targetSx - this.cur.sx) * k;
    this.cur.sy += (targetSy - this.cur.sy) * k;

    this.rig.style.transform = `translate3d(calc(-50% + ${this.cur.x.toFixed(1)}px), ${this.cur.y.toFixed(1)}px, 0) rotate(${this.cur.rot.toFixed(2)}deg) scale(${this.cur.sx.toFixed(3)}, ${this.cur.sy.toFixed(3)})`;

    if (this.miniImg) {
      const miniBounce = this.isDancing ? Math.sin(phase) * 4 : 0;
      const flip = this.target.flip ? -1 : 1;
      this.miniImg.style.transform = `translateY(${miniBounce.toFixed(1)}px) scaleX(${flip})`;
    }

    this.beatEnergy *= 0.91;
    this.drawCanvasFX(now, phase);
    requestAnimationFrame(this.animate);
  }

  drawCanvasFX(now, phase) {
    const ctx = this.ctx;
    const w = this.w;
    const h = this.h;
    ctx.clearRect(0, 0, w, h);

    // 1. Elliptical Spectrum Ring around dancer's feet
    const cx = w * 0.5 + this.cur.x * 0.4;
    const cy = h - 30;
    const rx = Math.min(w * 0.34, 145) + this.beatEnergy * 12;
    const ry = 22 + this.beatEnergy * 4;
    const bars = 36;

    ctx.save();
    for (let i = 0; i < bars; i++) {
      const a = (i / bars) * Math.PI * 2 + now * 0.0008;
      const amp = this.isDancing
        ? (Math.sin(a * 4 + phase) * 0.5 + 0.5) * (10 + this.beatEnergy * 24)
        : 3;
      const x1 = cx + Math.cos(a) * rx;
      const y1 = cy + Math.sin(a) * ry;
      const x2 = x1;
      const y2 = y1 - amp;

      ctx.strokeStyle = i % 2 === 0 ? 'rgba(0, 245, 212, 0.72)' : 'rgba(255, 61, 139, 0.72)';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
    ctx.restore();

    // 2. Particles & Music/Data Glyphs
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      if (!p.glyph) p.vy += 0.14; // gravity for confetti
      p.rot += p.vrot;
      p.life -= p.decay;

      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;

      if (p.glyph) {
        ctx.font = `700 ${p.size}px "JetBrains Mono", monospace`;
        ctx.fillText(p.glyph, -p.size / 2, p.size / 2);
      } else {
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.6);
      }
      ctx.restore();
    }
  }
}
