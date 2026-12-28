// Level 2: Cat Burglar Mansion — Classic Bob-the-Robber style 3-story stealth heist!
// Sneak through a 3-floor cutaway house, hide in shadows/plushies, scratch-pick locked doors,
// dodge sweeping security cameras, flip switches to disable lasers, outsmart patrolling raccoons,
// collect cat-treat loot, manage stamina/weight, and smash out the Cracked Penthouse Window!

class Level2Controller {
  constructor(sound, renderer, callbacks) {
    this.sound = sound;
    this.renderer = renderer;
    this.callbacks = callbacks; // { getSkinId, onVictory, onReturnMenu }

    this.active = false;
    this.paused = false;
    this.phase = 'intro'; // 'intro' | 'play' | 'fallingAsleep' | 'failed' | 'won'
    this.time = 0;
    this.introT = 0;
    this.clanged = false;
    this.racEntered = false;

    // 3-Story Cutaway Mansion (Bob the Robber proportions!)
    // Floor 1 (Ground): y = 660 | Floor 2 (Mid): y = 460 | Floor 3 (Penthouse): y = 260 | Ceiling: y = 60
    this.worldW = 2480;
    this.worldH = 720;
    this.floorYs = [660, 460, 260]; // index 0 = Floor 1, 1 = Floor 2, 2 = Floor 3
    this.ceilingY = 60;

    this.keys = { left: false, right: false, up: false, down: false, interact: false };
    this.jumpQueued = false;
    this.tiredWarned = false;
    this.fatWarned = false;

    this.cam = { x: 0, y: 0 };
    this.popups = [];
    this.windowShards = [];
    this.pawprints = [];
    this.nextPawId = 1;
    this.lastPawX = 140;
    this.lastPawY = 660;

    this.score = 0;
    this.targetScore = 1000;
    this.requiredBreakWeight = 22;
    this.maxWeight = 30;
    this.sleepAnimT = 0;
    this.sleepReason = null;

    this.cat = this._makeInitialCat();
    this._buildMansion();
    this._bindInputs();
  }

  _makeInitialCat() {
    return {
      x: 135,
      y: 660,
      floor: 0,
      vx: 0,
      vy: 0,
      facing: 1,
      onGround: true,
      climbing: false,
      climbTargetY: 660,
      climbTargetFloor: 0,
      crawling: false,
      hidden: false,
      pickingDoor: null,
      wetTimer: 0,
      stamina: 100,
      weight: 10,
      displayFatness: 0,
      bonkCooldown: 0,
      runPhase: 0,
      scaleX: 1,
      scaleY: 1
    };
  }

  _buildMansion() {
    // Rooms per floor (decorative wallpaper color & label)
    this.rooms = [
      // Floor 1 (y: 460..660)
      { floor: 0, x: 40,   w: 580, wall: '#3c2e4d', name: 'ENTRY HALL' },
      { floor: 0, x: 620,  w: 620, wall: '#352b45', name: 'LIVING ROOM' },
      { floor: 0, x: 1240, w: 600, wall: '#3e324a', name: 'KITCHEN' },
      { floor: 0, x: 1840, w: 580, wall: '#312740', name: 'PANTRY' },
      // Floor 2 (y: 260..460)
      { floor: 1, x: 40,   w: 600, wall: '#362c48', name: 'LIBRARY' },
      { floor: 1, x: 640,  w: 620, wall: '#413152', name: 'SECURITY HALL' },
      { floor: 1, x: 1260, w: 580, wall: '#342a44', name: 'CAT LOUNGE' },
      { floor: 1, x: 1840, w: 580, wall: '#3c2e4c', name: 'CONTROL ROOM' },
      // Floor 3 (y: 60..260)
      { floor: 2, x: 40,   w: 640, wall: '#312642', name: 'ATTIC STORAGE' },
      { floor: 2, x: 680,  w: 640, wall: '#3d2c4f', name: 'LASER CORRIDOR' },
      { floor: 2, x: 1320, w: 560, wall: '#352946', name: 'TREAT VAULT' },
      { floor: 2, x: 1880, w: 540, wall: '#3e2d52', name: 'PENTHOUSE' }
    ];

    // Cat-Tree Climbing Posts / Stairs connecting Floor 1 <-> Floor 2 <-> Floor 3!
    this.climbers = [
      { x: 540,  fromFloor: 0, toFloor: 1 },
      { x: 1750, fromFloor: 0, toFloor: 1 },
      { x: 2290, fromFloor: 0, toFloor: 1 },
      { x: 210,  fromFloor: 1, toFloor: 2 },
      { x: 1180, fromFloor: 1, toFloor: 2 },
      { x: 2120, fromFloor: 1, toFloor: 2 }
    ];

    // Locked Doors (hold E / Space near a locked door to scratch-pick it open!)
    this.doors = [
      { id: 0, floor: 0, x: 1240, locked: true, progress: 0, dur: 0.95, open: false },
      { id: 1, floor: 1, x: 640,  locked: true, progress: 0, dur: 1.05, open: false },
      { id: 2, floor: 1, x: 1840, locked: true, progress: 0, dur: 1.05, open: false },
      { id: 3, floor: 2, x: 1320, locked: true, progress: 0, dur: 1.15, open: false }
    ];

    // Laser Gates + Wall Power Switches (classic Bob the Robber!)
    this.lasers = [
      { id: 'A', floor: 2, x: 960,  active: true, color: '#ff4757' },
      { id: 'B', floor: 2, x: 1880, active: true, color: '#ff4757' }
    ];
    this.switches = [
      { id: 'A', floor: 1, x: 1990, flipped: false, label: 'LASER A' },
      { id: 'B', floor: 2, x: 390,  flipped: false, label: 'LASER B' }
    ];

    // Sweeping Security Cameras mounted on room ceilings!
    this.cameras = [
      { floor: 0, x: 920,  minAngle: -0.65, maxAngle: 0.65, speed: 0.9,  phase: 0.2, angle: 0, alertT: 0 },
      { floor: 1, x: 950,  minAngle: -0.7,  maxAngle: 0.7,  speed: 1.05, phase: 1.6, angle: 0, alertT: 0 },
      { floor: 1, x: 1550, minAngle: -0.6,  maxAngle: 0.6,  speed: 0.95, phase: 3.1, angle: 0, alertT: 0 },
      { floor: 2, x: 1590, minAngle: -0.68, maxAngle: 0.68, speed: 1.1,  phase: 0.8, angle: 0, alertT: 0 }
    ];

    // Shadow Nooks & Plush Cat Hiding Spots (hold S / Down to become invisible to guards & cameras!)
    this.hideSpots = [
      { floor: 0, x: 360,  kind: 'shadow' },
      { floor: 0, x: 760,  kind: 'plush', color: '#f4a261', earColor: '#e76f51' },
      { floor: 0, x: 1110, kind: 'shadow' },
      { floor: 0, x: 1540, kind: 'plush', color: '#c9b6e4', earColor: '#9b7ec4' },
      { floor: 0, x: 2060, kind: 'shadow' },

      { floor: 1, x: 430,  kind: 'plush', color: '#95d5b2', earColor: '#52b788' },
      { floor: 1, x: 800,  kind: 'shadow' },
      { floor: 1, x: 1100, kind: 'plush', color: '#f7cad0', earColor: '#ff8fab' },
      { floor: 1, x: 1410, kind: 'shadow' },
      { floor: 1, x: 1690, kind: 'plush', color: '#f4a261', earColor: '#e76f51' },

      { floor: 2, x: 540,  kind: 'shadow' },
      { floor: 2, x: 830,  kind: 'plush', color: '#c9b6e4', earColor: '#9b7ec4' },
      { floor: 2, x: 1450, kind: 'shadow' },
      { floor: 2, x: 1740, kind: 'plush', color: '#95d5b2', earColor: '#52b788' }
    ];

    // Squeaky Mouse Traps & Water Bowls (hazard traps that alert the floor's raccoon guard to the spot!)
    this.mouseTraps = [
      { floor: 0, x: 1030, facing: -1, cooldown: 0, ringT: 0 },
      { floor: 1, x: 1340, facing: 1,  cooldown: 0, ringT: 0 },
      { floor: 2, x: 760,  facing: -1, cooldown: 0, ringT: 0 }
    ];
    this.waterBowls = [
      { floor: 0, x: 1640, cooldown: 0, ringT: 0 },
      { floor: 1, x: 720,  cooldown: 0, ringT: 0 },
      { floor: 2, x: 1520, cooldown: 0, ringT: 0 }
    ];

    // Litter Boxes (1 per floor to shed weight before 30 lbs!)
    this.litterBoxes = [
      { floor: 0, x: 1940, cooldown: 0 },
      { floor: 1, x: 310,  cooldown: 0 },
      { floor: 2, x: 1100, cooldown: 0 }
    ];

    // Non-respawning Cat Treats & Golden Treat Bowls (+100 pts / +200 pts, +stamina, +2 lbs!)
    this.treats = [
      // Floor 1
      { floor: 0, x: 690,  pts: 100, golden: false, eaten: false, phase: 0.2 },
      { floor: 0, x: 980,  pts: 100, golden: false, eaten: false, phase: 1.1 },
      { floor: 0, x: 1380, pts: 100, golden: false, eaten: false, phase: 2.0 },
      { floor: 0, x: 1900, pts: 100, golden: false, eaten: false, phase: 2.9 },
      { floor: 0, x: 2180, pts: 200, golden: true,  eaten: false, phase: 3.7 },
      // Floor 2
      { floor: 1, x: 520,  pts: 100, golden: false, eaten: false, phase: 0.6 },
      { floor: 1, x: 880,  pts: 100, golden: false, eaten: false, phase: 1.5 },
      { floor: 1, x: 1040, pts: 100, golden: false, eaten: false, phase: 2.4 },
      { floor: 1, x: 1490, pts: 100, golden: false, eaten: false, phase: 3.2 },
      { floor: 1, x: 2210, pts: 200, golden: true,  eaten: false, phase: 4.1 },
      // Floor 3
      { floor: 2, x: 290,  pts: 100, golden: false, eaten: false, phase: 0.9 },
      { floor: 2, x: 620,  pts: 100, golden: false, eaten: false, phase: 1.8 },
      { floor: 2, x: 1030, pts: 100, golden: false, eaten: false, phase: 2.7 },
      { floor: 2, x: 1620, pts: 200, golden: true,  eaten: false, phase: 3.5 },
      { floor: 2, x: 1990, pts: 100, golden: false, eaten: false, phase: 4.4 }
    ];

    // 3 Patrolling Raccoon Guards (1 per floor — classic Bob the Robber floor guards!)
    this.guards = [
      this._makeGuard(0, 1460, 660, 2240, -1),
      this._makeGuard(1, 1020, 680, 1800, 1),
      this._makeGuard(2, 1480, 720, 2180, -1)
    ];

    // Cracked Penthouse Escape Window on Floor 3 far right (unlocks at 1,000 pts, requires 22+ lbs to smash!)
    this.crackedWindow = { unlocked: false, shattered: false, floor: 2, x: 2295, y: 122, w: 78, h: 102 };
  }

