(() => {
  const {
    HeroShowcase,
    Widgets: {
      initBackgroundConstellation,
      initRetinoLab,
      initTelemetryLab,
      initCurioMiniGame,
    },
  } = window.Portfolio;

  const SKILLS = [
    // Languages
    { name: 'Python', cat: 'languages', level: 94 },
    { name: 'SQL', cat: 'languages', level: 92 },
    { name: 'MATLAB', cat: 'languages', level: 88 },
    { name: 'JavaScript', cat: 'languages', level: 86 },
    { name: 'R', cat: 'languages', level: 82 },
    { name: 'C++', cat: 'languages', level: 80 },
    // Tools & Platforms
    { name: 'Power BI', cat: 'tools', level: 93 },
    { name: 'Simulink', cat: 'tools', level: 87 },
    { name: 'MySQL', cat: 'tools', level: 89 },
    { name: 'Pandas', cat: 'tools', level: 92 },
    { name: 'NumPy', cat: 'tools', level: 90 },
    { name: 'Scikit-learn', cat: 'tools', level: 88 },
    // Web
    { name: 'React', cat: 'web', level: 86 },
    { name: 'Django', cat: 'web', level: 82 },
    { name: 'Node.js', cat: 'web', level: 81 },
    { name: 'Express.js', cat: 'web', level: 79 },
    { name: 'HTML & CSS', cat: 'web', level: 91 },
    // AI / ML
    { name: 'Explainable AI', cat: 'aiml', level: 92 },
    { name: 'Deep Learning', cat: 'aiml', level: 88 },
    { name: 'AI Agents', cat: 'aiml', level: 89 },
    { name: 'MCP', cat: 'aiml', level: 86 },
    { name: 'Data Analysis', cat: 'aiml', level: 94 },
    // Math & Stats
    { name: 'Linear Algebra', cat: 'math', level: 88 },
    { name: 'Probability & Statistics', cat: 'math', level: 90 },
    { name: 'Regression Analysis', cat: 'math', level: 89 },
  ];

  const CAT_LABELS = {
    languages: 'Language',
    tools: 'Data & BI',
    web: 'Web Tech',
    aiml: 'AI / ML',
    math: 'Math & Stats',
  };

  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  function initTypewriter() {
    const el = document.getElementById('typewriter-target');
    if (!el) return;
    const phrases = [
      'Decision-Ready Insights',
      'Explainable AI Systems',
      'Real-Time Visual Analytics',
      'Voice-Narrated AI Games',
    ];
    let pIdx = 0;
    let charIdx = phrases[0].length;
    let deleting = true;

    function tick() {
      const word = phrases[pIdx];
      if (deleting) {
        charIdx--;
        el.textContent = word.slice(0, charIdx);
        if (charIdx === 0) {
          deleting = false;
          pIdx = (pIdx + 1) % phrases.length;
          setTimeout(tick, 320);
          return;
        }
        setTimeout(tick, 36);
      } else {
        charIdx++;
        el.textContent = word.slice(0, charIdx);
        if (charIdx === word.length) {
          deleting = true;
          setTimeout(tick, 2100);
          return;
        }
        setTimeout(tick, 58);
      }
    }
    setTimeout(tick, 2200);
  }

  function initSkills() {
    const grid = document.getElementById('skills-grid');
    const filterBtns = document.querySelectorAll('.filter-btn');
    if (!grid) return;

    function render(filter) {
      const items = filter === 'all' ? SKILLS : SKILLS.filter((s) => s.cat === filter);
      grid.innerHTML = items
        .map(
          (s) => `
        <div class="skill-card">
          <div class="skill-cat">${CAT_LABELS[s.cat]}</div>
          <div class="skill-name">${s.name}</div>
          <div class="skill-bar"><span style="width:${s.level}%"></span></div>
        </div>`
        )
        .join('');
    }

    render('all');
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        filterBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        render(btn.dataset.filter);
      });
    });
  }

  function initRevealAndCounters() {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
          }
        });
      },
      { threshold: 0.12 }
    );

    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

    document.querySelectorAll('.metric-val').forEach((el) => {
      const target = parseFloat(el.dataset.count || '0');
      const decimals = parseInt(el.dataset.decimals || '0', 10);
      const suffix = el.dataset.suffix || '';
      const start = performance.now();
      const dur = 1100;

      function step(now) {
        const p = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        const val = (target * eased).toFixed(decimals);
        el.textContent = `${val}${suffix}`;
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  function initInteractions() {
    const glow = document.getElementById('cursor-glow');
    window.addEventListener('pointermove', (e) => {
      if (glow) {
        glow.style.left = `${e.clientX}px`;
        glow.style.top = `${e.clientY}px`;
      }
    });

    const progress = document.getElementById('scroll-progress');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('main section[id]');

    window.addEventListener('scroll', () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? (window.scrollY / max) * 100 : 0;
      if (progress) progress.style.width = `${pct}%`;

      let current = 'hero';
      sections.forEach((sec) => {
        if (window.scrollY >= sec.offsetTop - 180) current = sec.id;
      });
      navLinks.forEach((lnk) => {
        lnk.classList.toggle('active', lnk.getAttribute('href') === `#${current}`);
      });
    });

    document.querySelectorAll('.tilt-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(800px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg) translateY(-2px)`;
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });

    const bgThemeSelect = document.getElementById('bg-theme-select');
    bgThemeSelect?.addEventListener('change', (e) => {
      const theme = e.target.value;
      document.documentElement.setAttribute('data-theme', theme);
      const label = bgThemeSelect.options[bgThemeSelect.selectedIndex]?.text || theme;
      showToast(`Background ${label}`);
    });

    const copyBtn = document.getElementById('copy-email-btn');
    copyBtn?.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText('jsrinitha05@gmail.com');
        showToast('Copied jsrinitha05@gmail.com to clipboard!');
      } catch {
        showToast('Email: jsrinitha05@gmail.com');
      }
    });
  }

  function bootstrapPortfolio() {
    try { initBackgroundConstellation(); } catch (e) { console.error(e); }
    try { initTypewriter(); } catch (e) { console.error(e); }
    try { initSkills(); } catch (e) { console.error(e); }
    try { initRevealAndCounters(); } catch (e) { console.error(e); }
    try { initInteractions(); } catch (e) { console.error(e); }
    try { new HeroShowcase(); } catch (e) { console.error(e); }
    try { initRetinoLab(); } catch (e) { console.error(e); }
    try { initTelemetryLab(); } catch (e) { console.error(e); }
    try {
      initCurioMiniGame(() => {
        showToast('Curio Checkpoint Unlocked!');
      });
    } catch (e) {
      console.error(e);
    }
    try {
      if (typeof window.Portfolio.initOpeningPortal === 'function') {
        window.Portfolio.initOpeningPortal();
      }
    } catch (e) {
      console.error(e);
    }
    try {
      if (typeof window.Portfolio.initParticleFooter === 'function') {
        window.Portfolio.initParticleFooter();
      }
    } catch (e) {
      console.error(e);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrapPortfolio);
  } else {
    bootstrapPortfolio();
  }
})();
