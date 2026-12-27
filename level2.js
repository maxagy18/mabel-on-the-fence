// Level 2: Cat Tree House — Long WASD cat-tree platformer, crawl tunnels, cat-themed house, and real platform-walking raccoon!

class Level2Controller {
  constructor(sound, renderer, callbacks) {
    this.sound = sound;
    this.renderer = renderer;
    this.callbacks = callbacks; // { getSkinId, onVictory, onReturnMenu }

    this.active = false;
    this.paused = false;
    this.phase = 'intro'; // 'intro' | 'play' | 'failed' | 'won'
    this.time = 0;
    this.introT = 0;
    this.clanged = false;
    this.racEntered = false;

    // Balanced camera zoom (0.90x) so ceiling, cat trees, and floor frame the room cleanly with zero empty gaps!
    this.zoom = 0.9;

    // Much longer multi-room Cat Tree House!
    this.worldW = 5440;
    this.worldH = 740;
    this.floorY = 690;

    this.keys = { left: false, right: false, up: false, down: false };
    this.jumpQueued = false;

    this.cam = { x: 0, y: 0 };
    this.popups = [];

    this.cat = {
      x: 150,
      y: 470,
      vx: 0,
      vy: 0,
      facing: 1,
      onGround: true,
      coyote: 0,
      crawling: false,
      hidden: false,
      runPhase: 0,
      scaleX: 1,
      scaleY: 1
    };

    // Dense, multi-layered 14-Tree Cat Tree Mansion with high, mid, and low routes & extra bridges!
    this.platforms = [
      // Section 1: Entry Porch Trees (0 - 1150)
      { id: 0, x: 50, y: 500, w: 230, h: 18, color: '#d8b892', postX: 225, tree: 1 },
      { id: 1, x: 190, y: 380, w: 185, h: 18, color: '#e5c9a8', postX: 225, tree: 1 },
      { id: 2, x: 425, y: 455, w: 245, h: 18, color: '#c8a686', postX: 545, tree: 2 },
      { id: 3, x: 465, y: 325, w: 185, h: 18, color: '#dfb99a', postX: 545, tree: 2 },
      { id: 4, x: 720, y: 395, w: 160, h: 14, color: '#b58458', bridge: true },
      { id: 5, x: 920, y: 480, w: 260, h: 18, color: '#d6b28f', postX: 1050, tree: 3 },
      { id: 6, x: 960, y: 350, w: 215, h: 18, color: '#e5c6a8', postX: 1050, tree: 3 },

      // Section 2: Living Room Towers (1200 - 2350)
      { id: 7, x: 1235, y: 455, w: 265, h: 18, color: '#cfa984', postX: 1365, tree: 4 },
      { id: 8, x: 1270, y: 315, w: 205, h: 18, color: '#e0be9c', postX: 1365, tree: 4 },
      { id: 9, x: 1550, y: 390, w: 165, h: 14, color: '#b58458', bridge: true },
      { id: 10, x: 1765, y: 470, w: 255, h: 18, color: '#d9b794', postX: 1890, tree: 5 },
      { id: 11, x: 1805, y: 330, w: 210, h: 18, color: '#e6c9aa', postX: 1890, tree: 5 },
      { id: 12, x: 2080, y: 415, w: 235, h: 18, color: '#d1ac88', postX: 2195, tree: 6 },
      { id: 13, x: 2125, y: 280, w: 190, h: 18, color: '#ecd1b4', postX: 2195, tree: 6 },

      // Section 3: Sunroom Rope Bridges & High Perches (2370 - 3650)
      { id: 14, x: 2375, y: 365, w: 165, h: 14, color: '#b58458', bridge: true },
      { id: 15, x: 2590, y: 460, w: 270, h: 18, color: '#d8b490', postX: 2725, tree: 7 },
      { id: 16, x: 2625, y: 320, w: 215, h: 18, color: '#e8cbb0', postX: 2725, tree: 7 },
      { id: 17, x: 2915, y: 410, w: 250, h: 18, color: '#cca581', postX: 3040, tree: 8 },
      { id: 18, x: 2960, y: 270, w: 195, h: 18, color: '#e4c4a4', postX: 3040, tree: 8 },
      { id: 19, x: 3220, y: 360, w: 160, h: 14, color: '#b58458', bridge: true },
      { id: 20, x: 3430, y: 460, w: 265, h: 18, color: '#d9b794', postX: 3560, tree: 9 },
      { id: 21, x: 3470, y: 320, w: 210, h: 18, color: '#ebd0b3', postX: 3560, tree: 9 },

      // Section 4: Grand Cat-Tree Hall & Penthouse Exit (3750 - 5400)
      { id: 22, x: 3755, y: 405, w: 255, h: 18, color: '#cfa883', postX: 3880, tree: 10 },
      { id: 23, x: 3795, y: 265, w: 200, h: 18, color: '#e5c7a9', postX: 3880, tree: 10 },
      { id: 24, x: 4065, y: 360, w: 165, h: 14, color: '#b58458', bridge: true },
      { id: 25, x: 4280, y: 465, w: 265, h: 18, color: '#d8b693', postX: 4410, tree: 11 },
      { id: 26, x: 4320, y: 325, w: 210, h: 18, color: '#e8ccb0', postX: 4410, tree: 11 },
      { id: 27, x: 4605, y: 410, w: 245, h: 18, color: '#d0aa85', postX: 4725, tree: 12 },
      { id: 28, x: 4650, y: 280, w: 195, h: 18, color: '#ecd2b6', postX: 4725, tree: 12 },
      { id: 29, x: 4915, y: 360, w: 165, h: 14, color: '#b58458', bridge: true },
      { id: 30, x: 5120, y: 275, w: 260, h: 18, color: '#f2d9be', postX: 5250, tree: 13 },

      // --- Extra Dense Upper-Canopy Perches, Stepping Shelves & Sky Bridges! ---
      { id: 31, x: 110, y: 255, w: 155, h: 16, color: '#f0d7bd', postX: 225, tree: 1 },
      { id: 32, x: 325, y: 210, w: 150, h: 14, color: '#b58458', bridge: true },
      { id: 33, x: 690, y: 235, w: 175, h: 16, color: '#e9cfb2', wallShelf: true },
      { id: 34, x: 985, y: 215, w: 175, h: 16, color: '#f2dac1', postX: 1050, tree: 3 },
      { id: 35, x: 1240, y: 585, w: 195, h: 16, color: '#c49d77', postX: 1365, tree: 4 },
      { id: 36, x: 1515, y: 225, w: 180, h: 14, color: '#b58458', bridge: true },
      { id: 37, x: 1825, y: 195, w: 175, h: 16, color: '#f0d8be', postX: 1890, tree: 5 },
      { id: 38, x: 2045, y: 545, w: 205, h: 16, color: '#c7a17c', postX: 2195, tree: 6 },
      { id: 39, x: 2365, y: 210, w: 170, h: 14, color: '#b58458', bridge: true },
      { id: 40, x: 2655, y: 185, w: 175, h: 16, color: '#f2dac1', postX: 2725, tree: 7 },
      { id: 41, x: 2890, y: 550, w: 210, h: 16, color: '#c49d77', postX: 3040, tree: 8 },
      { id: 42, x: 3205, y: 210, w: 175, h: 14, color: '#b58458', bridge: true },
      { id: 43, x: 3495, y: 185, w: 175, h: 16, color: '#f0d8be', postX: 3560, tree: 9 },
      { id: 44, x: 3735, y: 545, w: 215, h: 16, color: '#c7a17c', postX: 3880, tree: 10 },
      { id: 45, x: 4050, y: 210, w: 175, h: 14, color: '#b58458', bridge: true },
      { id: 46, x: 4345, y: 190, w: 175, h: 16, color: '#f2dac1', postX: 4410, tree: 11 },
      { id: 47, x: 4585, y: 545, w: 210, h: 16, color: '#c49d77', postX: 4725, tree: 12 },
      { id: 48, x: 4895, y: 205, w: 170, h: 14, color: '#b58458', bridge: true }
    ];

    // Ordered chain of real cat-tree platforms that the raccoon patrols when searching!
    this.racPlatformRoute = [0, 2, 4, 5, 7, 9, 10, 12, 14, 15, 17, 19, 20, 22, 24, 25, 27, 29];

    // Exit window at the top of the final cat tree!
    this.exitZone = { x: 5265, y: 185, w: 74, h: 90 };

    this.raccoon = {
      active: false,
      routeIdx: 4, // Starts on Tree 4 (different entry spot from Mabel!)
      platId: 7,
      nextPlatId: 7,
      routeDir: 1,
      x: 1365,
      y: 425,
      vx: 0,
      vy: 0,
      facing: -1,
      state: 'walk', // 'walk' | 'pause' | 'jump'
      pauseTimer: 0.7,
      jumpStartX: 0,
      jumpStartY: 0,
      jumpEndX: 0,
      jumpEndY: 0,
      jumpT: 0,
      jumpDur: 0.55,
      runPhase: 0,
      alert: false,
      chasing: false,
      chaseTimer: 0
    };

    this._bindInputs();
  }