  _makeGuard(floor, x, minX, maxX, facing) {
    return {
      floor,
      x,
      y: this.floorYs[floor],
      minX,
      maxX,
      facing,
      state: 'patrol', // 'patrol' | 'pause' | 'investigate' | 'chase'
      pauseTimer: 0.5,
      chaseTimer: 0,
      investigateX: null,
      investigateTimer: 0,
      leaveTimer: 0,
      hiddenNearTimer: 0,
      alert: false,
      runPhase: 0
    };
  }

  _bindInputs() {
    window.addEventListener('keydown', (e) => {
      if (!this.active) return;
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') this.keys.left = true;
      if (e.code === 'KeyD' || e.code === 'ArrowRight') this.keys.right = true;
      if (e.code === 'KeyS' || e.code === 'ArrowDown') this.keys.down = true;
      if (e.code === 'KeyW' || e.code === 'ArrowUp') {
        this.keys.up = true;
        if (!e.repeat) this.jumpQueued = true;
        e.preventDefault();
      }
      if (e.code === 'KeyE' || e.code === 'Space') {
        this.keys.interact = true;
        if (!e.repeat) this.jumpQueued = true;
        e.preventDefault();
      }
      if ((e.code === 'Enter' || e.code === 'KeyR') && this.phase === 'failed') {
        e.preventDefault();
        this.start(false);
      }
    });

    window.addEventListener('keyup', (e) => {
      if (!this.active) return;
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') this.keys.left = false;
      if (e.code === 'KeyD' || e.code === 'ArrowRight') this.keys.right = false;
      if (e.code === 'KeyS' || e.code === 'ArrowDown') this.keys.down = false;
      if (e.code === 'KeyW' || e.code === 'ArrowUp') this.keys.up = false;
      if (e.code === 'KeyE' || e.code === 'Space') this.keys.interact = false;
    });

    const bindHold = (id, keyName, isJump = false) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (isJump) {
          this.jumpQueued = true;
          this.keys.interact = true;
        }
        this.keys[keyName] = true;
      });
      const up = () => {
        this.keys[keyName] = false;
        if (isJump) this.keys.interact = false;
      };
      el.addEventListener('pointerup', up);
      el.addEventListener('pointercancel', up);
      el.addEventListener('pointerleave', up);
    };
    bindHold('t-left', 'left');
    bindHold('t-right', 'right');
    bindHold('t-down', 'down');
    bindHold('t-jump', 'up', true);
  }

  start(playIntro = true) {
    this.active = true;
    this.paused = false;
    this.time = 0;
    this.introT = 0;
    this.clanged = false;
    this.racEntered = false;
    this.phase = playIntro ? 'intro' : 'play';
    this.keys = { left: false, right: false, up: false, down: false, interact: false };
    this.jumpQueued = false;
    this.tiredWarned = false;
    this.fatWarned = false;
    this.popups = [];
    this.windowShards = [];
    this.pawprints = [];
    this.nextPawId = 1;
    this.score = 0;
    this.sleepAnimT = 0;
    this.sleepReason = null;

    this.cat = this._makeInitialCat();
    this._buildMansion();
    this.cam.x = 0;
    this.cam.y = 0;

    const l2Hud = document.getElementById('l2-hud');
    const l2Touch = document.getElementById('l2-touch');
    const l2Res = document.getElementById('l2-result-screen');
    if (l2Hud) l2Hud.classList.remove('hidden');
    if (l2Touch) l2Touch.classList.remove('hidden');
    if (l2Res) l2Res.classList.add('hidden');

    this._syncHud();
    if (playIntro) {
      this.sound.stopMusic();
    } else {
      this.sound.startLevel2Music();
    }
  }

  stop() {
    this.active = false;
    this.paused = false;
    this.keys = { left: false, right: false, up: false, down: false, interact: false };
    const l2Hud = document.getElementById('l2-hud');
    const l2Touch = document.getElementById('l2-touch');
    const l2Res = document.getElementById('l2-result-screen');
    if (l2Hud) l2Hud.classList.add('hidden');
    if (l2Touch) l2Touch.classList.add('hidden');
    if (l2Res) l2Res.classList.add('hidden');
  }

  setPaused(paused) {
    this.paused = paused;
    this.keys = { left: false, right: false, up: false, down: false, interact: false };
    this.jumpQueued = false;
    this.sound.setMusicPaused(paused);
  }

  addPopup(x, y, text, color = '#fff', size = 20) {
    this.popups.push({ x, y, vy: -46, text, color, size, life: 1.25, maxLife: 1.25 });
  }

  _syncHud() {
    const scoreEl = document.getElementById('l2-score');
    const stamEl = document.getElementById('l2-stamina-bar');
    const wtEl = document.getElementById('l2-weight-bar');
    const wtValEl = document.getElementById('l2-weight-val');
    const hintEl = document.getElementById('l2-hint');

    if (scoreEl) {
      if (this.crackedWindow.unlocked) {
        scoreEl.textContent = 'WINDOW READY!';
        scoreEl.style.color = '#6ef7b7';
      } else {
        scoreEl.textContent = `${this.score.toLocaleString()} / ${this.targetScore.toLocaleString()}`;
        scoreEl.style.color = '#ffe066';
      }
    }
    if (stamEl) {
      const pct = Math.max(0, Math.min(100, this.cat.stamina));
      stamEl.style.width = `${pct.toFixed(1)}%`;
      stamEl.style.background = pct < 28
        ? 'linear-gradient(90deg, #ff4757, #ff7b89)'
        : (pct < 50 ? 'linear-gradient(90deg, #ffa502, #ffd166)' : 'linear-gradient(90deg, #52e5a8, #8ef5d0)');
      const stamPill = stamEl.closest('.l2-bar-pill');
      if (stamPill) stamPill.classList.toggle('l2-warn-pulse', pct <= 28);
    }
    if (wtEl && wtValEl) {
      const wPct = Math.max(0, Math.min(100, ((this.cat.weight - 10) / (this.maxWeight - 10)) * 100));
      wtEl.style.width = `${wPct.toFixed(1)}%`;
      wtEl.style.background = this.cat.weight >= 26
        ? 'linear-gradient(90deg, #ff4757, #ff6b81)'
        : (this.cat.weight >= this.requiredBreakWeight ? 'linear-gradient(90deg, #6ef7b7, #38d9a9)' : 'linear-gradient(90deg, #ffd166, #ff9f43)');
      wtValEl.textContent = `${Math.round(this.cat.weight)} LBS`;
      const wtPill = wtEl.closest('.l2-bar-pill');
      if (wtPill) wtPill.classList.toggle('l2-warn-pulse', this.cat.weight >= 26);
    }
    if (hintEl) {
      if (this.cat.stamina <= 28) {
        hintEl.textContent = '⚠ GETTING SLEEPY! Grab treats to stay awake!';
      } else if (this.cat.weight >= 26) {
        hintEl.textContent = '⚠ ALMOST TOO FAT! Use a litter box before 30 lbs!';
      } else if (this.crackedWindow.unlocked) {
        hintEl.textContent = this.cat.weight >= this.requiredBreakWeight
          ? 'Floor 3 Penthouse Window → Smash through to escape!'
          : `Floor 3 Window ready → Reach ${this.requiredBreakWeight}+ lbs to break it!`;
      } else {
        hintEl.textContent = 'A/D: Sneak • W/S: Climb & Hide • E/Space: Pick Locks & Switches';
      }
    }
  }

  _startSleepFail(reason) {
    if (this.phase !== 'play') return;
    this.phase = 'fallingAsleep';
    this.sleepAnimT = 0;
    this.sleepReason = reason;
    this.cat.vx = 0;
    this.cat.vy = 0;
    this.cat.hidden = false;
    this.sound.setMusicPaused(true);
    this.addPopup(
      this.cat.x,
      this.cat.y - 54,
      reason === 'fat' ? 'SO FULL... FOOD COMA!' : 'YAAAWN... SO SLEEPY...',
      reason === 'fat' ? '#ff8fab' : '#a5d8ff',
      21
    );
    this._syncHud();
  }

  _triggerFail(title, sub) {
    if (this.phase !== 'play' && this.phase !== 'fallingAsleep') return;
    this.phase = 'failed';
    this.sound.setMusicPaused(true);
    this.sound.hurt();
    this.sound.gameOver();
    const res = document.getElementById('l2-result-screen');
    const ey = document.getElementById('l2-result-eyebrow');
    const ti = document.getElementById('l2-result-title');
    const su = document.getElementById('l2-result-sub');
    const retryBtn = document.getElementById('l2-retry-btn');
    if (ey) ey.textContent = 'LEVEL 2 • BUSTED!';
    if (ti) ti.textContent = title;
    if (su) su.textContent = sub;
    if (retryBtn) {
      retryBtn.classList.remove('hidden');
      retryBtn.innerHTML = 'RETRY LEVEL 2 <kbd>ENTER</kbd>';
    }
    if (res) res.classList.remove('hidden');
  }

  _triggerWin() {
    if (this.phase !== 'play') return;
    this.phase = 'won';
    this.sound.setMusicPaused(true);
    this.sound.victory();
    if (this.callbacks && this.callbacks.onVictory) {
      this.callbacks.onVictory(100);
    }
    const res = document.getElementById('l2-result-screen');
    const ey = document.getElementById('l2-result-eyebrow');
    const ti = document.getElementById('l2-result-title');
    const su = document.getElementById('l2-result-sub');
    const retryBtn = document.getElementById('l2-retry-btn');
    if (ey) ey.textContent = '🏆 HEIST COMPLETE!';
    if (ti) ti.textContent = 'ESCAPED THE MANSION!';
    if (su) su.textContent = 'You earned +100 🐟 Fish Tokens! Tell me what you want for Level 3!';
    if (retryBtn) retryBtn.classList.add('hidden');
    if (res) res.classList.remove('hidden');
  }

  _alertFloorGuard(floor, noiseX, label) {
    const g = this.guards.find((gr) => gr.floor === floor);
    if (!g || g.state === 'chase') return;
    g.state = 'investigate';
    g.investigateX = Math.max(g.minX, Math.min(g.maxX, noiseX));
    g.investigateTimer = 4.5;
    g.pauseTimer = 0;
    this.addPopup(g.x, g.y - 54, label, '#ffe066', 18);
  }

  _isBlockedBetween(floor, x1, x2) {
    const lo = Math.min(x1, x2);
    const hi = Math.max(x1, x2);
    for (const d of this.doors) {
      if (d.floor === floor && !d.open && d.x > lo && d.x < hi) return true;
    }
    for (const l of this.lasers) {
      if (l.floor === floor && l.active && l.x > lo && l.x < hi) return true;
    }
    return false;
  }

  _getZoom(viewH) {
    // Fit all 3 stories cleanly inside the viewport (y=40..700 -> 660px) with zero empty top/bottom space!
    const houseH = 665;
    return Math.max(1.05, (viewH || 740) / houseH);
  }

  update(dt, viewW, viewH) {
    if (!this.active || this.paused) return;
    this.time += dt;

    for (let i = this.popups.length - 1; i >= 0; i--) {
      const p = this.popups[i];
      p.life -= dt;
      p.y += p.vy * dt;
      if (p.life <= 0) this.popups.splice(i, 1);
    }

    // --- Intro Cutscene ---
    if (this.phase === 'intro') {
      this.introT += dt;
      if (this.introT >= 1.75 && !this.clanged) {
        this.clanged = true;
        this.sound.trashClang();
        setTimeout(() => this.sound.hurt(), 120);
      }
      if (this.introT >= 4.4 && !this.racEntered) {
        this.racEntered = true;
        this.sound.dogBark(true);
        this.addPopup(420, 580, 'SNEAK PAST THE GUARDS & CAMERAS!', '#ffcf56', 21);
      }
      if (this.introT >= 5.15) {
        this.phase = 'play';
        this.sound.startLevel2Music();
      }
      return;
    }

    // --- Falling Asleep Animation ---
    if (this.phase === 'fallingAsleep') {
      this.sleepAnimT += dt;
      if (this.sleepReason === 'fat') {
        this.cat.displayFatness += (1.15 - this.cat.displayFatness) * Math.min(1, dt * 4);
      }
      if (this.sleepAnimT >= 2.2) {
        if (this.sleepReason === 'fat') {
          this._triggerFail('FOOD COMA! TOO FAT!', 'Mabel hit 30 lbs and fell asleep! Use a litter box to drop weight.');
        } else {
          this._triggerFail('MABEL FELL ASLEEP!', 'You ran out of stamina! Grab cat treats to stay awake.');
        }
      }
      return;
    }

    if (this.phase !== 'play') return;

    const cat = this.cat;
    cat.scaleX += (1 - cat.scaleX) * Math.min(1, dt * 12);
    cat.scaleY += (1 - cat.scaleY) * Math.min(1, dt * 12);
    if (cat.bonkCooldown > 0) cat.bonkCooldown = Math.max(0, cat.bonkCooldown - dt);
    if (cat.wetTimer > 0) cat.wetTimer = Math.max(0, cat.wetTimer - dt);

    const floorY = this.floorYs[cat.floor];

    // --- Climbing between floors on Cat-Tree Climbers / Stairs ---
    if (cat.climbing) {
      const climbSpeed = 280;
      const dy = cat.climbTargetY - cat.y;
      cat.vx = 0;
      cat.vy = 0;
      cat.hidden = false;
      cat.runPhase += dt * 16;
      if (Math.abs(dy) <= climbSpeed * dt + 4) {
        cat.y = cat.climbTargetY;
        cat.floor = cat.climbTargetFloor;
        cat.climbing = false;
        cat.onGround = true;
        this.sound.carpetLand();
      } else {
        cat.y += Math.sign(dy) * climbSpeed * dt;
      }
    } else {
      // Check if Mabel is standing at a climber and presses W (up) or S (down)
      let startedClimb = false;
      if (cat.onGround) {
        if (this.keys.up) {
          const upClimber = this.climbers.find((c) => c.fromFloor === cat.floor && Math.abs(cat.x - c.x) < 34);
          if (upClimber) {
            cat.climbing = true;
            cat.x = upClimber.x;
            cat.climbTargetFloor = upClimber.toFloor;
            cat.climbTargetY = this.floorYs[upClimber.toFloor];
            this.jumpQueued = false;
            this.sound.carpetJump();
            startedClimb = true;
          }
        } else if (this.keys.down) {
          const downClimber = this.climbers.find((c) => c.toFloor === cat.floor && Math.abs(cat.x - c.x) < 34);
          if (downClimber) {
            cat.climbing = true;
            cat.x = downClimber.x;
            cat.climbTargetFloor = downClimber.fromFloor;
            cat.climbTargetY = this.floorYs[downClimber.fromFloor];
            this.sound.carpetJump();
            startedClimb = true;
          }
        }
      }

      if (!startedClimb) {
        // Check Lockpicking a Locked Door (hold E / Space while next to a locked door!)
        cat.pickingDoor = null;
        const nearDoor = this.doors.find((d) => d.floor === cat.floor && !d.open && Math.abs(cat.x - d.x) < 48);
        if (nearDoor && this.keys.interact) {
          cat.pickingDoor = nearDoor;
          cat.vx = 0;
          cat.facing = nearDoor.x >= cat.x ? 1 : -1;
          nearDoor.progress += dt / nearDoor.dur;
          cat.runPhase += dt * 14;
          if (nearDoor.progress >= 1) {
            nearDoor.open = true;
            nearDoor.locked = false;
            cat.pickingDoor = null;
            this.sound.collectTreat();
            this.addPopup(nearDoor.x, floorY - 76, 'UNLOCKED! 🔓', '#6ef7b7', 20);
          }
        } else {
          // Check flipping a Laser Power Switch (press E / Space near switch!)
          const nearSwitch = this.switches.find((sw) => sw.floor === cat.floor && !sw.flipped && Math.abs(cat.x - sw.x) < 42);
          if (nearSwitch && this.keys.interact) {
            nearSwitch.flipped = true;
            const laser = this.lasers.find((l) => l.id === nearSwitch.id);
            if (laser) laser.active = false;
            this.sound.collectTreat();
            this.addPopup(nearSwitch.x, floorY - 72, `${nearSwitch.label} OFF! ⚡`, '#6ef7b7', 20);
          }

          // Crouch / Hide in Shadows or Plush Cats!
          cat.crawling = Boolean(this.keys.down);
          cat.hidden = false;
          if (cat.crawling) {
            const spot = this.hideSpots.find((hs) => hs.floor === cat.floor && Math.abs(cat.x - hs.x) < 34);
            if (spot) cat.hidden = true;
          }

          const moveDir = (this.keys.right ? 1 : 0) - (this.keys.left ? 1 : 0);
          const wetMult = cat.wetTimer > 0 ? 0.72 : 1.0;
          const maxSpeed = (cat.crawling ? 125 : 235) * wetMult;
          if (moveDir !== 0 && !cat.hidden) {
            cat.facing = moveDir;
            cat.vx += (moveDir * maxSpeed - cat.vx) * Math.min(1, dt * 14);
            if (cat.onGround) cat.runPhase += dt * (cat.crawling ? 7.5 : 13);
          } else {
            cat.vx *= Math.pow(0.001, dt);
            if (Math.abs(cat.vx) < 4) cat.vx = 0;
          }

          // Small nimble hop (Space/W when not at a climber or door) to hop over mouse traps or water bowls!
          if (this.jumpQueued && cat.onGround && !nearDoor && !nearSwitch) {
            this.jumpQueued = false;
            cat.vy = -420;
            cat.onGround = false;
            cat.scaleX = 0.88;
            cat.scaleY = 1.15;
            this.sound.carpetJump();
          } else {
            this.jumpQueued = false;
          }

          // Horizontal move with solid walls, closed doors & active laser gates!
          let nextX = Math.max(70, Math.min(this.worldW - 70, cat.x + cat.vx * dt));
          for (const d of this.doors) {
            if (d.floor !== cat.floor || d.open) continue;
            if (cat.x < d.x && nextX > d.x - 24) nextX = d.x - 24;
            if (cat.x > d.x && nextX < d.x + 24) nextX = d.x + 24;
          }
          for (const l of this.lasers) {
            if (l.floor !== cat.floor || !l.active) continue;
            if (cat.x < l.x && nextX > l.x - 20) {
              nextX = l.x - 20;
              if (cat.bonkCooldown <= 0) {
                cat.bonkCooldown = 0.9;
                this.sound.cantAfford();
                this.addPopup(l.x, floorY - 72, `LASER ${l.id}! FLIP SWITCH!`, '#ff6b81', 18);
              }
            }
            if (cat.x > l.x && nextX < l.x + 20) nextX = l.x + 20;
          }
          cat.x = nextX;

          // Vertical hop physics on current floor
          if (!cat.onGround) {
            cat.vy += 1550 * dt;
            cat.y += cat.vy * dt;
            if (cat.y >= floorY) {
              cat.y = floorY;
              cat.vy = 0;
              cat.onGround = true;
              cat.scaleX = 1.14;
              cat.scaleY = 0.86;
              this.sound.carpetLand();
            }
          } else {
            cat.y = floorY;
          }
        }
      }
    }

    // --- Stamina, Weight & Treats ---
    const targetFat = Math.max(0, Math.min(1, (cat.weight - 10) / (this.maxWeight - 10)));
    cat.displayFatness += (targetFat - cat.displayFatness) * Math.min(1, dt * 8);

    const moving = Math.abs(cat.vx) > 20 || cat.climbing || !cat.onGround;
    const drainRate = moving ? 4.4 : 2.1;
    cat.stamina = Math.max(0, cat.stamina - drainRate * dt);
    if (cat.stamina <= 28 && !this.tiredWarned) {
      this.tiredWarned = true;
      this.addPopup(cat.x, cat.y - 54, '⚠ GETTING SLEEPY! EAT TREATS!', '#ff6b81', 19);
    } else if (cat.stamina > 36) {
      this.tiredWarned = false;
    }
    if (cat.weight >= 26 && !this.fatWarned) {
      this.fatWarned = true;
      this.addPopup(cat.x, cat.y - 54, '⚠ TOO FULL! FIND LITTER BOX!', '#ff8fab', 19);
    } else if (cat.weight < 24) {
      this.fatWarned = false;
    }
    if (cat.stamina <= 0) {
      this._startSleepFail('tired');
      return;
    }

    // Eat Non-Respawning Cat Treats (+100 / +200 pts, +28 stamina, +2 lbs!)
    for (const tr of this.treats) {
      if (tr.eaten || tr.floor !== cat.floor) continue;
      if (Math.abs(cat.x - tr.x) < 28 && Math.abs(cat.y - this.floorYs[tr.floor]) < 36) {
        tr.eaten = true;
        this.score += tr.pts;
        cat.stamina = Math.min(100, cat.stamina + 28);
        cat.weight += 2;
        this.sound.collectTreat();
        this.addPopup(tr.x, this.floorYs[tr.floor] - 42, `+${tr.pts} 🐟 +2 LBS`, tr.golden ? '#ffe066' : '#ffd166', 18);

        if (cat.weight >= this.maxWeight) {
          this._startSleepFail('fat');
          return;
        }
        if (this.score >= this.targetScore && !this.crackedWindow.unlocked) {
          this.crackedWindow.unlocked = true;
          this.sound.victory();
          this.addPopup(cat.x, cat.y - 70, 'PENTHOUSE WINDOW READY! (FLOOR 3)', '#6ef7b7', 21);
        }
      }
    }

    // Litter Boxes (reset weight to 10 lbs)
    for (const lb of this.litterBoxes) {
      if (lb.cooldown > 0) lb.cooldown = Math.max(0, lb.cooldown - dt);
      if (lb.floor === cat.floor && lb.cooldown <= 0 && cat.weight > 10 && Math.abs(cat.x - lb.x) < 28 && cat.onGround) {
        lb.cooldown = 5.0;
        cat.weight = 10;
        this.sound.litterBox();
        this.addPopup(lb.x, this.floorYs[lb.floor] - 40, 'LIGHT AGAIN! 10 LBS', '#7ce8ff', 19);
      }
    }

    // Squeaky Mouse Traps (alert this floor's raccoon to the toy!)
    for (const m of this.mouseTraps) {
      if (m.cooldown > 0) m.cooldown = Math.max(0, m.cooldown - dt);
      if (m.ringT > 0) m.ringT = Math.max(0, m.ringT - dt);
      if (m.floor === cat.floor && m.cooldown <= 0 && cat.onGround && Math.abs(cat.x - m.x) < 22) {
        m.cooldown = 4.5;
        m.ringT = 0.85;
        this.sound.toySqueak();
        this.addPopup(m.x, this.floorYs[m.floor] - 34, 'SQUEAK!! 🐭', '#ff8fab', 18);
        this._alertFloorGuard(m.floor, m.x, '? HEARD SQUEAK!');
      }
    }

    // Water Bowls (splash noise, slow Mabel, leave wet footsteps!)
    for (const wb of this.waterBowls) {
      if (wb.cooldown > 0) wb.cooldown = Math.max(0, wb.cooldown - dt);
      if (wb.ringT > 0) wb.ringT = Math.max(0, wb.ringT - dt);
      if (wb.floor === cat.floor && wb.cooldown <= 0 && cat.onGround && Math.abs(cat.x - wb.x) < 22) {
        wb.cooldown = 4.5;
        wb.ringT = 0.9;
        cat.wetTimer = 4.5;
        this.lastPawX = wb.x;
        this.lastPawY = this.floorYs[wb.floor];
        this.sound.splash();
        this.sound.hurt();
        this.addPopup(wb.x, this.floorYs[wb.floor] - 36, 'SPLASH!! WET PAWS!', '#7ce8ff', 18);
        this._alertFloorGuard(wb.floor, wb.x, '? HEARD SPLASH!');
      }
    }

    // Wet Paw Prints
    for (let i = this.pawprints.length - 1; i >= 0; i--) {
      this.pawprints[i].life -= dt;
      if (this.pawprints[i].life <= 0) this.pawprints.splice(i, 1);
    }
    if (cat.wetTimer > 0 && cat.onGround && !cat.hidden && Math.hypot(cat.x - this.lastPawX, cat.y - this.lastPawY) >= 44) {
      this.pawprints.push({ id: this.nextPawId++, floor: cat.floor, x: cat.x, y: cat.y, life: 6.0, maxLife: 6.0 });
      this.lastPawX = cat.x;
      this.lastPawY = cat.y;
    }

    // Sweeping Security Cameras (detect unhidden Mabel & summon floor guard!)
    for (const cam of this.cameras) {
      if (cam.alertT > 0) cam.alertT = Math.max(0, cam.alertT - dt);
      const sweep = cam.minAngle + (cam.maxAngle - cam.minAngle) * (0.5 + 0.5 * Math.sin(this.time * cam.speed + cam.phase));
      cam.angle = sweep;
      const topY = this.floorYs[cam.floor] - 188;
      const beamX = cam.x + Math.sin(sweep) * 188;
      if (cam.floor === cat.floor && !cat.hidden && !cat.climbing && Math.abs(cat.x - beamX) < 42) {
        if (cam.alertT <= 0) {
          this.sound.spottedAlert();
          this.addPopup(cam.x, topY + 26, 'CAMERA ALERT! 📹', '#ff5c7a', 19);
        }
        cam.alertT = 1.6;
        this._alertFloorGuard(cam.floor, cat.x, '! CAMERA ALERT!');
      }
    }

    // --- Update Patrolling Raccoon Guards (1 per floor) ---
    for (const g of this.guards) {
      g.y = this.floorYs[g.floor];
      if (g.leaveTimer > 0) g.leaveTimer = Math.max(0, g.leaveTimer - dt);

      const sameFloor = g.floor === cat.floor && !cat.climbing;
      const dx = cat.x - g.x;
      const inFront = Math.sign(dx) === g.facing;
      const blocked = sameFloor && this._isBlockedBetween(g.floor, g.x, cat.x);
      const spotted = sameFloor && !cat.hidden && !blocked && inFront && Math.abs(dx) < 180;

      if (spotted) {
        if (g.state !== 'chase') {
          g.state = 'chase';
          g.alert = true;
          this.sound.spottedAlert();
          this.addPopup(g.x, g.y - 58, '! SPOTTED!', '#ff5c7a', 21);
        }
        g.chaseTimer = 3.0;
      } else if (g.state === 'chase') {
        g.chaseTimer -= dt;
        if (g.chaseTimer <= 0 || !sameFloor) {
          g.state = 'pause';
          g.pauseTimer = 0.8;
          g.alert = false;
          this.addPopup(g.x, g.y - 54, 'HUH?!', '#ffe066', 18);
        }
      }

      // If Mabel stays hidden nearby for 2 seconds, guard leaves the area!
      if (sameFloor && cat.hidden && Math.abs(dx) < 170) {
        g.hiddenNearTimer += dt;
        if (g.hiddenNearTimer >= 2.0) {
          g.hiddenNearTimer = 0;
          g.state = 'patrol';
          g.alert = false;
          g.investigateX = null;
          g.leaveTimer = 3.0;
          g.facing = g.x >= cat.x ? 1 : -1;
          this.addPopup(g.x, g.y - 52, 'GUESS SHE’S GONE...', '#ffe066', 16);
        }
      } else {
        g.hiddenNearTimer = 0;
      }

      // Catch check
      if (sameFloor && !cat.hidden && Math.abs(dx) < 26 && Math.abs(cat.y - g.y) < 34) {
        g.alert = true;
        this.sound.dogBark(true);
        this._triggerFail('CAUGHT BY THE GUARD!', 'Hide in shadow nooks & plush cats (hold S) when guards or cameras pass by!');
        return;
      }

      // Movement
      const speed = g.state === 'chase' ? 165 : (g.state === 'investigate' ? 135 : 95);
      if (g.state === 'pause') {
        g.pauseTimer -= dt;
        if (g.pauseTimer <= 0) g.state = 'patrol';
      } else {
        let targetX = g.facing > 0 ? g.maxX : g.minX;
        if (g.state === 'chase') {
          targetX = Math.max(g.minX, Math.min(g.maxX, cat.x));
        } else if (g.state === 'investigate') {
          g.investigateTimer -= dt;
          targetX = g.investigateX != null ? g.investigateX : g.x;
          if (Math.abs(targetX - g.x) < 16 || g.investigateTimer <= 0) {
            g.state = 'pause';
            g.pauseTimer = 0.9;
            g.investigateX = null;
            continue;
          }
        }
        const dir = targetX >= g.x ? 1 : -1;
        g.facing = dir;
        let nx = g.x + dir * speed * dt;
        // Stop at locked doors or active lasers!
        let hitBarrier = false;
        for (const d of this.doors) {
          if (d.floor === g.floor && !d.open && ((g.x < d.x && nx > d.x - 24) || (g.x > d.x && nx < d.x + 24))) {
            hitBarrier = true;
          }
        }
        for (const l of this.lasers) {
          if (l.floor === g.floor && l.active && ((g.x < l.x && nx > l.x - 20) || (g.x > l.x && nx < l.x + 20))) {
            hitBarrier = true;
          }
        }
        if (hitBarrier || nx <= g.minX || nx >= g.maxX) {
          g.facing *= -1;
          if (g.state === 'patrol') {
            g.state = 'pause';
            g.pauseTimer = 0.65;
          }
        } else {
          g.x = nx;
          g.runPhase += dt * (g.state === 'chase' ? 14 : 9);
        }
      }
    }

    // --- Cracked Penthouse Window Escape (Floor 3 far right!) ---
    const cw = this.crackedWindow;
    if (cw.unlocked && !cw.shattered && cat.floor === cw.floor && Math.abs(cat.x - (cw.x + cw.w * 0.5)) < 48) {
      if (cat.weight >= this.requiredBreakWeight) {
        cw.shattered = true;
        for (let k = 0; k < 24; k++) {
          this.windowShards.push({
            x: cw.x + cw.w * 0.5 + (Math.random() - 0.5) * 40,
            y: cw.y + cw.h * 0.5 + (Math.random() - 0.5) * 50,
            vx: 110 + Math.random() * 260,
            vy: -220 + Math.random() * 240,
            size: 6 + Math.random() * 9,
            rot: Math.random() * Math.PI * 2,
            vrot: (Math.random() - 0.5) * 14,
            life: 1.2
          });
        }
        this._syncHud();
        this._triggerWin();
        return;
      } else if (cat.bonkCooldown <= 0) {
        cat.bonkCooldown = 0.95;
        this.sound.cantAfford();
        this.addPopup(cw.x + cw.w * 0.5, cw.y - 12, `NEED ${this.requiredBreakWeight}+ LBS! (${cat.weight} LBS)`, '#ff8585', 18);
      }
    }

    for (let i = this.windowShards.length - 1; i >= 0; i--) {
      const sh = this.windowShards[i];
      sh.x += sh.vx * dt;
      sh.y += sh.vy * dt;
      sh.vy += 620 * dt;
      sh.rot += sh.vrot * dt;
      sh.life -= dt;
      if (sh.life <= 0) this.windowShards.splice(i, 1);
    }

    // Smooth horizontal camera following Mabel through the 3-story mansion
    const z = this._getZoom(viewH);
    const effW = viewW / z;
    const targetCamX = Math.max(0, Math.min(Math.max(0, this.worldW - effW), cat.x - effW * 0.45));
    this.cam.x += (targetCamX - this.cam.x) * (1 - Math.exp(-7 * dt));

    this._syncHud();
  }

  render(ctx, viewW, viewH) {
    if (!this.active) return;

    if (this.phase === 'intro' && this.introT < 3.15) {
      this._renderFenceWakeupScene(ctx, viewW, viewH);
      return;
    }

    ctx.save();
    ctx.fillStyle = '#191426';
    ctx.fillRect(0, 0, viewW, viewH);

    const z = this._getZoom(viewH);
    const effW = viewW / z;
    const effH = viewH / z;
    this.cam.y = 370 - effH * 0.5;
    ctx.scale(z, z);
    ctx.translate(-Math.round(this.cam.x), -Math.round(this.cam.y));

    const dayPhase = window.getDayPhase ? window.getDayPhase() : 0;
    const winPal = this.renderer.getPalette(dayPhase);

    // 1) Draw 3-Story Cutaway Mansion Rooms, Floors, Ceilings & Interior Walls!
    ctx.fillStyle = '#251c33';
    ctx.fillRect(28, 46, this.worldW - 56, 634);

    for (const r of this.rooms) {
      const topY = this.floorYs[r.floor] - 190;
      ctx.fillStyle = r.wall;
      ctx.fillRect(r.x, topY, r.w, 190);
      // Subtle vertical wallpaper stripes
      ctx.fillStyle = 'rgba(255, 240, 220, 0.03)';
      for (let sx = r.x + 18; sx < r.x + r.w - 18; sx += 56) {
        ctx.fillRect(sx, topY, 22, 190);
      }
      // Room divider wall
      ctx.fillStyle = '#1b1426';
      ctx.fillRect(r.x - 4, topY, 8, 190);
      // Subtle room sign plaque
      ctx.fillStyle = 'rgba(255, 232, 190, 0.22)';
      ctx.font = "700 11px 'Fredoka', sans-serif";
      ctx.textAlign = 'left';
      ctx.fillText(r.name, r.x + 16, topY + 22);

      // Cozy exterior window synced to live time of day!
      const wx = r.x + Math.round(r.w * 0.5) - 44;
      const wy = topY + 34;
      const wg = ctx.createLinearGradient(wx, wy, wx, wy + 82);
      wg.addColorStop(0, winPal.top);
      wg.addColorStop(0.6, winPal.mid);
      wg.addColorStop(1, winPal.bot);
      ctx.fillStyle = wg;
      ctx.fillRect(wx, wy, 88, 82);
      ctx.strokeStyle = '#dfd0b8';
      ctx.lineWidth = 4;
      ctx.strokeRect(wx, wy, 88, 82);
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(wx + 44, wy); ctx.lineTo(wx + 44, wy + 82);
      ctx.moveTo(wx, wy + 41); ctx.lineTo(wx + 88, wy + 41);
      ctx.stroke();
    }

    // Thick structural wooden floor beams & roof truss (classic Bob the Robber cutaway!)
    ctx.fillStyle = '#4e3120';
    ctx.fillRect(28, 46, this.worldW - 56, 24);
    for (const fy of this.floorYs) {
      ctx.fillStyle = '#5e3b25';
      ctx.fillRect(28, fy, this.worldW - 56, 16);
      ctx.fillStyle = 'rgba(255, 228, 192, 0.2)';
      ctx.fillRect(28, fy, this.worldW - 56, 3);
    }
    // Exterior brick side walls
    ctx.fillStyle = '#2d1e2f';
    ctx.fillRect(24, 46, 18, 634);
    ctx.fillRect(this.worldW - 42, 46, 18, 634);

    // 2) Draw Cat-Tree Climbers / Stairs between floors (with W/S arrow cues!)
    for (const c of this.climbers) {
      const botY = this.floorYs[c.fromFloor];
      const topY = this.floorYs[c.toFloor];
      // Sisal scratching ladder post
      ctx.fillStyle = '#c29b6c';
      ctx.fillRect(c.x - 10, topY, 20, botY - topY);
      ctx.strokeStyle = 'rgba(90, 58, 28, 0.55)';
      ctx.lineWidth = 2;
      for (let ry = topY + 12; ry < botY; ry += 14) {
        ctx.beginPath();
        ctx.moveTo(c.x - 10, ry); ctx.lineTo(c.x + 10, ry);
        ctx.stroke();
      }
      // Little wooden climbing steps alternating left/right
      ctx.fillStyle = '#e5c6a8';
      for (let ry = topY + 34, step = 0; ry < botY - 16; ry += 36, step++) {
        const ox = step % 2 === 0 ? -24 : 4;
        ctx.beginPath();
        ctx.roundRect(c.x + ox, ry, 20, 7, 3);
        ctx.fill();
      }
      // Subtle floor hatch opening
      ctx.fillStyle = '#251a2e';
      ctx.fillRect(c.x - 24, topY, 48, 16);
      // Up/Down cue when Mabel is nearby
      if (Math.abs(this.cat.x - c.x) < 42 && (this.cat.floor === c.fromFloor || this.cat.floor === c.toFloor)) {
        ctx.fillStyle = '#ffe066';
        ctx.font = "700 12px 'Fredoka', sans-serif";
        ctx.textAlign = 'center';
        const cue = this.cat.floor === c.fromFloor ? '▲ W' : '▼ S';
        ctx.fillText(cue, c.x, this.floorYs[this.cat.floor] - 58);
      }
    }

    // 3) Draw Shadow Nooks & Plush Cat Hiding Spots!
    for (const hs of this.hideSpots) {
      const fy = this.floorYs[hs.floor];
      if (hs.kind === 'shadow') {
        // Classic Bob the Robber dark shadow archway nook!
        const sg = ctx.createRadialGradient(hs.x, fy - 42, 8, hs.x, fy - 42, 46);
        sg.addColorStop(0, 'rgba(8, 5, 16, 0.92)');
        sg.addColorStop(1, 'rgba(8, 5, 16, 0.35)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.roundRect(hs.x - 28, fy - 82, 56, 82, [28, 28, 0, 0]);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
        ctx.lineWidth = 2;
        ctx.stroke();
      } else {
        // Stitched Plush Cat Disguise
        ctx.save();
        ctx.translate(hs.x, fy);
        ctx.fillStyle = hs.color;
        ctx.strokeStyle = 'rgba(35, 20, 40, 0.5)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(0, -14, 19, 14, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff3e2';
        ctx.beginPath();
        ctx.ellipse(2, -12, 9.5, 8.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = hs.color;
        ctx.beginPath();
        ctx.arc(9, -26, 11, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = hs.earColor;
        ctx.beginPath();
        ctx.moveTo(2, -33); ctx.lineTo(5, -42); ctx.lineTo(10, -35);
        ctx.moveTo(10, -35); ctx.lineTo(16, -42); ctx.lineTo(19, -32);
        ctx.fill();
        ctx.fillStyle = '#241c30';
        ctx.beginPath();
        ctx.arc(6.5, -27, 2.2, 0, Math.PI * 2);
        ctx.arc(14.5, -27, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      if (this.cat.floor === hs.floor && Math.abs(this.cat.x - hs.x) < 38 && !this.cat.hidden) {
        ctx.fillStyle = 'rgba(110, 247, 183, 0.85)';
        ctx.font = "700 11px 'Fredoka', sans-serif";
        ctx.textAlign = 'center';
        ctx.fillText('HOLD S: HIDE', hs.x, fy - 88);
      }
    }

    // 4) Draw Locked Doors (with circular scratch-pick progress ring!)
    for (const d of this.doors) {
      const fy = this.floorYs[d.floor];
      if (d.open) {
        ctx.fillStyle = 'rgba(110, 247, 183, 0.16)';
        ctx.fillRect(d.x - 6, fy - 112, 12, 112);
        continue;
      }
      ctx.fillStyle = '#7c4b2b';
      ctx.strokeStyle = '#3b2011';
      ctx.lineWidth = 3;
      ctx.fillRect(d.x - 10, fy - 118, 20, 118);
      ctx.strokeRect(d.x - 10, fy - 118, 20, 118);
      // Golden padlock badge
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.arc(d.x, fy - 58, 7, 0, Math.PI * 2);
      ctx.fill();

      if (this.cat.floor === d.floor && Math.abs(this.cat.x - d.x) < 55) {
        ctx.fillStyle = '#ffe066';
        ctx.font = "700 12px 'Fredoka', sans-serif";
        ctx.textAlign = 'center';
        ctx.fillText('HOLD E / SPACE: PICK LOCK', d.x, fy - 128);
      }
      if (d.progress > 0) {
        ctx.strokeStyle = '#6ef7b7';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(d.x, fy - 58, 18, -Math.PI * 0.5, -Math.PI * 0.5 + d.progress * Math.PI * 2);
        ctx.stroke();
      }
    }

    // 5) Draw Wall Laser Switches & Active Red Laser Gates!
    for (const sw of this.switches) {
      const fy = this.floorYs[sw.floor];
      ctx.fillStyle = '#2d2640';
      ctx.strokeStyle = sw.flipped ? '#6ef7b7' : '#ff5c7a';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(sw.x - 14, fy - 62, 28, 36, 6);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = sw.flipped ? '#6ef7b7' : '#ff4757';
      ctx.beginPath();
      ctx.arc(sw.x, fy - 44, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff5e4';
      ctx.font = "700 10px 'Fredoka', sans-serif";
      ctx.textAlign = 'center';
      ctx.fillText(sw.flipped ? 'OFF' : sw.label, sw.x, fy - 68);
      if (!sw.flipped && this.cat.floor === sw.floor && Math.abs(this.cat.x - sw.x) < 46) {
        ctx.fillStyle = '#6ef7b7';
        ctx.fillText('E / SPACE', sw.x, fy - 82);
      }
    }

    for (const l of this.lasers) {
      const fy = this.floorYs[l.floor];
      const topY = fy - 186;
      ctx.fillStyle = '#3d3352';
      ctx.fillRect(l.x - 10, topY, 20, 12);
      if (l.active) {
        const pulse = 0.65 + 0.35 * Math.sin(this.time * 12);
        ctx.strokeStyle = `rgba(255, 71, 87, ${pulse})`;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(l.x, topY + 12); ctx.lineTo(l.x, fy);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 220, 225, 0.9)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(l.x, topY + 12); ctx.lineTo(l.x, fy);
        ctx.stroke();
      }
    }

    // 6) Draw Sweeping Security Cameras!
    for (const cam of this.cameras) {
      const fy = this.floorYs[cam.floor];
      const topY = fy - 186;
      const ang = Number.isFinite(cam.angle) ? cam.angle : 0;
      const beamX = cam.x + Math.sin(ang) * 186;
      const cg = ctx.createLinearGradient(cam.x, topY + 10, beamX, fy);
      cg.addColorStop(0, cam.alertT > 0 ? 'rgba(255, 40, 70, 0.55)' : 'rgba(255, 92, 122, 0.32)');
      cg.addColorStop(1, 'rgba(255, 92, 122, 0.04)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.moveTo(cam.x, topY + 10);
      ctx.lineTo(beamX - 42, fy);
      ctx.lineTo(beamX + 42, fy);
      ctx.closePath();
      ctx.fill();

      // Camera housing
      ctx.save();
      ctx.translate(cam.x, topY + 8);
      ctx.rotate(-ang * 0.6);
      ctx.fillStyle = '#dfe4ea';
      ctx.fillRect(-10, -5, 20, 12);
      ctx.fillStyle = cam.alertT > 0 ? '#ff2e4c' : '#ff6b81';
      ctx.beginPath();
      ctx.arc(0, 7, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 7) Draw Litter Boxes, Water Bowls, Squeaky Mice, Wet Paw Prints & Cat Treats!
    for (const fp of this.pawprints) {
      const a = Math.max(0, Math.min(1, fp.life / fp.maxLife)) * 0.8;
      ctx.fillStyle = `rgba(92, 200, 255, ${a})`;
      ctx.beginPath();
      ctx.ellipse(fp.x, fp.y - 2, 4.5, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const lb of this.litterBoxes) {
      const fy = this.floorYs[lb.floor];
      ctx.save();
      ctx.translate(lb.x, fy);
      ctx.fillStyle = '#38a3a5';
      ctx.beginPath();
      ctx.moveTo(-22, -12); ctx.lineTo(22, -12); ctx.lineTo(18, 0); ctx.lineTo(-18, 0);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#e9d8a6';
      ctx.beginPath(); ctx.ellipse(0, -12, 18, 3.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    for (const wb of this.waterBowls) {
      const fy = this.floorYs[wb.floor];
      ctx.save();
      ctx.translate(wb.x, fy);
      ctx.fillStyle = '#2b8cbe';
      ctx.beginPath();
      ctx.moveTo(-15, -10); ctx.lineTo(15, -10); ctx.lineTo(12, 0); ctx.lineTo(-12, 0);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#7ce8ff';
      ctx.beginPath(); ctx.ellipse(0, -10, 13, 3, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    for (const m of this.mouseTraps) {
      const fy = this.floorYs[m.floor];
      ctx.save();
      ctx.translate(m.x, fy);
      ctx.scale(m.facing, 1);
      ctx.fillStyle = '#a4b0be';
      ctx.beginPath(); ctx.ellipse(0, -7, 12, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ff9eb5';
      ctx.beginPath(); ctx.arc(5, -13, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ff5c8a';
      ctx.beginPath(); ctx.arc(12, -6, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    for (const tr of this.treats) {
      if (tr.eaten) continue;
      const fy = this.floorYs[tr.floor];
      const bob = Math.sin(this.time * 4.2 + tr.phase) * 4;
      ctx.save();
      ctx.translate(tr.x, fy - 24 + bob);
      const glowR = tr.golden ? 22 : 16;
      const tg = ctx.createRadialGradient(0, 0, 2, 0, 0, glowR);
      tg.addColorStop(0, tr.golden ? 'rgba(255, 232, 102, 0.7)' : 'rgba(255, 209, 102, 0.45)');
      tg.addColorStop(1, 'rgba(255, 224, 102, 0)');
      ctx.fillStyle = tg;
      ctx.beginPath(); ctx.arc(0, 0, glowR, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = tr.golden ? '#ffe066' : '#f4a261';
      ctx.strokeStyle = '#8d481b';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(2, 0, tr.golden ? 11 : 9, tr.golden ? 6.5 : 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-7, 0); ctx.lineTo(-14, -5); ctx.lineTo(-14, 5); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    // 8) Draw Cracked Penthouse Escape Window (Floor 3 far right!)
    const cw = this.crackedWindow;
    const canBreak = this.cat.weight >= this.requiredBreakWeight;
    ctx.save();
    const cwGrad = ctx.createLinearGradient(cw.x, cw.y, cw.x, cw.y + cw.h);
    cwGrad.addColorStop(0, winPal.top); cwGrad.addColorStop(0.6, winPal.mid); cwGrad.addColorStop(1, winPal.bot);
    ctx.fillStyle = cwGrad;
    ctx.fillRect(cw.x, cw.y, cw.w, cw.h);
    if (cw.unlocked && !cw.shattered) {
      const mx = cw.x + cw.w * 0.5;
      const my = cw.y + cw.h * 0.5;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(mx, my); ctx.lineTo(cw.x + 8, cw.y + 10);
      ctx.moveTo(mx, my); ctx.lineTo(cw.x + cw.w - 6, cw.y + 18);
      ctx.moveTo(mx, my); ctx.lineTo(cw.x + cw.w - 10, cw.y + cw.h - 10);
      ctx.moveTo(mx, my); ctx.lineTo(cw.x + 12, cw.y + cw.h - 8);
      ctx.stroke();
    }
    ctx.strokeStyle = cw.unlocked ? (canBreak ? '#6ef7b7' : '#ffe066') : '#dfd0b8';
    ctx.lineWidth = 5;
    ctx.strokeRect(cw.x, cw.y, cw.w, cw.h);
    ctx.fillStyle = cw.unlocked ? (canBreak ? '#6ef7b7' : '#ffe066') : 'rgba(255,255,255,0.65)';
    ctx.font = "700 12px 'Fredoka', sans-serif";
    ctx.textAlign = 'center';
    const wLabel = !cw.unlocked
      ? `LOCKED (${this.score}/${this.targetScore})`
      : (canBreak ? 'SMASH OUT!' : `NEED ${this.requiredBreakWeight}+ LBS`);
    ctx.fillText(wLabel, cw.x + cw.w * 0.5, cw.y - 10);
    ctx.restore();

    // 9) Draw Patrolling Raccoon Guards + Flashlight Cones!
    for (const g of this.guards) {
      ctx.save();
      const coneLen = 175;
      const coneGrad = ctx.createLinearGradient(g.x, g.y - 22, g.x + g.facing * coneLen, g.y - 22);
      coneGrad.addColorStop(0, g.alert ? 'rgba(255, 70, 90, 0.45)' : 'rgba(255, 232, 128, 0.34)');
      coneGrad.addColorStop(1, 'rgba(255, 232, 128, 0)');
      ctx.fillStyle = coneGrad;
      ctx.beginPath();
      ctx.moveTo(g.x + g.facing * 12, g.y - 22);
      ctx.lineTo(g.x + g.facing * coneLen, g.y - 52);
      ctx.lineTo(g.x + g.facing * coneLen, g.y + 4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.translate(g.x, g.y);
      ctx.scale(g.facing * 0.54, 0.54);
      this.renderer.drawDog(ctx, { x: 0, y: 0, groundY: 0, runPhase: g.runPhase, stunTimer: 0 }, { fenceY: 0 }, this.time);
      ctx.restore();

      ctx.fillStyle = g.alert ? '#ff4757' : '#ffe066';
      ctx.font = "700 18px 'Fredoka', sans-serif";
      ctx.textAlign = 'center';
      ctx.fillText(g.alert ? '!' : (g.state === 'investigate' ? '?' : ''), g.x, g.y - 44);
    }

    // 10) Draw Mabel (or equipped cat!)
    const cat = this.cat;
    const isSleeping = this.phase === 'fallingAsleep' || (this.phase === 'failed' && this.sleepReason != null);
    const sp = isSleeping ? Math.min(1, this.sleepAnimT / 0.85) : 0;
    ctx.save();
    if (cat.hidden) ctx.globalAlpha = 0.28;
    ctx.translate(cat.x, cat.y);
    ctx.scale(cat.facing * 0.54 * (cat.crawling ? 1.12 : 1), 0.54 * (cat.crawling ? 0.65 : 1) * (isSleeping ? (1 - sp * 0.25) : 1));
    const skinId = this.callbacks ? this.callbacks.getSkinId() : 'mabel';
    this.renderer._drawCatBody(
      ctx,
      {
        x: 0,
        y: 0,
        vy: cat.vy,
        onGround: cat.onGround,
        runPhase: isSleeping ? 0 : cat.runPhase,
        scaleX: cat.scaleX,
        scaleY: cat.scaleY,
        displayFatness: Math.min(1.1, 0.08 + cat.displayFatness * 0.72),
        chompTimer: 0,
        hurtTimer: 0,
        invulnTimer: 0,
        lookTarget: null
      },
      { skinId, combo: 0 },
      this.time
    );
    ctx.restore();

    if (isSleeping) {
      ctx.fillStyle = this.sleepReason === 'fat' ? '#ffb3c6' : '#a5d8ff';
      ctx.font = "700 16px 'Fredoka', sans-serif";
      ctx.textAlign = 'center';
      ctx.fillText('Z z z', cat.x + cat.facing * 14, cat.y - 42 - Math.sin(this.time * 4) * 5);
    } else if (cat.hidden) {
      ctx.fillStyle = '#6ef7b7';
      ctx.font = "700 12px 'Fredoka', sans-serif";
      ctx.textAlign = 'center';
      ctx.fillText('HIDDEN', cat.x, cat.y - 36);
    } else if (this.phase === 'play' && (cat.stamina <= 28 || cat.weight >= 26)) {
      ctx.fillStyle = cat.stamina <= 28 ? '#ff6b81' : '#ff8fab';
      ctx.font = "700 12px 'Fredoka', sans-serif";
      ctx.textAlign = 'center';
      ctx.fillText(cat.stamina <= 28 ? '⚠ SLEEPY!' : '⚠ TOO FAT!', cat.x, cat.y - 44);
    }

    if (this.phase === 'intro') {
      ctx.fillStyle = 'rgba(20, 16, 36, 0.84)';
      ctx.beginPath();
      ctx.roundRect(this.cam.x + effW * 0.5 - 265, this.cam.y + 84, 530, 48, 24);
      ctx.fill();
      ctx.fillStyle = '#ffe066';
      ctx.font = "700 18px 'Fredoka', sans-serif";
      ctx.textAlign = 'center';
      const msg = this.introT < 4.2 ? 'Mabel snuck into the Cat Burglar Mansion!' : 'Hide in shadows, pick locks & dodge cameras to escape!';
      ctx.fillText(msg, this.cam.x + effW * 0.5, this.cam.y + 114);
    }

    this.renderer.drawFloatingTexts(ctx, this.popups);
    ctx.restore();
  }

  _renderFenceWakeupScene(ctx, w, h) {
    // Scene A of Level 2 Intro: Same close-up zoom (1.55x) as the main menu! Full backyard + Level 1 cameos!
    const fy = Math.round(h * 0.74);
    const cx = Math.round(w * 0.48);
    const skinId = this.callbacks ? this.callbacks.getSkinId() : 'mabel';
    const pal = this.renderer.getPalette(window.getDayPhase ? window.getDayPhase() : 0);

    ctx.save();
    ctx.translate(w * 0.5, h * 0.64);
    ctx.scale(1.55, 1.55);
    ctx.translate(-cx + 18, -(fy - 68));

    this.renderer.drawSky(ctx, w, h, fy, this.time, pal);
    this.renderer.drawClouds(ctx, w, h, this.time, 0, pal);
    this.renderer.drawHills(ctx, w, fy, 0, pal);
    this.renderer.drawNeighborhood(ctx, w, fy, 0, this.time, pal);
    this.renderer.drawGardenBackyard(ctx, w, fy, 0, this.time, pal);

    const plankW = 54;
    const midStart = Math.floor((cx - 216) / plankW) * plankW;
    const midW = 8 * plankW;
    const leftPlanks = Math.max(16, Math.ceil((midStart + 600) / plankW));
    const leftW = leftPlanks * plankW;
    const leftStart = midStart - leftW;
    const rightStart = midStart + midW;
    const rightPlanks = Math.max(16, Math.ceil((w - rightStart + 600) / plankW));
    const rightW = rightPlanks * plankW;
    const segs = [
      { x: leftStart, w: leftW, y: fy - 36, seed: 1 },
      { x: midStart, w: midW, y: fy, seed: 2 },
      { x: rightStart, w: rightW, y: fy + 34, seed: 3 }
    ];
    this.renderer.drawFence(ctx, w, h, segs, fy, 0);

    // 2 plants & 2 animals spread across the visible left side
    const leftY = fy - 36;
    const visLeftX = cx - 18 - (w * 0.5) / 1.55;
    const leftSpan = Math.max(180, midStart - visLeftX);
    this.renderer.drawPlant(ctx, { x: visLeftX + leftSpan * 0.12, w: 56, h: 58, kind: 'rose', phase: 1.8 }, leftY, this.time);
    this.renderer.drawPlant(ctx, { x: visLeftX + leftSpan * 0.68, w: 46, h: 66, kind: 'cactus', phase: 0.4 }, leftY, this.time);
    const lizX = visLeftX + leftSpan * 0.36 + Math.sin(this.time * 1.3) * Math.min(24, leftSpan * 0.06);
    this.renderer.drawLizard(ctx, { x: lizX, facing: 1, phase: 0.9, climbing: false, climbDir: 0 }, leftY, this.time);
    const bx = visLeftX + leftSpan * 0.90 - ((this.time * 26) % (leftSpan * 0.45));
    const by = leftY - 142 + Math.sin(this.time * 3.0) * 12;
    this.renderer.drawBird(ctx, { x: bx, y: by, flapSpeed: 16, phase: 0.5, species: 'bluebird', isGolden: false }, this.time);

    this.renderer.drawIntroCouchAndBucket(ctx, { mode: 'title', cat: { x: cx }, fenceY: fy, catFenceY: fy, intro: { couchX: cx, couchAlpha: 1 } }, this.time);

    const sneakP = Math.min(1, this.introT / 0.6);
    const rx = (cx - 170) + sneakP * 75;
    const ry = fy;
    const lidGap = this.introT < 1.72 ? 28 + Math.sin(this.time * 8) * 2 : (this.introT < 2.02 ? 2 : 20);
    ctx.save();
    this.renderer.drawDog(ctx, { x: rx, y: ry, groundY: fy, runPhase: sneakP < 1 ? this.time * 12 : 0, stunTimer: 0 }, { fenceY: fy }, this.time);
    ctx.fillStyle = '#c8d2dc';
    ctx.strokeStyle = '#6c7785';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(rx + 28 - lidGap * 0.5, ry - 48, 8, 22, -0.2, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(rx + 36 + lidGap * 0.5, ry - 48, 8, 22, 0.2, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.restore();

    if (this.introT < 1.78) {
      this.renderer.drawSleepingCatOnCouch(ctx, { skinId, cat: { x: cx }, fenceY: fy, catFenceY: fy, intro: { couchX: cx } }, this.time);
    } else {
      const p = Math.min(1, (this.introT - 1.78) / 1.32);
      const jumpX = cx + p * 260;
      const jumpY = (fy - 40) - Math.sin(p * Math.PI) * 140 + p * p * 320;
      this.renderer._drawCatBody(
        ctx,
        { x: jumpX, y: jumpY, vy: (p - 0.35) * 600, onGround: false, runPhase: this.time * 24, scaleX: 1, scaleY: 1, displayFatness: 0.1, chompTimer: 0, hurtTimer: 0.5, invulnTimer: 0, lookTarget: null },
        { skinId, combo: 0 },
        this.time
      );
      if (this.introT < 2.38) {
        const rp = (this.introT - 1.78) / 0.6;
        ctx.strokeStyle = `rgba(255, 224, 102, ${1 - rp})`;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(rx + 32, ry - 48, 20 + rp * 95, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#ffe066';
        ctx.font = "700 32px 'Fredoka', sans-serif";
        ctx.textAlign = 'center';
        ctx.fillText('CLANG!!', rx + 36, ry - 92);
      }
    }
    ctx.restore();
  }
}

window.Level2Controller = Level2Controller;
