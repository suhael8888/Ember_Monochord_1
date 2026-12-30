(() => {
  "use strict";

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  const W = canvas.width;   // 960
  const H = canvas.height;  // 600

  // ---------- UI Elements ----------
  const hudEl = document.getElementById("hud");
  const controlsBarEl = document.getElementById("controls-bar");
  const hudLevel = document.getElementById("hud-level");
  const hudScore = document.getElementById("hud-score");
  const hudLives = document.getElementById("hud-lives");
  const hudTimer = document.getElementById("hud-timer");
  const hudTarget = document.getElementById("hud-target");
  const hudCurrent = document.getElementById("hud-current");
  const hudActivations = document.getElementById("hud-activations");
  const modeIndicator = document.getElementById("mode-indicator");

  const screens = {
    menu: document.getElementById("screen-menu"),
    levels: document.getElementById("screen-levels"),
    howto: document.getElementById("screen-howto"),
    pause: document.getElementById("screen-pause"),
    complete: document.getElementById("screen-complete"),
    gameover: document.getElementById("screen-gameover"),
    victory: document.getElementById("screen-victory"),
  };

  const btnMenuSound = document.getElementById("btn-menu-sound");
  const btnHudSound = document.getElementById("btn-hud-sound");

  // ---------- Sound Engine (Web Audio API) ----------
  class SoundFX {
    constructor() {
      this.enabled = true;
      this.ctx = null;
    }
    ensure() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }
    toggle() {
      this.enabled = !this.enabled;
      this.updateButtons();
      if (this.enabled) this.pluck(0.5);
    }
    updateButtons() {
      btnMenuSound.textContent = this.enabled ? "Sound: ON" : "Sound: OFF";
      btnHudSound.textContent = this.enabled ? "🔊" : "🔇";
    }
    pluck(posRatio = 0.5) {
      const c = this.ensure();
      if (!c) return;
      const t = c.currentTime;
      const freq = 140 + (1 - posRatio) * 320;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.992, t + 0.35);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.22, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.48);
    }
    success() {
      const c = this.ensure();
      if (!c) return;
      const t = c.currentTime;
      [330, 440, 659.25].forEach((f, i) => {
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(f, t + i * 0.06);
        g.gain.setValueAtTime(0.001, t + i * 0.06);
        g.gain.linearRampToValueAtTime(0.16, t + i * 0.06 + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.06 + 0.42);
        osc.connect(g);
        g.connect(c.destination);
        osc.start(t + i * 0.06);
        osc.stop(t + i * 0.06 + 0.45);
      });
    }
    error() {
      const c = this.ensure();
      if (!c) return;
      const t = c.currentTime;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(135, t);
      osc.frequency.linearRampToValueAtTime(92, t + 0.22);
      g.gain.setValueAtTime(0.13, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.26);
    }
    hit() {
      const c = this.ensure();
      if (!c) return;
      const t = c.currentTime;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(180, t);
      osc.frequency.exponentialRampToValueAtTime(48, t + 0.28);
      g.gain.setValueAtTime(0.18, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.32);
    }
    reverse() {
      const c = this.ensure();
      if (!c) return;
      const t = c.currentTime;
      [260, 195].forEach((f, i) => {
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(f, t + i * 0.09);
        g.gain.setValueAtTime(0.09, t + i * 0.09);
        g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.09 + 0.14);
        osc.connect(g);
        g.connect(c.destination);
        osc.start(t + i * 0.09);
        osc.stop(t + i * 0.09 + 0.16);
      });
    }
    unlock() {
      const c = this.ensure();
      if (!c) return;
      const t = c.currentTime;
      [392, 523.25, 659.25, 783.99].forEach((f, i) => {
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(f, t + i * 0.07);
        g.gain.setValueAtTime(0.14, t + i * 0.07);
        g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.07 + 0.45);
        osc.connect(g);
        g.connect(c.destination);
        osc.start(t + i * 0.07);
        osc.stop(t + i * 0.07 + 0.48);
      });
    }
    levelWin() {
      const c = this.ensure();
      if (!c) return;
      const t = c.currentTime;
      [330, 392, 523.25, 659.25, 783.99].forEach((f, i) => {
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(f, t + i * 0.08);
        g.gain.setValueAtTime(0.15, t + i * 0.08);
        g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.08 + 0.55);
        osc.connect(g);
        g.connect(c.destination);
        osc.start(t + i * 0.08);
        osc.stop(t + i * 0.08 + 0.58);
      });
    }
  }

  const sfx = new SoundFX();

  // ---------- Level Definitions (All 10 Levels) ----------
  const LEVELS = [
    {
      id: 1,
      name: "Blacksmith Training",
      timer: 90,
      reverseEvery: 0,
      ratios: [[1, 1], [1, 2]],
      conveyors: [],
      hazards: [],
    },
    {
      id: 2,
      name: "Cinder-Hearth Challenge",
      timer: 105,
      reverseEvery: 3,
      ratios: [[1, 1], [1, 2], [2, 1]],
      conveyors: [
        { x: 110, y: 120, w: 720, h: 46, speed: 55, dir: 1 },
        { x: 110, y: 460, w: 720, h: 46, speed: 55, dir: -1 },
      ],
      hazards: [
        { type: "linear", x: 320, y: 240, vx: 75, vy: 0, r: 16, minX: 160, maxX: 760 },
      ],
    },
    {
      id: 3,
      name: "Twin-Bellows Forge",
      timer: 110,
      reverseEvery: 0,
      ratios: [[1, 2], [2, 3], [3, 2]],
      conveyors: [
        { x: 100, y: 115, w: 740, h: 44, speed: 68, dir: 1 },
        { x: 100, y: 465, w: 740, h: 44, speed: 68, dir: -1 },
      ],
      hazards: [
        { type: "vertical", x: 300, y: 200, vy: 90, r: 16, minY: 130, maxY: 470 },
        { type: "vertical", x: 640, y: 400, vy: -95, r: 16, minY: 130, maxY: 470 },
      ],
    },
    {
      id: 4,
      name: "Tempered Steel Cadence",
      timer: 115,
      reverseEvery: 3,
      ratios: [[1, 1], [1, 2], [1, 3], [3, 1]],
      conveyors: [
        { x: 100, y: 110, w: 740, h: 42, speed: 82, dir: 1 },
        { x: 100, y: 470, w: 740, h: 42, speed: 82, dir: -1 },
      ],
      hazards: [
        { type: "diag", x: 240, y: 180, vx: 88, vy: 70, r: 16 },
        { type: "diag", x: 680, y: 420, vx: -84, vy: -74, r: 16 },
      ],
    },
    {
      id: 5,
      name: "Quenching Trough Crossing",
      timer: 120,
      reverseEvery: 3,
      ratios: [[1, 2], [2, 3], [3, 4], [4, 3]],
      conveyors: [
        { x: 100, y: 102, w: 740, h: 40, speed: 62, dir: 1 },
        { x: 100, y: 282, w: 740, h: 40, speed: 95, dir: -1 },
        { x: 100, y: 472, w: 740, h: 40, speed: 78, dir: 1 },
      ],
      hazards: [
        { type: "orbit", cx: 320, cy: 290, rx: 110, ry: 75, speed: 1.5, angle: 0, r: 15 },
        { type: "orbit", cx: 630, cy: 290, rx: 110, ry: 75, speed: -1.65, angle: 2.1, r: 15 },
        { type: "linear", x: 470, y: 160, vx: 95, vy: 0, r: 14, minX: 160, maxX: 760 },
      ],
    },
    {
      id: 6,
      name: "Anvil Resonance",
      timer: 125,
      reverseEvery: 3,
      ratios: [[1, 3], [2, 3], [3, 2], [3, 4], [4, 1]],
      conveyors: [
        { x: 100, y: 102, w: 740, h: 38, speed: 90, dir: -1 },
        { x: 100, y: 475, w: 740, h: 38, speed: 95, dir: 1 },
      ],
      hazards: [
        { type: "linear", x: 200, y: 185, vx: 135, vy: 0, r: 15, minX: 140, maxX: 780 },
        { type: "linear", x: 700, y: 310, vx: -145, vy: 0, r: 15, minX: 140, maxX: 780 },
        { type: "vertical", x: 480, y: 200, vy: 115, r: 15, minY: 120, maxY: 480 },
      ],
    },
    {
      id: 7,
      name: "Slag-River Symphony",
      timer: 130,
      reverseEvery: 3,
      ratios: [[1, 4], [2, 5], [3, 5], [4, 3], [5, 2]],
      conveyors: [
        { x: 96, y: 98, w: 748, h: 38, speed: 106, dir: 1 },
        { x: 96, y: 286, w: 748, h: 38, speed: 112, dir: -1 },
        { x: 96, y: 476, w: 748, h: 38, speed: 100, dir: 1 },
      ],
      hazards: [
        { type: "orbit", cx: 280, cy: 230, rx: 95, ry: 68, speed: 1.9, angle: 0, r: 16 },
        { type: "orbit", cx: 650, cy: 365, rx: 105, ry: 72, speed: -2.0, angle: 1.2, r: 16 },
        { type: "diag", x: 460, y: 150, vx: 115, vy: 92, r: 15 },
        { type: "linear", x: 350, y: 430, vx: -130, vy: 0, r: 15, minX: 140, maxX: 780 },
      ],
    },
    {
      id: 8,
      name: "Crucible Overdrive",
      timer: 135,
      reverseEvery: 3,
      ratios: [[1, 2], [1, 3], [2, 3], [3, 2], [3, 5], [5, 3]],
      conveyors: [
        { x: 96, y: 95, w: 748, h: 36, speed: 115, dir: 1 },
        { x: 96, y: 285, w: 748, h: 36, speed: 120, dir: -1 },
        { x: 96, y: 478, w: 748, h: 36, speed: 115, dir: 1 },
      ],
      hazards: [
        { type: "diag", x: 200, y: 150, vx: 125, vy: 95, r: 15 },
        { type: "diag", x: 740, y: 430, vx: -120, vy: -98, r: 15 },
        { type: "vertical", x: 360, y: 180, vy: 130, r: 15, minY: 115, maxY: 485 },
        { type: "vertical", x: 580, y: 420, vy: -130, r: 15, minY: 115, maxY: 485 },
        { type: "orbit", cx: 470, cy: 300, rx: 140, ry: 90, speed: 1.85, angle: 0.7, r: 15 },
      ],
    },
    {
      id: 9,
      name: "Obsidian Chord",
      timer: 140,
      reverseEvery: 3,
      ratios: [[1, 4], [2, 5], [3, 4], [4, 3], [5, 2], [5, 4]],
      conveyors: [
        { x: 96, y: 95, w: 748, h: 36, speed: 122, dir: -1 },
        { x: 96, y: 285, w: 748, h: 36, speed: 128, dir: 1 },
        { x: 96, y: 478, w: 748, h: 36, speed: 122, dir: -1 },
      ],
      hazards: [
        { type: "orbit", cx: 300, cy: 220, rx: 100, ry: 75, speed: 2.15, angle: 0, r: 15 },
        { type: "orbit", cx: 640, cy: 220, rx: 100, ry: 75, speed: -2.15, angle: 1.5, r: 15 },
        { type: "orbit", cx: 470, cy: 400, rx: 130, ry: 68, speed: 2.25, angle: 3.1, r: 15 },
        { type: "linear", x: 240, y: 310, vx: 165, vy: 0, r: 14, minX: 130, maxX: 790 },
        { type: "vertical", x: 220, y: 300, vy: 140, r: 14, minY: 115, maxY: 485 },
        { type: "vertical", x: 720, y: 300, vy: -140, r: 14, minY: 115, maxY: 485 },
      ],
    },
    {
      id: 10,
      name: "Heart of the Cinder-Hearth",
      timer: 145,
      reverseEvery: 3,
      ratios: [[1, 3], [2, 5], [3, 5], [4, 3], [5, 3], [5, 2]],
      conveyors: [
        { x: 96, y: 92, w: 748, h: 36, speed: 130, dir: 1 },
        { x: 96, y: 284, w: 748, h: 36, speed: 138, dir: -1 },
        { x: 96, y: 480, w: 748, h: 36, speed: 130, dir: 1 },
      ],
      hazards: [
        { type: "orbit", cx: 290, cy: 210, rx: 95, ry: 68, speed: 2.2, angle: 0, r: 15 },
        { type: "orbit", cx: 650, cy: 210, rx: 95, ry: 68, speed: -2.2, angle: 2.0, r: 15 },
        { type: "orbit", cx: 470, cy: 390, rx: 140, ry: 72, speed: 2.35, angle: 0.8, r: 15 },
        { type: "diag", x: 180, y: 140, vx: 135, vy: 102, r: 14 },
        { type: "diag", x: 760, y: 440, vx: -135, vy: -102, r: 14 },
        { type: "linear", x: 420, y: 285, vx: 175, vy: 0, r: 14, minX: 130, maxX: 790 },
        { type: "vertical", x: 470, y: 180, vy: 150, r: 14, minY: 110, maxY: 485 },
      ],
    },
  ];

  // ---------- Game State ----------
  const STRING_X1 = 150;
  const STRING_X2 = 770;
  const STRING_LEN = STRING_X2 - STRING_X1;
  const RATIO_TOLERANCE = 0.032;

  const state = {
    mode: "menu", // menu | playing | paused | complete | gameover | victory
    levelIndex: 0,
    totalScore: 0,
    levelScore: 0,
    lives: 3,
    timer: 90,
    activations: 0,
    totalActivationsSinceReverse: 0,
    selectedString: 0,
    bridgeControlMode: false,
    draggingString: -1,
    exitUnlocked: false,
    exitFlash: 0,
    time: 0,
    shake: 0,
    strings: [],
    conveyors: [],
    hazards: [],
    particles: [],
    floats: [],
    player: {
      x: 78,
      y: 300,
      r: 16,
      speed: 215,
      facing: 1,
      walkAnim: 0,
      invuln: 0,
    },
    exit: { x: 868, y: 245, w: 62, h: 110 },
  };

  const keys = new Set();

  // ---------- Ambient Menu Particles ----------
  function spawnAmbientParticle(isMenu = false) {
    if (Math.random() < (isMenu ? 0.55 : 0.25)) {
      const fromLeft = Math.random() < 0.5;
      state.particles.push({
        x: isMenu ? Math.random() * W : (fromLeft ? 10 + Math.random() * 75 : W - 85 + Math.random() * 75),
        y: isMenu ? H - 5 : H - 20 - Math.random() * 120,
        vx: (Math.random() - 0.5) * 32,
        vy: -35 - Math.random() * (isMenu ? 95 : 55),
        size: 1.5 + Math.random() * 3.2,
        life: 0,
        maxLife: 1.4 + Math.random() * 1.8,
        kind: Math.random() < 0.28 ? "smoke" : "spark",
      });
    }
  }

  function spawnBurst(x, y, color = "#ffab3d", count = 18) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 165;
      state.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: 2 + Math.random() * 3.5,
        life: 0,
        maxLife: 0.4 + Math.random() * 0.45,
        kind: "burst",
        color,
      });
    }
  }

  function addFloat(x, y, text, color = "#ffd166") {
    state.floats.push({ x, y, text, color, life: 0, maxLife: 1.15 });
  }

  // ---------- Ratio Helpers ----------
  function gcd(a, b) {
    a = Math.abs(a);
    b = Math.abs(b);
    while (b) {
      const t = b;
      b = a % b;
      a = t;
    }
    return a || 1;
  }

  function ratioFraction(a, b) {
    return a / (a + b);
  }

  function formatCurrentRatio(pos) {
    const left = Math.max(1, Math.round(pos * 12));
    const right = Math.max(1, 12 - left);
    const g = gcd(left, right);
    return `${left / g}:${right / g}`;
  }

  function isRatioMatch(pos, targetA, targetB) {
    const targetPos = ratioFraction(targetA, targetB);
    return Math.abs(pos - targetPos) <= RATIO_TOLERANCE;
  }

  // ---------- Screen & Level Management ----------
  function showScreen(name) {
    Object.values(screens).forEach((el) => el.classList.remove("active"));
    if (name && screens[name]) screens[name].classList.add("active");
    const playingUI = name === null || name === "pause" || name === "complete" || name === "gameover" || name === "victory";
    hudEl.classList.toggle("hidden", !playingUI);
    controlsBarEl.classList.toggle("hidden", !playingUI);
  }

  function buildLevelGrid() {
    const grid = document.getElementById("level-grid");
    grid.innerHTML = "";
    LEVELS.forEach((lvl, idx) => {
      const btn = document.createElement("button");
      btn.className = "level-btn";
      btn.innerHTML = `<span class="num">${lvl.id}</span><span class="name">${lvl.name}</span><span class="meta">${lvl.ratios.length} strings • ${lvl.timer}s</span>`;
      btn.addEventListener("click", () => startLevel(idx, true));
      grid.appendChild(btn);
    });
  }

  function startLevel(index, resetScore = false) {
    state.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    const lvl = LEVELS[state.levelIndex];
    if (resetScore) {
      state.totalScore = 0;
      state.lives = 3;
    }
    state.levelScore = 0;
    state.timer = lvl.timer;
    state.activations = 0;
    state.totalActivationsSinceReverse = 0;
    state.selectedString = 0;
    state.bridgeControlMode = false;
    state.draggingString = -1;
    state.exitUnlocked = false;
    state.exitFlash = 0;
    state.shake = 0;
    state.floats = [];
    state.particles = [];

    // Space strings evenly vertically
    const n = lvl.ratios.length;
    const topY = n === 2 ? 215 : n === 3 ? 190 : n === 4 ? 170 : 148;
    const botY = n === 2 ? 395 : n === 3 ? 415 : n === 4 ? 430 : 450;
    state.strings = lvl.ratios.map(([a, b], i) => {
      const y = n === 1 ? 300 : topY + (botY - topY) * (i / (n - 1));
      const targetPos = ratioFraction(a, b);
      // Start bridge away from the target
      let startPos = 0.22 + ((i * 0.21) % 0.56);
      if (Math.abs(startPos - targetPos) < 0.14) {
        startPos = targetPos < 0.5 ? Math.min(0.84, targetPos + 0.26) : Math.max(0.16, targetPos - 0.26);
      }
      return {
        index: i,
        y,
        targetA: a,
        targetB: b,
        targetPos,
        pos: startPos,
        tuned: false,
        vibe: 0,
        errorFlash: 0,
      };
    });

    state.conveyors = lvl.conveyors.map((c) => ({ ...c }));
    state.hazards = lvl.hazards.map((h) => ({ ...h, x: h.x || h.cx, y: h.y || h.cy }));

    state.player.x = 76;
    state.player.y = 300;
    state.player.invuln = 1.2;
    state.player.facing = 1;

    state.mode = "playing";
    showScreen(null);
    updateHUD();
  }

  function updateHUD() {
    const lvl = LEVELS[state.levelIndex];
    hudLevel.textContent = `${lvl.id}/${LEVELS.length}`;
    hudScore.textContent = `${state.totalScore + state.levelScore}`;
    hudLives.textContent = "❤️".repeat(Math.max(0, state.lives)) + "🖤".repeat(Math.max(0, 3 - state.lives));
    hudTimer.textContent = `${Math.max(0, Math.ceil(state.timer))}s`;
    hudTimer.style.color = state.timer <= 20 ? "#ff5c5c" : "#f7eadf";

    const s = state.strings[state.selectedString];
    if (s) {
      hudTarget.textContent = `${s.targetA}:${s.targetB}`;
      hudCurrent.textContent = formatCurrentRatio(s.pos);
      const match = isRatioMatch(s.pos, s.targetA, s.targetB);
      hudCurrent.style.color = s.tuned ? "#5be37d" : match ? "#ffd166" : "#f7eadf";
    }
    hudActivations.textContent = `${state.activations}/${state.strings.length}`;
    modeIndicator.textContent = state.bridgeControlMode ? `MODE: BRIDGE #${state.selectedString + 1}` : "MODE: WALK";
  }

  // ---------- Actions ----------
  function confirmSelectedString() {
    if (state.mode !== "playing") return;
    const s = state.strings[state.selectedString];
    if (!s || s.tuned) return;
    const bx = STRING_X1 + s.pos * STRING_LEN;
    s.vibe = 1;
    sfx.pluck(s.pos);

    if (isRatioMatch(s.pos, s.targetA, s.targetB)) {
      s.pos = s.targetPos;
      s.tuned = true;
      state.activations++;
      state.totalActivationsSinceReverse++;
      const pts = 250 + state.levelIndex * 50;
      state.levelScore += pts;
      sfx.success();
      spawnBurst(bx, s.y, "#5be37d", 24);
      addFloat(bx, s.y - 24, `TUNED! +${pts}`, "#5be37d");

      const lvl = LEVELS[state.levelIndex];
      if (lvl.reverseEvery > 0 && state.conveyors.length > 0 && state.totalActivationsSinceReverse % lvl.reverseEvery === 0) {
        state.conveyors.forEach((c) => { c.dir *= -1; });
        sfx.reverse();
        addFloat(W / 2, 72, "BELTS REVERSED!", "#ffab3d");
        state.shake = 6;
      }

      // Check exit unlock
      if (state.activations >= state.strings.length && !state.exitUnlocked) {
        state.exitUnlocked = true;
        state.exitFlash = 1.5;
        sfx.unlock();
        spawnBurst(state.exit.x + state.exit.w / 2, state.exit.y + state.exit.h / 2, "#ffd166", 32);
        addFloat(state.exit.x - 10, state.exit.y - 16, "EXIT UNLOCKED!", "#ffd166");
      }

      // Auto-select next untuned string
      const next = state.strings.findIndex((st) => !st.tuned);
      if (next !== -1) state.selectedString = next;
    } else {
      s.errorFlash = 0.6;
      state.shake = 4;
      sfx.error();
      spawnBurst(bx, s.y, "#ff4d4d", 14);
      addFloat(bx, s.y - 24, "OFF RATIO", "#ff6b6b");
    }
    updateHUD();
  }

  function damagePlayer(reason = "Hit by charcoal draft!") {
    if (state.player.invuln > 0 || state.mode !== "playing") return;
    state.lives--;
    state.player.invuln = 1.6;
    state.shake = 10;
    sfx.hit();
    spawnBurst(state.player.x, state.player.y, "#ff4d4d", 26);
    addFloat(state.player.x, state.player.y - 28, reason, "#ff6b6b");
    updateHUD();
    if (state.lives <= 0) {
      triggerGameOver("You ran out of lives in the furnace.");
    }
  }

  function triggerLevelComplete() {
    const timeBonus = Math.round(Math.max(0, state.timer) * 10);
    state.levelScore += timeBonus;
    state.totalScore += state.levelScore;
    sfx.levelWin();

    if (state.levelIndex >= LEVELS.length - 1) {
      state.mode = "victory";
      document.getElementById("stat-vic-score").textContent = `${state.totalScore}`;
      document.getElementById("stat-vic-lives").textContent = `${state.lives}`;
      showScreen("victory");
    } else {
      state.mode = "complete";
      const lvl = LEVELS[state.levelIndex];
      document.getElementById("complete-subtitle").textContent = `${lvl.name} mastered!`;
      document.getElementById("stat-time-bonus").textContent = `+${timeBonus}`;
      document.getElementById("stat-level-score").textContent = `+${state.levelScore}`;
      document.getElementById("stat-total-score").textContent = `${state.totalScore}`;
      showScreen("complete");
    }
    updateHUD();
  }

  function triggerGameOver(reason) {
    state.mode = "gameover";
    document.getElementById("gameover-reason").textContent = reason;
    document.getElementById("stat-go-level").textContent = `Level ${state.levelIndex + 1}`;
    document.getElementById("stat-go-score").textContent = `${state.totalScore + state.levelScore}`;
    showScreen("gameover");
  }

  function togglePause() {
    if (state.mode === "playing") {
      state.mode = "paused";
      showScreen("pause");
    } else if (state.mode === "paused") {
      state.mode = "playing";
      showScreen(null);
    }
  }

  // ---------- Input Handling ----------
  window.addEventListener("keydown", (e) => {
    const code = e.code;
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space", "Tab"].includes(code)) {
      e.preventDefault();
    }
    keys.add(code);

    if (code === "KeyP" || code === "Escape") {
      if (state.mode === "playing" || state.mode === "paused") togglePause();
      return;
    }

    if (state.mode !== "playing") return;

    if (code.startsWith("Digit")) {
      const n = parseInt(code.slice(5), 10) - 1;
      if (n >= 0 && n < state.strings.length) {
        state.selectedString = n;
        state.strings[n].vibe = 0.5;
        sfx.pluck(state.strings[n].pos);
        updateHUD();
      }
    } else if (code === "KeyE" || code === "Tab") {
      state.bridgeControlMode = !state.bridgeControlMode;
      // Pick closest string when entering bridge mode
      if (state.bridgeControlMode) {
        let best = state.selectedString;
        let bestDist = Infinity;
        state.strings.forEach((s, i) => {
          const d = Math.abs(state.player.y - s.y);
          if (d < bestDist && !s.tuned) {
            bestDist = d;
            best = i;
          }
        });
        state.selectedString = best;
      }
      updateHUD();
    } else if (code === "Space" || code === "Enter") {
      confirmSelectedString();
    }
  });

  window.addEventListener("keyup", (e) => {
    keys.delete(e.code);
  });

  function getCanvasPos(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = W / rect.width;
    const scaleY = H / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  }

  canvas.addEventListener("pointerdown", (e) => {
    if (state.mode !== "playing") return;
    const p = getCanvasPos(e);
    let hitIdx = -1;
    state.strings.forEach((s, i) => {
      const bx = STRING_X1 + s.pos * STRING_LEN;
      if (Math.abs(p.y - s.y) <= 22 && p.x >= STRING_X1 - 20 && p.x <= STRING_X2 + 20) {
        if (Math.abs(p.x - bx) <= 28 || hitIdx === -1) hitIdx = i;
      }
    });
    if (hitIdx !== -1) {
      state.selectedString = hitIdx;
      state.strings[hitIdx].vibe = 0.7;
      sfx.pluck(state.strings[hitIdx].pos);
      if (!state.strings[hitIdx].tuned) {
        state.draggingString = hitIdx;
        state.strings[hitIdx].pos = Math.max(0.08, Math.min(0.92, (p.x - STRING_X1) / STRING_LEN));
        canvas.setPointerCapture(e.pointerId);
      }
      updateHUD();
    }
  });

  canvas.addEventListener("pointermove", (e) => {
    if (state.draggingString === -1 || state.mode !== "playing") return;
    const p = getCanvasPos(e);
    const s = state.strings[state.draggingString];
    if (s && !s.tuned) {
      s.pos = Math.max(0.08, Math.min(0.92, (p.x - STRING_X1) / STRING_LEN));
      updateHUD();
    }
  });

  canvas.addEventListener("pointerup", () => {
    if (state.draggingString !== -1) {
      const s = state.strings[state.draggingString];
      if (s && !s.tuned && isRatioMatch(s.pos, s.targetA, s.targetB)) {
        confirmSelectedString();
      }
      state.draggingString = -1;
    }
  });

  // ---------- Button Bindings ----------
  document.getElementById("btn-play").addEventListener("click", () => startLevel(0, true));
  document.getElementById("btn-select-level").addEventListener("click", () => showScreen("levels"));
  document.getElementById("btn-how-to-play").addEventListener("click", () => showScreen("howto"));
  document.getElementById("btn-levels-back").addEventListener("click", () => showScreen("menu"));
  document.getElementById("btn-howto-back").addEventListener("click", () => showScreen("menu"));
  btnMenuSound.addEventListener("click", () => sfx.toggle());
  btnHudSound.addEventListener("click", () => sfx.toggle());
  document.getElementById("btn-hud-pause").addEventListener("click", togglePause);
  document.getElementById("btn-resume").addEventListener("click", togglePause);
  document.getElementById("btn-pause-restart").addEventListener("click", () => startLevel(state.levelIndex, false));
  document.getElementById("btn-pause-menu").addEventListener("click", () => { state.mode = "menu"; showScreen("menu"); });
  document.getElementById("btn-next-level").addEventListener("click", () => startLevel(state.levelIndex + 1, false));
  document.getElementById("btn-complete-restart").addEventListener("click", () => startLevel(state.levelIndex, false));
  document.getElementById("btn-complete-menu").addEventListener("click", () => { state.mode = "menu"; showScreen("menu"); });
  document.getElementById("btn-go-restart").addEventListener("click", () => startLevel(state.levelIndex, true));
  document.getElementById("btn-go-menu").addEventListener("click", () => { state.mode = "menu"; showScreen("menu"); });
  document.getElementById("btn-vic-replay").addEventListener("click", () => startLevel(0, true));
  document.getElementById("btn-vic-menu").addEventListener("click", () => { state.mode = "menu"; showScreen("menu"); });

  // ---------- Update Loop ----------
  function update(dt) {
    state.time += dt;
    spawnAmbientParticle(state.mode === "menu");

    // Update particles
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        state.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind === "smoke") p.size += dt * 6;
    }

    // Update floating texts
    for (let i = state.floats.length - 1; i >= 0; i--) {
      const f = state.floats[i];
      f.life += dt;
      f.y -= 28 * dt;
      if (f.life >= f.maxLife) state.floats.splice(i, 1);
    }

    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 24);
    if (state.exitFlash > 0) state.exitFlash = Math.max(0, state.exitFlash - dt);

    if (state.mode !== "playing") return;

    // Timer
    state.timer -= dt;
    if (state.timer <= 0) {
      state.timer = 0;
      triggerGameOver("The forge fire went cold — time ran out!");
      return;
    }

    // Strings vibration decay
    state.strings.forEach((s) => {
      if (s.vibe > 0) s.vibe = Math.max(0, s.vibe - dt * 2.2);
      if (s.errorFlash > 0) s.errorFlash = Math.max(0, s.errorFlash - dt * 2.0);
    });

    // Player / Bridge Controls
    const left = keys.has("KeyA") || keys.has("ArrowLeft");
    const right = keys.has("KeyD") || keys.has("ArrowRight");
    const up = keys.has("KeyW") || keys.has("ArrowUp");
    const down = keys.has("KeyS") || keys.has("ArrowDown");

    const pl = state.player;
    if (pl.invuln > 0) pl.invuln = Math.max(0, pl.invuln - dt);

    if (state.bridgeControlMode) {
      const s = state.strings[state.selectedString];
      if (s && !s.tuned) {
        const move = (right ? 1 : 0) - (left ? 1 : 0);
        if (move !== 0) {
          s.pos = Math.max(0.08, Math.min(0.92, s.pos + move * 0.42 * dt));
        }
      }
      if (up && !keys.has("_lockUp")) {
        state.selectedString = (state.selectedString - 1 + state.strings.length) % state.strings.length;
        keys.add("_lockUp");
      }
      if (!up) keys.delete("_lockUp");
      if (down && !keys.has("_lockDown")) {
        state.selectedString = (state.selectedString + 1) % state.strings.length;
        keys.add("_lockDown");
      }
      if (!down) keys.delete("_lockDown");
    } else {
      let vx = (right ? 1 : 0) - (left ? 1 : 0);
      let vy = (down ? 1 : 0) - (up ? 1 : 0);
      if (vx !== 0 && vy !== 0) {
        const inv = 1 / Math.SQRT2;
        vx *= inv;
        vy *= inv;
      }
      if (vx !== 0) pl.facing = vx > 0 ? 1 : -1;
      if (vx !== 0 || vy !== 0) pl.walkAnim += dt * 11;

      pl.x += vx * pl.speed * dt;
      pl.y += vy * pl.speed * dt;
    }

    // Conveyor push
    state.conveyors.forEach((c) => {
      if (pl.x >= c.x && pl.x <= c.x + c.w && pl.y >= c.y && pl.y <= c.y + c.h) {
        pl.x += c.speed * c.dir * dt;
      }
    });

    // Clamp player inside workshop walls
    pl.x = Math.max(46, Math.min(W - 36, pl.x));
    pl.y = Math.max(66, Math.min(H - 42, pl.y));

    // Hazards update + collision
    state.hazards.forEach((h) => {
      if (h.type === "linear") {
        h.x += h.vx * dt;
        if (h.x < h.minX) { h.x = h.minX; h.vx = Math.abs(h.vx); }
        if (h.x > h.maxX) { h.x = h.maxX; h.vx = -Math.abs(h.vx); }
      } else if (h.type === "vertical") {
        h.y += h.vy * dt;
        if (h.y < h.minY) { h.y = h.minY; h.vy = Math.abs(h.vy); }
        if (h.y > h.maxY) { h.y = h.maxY; h.vy = -Math.abs(h.vy); }
      } else if (h.type === "diag") {
        h.x += h.vx * dt;
        h.y += h.vy * dt;
        if (h.x < 115 || h.x > W - 125) h.vx *= -1;
        if (h.y < 95 || h.y > H - 75) h.vy *= -1;
      } else if (h.type === "orbit") {
        h.angle += h.speed * dt;
        h.x = h.cx + Math.cos(h.angle) * h.rx;
        h.y = h.cy + Math.sin(h.angle) * h.ry;
      }

      const dx = pl.x - h.x;
      const dy = pl.y - h.y;
      if (dx * dx + dy * dy < (pl.r + h.r - 4) * (pl.r + h.r - 4)) {
        damagePlayer("Scorched!");
      }
    });

    // Exit check
    if (state.exitUnlocked) {
      const ex = state.exit;
      if (pl.x >= ex.x && pl.x <= ex.x + ex.w && pl.y >= ex.y && pl.y <= ex.y + ex.h) {
        triggerLevelComplete();
        return;
      }
    }

    updateHUD();
  }

  // ---------- Render Loop ----------
  function drawBackground() {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, "#1c0f0a");
    grad.addColorStop(0.5, "#26140d");
    grad.addColorStop(1, "#140a07");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Subtle brick / stone floor tiles
    ctx.strokeStyle = "rgba(255, 130, 50, 0.055)";
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 64) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y < H; y += 64) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    // Glowing side furnaces
    const pulse = 0.85 + Math.sin(state.time * 5.2) * 0.15;
    const drawFurnace = (x, y) => {
      const rg = ctx.createRadialGradient(x, y, 8, x, y, 120 * pulse);
      rg.addColorStop(0, "rgba(255, 180, 70, 0.55)");
      rg.addColorStop(0.45, "rgba(255, 90, 20, 0.22)");
      rg.addColorStop(1, "rgba(255, 60, 0, 0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(x, y, 120 * pulse, 0, Math.PI * 2);
      ctx.fill();
    };
    drawFurnace(42, H - 55);
    drawFurnace(W - 42, H - 55);
    drawFurnace(W / 2, 22);

    // Stone border walls
    ctx.strokeStyle = "#5c3422";
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, W - 10, H - 10);

    // Decorative Anvil (bottom left)
    ctx.fillStyle = "#3a2d28";
    ctx.fillRect(28, H - 48, 56, 16);
    ctx.fillRect(42, H - 62, 28, 16);
    ctx.fillStyle = "#5a463e";
    ctx.beginPath();
    ctx.moveTo(22, H - 62);
    ctx.lineTo(90, H - 62);
    ctx.lineTo(78, H - 74);
    ctx.lineTo(34, H - 74);
    ctx.closePath();
    ctx.fill();
  }

  function drawConveyors() {
    state.conveyors.forEach((c) => {
      ctx.fillStyle = "#2b201c";
      ctx.strokeStyle = "#6e432e";
      ctx.lineWidth = 2;
      ctx.fillRect(c.x, c.y, c.w, c.h);
      ctx.strokeRect(c.x, c.y, c.w, c.h);

      // Animated chevrons
      const offset = ((state.time * c.speed * c.dir) % 36 + 36) % 36;
      ctx.save();
      ctx.beginPath();
      ctx.rect(c.x + 2, c.y + 2, c.w - 4, c.h - 4);
      ctx.clip();
      ctx.strokeStyle = "rgba(255, 165, 70, 0.45)";
      ctx.lineWidth = 3;
      for (let x = c.x - 36 + offset; x < c.x + c.w + 36; x += 36) {
        const midY = c.y + c.h / 2;
        ctx.beginPath();
        if (c.dir > 0) {
          ctx.moveTo(x - 8, midY - 9);
          ctx.lineTo(x + 4, midY);
          ctx.lineTo(x - 8, midY + 9);
        } else {
          ctx.moveTo(x + 8, midY - 9);
          ctx.lineTo(x - 4, midY);
          ctx.lineTo(x + 8, midY + 9);
        }
        ctx.stroke();
      }
      ctx.restore();
    });
  }

  function drawStrings() {
    state.strings.forEach((s, i) => {
      const selected = i === state.selectedString;
      const bx = STRING_X1 + s.pos * STRING_LEN;
      const tx = STRING_X1 + s.targetPos * STRING_LEN;
      const match = isRatioMatch(s.pos, s.targetA, s.targetB);

      // Anchor posts
      ctx.fillStyle = "#4d3124";
      ctx.fillRect(STRING_X1 - 12, s.y - 16, 12, 32);
      ctx.fillRect(STRING_X2, s.y - 16, 12, 32);

      // Target guide marker
      ctx.strokeStyle = s.tuned ? "rgba(91, 227, 125, 0.55)" : "rgba(255, 209, 102, 0.45)";
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(tx, s.y - 22);
      ctx.lineTo(tx, s.y + 22);
      ctx.stroke();
      ctx.setLineDash([]);

      // String vibration amplitude
      const amp = s.vibe * Math.sin(state.time * 58 + i) * 7;

      // Left segment
      ctx.strokeStyle = s.tuned ? "#5be37d" : s.errorFlash > 0 ? "#ff4d4d" : selected ? "#ffbe55" : "#d69f6b";
      ctx.lineWidth = selected ? 3.5 : 2.5;
      ctx.beginPath();
      ctx.moveTo(STRING_X1, s.y);
      ctx.quadraticCurveTo((STRING_X1 + bx) / 2, s.y + amp, bx, s.y);
      ctx.stroke();

      // Right segment
      ctx.beginPath();
      ctx.moveTo(bx, s.y);
      ctx.quadraticCurveTo((bx + STRING_X2) / 2, s.y - amp, STRING_X2, s.y);
      ctx.stroke();

      // Movable mechanical bridge
      ctx.fillStyle = s.tuned ? "#3cd062" : match ? "#ffd166" : selected ? "#ff7a24" : "#8b5235";
      ctx.strokeStyle = "#fff1dc";
      ctx.lineWidth = selected ? 2.5 : 1.2;
      ctx.beginPath();
      ctx.roundRect(bx - 10, s.y - 17, 20, 34, 5);
      ctx.fill();
      ctx.stroke();

      // Target ratio badge on left anchor
      ctx.fillStyle = s.tuned ? "#5be37d" : "#ffd166";
      ctx.font = "bold 12px Segoe UI, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(`${s.targetA}:${s.targetB}`, STRING_X1 - 18, s.y + 4);

      // Current ratio badge above bridge
      ctx.fillStyle = s.tuned ? "#5be37d" : match ? "#ffd166" : "#f7eadf";
      ctx.font = "bold 11px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(formatCurrentRatio(s.pos), bx, s.y - 23);

      // String index
      ctx.fillStyle = "rgba(255,255,255,0.65)";
      ctx.font = "bold 10px Segoe UI, sans-serif";
      ctx.fillText(`${i + 1}`, bx, s.y + 4);
    });
  }

  function drawExitGate() {
    const ex = state.exit;
    const open = state.exitUnlocked;
    ctx.save();
    if (open) {
      const glow = ctx.createRadialGradient(ex.x + ex.w / 2, ex.y + ex.h / 2, 10, ex.x + ex.w / 2, ex.y + ex.h / 2, 85);
      glow.addColorStop(0, "rgba(255, 220, 110, 0.7)");
      glow.addColorStop(1, "rgba(255, 140, 20, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(ex.x + ex.w / 2, ex.y + ex.h / 2, 85, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = open ? "#3d2e10" : "#1e120d";
    ctx.strokeStyle = open ? "#ffd166" : "#5e3828";
    ctx.lineWidth = open ? 4 : 3;
    ctx.beginPath();
    ctx.roundRect(ex.x, ex.y, ex.w, ex.h, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = open ? "#ffd166" : "#8f6b58";
    ctx.font = "bold 12px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(open ? "EXIT" : "LOCKED", ex.x + ex.w / 2, ex.y + ex.h / 2 + 4);
    ctx.restore();
  }

  function drawHazards() {
    state.hazards.forEach((h) => {
      ctx.save();
      const pulse = 1 + Math.sin(state.time * 9 + h.x) * 0.12;
      const g = ctx.createRadialGradient(h.x, h.y, 2, h.x, h.y, h.r * 1.9 * pulse);
      g.addColorStop(0, "#fff0a8");
      g.addColorStop(0.35, "#ff5500");
      g.addColorStop(0.7, "rgba(120, 25, 10, 0.65)");
      g.addColorStop(1, "rgba(60, 10, 0, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(h.x, h.y, h.r * 1.9 * pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#2b0d06";
      ctx.strokeStyle = "#ff8533";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(h.x, h.y, h.r * 0.72, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });
  }

  function drawPlayer() {
    const pl = state.player;
    if (pl.invuln > 0 && Math.floor(pl.invuln * 14) % 2 === 0) return;

    const bob = Math.sin(pl.walkAnim) * 2.5;
    ctx.save();
    ctx.translate(pl.x, pl.y + bob);

    // Shadow
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.beginPath();
    ctx.ellipse(0, 16, 15, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Apron / Body
    ctx.fillStyle = "#6d3b22";
    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-11, -4, 22, 20, 5);
    ctx.fill();
    ctx.stroke();

    // Head
    ctx.fillStyle = "#f2c6a0";
    ctx.beginPath();
    ctx.arc(0, -10, 10, 0, Math.PI * 2);
    ctx.fill();

    // Smith cap/band
    ctx.fillStyle = "#2f1b14";
    ctx.beginPath();
    ctx.arc(0, -13, 10, Math.PI, 0);
    ctx.fill();

    // Hammer
    ctx.fillStyle = "#a8988f";
    ctx.fillRect(pl.facing * 12 - 4, -8, 8, 12);
    ctx.fillStyle = "#5c341d";
    ctx.fillRect(pl.facing * 12 - 2, 2, 4, 12);

    ctx.restore();
  }

  function drawParticles() {
    state.particles.forEach((p) => {
      const a = 1 - p.life / p.maxLife;
      ctx.save();
      ctx.globalAlpha = Math.max(0, a);
      if (p.kind === "smoke") {
        ctx.fillStyle = "#3d2a24";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = p.color || (Math.random() < 0.5 ? "#ffae3d" : "#ff6b1a");
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });
  }

  function drawFloats() {
    state.floats.forEach((f) => {
      const a = 1 - f.life / f.maxLife;
      ctx.save();
      ctx.globalAlpha = Math.max(0, a);
      ctx.font = "bold 15px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#000";
      ctx.fillText(f.text, f.x + 1, f.y + 1);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    });
  }

  function render() {
    ctx.save();
    if (state.shake > 0) {
      ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
    }
    drawBackground();
    if (state.mode !== "menu" && state.mode !== "levels" && state.mode !== "howto") {
      drawConveyors();
      drawExitGate();
      drawStrings();
      drawHazards();
      drawPlayer();
    }
    drawParticles();
    drawFloats();
    ctx.restore();
  }

  // ---------- Main RAF Loop ----------
  let lastTs = performance.now();
  function loop(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  buildLevelGrid();
  sfx.updateButtons();
  showScreen("menu");
  requestAnimationFrame(loop);
})();