  _bindInputs() {
    window.addEventListener('keydown', (e) => {
      if (!this.active) return;
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') this.keys.left = true;
      if (e.code === 'KeyD' || e.code === 'ArrowRight') this.keys.right = true;
      if (e.code === 'KeyS' || e.code === 'ArrowDown') this.keys.down = true;
      if (e.code === 'KeyW' || e.code === 'ArrowUp' || e.code === 'Space') {
        if (!e.repeat) {
          this.jumpQueued = true;
          this.keys.up = true;
        }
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
      if (e.code === 'KeyW' || e.code === 'ArrowUp' || e.code === 'Space') {
        this.keys.up = false;
        if (this.cat.vy < -280) this.cat.vy *= 0.6;
      }
    });

    const bindHold = (id, keyName, isJump = false) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (isJump) this.jumpQueued = true;
        this.keys[keyName] = true;
      });
      const up = () => {
        this.keys[keyName] = false;
        if (isJump && this.cat.vy < -280) this.cat.vy *= 0.6;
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
    this.keys = { left: false, right: false, up: false, down: false };
    this.jumpQueued = false;
    this.popups = [];

    this.cat = {
      x: 150,
      y: 500,
      vx: 0,
      vy: 0,
      facing: 1,
      onGround: true,
      coyote: 0,
      crawling: false,
      hidden: false,
      runPhase: 0,
      scaleX: 1,
      scaleY: 1
    };

    const startPlat = this.platforms[this.racPlatformRoute[4]];
    this.raccoon = {
      active: !playIntro,
      routeIdx: 4,
      platId: startPlat.id,
      nextPlatId: startPlat.id,
      routeDir: -1,
      x: startPlat.x + startPlat.w * 0.5,
      y: startPlat.y,
      vx: 0,
      vy: 0,
      facing: -1,
      state: 'pause',
      pauseTimer: 0.75,
      jumpStartX: 0,
      jumpStartY: 0,
      jumpEndX: 0,
      jumpEndY: 0,
      jumpT: 0,
      jumpDur: 0.55,
      runPhase: 0,
      alert: false,
      chasing: false,
      chaseTimer: 0
    };

    // Camera starts locked at the left edge (x=0) until Mabel reaches the middle of the screen!
    this.cam.x = 0;
    this.cam.y = 0;

    const l2Hud = document.getElementById('l2-hud');
    const l2Touch = document.getElementById('l2-touch');
    const l2Res = document.getElementById('l2-result-screen');
    if (l2Hud) l2Hud.classList.remove('hidden');
    if (l2Touch) l2Touch.classList.remove('hidden');
    if (l2Res) l2Res.classList.add('hidden');

    if (playIntro) {
      this.sound.stopMusic();
    } else {
      this.sound.startLevel2Music();
    }
  }

  stop() {
    this.active = false;
    this.paused = false;
    this.keys = { left: false, right: false, up: false, down: false };
    const l2Hud = document.getElementById('l2-hud');
    const l2Touch = document.getElementById('l2-touch');
    const l2Res = document.getElementById('l2-result-screen');
    if (l2Hud) l2Hud.classList.add('hidden');
    if (l2Touch) l2Touch.classList.add('hidden');
    if (l2Res) l2Res.classList.add('hidden');
  }

  setPaused(paused) {
    this.paused = paused;
    this.keys = { left: false, right: false, up: false, down: false };
    this.jumpQueued = false;
    this.sound.setMusicPaused(paused);
  }

  addPopup(x, y, text, color = '#fff', size = 22) {
    this.popups.push({ x, y, vy: -52, text, color, size, life: 1.15, maxLife: 1.15 });
  }

