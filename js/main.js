(() => {
  'use strict';

  // Interactive Signal Pipeline stages
  const PIPELINE_DATA = {
    ingest: {
      tag: 'STAGE 01 · INGEST',
      title: 'Structured Ingestion & Normalization',
      desc: 'Extracts relational datasets, industrial energy streams, and retinal fundus scans using Python, SQL, and MATLAB pipelines so downstream models receive clean, consistent schemas.',
    },
    gate: {
      tag: 'STAGE 02 · QUALITY GATE',
      title: 'FundaQ-8 Pre-Inference Filtering',
      desc: 'Filters corrupted, blurred, or low-quality fundus images before deep-learning inference in RetinoXAI — protecting downstream model reliability and saving clinician review time.',
    },
    core: {
      tag: 'STAGE 03 · MODEL CORE',
      title: 'Deep Learning, AI Agents & MCP Orchestration',
      desc: 'Combines vision models for clinical screening with agentic MCP pipelines (Curio) that turn single prompts into structured educational game levels and Human Prosody voice narration.',
    },
    explain: {
      tag: 'STAGE 04 · EXPLAIN',
      title: 'Grad-CAM Heatmaps & Anomaly Validation',
      desc: 'Produces spatial Grad-CAM lesion highlights for clinical verification and validates real-time industrial energy forecasts against live anomaly spikes (INNO-GE-BEHS-2K26).',
    },
    decide: {
      tag: 'STAGE 05 · DECIDE',
      title: 'Power BI Dashboards & Simulink Digital Twins',
      desc: 'Packages insights into decision-ready Power BI KPI reporting (INSPIRE Softech AICTE Internship) and MATLAB/Simulink arrival-to-review digital twins.',
    },
  };

  function initPipeline() {
    const nodes = document.querySelectorAll('.pipe-node');
    const tag = document.getElementById('pipe-detail-tag');
    const title = document.getElementById('pipe-detail-title');
    const desc = document.getElementById('pipe-detail-desc');

    nodes.forEach((btn) => {
      btn.addEventListener('click', () => {
        const info = PIPELINE_DATA[btn.dataset.stage];
        if (!info) return;
        nodes.forEach((n) => n.classList.remove('active'));
        btn.classList.add('active');
        if (tag) tag.textContent = info.tag;
        if (title) title.textContent = info.title;
        if (desc) desc.textContent = info.desc;
      });
    });
  }

  // Auto-Typing + Interactive Command Field
  const COMMAND_OUTPUTS = {
    help: 'Available commands: help · projects · skills · awards · education · contact · clear',
    projects: '1) RetinoXAI (Ongoing): FundaQ-8 + Grad-CAM + MATLAB/Simulink digital twin.  2) Curio (Jul 2026): React + AI Agents + MCP + Human Prosody Voice Engine.  3) Energy Analytics (Apr 2026): INNO-GE-BEHS-2K26.',
    skills: 'Languages: Python, SQL, MATLAB, R, C++, JS | ML/AI: Deep Learning, Explainable AI, AI Agents, MCP, Scikit-learn | Data/Web: Power BI, MySQL, Pandas, NumPy, Simulink, React, Django, Node.js.',
    awards: '2nd Runner-Up (3rd Place), Team LLMao — NitroStack × Amrita University Hackathon 2026 (220+ teams, 177 submissions, 20+ judges, 24h build).',
    education: 'Amrita Vishwa Vidyapeetham (2023–2028) — Integrated M.Sc. Data Science, Fourth Year | CGPA: 7.24 / 10 | Coimbatore, India.',
    contact: 'Email: jsrinitha05@gmail.com | Phone: +91 9952313242 | GitHub: https://github.com/Srinitha-j | LinkedIn: Srinitha J.',
  };

  const AUTO_SCRIPT = [
    { cmd: 'srinitha inspect --model retinoxai --gate fundaq-8', out: 'FundaQ-8 quality gate active -> Grad-CAM lesion regions highlighted -> Simulink digital-twin queue ready.' },
    { cmd: 'srinitha run curio --voice human-prosody', out: 'AI Agent + MCP pipeline generated structured 2D levels in React (3rd Place / 220+ teams in 24 hrs).' },
    { cmd: 'srinitha paper --conf INNO-GE-BEHS-2K26', out: 'Real-time Visual Analytics Framework for Industrial Energy Monitoring & Anomaly Detection (Apr 2026).' },
    { cmd: 'srinitha intern --org inspire-softech', out: 'AICTE Unified Data Analytics (Jul–Aug 2025): Python, SQL & interactive Power BI dashboards.' },
  ];

  function initCLI() {
    const log = document.getElementById('cli-log');
    const input = document.getElementById('cli-input');
    const form = document.getElementById('cli-form');
    const toggleBtn = document.getElementById('cli-autoplay-btn');
    if (!log || !input || !form) return;

    let autoPlay = true;
    let scriptIdx = 0;
    let charIdx = 0;
    let timer = 0;

    function append(cls, text) {
      const div = document.createElement('div');
      div.className = `cli-entry ${cls}`;
      div.textContent = text;
      log.appendChild(div);
      while (log.children.length > 14) log.removeChild(log.firstChild);
      log.scrollTop = log.scrollHeight;
    }

    function runUserCommand(raw) {
      const clean = raw.trim().toLowerCase();
      if (!clean) return;
      if (clean === 'clear') {
        log.innerHTML = '';
        return;
      }
      append('cmd', `srinitha@core:~$ ${raw.trim()}`);
      const key = Object.keys(COMMAND_OUTPUTS).find((k) => clean.includes(k));
      append('out', key ? COMMAND_OUTPUTS[key] : 'Command not recognized. Type "help" to list available commands.');
    }

    function typeLoop() {
      if (!autoPlay) return;
      const item = AUTO_SCRIPT[scriptIdx % AUTO_SCRIPT.length];
      if (charIdx <= item.cmd.length) {
        input.value = item.cmd.slice(0, charIdx);
        charIdx++;
        timer = setTimeout(typeLoop, 42);
      } else {
        append('cmd', `srinitha@core:~$ ${item.cmd}`);
        append('out', item.out);
        input.value = '';
        charIdx = 0;
        scriptIdx++;
        timer = setTimeout(typeLoop, 2200);
      }
    }

    function setAuto(on) {
      autoPlay = on;
      clearTimeout(timer);
      if (toggleBtn) toggleBtn.textContent = on ? 'Pause Auto-Type' : 'Resume Auto-Type';
      if (on) {
        charIdx = 0;
        timer = setTimeout(typeLoop, 600);
      }
    }

    input.addEventListener('focus', () => {
      if (autoPlay) setAuto(false);
    });

    toggleBtn?.addEventListener('click', () => setAuto(!autoPlay));

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (autoPlay) setAuto(false);
      runUserCommand(input.value);
      input.value = '';
    });

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduce) {
      timer = setTimeout(typeLoop, 900);
    } else {
      setAuto(false);
      append('out', COMMAND_OUTPUTS.help);
    }
  }

  function initReveal() {
    const items = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('visible'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('visible');
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    items.forEach((el) => io.observe(el));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      initPipeline();
      initCLI();
      initReveal();
    });
  } else {
    initPipeline();
    initCLI();
    initReveal();
  }
})();