  _triggerFail(title, sub) {
    if (this.phase !== 'play') return;
    this.phase = 'failed';
    this.sound.setMusicPaused(true);
    this.sound.hurt();
    this.sound.gameOver();
    const res = document.getElementById('l2-result-screen');
    const ey = document.getElementById('l2-result-eyebrow');
    const ti = document.getElementById('l2-result-title');
    const su = document.getElementById('l2-result-sub');
    const retryBtn = document.getElementById('l2-retry-btn');
    if (ey) ey.textContent = 'LEVEL 2 • TRY AGAIN';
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
      this.callbacks.onVictory(75);
    }
    const res = document.getElementById('l2-result-screen');
    const ey = document.getElementById('l2-result-eyebrow');
    const ti = document.getElementById('l2-result-title');
    const su = document.getElementById('l2-result-sub');
    const retryBtn = document.getElementById('l2-retry-btn');
    if (ey) ey.textContent = '🏆 LEVEL 2 COMPLETE!';
    if (ti) ti.textContent = 'ESCAPED THE CAT TREES!';
    if (su) su.textContent = 'You earned +75 🐟 Fish Tokens! Tell me what you want for Level 3!';
    if (retryBtn) retryBtn.classList.add('hidden');
    if (res) res.classList.remove('hidden');
  }

  _findBestChasePlatform(currPlat) {
    // Pick the reachable cat-tree platform (up, down, or sideways) that brings the raccoon closest to Mabel!
    const tx = this.cat.x;
    const ty = this.cat.y;
    const currDist = Math.hypot((currPlat.x + currPlat.w * 0.5) - tx, (currPlat.y - ty) * 1.45);
    let best = null;
    let bestScore = currDist - 12;

    for (const p of this.platforms) {
      if (p.id === currPlat.id) continue;
      // Horizontal gap between the two platforms (0 if they overlap in X)
      const hGap = Math.max(0, p.x - (currPlat.x + currPlat.w), currPlat.x - (p.x + p.w));
      const dyUp = currPlat.y - p.y;     // positive if p is higher
      const dyDown = p.y - currPlat.y;   // positive if p is lower
      if (hGap > 275 || dyUp > 195 || dyDown > 265) continue;

      const clampedX = Math.max(p.x + 24, Math.min(p.x + p.w - 24, tx));
      const score = Math.hypot(clampedX - tx, (p.y - ty) * 1.45);
      if (score < bestScore) {
        bestScore = score;
        best = p;
      }
    }
    return best;
  }

  _updateRaccoonOnCatTrees(dt) {
    const rac = this.raccoon;
    if (!rac.active) return;

    const currPlat = this.platforms[rac.platId != null ? rac.platId : this.racPlatformRoute[rac.routeIdx]];

    if (rac.state === 'pause') {
      // If chasing, skip pausing and immediately pursue toward Mabel!
      if (rac.chasing) {
        rac.pauseTimer = 0;
        rac.state = 'walk';
      } else {
        rac.pauseTimer -= dt;
        if (Math.floor(this.time * 2.2) % 2 === 0) rac.facing = -1;
        else rac.facing = 1;
        if (rac.pauseTimer > 0) return;

        // If off the main patrol route (e.g. after chasing up a tree), hop back onto the closest route platform!
        const rIdx = this.racPlatformRoute.indexOf(currPlat.id);
        if (rIdx === -1) {
          let bestRoutePlat = null;
          let bestD = Infinity;
          for (const pid of this.racPlatformRoute) {
            const rp = this.platforms[pid];
            const hGap = Math.max(0, rp.x - (currPlat.x + currPlat.w), currPlat.x - (rp.x + rp.w));
            const dyUp = currPlat.y - rp.y;
            const dyDown = rp.y - currPlat.y;
            if (hGap <= 285 && dyUp <= 200 && dyDown <= 280) {
              const d = Math.hypot((rp.x + rp.w * 0.5) - rac.x, rp.y - rac.y);
              if (d < bestD) { bestD = d; bestRoutePlat = rp; }
            }
          }
          if (bestRoutePlat) {
            rac.nextPlatId = bestRoutePlat.id;
            rac.state = 'walk';
            return;
          }
        } else {
          rac.routeIdx = rIdx;
        }

        const nextRight = rac.routeIdx + 1;
        const nextLeft = rac.routeIdx - 1;
        let nextIdx = rac.routeIdx + rac.routeDir;

        if (this.cat.x > rac.x + 650 && nextRight < this.racPlatformRoute.length) {
          rac.routeDir = 1;
          nextIdx = nextRight;
        } else if (this.cat.x < rac.x - 650 && nextLeft >= 0) {
          rac.routeDir = -1;
          nextIdx = nextLeft;
        } else if (nextIdx < 0 || nextIdx >= this.racPlatformRoute.length) {
          rac.routeDir *= -1;
          nextIdx = rac.routeIdx + rac.routeDir;
        }

        const targetPlat = this.platforms[this.racPlatformRoute[nextIdx]];
        rac.state = 'walk';
        rac.facing = targetPlat.x >= currPlat.x ? 1 : -1;
        rac.nextRouteIdx = nextIdx;
        rac.nextPlatId = targetPlat.id;
      }
      return;
    }

    if (rac.state === 'walk') {
      // Walk strictly on top of the current cat-tree perch!
      const walkSpeed = rac.chasing ? 255 : 165;
      rac.y = currPlat.y;
      rac.runPhase += dt * (rac.chasing ? 20 : 13);

      // If chasing on the EXACT same vertical level & platform as Mabel, sprint straight at her!
      const onSameLevel = Math.abs(this.cat.y - currPlat.y) <= 28;
      if (rac.chasing && onSameLevel && this.cat.x >= currPlat.x - 18 && this.cat.x <= currPlat.x + currPlat.w + 18) {
        const dxOnPlat = this.cat.x - rac.x;
        if (Math.abs(dxOnPlat) > 6) {
          rac.facing = dxOnPlat >= 0 ? 1 : -1;
          rac.x = Math.max(currPlat.x + 18, Math.min(currPlat.x + currPlat.w - 18, rac.x + rac.facing * walkSpeed * dt));
        }
        return;
      }

      // If chasing and Mabel is on another platform (higher, lower, or next tree), dynamically pick the best reachable platform!
      let nextPlat = null;
      if (rac.chasing) {
        nextPlat = this._findBestChasePlatform(currPlat);
        if (nextPlat) rac.nextPlatId = nextPlat.id;
      } else {
        nextPlat = this.platforms[rac.nextPlatId != null ? rac.nextPlatId : this.racPlatformRoute[rac.nextRouteIdx]];
      }

      if (!nextPlat || nextPlat.id === currPlat.id) {
        if (rac.chasing) {
          // Move toward Mabel's horizontal position along this perch while keeping eyes on her
          const dx = this.cat.x - rac.x;
          if (Math.abs(dx) > 8) {
            rac.facing = dx >= 0 ? 1 : -1;
            rac.x = Math.max(currPlat.x + 20, Math.min(currPlat.x + currPlat.w - 20, rac.x + rac.facing * walkSpeed * dt));
          }
          return;
        }
        rac.state = 'pause';
        rac.pauseTimer = 0.7;
        return;
      }

      // Compute the natural takeoff point on currPlat toward nextPlat (supports jumping sideways, UP, or DOWN!)
      const targetCenterX = nextPlat.x + nextPlat.w * 0.5;
      let edgeX;
      if (nextPlat.x >= currPlat.x + currPlat.w - 20) {
        edgeX = currPlat.x + currPlat.w - 24;
      } else if (nextPlat.x + nextPlat.w <= currPlat.x + 20) {
        edgeX = currPlat.x + 24;
      } else {
        // Overlapping X (jumping up or down to another tier of the same tree!): launch near Mabel's X or perch overlap
        const desiredX = rac.chasing ? this.cat.x : targetCenterX;
        edgeX = Math.max(currPlat.x + 24, Math.min(currPlat.x + currPlat.w - 24, desiredX));
      }

      const dxToEdge = edgeX - rac.x;
      if (Math.abs(dxToEdge) <= Math.max(10, walkSpeed * dt * 1.3)) {
        // Reached takeoff spot — leap in a real jump arc onto the target cat-tree perch!
        rac.x = edgeX;
        rac.state = 'jump';
        rac.jumpStartX = rac.x;
        rac.jumpStartY = currPlat.y;
        const landX = rac.chasing
          ? Math.max(nextPlat.x + 26, Math.min(nextPlat.x + nextPlat.w - 26, this.cat.x))
          : (nextPlat.x >= currPlat.x ? (nextPlat.x + 28) : (nextPlat.x + nextPlat.w - 28));
        rac.jumpEndX = landX;
        rac.jumpEndY = nextPlat.y;
        rac.facing = rac.jumpEndX >= rac.jumpStartX ? 1 : -1;
        rac.jumpT = 0;
        const dist = Math.hypot(rac.jumpEndX - rac.jumpStartX, rac.jumpEndY - rac.jumpStartY);
        rac.jumpDur = Math.max(0.28, Math.min(0.58, dist / (rac.chasing ? 460 : 340)));
      } else {
        rac.facing = dxToEdge >= 0 ? 1 : -1;
        rac.x += rac.facing * walkSpeed * dt;
      }
      return;
    }

    if (rac.state === 'jump') {
      rac.jumpT += dt / rac.jumpDur;
      const t = Math.min(1, rac.jumpT);
      const peakY = Math.min(rac.jumpStartY, rac.jumpEndY) - 62;
      const linY = rac.jumpStartY + (rac.jumpEndY - rac.jumpStartY) * t;
      const arcBoost = Math.max(48, (rac.jumpStartY + rac.jumpEndY) * 0.5 - peakY);
      rac.x = rac.jumpStartX + (rac.jumpEndX - rac.jumpStartX) * t;
      rac.y = linY - Math.sin(t * Math.PI) * arcBoost;
      rac.runPhase += dt * (rac.chasing ? 22 : 18);

      if (t >= 1) {
        rac.platId = rac.nextPlatId;
        const rIdx = this.racPlatformRoute.indexOf(rac.platId);
        if (rIdx !== -1) rac.routeIdx = rIdx;
        const landedPlat = this.platforms[rac.platId];
        rac.x = rac.jumpEndX;
        rac.y = landedPlat.y;
        if (rac.chasing) {
          rac.state = 'walk';
        } else {
          rac.state = 'pause';
          rac.pauseTimer = 0.7;
        }
      }
    }
  }

  _getZoom(viewH) {
    // Fit the full indoor room height (ceiling molding at y=40 to floor + rugs at y=724 -> 684px)
    // so there is zero empty space above the ceiling or below the floor on any screen size!
    const roomH = 684;
    return Math.max(1.16, (viewH || 760) / roomH);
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
        this.raccoon.active = true;
        this.sound.dogBark(true);
        this.addPopup(this.raccoon.x, this.raccoon.y - 68, 'WHERE ARE YOU?!', '#ffcf56', 22);
      }
      if (this.introT >= 5.25) {
        this.phase = 'play';
        this.sound.startLevel2Music();
      }
      return;
    }

    if (this.phase !== 'play') return;

    const cat = this.cat;
    cat.scaleX += (1 - cat.scaleX) * Math.min(1, dt * 12);
    cat.scaleY += (1 - cat.scaleY) * Math.min(1, dt * 12);

    cat.crawling = Boolean(this.keys.down);
    cat.hidden = false;

    const moveDir = (this.keys.right ? 1 : 0) - (this.keys.left ? 1 : 0);
    const maxSpeed = cat.crawling ? 175 : 315;
    if (moveDir !== 0) {
      cat.facing = moveDir;
      cat.vx += (moveDir * maxSpeed - cat.vx) * Math.min(1, dt * 14);
      if (cat.onGround) cat.runPhase += dt * (cat.crawling ? 9 : 16);
    } else {
      cat.vx *= Math.pow(0.001, dt);
      if (Math.abs(cat.vx) < 4) cat.vx = 0;
    }

    if (cat.onGround) cat.coyote = 0.11;
    else cat.coyote = Math.max(0, cat.coyote - dt);

    if (this.jumpQueued) {
      this.jumpQueued = false;
      if (cat.onGround || cat.coyote > 0) {
        cat.vy = -665;
        cat.onGround = false;
        cat.coyote = 0;
        cat.scaleX = 0.84;
        cat.scaleY = 1.22;
        this.sound.carpetJump();
      }
    }

    const wasOnGround = cat.onGround;
    const prevY = cat.y;
    cat.vy += 1750 * dt;
    cat.x = Math.max(40, Math.min(this.worldW - 40, cat.x + cat.vx * dt));
    cat.y += cat.vy * dt;

    cat.onGround = false;
    if (cat.vy >= 0) {
      for (const p of this.platforms) {
        if (cat.x >= p.x - 12 && cat.x <= p.x + p.w + 12) {
          if (prevY <= p.y + 12 && cat.y >= p.y) {
            cat.y = p.y;
            cat.vy = 0;
            cat.onGround = true;
            if (!wasOnGround) {
              cat.scaleX = 1.2;
              cat.scaleY = 0.82;
              this.sound.carpetLand();
            }
            break;
          }
        }
      }
    }

    if (cat.y >= this.floorY) {
      this._triggerFail('YOU FELL OFF THE CAT TREES!', 'Stay on the cat-tree perches and bridges—don’t hit the floor!');
      return;
    }

    const ex = this.exitZone;
    if (cat.x > ex.x - 20 && cat.x < ex.x + ex.w + 20 && cat.y > ex.y && cat.y < ex.y + ex.h + 24) {
      this._triggerWin();
      return;
    }

    // Update raccoon walking & jumping strictly on cat trees!
    this._updateRaccoonOnCatTrees(dt);

    // Check raccoon detection: spotting in flashlight triggers "!" CHASE for 3 full seconds after leaving beam;
    // only goes back to searching once 3s have elapsed AND Mabel is outside the flashlight radius!
    const rac = this.raccoon;
    if (rac.active) {
      const dx = cat.x - rac.x;
      const dy = cat.y - rac.y;
      const dist = Math.hypot(dx, dy);
      const inFront = Math.sign(dx) === rac.facing;
      const spottedInCone = inFront && Math.abs(dx) < 185 && Math.abs(dy) < 62;

      if (spottedInCone) {
        if (!rac.chasing) {
          rac.chasing = true;
          rac.alert = true;
          rac.pauseTimer = 0;
          this.sound.spottedAlert();
          this.addPopup(rac.x, rac.y - 74, '! SPOTTED!', '#ff5c7a', 24);
        }
        // Reset the 3-second chase countdown whenever Mabel is inside the flashlight!
        rac.chaseTimer = 3.0;
      } else if (rac.chasing) {
        rac.chaseTimer -= dt;
        if (rac.chaseTimer <= 0) {
          rac.chasing = false;
          rac.alert = false;
          this.addPopup(rac.x, rac.y - 68, 'HUH?!', '#ffe066', 20);
        }
      }

      // Only actually touching the cat ends Level 2!
      if (dist < 30) {
        rac.alert = true;
        this.sound.dogBark(true);
        this._triggerFail('THE RACCOON CAUGHT YOU!', 'Outrun him across the upper and lower cat-tree perches to reach the exit window!');
        return;
      }
    }

    // Center the screen vertically on the exact room bounds (y=40 ceiling to y=724 rugs -> center 382)
    const z = this._getZoom(viewH);
    const effW = viewW / z;
    const effH = viewH / z;
    const roomCenterY = 382;
    const targetCamX = Math.max(0, Math.min(Math.max(0, this.worldW - effW), cat.x - effW * 0.5));
    const targetCamY = roomCenterY - effH * 0.5;
    this.cam.x += (targetCamX - this.cam.x) * (1 - Math.exp(-7 * dt));
    this.cam.y = targetCamY;
  }

  _drawCatThemedWalls(ctx) {
    // Cozy warm cat-house wallpaper stripes
    ctx.fillStyle = 'rgba(255, 240, 220, 0.035)';
    for (let wx = 0; wx < this.worldW; wx += 96) {
      ctx.fillRect(wx, 48, 44, this.floorY - 48);
    }

    // Repeating subtle paw-print wallpaper pattern!
    ctx.fillStyle = 'rgba(255, 224, 178, 0.07)';
    for (let wx = 48; wx < this.worldW; wx += 140) {
      for (let wy = 95; wy < this.floorY - 80; wy += 125) {
        const px = wx + ((Math.floor(wy / 125) % 2) * 70);
        ctx.beginPath();
        ctx.arc(px, wy, 7, 0, Math.PI * 2);
        ctx.arc(px - 8, wy - 8, 3.2, 0, Math.PI * 2);
        ctx.arc(px, wy - 11, 3.2, 0, Math.PI * 2);
        ctx.arc(px + 8, wy - 8, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Cozy wooden ceiling with exposed rafters, crown molding, draped fairy lights, hanging plants & pendant lamps!
    ctx.fillStyle = '#3b2419';
    ctx.fillRect(0, -300, this.worldW, 344);
    ctx.fillStyle = '#6b4228';
    ctx.fillRect(0, 40, this.worldW, 12);
    ctx.fillStyle = 'rgba(255, 232, 198, 0.22)';
    ctx.fillRect(0, 50, this.worldW, 3);

    // Draped glowing warm fairy string lights between ceiling rafters!
    for (let bx = 180; bx < this.worldW - 200; bx += 380) {
      ctx.strokeStyle = 'rgba(40, 26, 22, 0.65)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(bx, 52);
      ctx.quadraticCurveTo(bx + 190, 92, bx + 380, 52);
      ctx.stroke();
      for (let k = 1; k <= 7; k++) {
        const t = k / 8;
        const fx = bx + t * 380;
        const fy = 52 + Math.sin(t * Math.PI) * 20;
        const tw = 0.65 + 0.35 * Math.sin(this.time * 4 + bx * 0.01 + k);
        ctx.fillStyle = `rgba(255, 232, 145, ${tw})`;
        ctx.beginPath();
        ctx.arc(fx, fy, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Ceiling rafters, alternating warm pendant lamps, hanging macramé ivy plants & ceiling fans!
    for (let bx = 180; bx < this.worldW; bx += 380) {
      const idx = Math.floor(bx / 380);
      ctx.fillStyle = '#52321e';
      ctx.fillRect(bx - 12, 0, 24, 54);

      const lx = bx + 190;
      if (idx % 3 === 0) {
        // Warm glowing pendant lamp
        ctx.strokeStyle = '#241816';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(lx, 52); ctx.lineTo(lx, 102);
        ctx.stroke();
        const lg = ctx.createRadialGradient(lx, 114, 6, lx, 126, 130);
        lg.addColorStop(0, 'rgba(255, 230, 150, 0.28)');
        lg.addColorStop(1, 'rgba(255, 230, 150, 0)');
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(lx, 126, 130, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f2c166';
        ctx.beginPath();
        ctx.moveTo(lx - 20, 112); ctx.lineTo(lx + 20, 112);
        ctx.lineTo(lx + 11, 96); ctx.lineTo(lx - 11, 96);
        ctx.closePath();
        ctx.fill();
      } else if (idx % 3 === 1) {
        // Hanging macramé potted ivy plant!
        ctx.strokeStyle = '#e5d4b8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(lx, 52); ctx.lineTo(lx - 14, 96);
        ctx.moveTo(lx, 52); ctx.lineTo(lx + 14, 96);
        ctx.stroke();
        ctx.fillStyle = '#c86442';
        ctx.beginPath();
        ctx.moveTo(lx - 16, 96); ctx.lineTo(lx + 16, 96);
        ctx.lineTo(lx + 11, 118); ctx.lineTo(lx - 11, 118);
        ctx.closePath();
        ctx.fill();
        // Trailing green ivy leaves
        ctx.fillStyle = '#38a169';
        const sway = Math.sin(this.time * 2 + idx) * 3;
        ctx.beginPath();
        ctx.arc(lx - 10, 94, 9, 0, Math.PI * 2);
        ctx.arc(lx + 10, 94, 9, 0, Math.PI * 2);
        ctx.arc(lx, 90, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#2f855a';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(lx - 12, 98); ctx.quadraticCurveTo(lx - 20 + sway, 122, lx - 14 + sway, 144);
        ctx.moveTo(lx + 12, 98); ctx.quadraticCurveTo(lx + 22 + sway, 126, lx + 16 + sway, 150);
        ctx.stroke();
      } else {
        // Cozy wooden ceiling fan with warm light bulb!
        ctx.fillStyle = '#4a2e1d';
        ctx.fillRect(lx - 4, 52, 8, 28);
        const bladeSpan = 28 + Math.abs(Math.sin(this.time * 4.5 + idx)) * 34;
        ctx.fillStyle = '#7a4b2a';
        ctx.beginPath();
        ctx.ellipse(lx - bladeSpan * 0.55, 80, bladeSpan * 0.5, 5, 0, 0, Math.PI * 2);
        ctx.ellipse(lx + bladeSpan * 0.55, 80, bladeSpan * 0.5, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff1b8';
        ctx.beginPath();
        ctx.arc(lx, 89, 8.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Cozy wooden wainscot / baseboard trim along bottom of wall
    ctx.fillStyle = '#47314a';
    ctx.fillRect(0, this.floorY - 64, this.worldW, 64);
    ctx.fillStyle = 'rgba(255, 230, 200, 0.14)';
    ctx.fillRect(0, this.floorY - 64, this.worldW, 4);

    // Bright cozy house windows showing live real-time sky (morning -> sunset -> twilight -> night),
    // with window light shafts & glass color matching the exact time of day outside!
    const dayPhase = window.getDayPhase ? window.getDayPhase() : 0;
    const winPal = this.renderer.getPalette(dayPhase);

    // Compute realistic window light-beam color & intensity parallel to the live time of day!
    let beamColor = 'rgba(255, 244, 198, 0.14)'; // Crisp golden morning sunlight
    if (dayPhase >= 0.65 && dayPhase < 1.65) {
      beamColor = 'rgba(255, 166, 106, 0.16)';   // Warm orange-amber sunset light
    } else if (dayPhase >= 1.65 && dayPhase < 2.55) {
      beamColor = 'rgba(196, 138, 245, 0.09)';   // Soft purple-rose twilight glow
    } else if (dayPhase >= 2.55 && dayPhase < 3.55) {
      beamColor = 'rgba(156, 202, 255, 0.11)';   // Cool silvery-blue moonlight
    }

    for (let wx = 440; wx < this.worldW - 360; wx += 580) {
      // Live real-time sky glass pane
      const wGrad = ctx.createLinearGradient(wx, 105, wx, 295);
      wGrad.addColorStop(0, winPal.top);
      wGrad.addColorStop(0.55, winPal.mid);
      wGrad.addColorStop(1, winPal.bot);
      ctx.fillStyle = wGrad;
      ctx.fillRect(wx, 105, 150, 190);

      // Show stars through the window at twilight/night, or soft sunlit glow during morning/sunset!
      if (winPal.starAlpha > 0.05) {
        ctx.fillStyle = `rgba(255, 250, 232, ${winPal.starAlpha * 0.85})`;
        ctx.beginPath();
        ctx.arc(wx + 32, 136, 1.8, 0, Math.PI * 2);
        ctx.arc(wx + 112, 152, 1.5, 0, Math.PI * 2);
        ctx.arc(wx + 58, 178, 1.4, 0, Math.PI * 2);
        ctx.arc(wx + 124, 128, 2.0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = winPal.sunGlow;
        ctx.beginPath();
        ctx.arc(wx + 110, 148, 34, 0, Math.PI * 2);
        ctx.fill();
      }

      // Diagonal light shaft streaming into the house, colored by the exact live time of day!
      const beamGrad = ctx.createLinearGradient(wx + 75, 105, wx + 155, this.floorY);
      beamGrad.addColorStop(0, beamColor);
      beamGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(wx, 105);
      ctx.lineTo(wx + 150, 105);
      ctx.lineTo(wx + 250, this.floorY);
      ctx.lineTo(wx + 65, this.floorY);
      ctx.closePath();
      ctx.fill();

      // Cute curtains framing left & right of window
      ctx.fillStyle = '#8c3b55';
      ctx.beginPath();
      ctx.moveTo(wx - 8, 98);
      ctx.lineTo(wx + 28, 98);
      ctx.quadraticCurveTo(wx + 18, 195, wx + 2, 298);
      ctx.lineTo(wx - 8, 298);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(wx + 158, 98);
      ctx.lineTo(wx + 122, 98);
      ctx.quadraticCurveTo(wx + 132, 195, wx + 148, 298);
      ctx.lineTo(wx + 158, 298);
      ctx.closePath();
      ctx.fill();

      // Wooden window frame & mullions + windowsill
      ctx.strokeStyle = '#efe2cc';
      ctx.lineWidth = 6;
      ctx.strokeRect(wx, 105, 150, 190);
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(wx + 75, 105); ctx.lineTo(wx + 75, 295);
      ctx.moveTo(wx, 200); ctx.lineTo(wx + 150, 200);
      ctx.stroke();
      ctx.fillStyle = '#dfd0b8';
      ctx.fillRect(wx - 10, 295, 170, 10);
    }

    // Framed cat-art portraits & cat-ear wall clocks spaced nicely between windows!
    for (let fx = 280; fx < this.worldW - 260; fx += 580) {
      const idx = Math.floor(fx / 460);
      if (idx % 3 === 0) {
        // Framed Cat Portrait Painting
        ctx.fillStyle = '#6e472b';
        ctx.fillRect(fx - 46, 128, 92, 104);
        ctx.fillStyle = '#f5e6cc';
        ctx.fillRect(fx - 38, 136, 76, 88);
        // Cute cat silhouette inside portrait
        ctx.fillStyle = '#5c6b82';
        ctx.beginPath();
        ctx.arc(fx, 186, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(fx - 18, 174); ctx.lineTo(fx - 14, 152); ctx.lineTo(fx - 2, 168);
        ctx.moveTo(fx + 18, 174); ctx.lineTo(fx + 14, 152); ctx.lineTo(fx + 2, 168);
        ctx.fill();
        // Little gold crown on the cat painting!
        ctx.fillStyle = '#ffcf56';
        ctx.beginPath();
        ctx.moveTo(fx - 9, 156); ctx.lineTo(fx - 11, 145); ctx.lineTo(fx - 4, 150);
        ctx.lineTo(fx, 142); ctx.lineTo(fx + 4, 150); ctx.lineTo(fx + 11, 145); ctx.lineTo(fx + 9, 156);
        ctx.closePath();
        ctx.fill();
      } else if (idx % 3 === 1) {
        // Cute Cat-Shaped Wall Clock!
        ctx.fillStyle = '#241c30';
        ctx.beginPath();
        ctx.moveTo(fx - 24, 154); ctx.lineTo(fx - 20, 128); ctx.lineTo(fx - 4, 144);
        ctx.moveTo(fx + 24, 154); ctx.lineTo(fx + 20, 128); ctx.lineTo(fx + 4, 144);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(fx, 172, 28, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff5e4';
        ctx.beginPath();
        ctx.arc(fx, 172, 22, 0, Math.PI * 2);
        ctx.fill();
        // Clock hands
        ctx.strokeStyle = '#241c30';
        ctx.lineWidth = 2.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(fx, 172); ctx.lineTo(fx, 157);
        ctx.moveTo(fx, 172); ctx.lineTo(fx + 11, 176);
        ctx.stroke();
      } else {
        // Floating Cat Shelf with Yarn Ball & Fish Trophy!
        ctx.fillStyle = '#8f5d38';
        ctx.fillRect(fx - 52, 185, 104, 10);
        // Yarn ball
        ctx.fillStyle = '#ff758f';
        ctx.beginPath();
        ctx.arc(fx - 18, 173, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#c9184a';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(fx - 18, 173, 8, 0.3, 2.5);
        ctx.stroke();
        // Golden fish figurine
        ctx.fillStyle = '#ffd166';
        ctx.beginPath();
        ctx.ellipse(fx + 18, 175, 12, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(fx + 28, 175); ctx.lineTo(fx + 38, 168); ctx.lineTo(fx + 38, 182);
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  render(ctx, viewW, viewH) {
    if (!this.active) return;

    if (this.phase === 'intro' && this.introT < 3.15) {
      this._renderFenceWakeupScene(ctx, viewW, viewH);
      return;
    }

    ctx.save();
    const bgGrad = ctx.createLinearGradient(0, 0, 0, viewH);
    bgGrad.addColorStop(0, '#2a223b');
    bgGrad.addColorStop(0.55, '#3b2d4d');
    bgGrad.addColorStop(1, '#261d33');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, viewW, viewH);

    // Apply Level 2 zoom fitting exact ceiling-to-floor room bounds so there is zero empty top/bottom space!
    const z = this._getZoom(viewH);
    const effH = viewH / z;
    const roomCenterY = 382;
    this.cam.y = roomCenterY - effH * 0.5;
    ctx.scale(z, z);
    ctx.translate(-Math.round(this.cam.x), -Math.round(this.cam.y));

    // Cat-themed walls & decor!
    this._drawCatThemedWalls(ctx);

    // Entry window on top-left (where Mabel jumped in!) synced to live outside sky!
    const entryPal = this.renderer.getPalette(window.getDayPhase ? window.getDayPhase() : 0);
    const eGrad = ctx.createLinearGradient(95, 140, 95, 280);
    eGrad.addColorStop(0, entryPal.top);
    eGrad.addColorStop(0.6, entryPal.mid);
    eGrad.addColorStop(1, entryPal.bot);
    ctx.fillStyle = eGrad;
    ctx.fillRect(95, 140, 110, 140);
    ctx.strokeStyle = '#efe2cc';
    ctx.lineWidth = 6;
    ctx.strokeRect(95, 140, 110, 140);

    // Glowing EXIT WINDOW -> Level 3 at the far end!
    const ex = this.exitZone;
    const pulse = 0.7 + 0.3 * Math.sin(this.time * 5);
    const exGlow = ctx.createRadialGradient(ex.x + ex.w / 2, ex.y + ex.h / 2, 12, ex.x + ex.w / 2, ex.y + ex.h / 2, 110);
    exGlow.addColorStop(0, `rgba(110, 247, 183, ${0.55 * pulse})`);
    exGlow.addColorStop(1, 'rgba(110, 247, 183, 0)');
    ctx.fillStyle = exGlow;
    ctx.beginPath();
    ctx.arc(ex.x + ex.w / 2, ex.y + ex.h / 2, 110, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#8ef5d0';
    ctx.fillRect(ex.x, ex.y, ex.w, ex.h);
    ctx.strokeStyle = '#fff5e0';
    ctx.lineWidth = 6;
    ctx.strokeRect(ex.x, ex.y, ex.w, ex.h);
    ctx.fillStyle = '#6ef7b7';
    ctx.font = "700 15px 'Fredoka', sans-serif";
    ctx.textAlign = 'center';
    ctx.fillText('EXIT → LVL 3', ex.x + ex.w / 2, ex.y - 12);

    // Hardwood floor with wood planks, cozy woven area rugs, cat beds, bowls, potted plants & yarn balls!
    ctx.fillStyle = '#5c3824';
    ctx.fillRect(0, this.floorY, this.worldW, 420);
    // Hardwood floorboard lines
    ctx.strokeStyle = 'rgba(32, 16, 8, 0.35)';
    ctx.lineWidth = 2;
    for (let fy = this.floorY + 18; fy < this.floorY + 120; fy += 20) {
      ctx.beginPath();
      ctx.moveTo(0, fy); ctx.lineTo(this.worldW, fy);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255, 82, 102, 0.32)';
    ctx.fillRect(0, this.floorY, this.worldW, 5);

    // Cozy patterned carpets/rugs & house floor clutter!
    const rugColors = [
      ['#9e354f', '#e5b869'],
      ['#2d6a6a', '#f2d59b'],
      ['#6b4585', '#f0a8b8']
    ];
    for (let rx = 240; rx < this.worldW - 180; rx += 520) {
      const idx = Math.floor(rx / 520);
      const [mainC, trimC] = rugColors[idx % rugColors.length];
      // Fringed area rug sitting on the hardwood floor
      ctx.fillStyle = mainC;
      ctx.beginPath();
      ctx.roundRect(rx - 95, this.floorY + 2, 190, 26, 6);
      ctx.fill();
      ctx.strokeStyle = trimC;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(rx - 86, this.floorY + 6, 172, 18);

      // Cute floor props beside each rug: cat bowls, potted floor plants, cozy cat beds & yarn balls!
      const px = rx + 215;
      if (idx % 3 === 0) {
        // Food & water bowls
        ctx.fillStyle = '#ff6b8b';
        ctx.beginPath();
        ctx.moveTo(px - 24, this.floorY - 11); ctx.lineTo(px - 4, this.floorY - 11);
        ctx.lineTo(px, this.floorY); ctx.lineTo(px - 28, this.floorY);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#5cc8ff';
        ctx.beginPath();
        ctx.moveTo(px + 8, this.floorY - 11); ctx.lineTo(px + 28, this.floorY - 11);
        ctx.lineTo(px + 32, this.floorY); ctx.lineTo(px + 4, this.floorY);
        ctx.closePath();
        ctx.fill();
      } else if (idx % 3 === 1) {
        // Potted indoor floor fern/monstera
        ctx.fillStyle = '#c85d3b';
        ctx.beginPath();
        ctx.moveTo(px - 18, this.floorY - 28); ctx.lineTo(px + 18, this.floorY - 28);
        ctx.lineTo(px + 12, this.floorY); ctx.lineTo(px - 12, this.floorY);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#2d9d5f';
        ctx.beginPath();
        ctx.ellipse(px - 14, this.floorY - 40, 14, 7, -0.5, 0, Math.PI * 2);
        ctx.ellipse(px + 14, this.floorY - 40, 14, 7, 0.5, 0, Math.PI * 2);
        ctx.ellipse(px, this.floorY - 50, 10, 16, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Plush round floor cat bed + yarn ball!
        ctx.fillStyle = '#d98a6c';
        ctx.beginPath();
        ctx.ellipse(px, this.floorY - 6, 32, 11, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff0db';
        ctx.beginPath();
        ctx.ellipse(px, this.floorY - 8, 22, 6.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ff758f';
        ctx.beginPath();
        ctx.arc(px + 42, this.floorY - 9, 9, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Draw ONE clean non-overlapping Sisal Scratching Post per unique trunk X (from highest perch down to floor)
    const trunkTopByX = new Map();
    for (const p of this.platforms) {
      if (p.postX) {
        const topY = p.y + p.h;
        if (!trunkTopByX.has(p.postX) || topY < trunkTopByX.get(p.postX)) {
          trunkTopByX.set(p.postX, topY);
        }
      }
    }
    for (const [postX, topY] of trunkTopByX.entries()) {
      ctx.fillStyle = '#c29b6c';
      ctx.fillRect(postX - 13, topY, 26, this.floorY - topY);
      ctx.strokeStyle = 'rgba(110, 76, 40, 0.42)';
      ctx.lineWidth = 2;
      for (let ry = topY + 8; ry < this.floorY; ry += 10) {
        ctx.beginPath();
        ctx.moveTo(postX - 13, ry);
        ctx.lineTo(postX + 13, ry);
        ctx.stroke();
      }
      // Cozy wooden floor base plinth under each cat tree trunk
      ctx.fillStyle = '#8b5e3c';
      ctx.beginPath();
      ctx.roundRect(postX - 28, this.floorY - 8, 56, 10, 4);
      ctx.fill();
    }

    // Draw wooden wall-brackets under wall-mounted cat shelves (no floor stem!)
    for (const p of this.platforms) {
      if (p.wallShelf) {
        ctx.fillStyle = '#7c4f2e';
        ctx.beginPath();
        ctx.moveTo(p.x + 22, p.y + p.h);
        ctx.lineTo(p.x + 36, p.y + p.h);
        ctx.lineTo(p.x + 22, p.y + p.h + 24);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(p.x + p.w - 22, p.y + p.h);
        ctx.lineTo(p.x + p.w - 36, p.y + p.h);
        ctx.lineTo(p.x + p.w - 22, p.y + p.h + 24);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Draw Cat-Tree Perches & Rope Bridges
    for (const p of this.platforms) {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.roundRect(p.x, p.y, p.w, p.h, 8);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.fillRect(p.x + 6, p.y + 2, p.w - 12, 4);

      if (p.tree && p.w >= 180) {
        const swing = Math.sin(this.time * 2.5 + p.x * 0.01) * 5;
        ctx.strokeStyle = 'rgba(255, 240, 220, 0.55)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(p.x + 26, p.y + p.h);
        ctx.lineTo(p.x + 26 + swing, p.y + p.h + 26);
        ctx.stroke();
        ctx.fillStyle = '#ff8fab';
        ctx.beginPath();
        ctx.arc(p.x + 26 + swing, p.y + p.h + 29, 6.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Draw Raccoon walking/jumping on the cat trees + vision cone (scaled to 0.64x!)
    if (this.raccoon.active) {
      const r = this.raccoon;
      ctx.save();
      const coneLen = 175;
      const coneGrad = ctx.createLinearGradient(r.x, r.y - 22, r.x + r.facing * coneLen, r.y - 22);
      coneGrad.addColorStop(0, r.alert ? 'rgba(255, 70, 90, 0.45)' : 'rgba(255, 232, 128, 0.34)');
      coneGrad.addColorStop(1, 'rgba(255, 232, 128, 0)');
      ctx.fillStyle = coneGrad;
      ctx.beginPath();
      ctx.moveTo(r.x + r.facing * 14, r.y - 24);
      ctx.lineTo(r.x + r.facing * coneLen, r.y - 56);
      ctx.lineTo(r.x + r.facing * coneLen, r.y + 6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.translate(r.x, r.y);
      ctx.scale(r.facing * 0.64, 0.64);
      this.renderer.drawDog(ctx, { x: 0, y: 0, groundY: 0, runPhase: r.runPhase, stunTimer: 0 }, { fenceY: 0 }, this.time);
      ctx.restore();

      ctx.fillStyle = r.alert ? '#ff4757' : '#ffe066';
      ctx.font = "700 20px 'Fredoka', sans-serif";
      ctx.textAlign = 'center';
      ctx.fillText(r.alert ? '!' : '?', r.x, r.y - 44);
    }

    // Draw Mabel (or equipped cat!) clearly smaller (0.64x) inside the Cat Tree House!
    const cat = this.cat;
    ctx.save();
    ctx.translate(cat.x, cat.y);
    ctx.scale(cat.facing * 0.64 * (cat.crawling ? 1.12 : 1), 0.64 * (cat.crawling ? 0.62 : 1));
    const skinId = this.callbacks ? this.callbacks.getSkinId() : 'mabel';
    this.renderer._drawCatBody(
      ctx,
      {
        x: 0,
        y: 0,
        vy: cat.vy,
        onGround: cat.onGround,
        runPhase: cat.runPhase,
        scaleX: cat.scaleX,
        scaleY: cat.scaleY,
        displayFatness: 0.08,
        chompTimer: 0,
        hurtTimer: 0,
        invulnTimer: 0,
        lookTarget: null
      },
      { skinId, combo: 0 },
      this.time
    );
    ctx.restore();

    if (this.phase === 'intro') {
      const effW = viewW / z;
      ctx.fillStyle = 'rgba(20, 16, 36, 0.8)';
      ctx.beginPath();
      ctx.roundRect(this.cam.x + effW * 0.5 - 245, this.cam.y + 84, 490, 48, 24);
      ctx.fill();
      ctx.fillStyle = '#ffe066';
      ctx.font = "700 19px 'Fredoka', sans-serif";
      ctx.textAlign = 'center';
      const msg = this.introT < 4.25 ? 'Mabel jumped into the Cat Tree House!' : 'The raccoon climbed in elsewhere — DON’T GET CAUGHT!';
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
    // Apply exact same close-up zoom as the main menu title screen (1.55x) centered on the couch & raccoon!
    ctx.translate(w * 0.5, h * 0.64);
    ctx.scale(1.55, 1.55);
    ctx.translate(-cx + 18, -(fy - 68));

    this.renderer.drawSky(ctx, w, h, fy, this.time, pal);
    this.renderer.drawClouds(ctx, w, h, this.time, 0, pal);
    this.renderer.drawHills(ctx, w, fy, 0, pal);
    this.renderer.drawNeighborhood(ctx, w, fy, 0, this.time, pal);
    this.renderer.drawGardenBackyard(ctx, w, fy, 0, this.time, pal);

    // Varying fence heights just like Level 1 — spanning 100% edge-to-edge on any screen width, with a wide flat center under the couch!
    const plankW = 54;
    const midStart = Math.floor((cx - 216) / plankW) * plankW;
    const midW = 8 * plankW; // 432px wide flat section under couch & raccoon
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

    // Level 1 cameos: 2 plants & 2 animals dynamically spread across the ENTIRE visible left side of the screen!
    const leftY = fy - 36;
    const visLeftX = cx - 18 - (w * 0.5) / 1.55;
    const leftSpan = Math.max(180, midStart - visLeftX);

    this.renderer.drawPlant(ctx, { x: visLeftX + leftSpan * 0.16, w: 56, h: 58, kind: 'rose',   phase: 1.8 }, leftY, this.time);
    this.renderer.drawPlant(ctx, { x: visLeftX + leftSpan * 0.80, w: 46, h: 66, kind: 'cactus', phase: 0.4 }, leftY, this.time);

    const lizX = visLeftX + leftSpan * 0.48 + Math.sin(this.time * 1.4) * Math.min(28, leftSpan * 0.08);
    this.renderer.drawLizard(ctx, { x: lizX, facing: 1, phase: 0.9, climbing: false, climbDir: 0 }, leftY, this.time);

    const birdSpan = leftSpan + 90;
    const bx = (midStart + 30) - (((leftSpan * 0.35 + this.time * 52) % birdSpan + birdSpan) % birdSpan);
    const by = leftY - 128 + Math.sin(this.time * 3.0) * 14;
    this.renderer.drawBird(ctx, { x: bx, y: by, flapSpeed: 16, phase: 0.5, species: 'bluebird', isGolden: false }, this.time);

    // Draw couch sitting completely flat on the middle fence section
    this.renderer.drawIntroCouchAndBucket(ctx, { mode: 'title', cat: { x: cx }, fenceY: fy, catFenceY: fy, intro: { couchX: cx, couchAlpha: 1 } }, this.time);

    // Raccoon creeps up beside couch (0..0.6s), waits ~1.1s holding lids wide, then CLANGS at 1.75s!
    const sneakP = Math.min(1, this.introT / 0.6);
    const rx = (cx - 170) + sneakP * 75;
    const ry = fy - 18;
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
