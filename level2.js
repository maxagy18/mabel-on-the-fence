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

    // 2x longer horizontally (42 cat trees!) with the exact original cozy vertical room height (floorY = 690)!
    this.worldW = 10600;
    this.worldH = 740;
    this.floorY = 690;

    this.keys = { left: false, right: false, up: false, down: false };
    this.jumpQueued = false;
    this.dropQueued = false;
    this.lastDownTapT = -10;
    this.tiredWarned = false;
    this.fatWarned = false;

    this.cam = { x: 0, y: 0 };
    this.popups = [];
    this.pawprints = [];
    this.nextPawId = 1;
    this.lastPawX = 150;
    this.lastPawY = 500;
    this.hiddenNearTimer = 0;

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
      distractedTimer: 0,
      distractTarget: null,
      wetTimer: 0,
      stamina: 100,
      weight: 10,
      displayFatness: 0,
      bonkCooldown: 0,
      dropPlatId: -1,
      dropTimer: 0,
      yarnCollar: null,
      yarnBallRef: null,
      permCollar: null,
      runPhase: 0,
      scaleX: 1,
      scaleY: 1
    };

    // Level 2 treat-eating objective -> Key Directions -> Locked Exit Door escape (plus Endless Level 2 mode!)
    this.endless = false;
    this.endlessBest = Number(localStorage.getItem('mabel_l2_endless_best') || 0);
    this.score = 0;
    this.targetScore = 3000;
    this.maxWeight = 30;
    this.sleepAnimT = 0;
    this.sleepReason = null; // 'tired' | 'fat'

    // Build 42 sleek, non-overlapping Cat Trees + Traps + Water Bowls + Cat Treats + Litter Boxes + Wandering House Cats!
    this.platforms = [];
    this.racPlatformRoute = [];
    this.mouseTraps = [];
    this.stringTraps = [];
    this.waterBowls = [];
    this.treats = [];
    this.litterBoxes = [];
    this.yarnBalls = [];
    this.houseCats = [];
    this._buildCatTreePlatforms();
    this._spawnHouseCats();

    // Stage 1: Golden Key (directions unlock at 3,000 points); Stage 2: Locked House Window (one of the existing house windows!)
    this.escapeKey = { unlocked: false, collected: false, x: 4200, y: 300 };
    this.exitDoor = { unlocked: false, opened: false, x: 5080, y: 105, w: 150, h: 190 };

    const initRacRouteIdx = Math.min(2, this.racPlatformRoute.length - 1);
    const initRacPlatId = this.racPlatformRoute[initRacRouteIdx];
    const initRacPlat = this.platforms[initRacPlatId];
    this.raccoon = {
      active: false,
      routeIdx: initRacRouteIdx,
      platId: initRacPlatId,
      nextPlatId: initRacPlatId,
      routeDir: -1,
      x: initRacPlat.x + initRacPlat.w * 0.5,
      y: initRacPlat.y,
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
      chaseTimer: 0,
      investigateTarget: null,
      investigateTimer: 0,
      leaveAreaTimer: 0,
      visitedPaws: new Set()
    };

    this._bindInputs();
  }

  _buildCatTreePlatforms() {
    this.platforms = [];
    this.racPlatformRoute = [];
    this.mouseTraps = [];
    this.stringTraps = [];
    this.waterBowls = [];
    this.treats = [];
    this.litterBoxes = [];
    this.yarnBalls = [];

    let nextId = 0;
    const addPlat = (p) => {
      const plat = { id: nextId++, ...p };
      this.platforms.push(plat);
      return plat;
    };

    const randInt = (min, max) => Math.floor(min + Math.random() * (max - min + 1));
    const shuffle = (arr) => {
      const copy = [...arr];
      for (let k = copy.length - 1; k > 0; k--) {
        const j = Math.floor(Math.random() * (k + 1));
        [copy[k], copy[j]] = [copy[j], copy[k]];
      }
      return copy;
    };

    const palettes = [
      ['#d8b892', '#e7cca9', '#f2dcc2', '#c49d78'],
      ['#cca682', '#e0be9c', '#edd3b7', '#bd9672'],
      ['#d6b28f', '#e5c6a8', '#f2dac1', '#c6a07b'],
      ['#cfa984', '#e3c3a2', '#f0d7bd', '#bf9874']
    ];

    const numTrees = 42;
    const startX = 145;
    const stepX = 248; // 42 freshly randomized cat trees spanning x=145..10313!
    let prevBaseY = 470;

    // Strict rule: NEVER place any object on Mabel's starting platform (id 0), and at most ONE object per platform!
    const usedPlatIds = new Set([0]);
    const claimPlat = (candidates) => {
      for (const p of candidates) {
        if (p && !usedPlatIds.has(p.id)) {
          usedPlatIds.add(p.id);
          return p;
        }
      }
      return null;
    };

    const yarnColors = ['#ff6b9d', '#4ecdc4', '#ffd166', '#9b5de5'];

    for (let i = 0; i < numTrees; i++) {
      const cx = startX + i * stepX;
      const pal = palettes[randInt(0, palettes.length - 1)];
      const isLast = i === numTrees - 1;
      // Smoothly randomized base height (within jump reach of neighboring trees!)
      const baseY = i === 0
        ? randInt(465, 495)
        : Math.max(418, Math.min(500, prevBaseY + randInt(-46, 46)));
      prevBaseY = baseY;
      const treePlats = [];

      // 1) Main patrol-level perch (id 0 on Tree 1 is Mabel's clean starting perch!)
      const midW = isLast ? 185 : randInt(148, 182);
      const midPlat = addPlat({
        x: Math.round(cx - midW * 0.5),
        y: baseY,
        w: midW,
        h: 14,
        color: pal[0],
        postX: cx,
        tree: i + 1
      });
      this.racPlatformRoute.push(midPlat.id);
      treePlats.push(midPlat);

      // 2) Upper perch on every tree (102-110px above mid)
      const highW = isLast ? 175 : randInt(136, 164);
      const highY = baseY - randInt(102, 110);
      const highOff = Math.random() < 0.5 ? randInt(6, 15) : -randInt(6, 15);
      treePlats.push(addPlat({
        x: Math.round(cx - highW * 0.5 + (isLast ? 0 : highOff)),
        y: highY,
        w: highW,
        h: 14,
        color: pal[1],
        postX: cx,
        tree: i + 1
      }));

      // 3) Top canopy perch (~70% chance on each tree, always on last tree!)
      if (isLast || Math.random() < 0.72) {
        const topW = isLast ? 190 : randInt(128, 154);
        const topY = Math.max(198, highY - randInt(100, 108));
        treePlats.push(addPlat({
          x: Math.round(cx - topW * 0.5 + (isLast ? 0 : -highOff * 0.6)),
          y: topY,
          w: topW,
          h: 13,
          color: pal[2],
          postX: cx,
          tree: i + 1
        }));
      }

      // 4) Low under-route perch (~55% chance when room above floor!)
      if (!isLast && i > 0 && baseY <= 488 && Math.random() < 0.58) {
        const lowW = randInt(138, 166);
        const lowY = Math.min(595, baseY + randInt(98, 108));
        treePlats.push(addPlat({
          x: Math.round(cx - lowW * 0.5 - highOff * 0.5),
          y: lowY,
          w: lowW,
          h: 13,
          color: pal[3],
          postX: cx,
          tree: i + 1
        }));
      }

      // Sort this tree's perches from top to bottom
      const byY = [...treePlats].sort((a, b) => a.y - b.y);
      const shuffledPlats = shuffle(byY);

      // 5) Randomly distribute objects across this tree (strictly 1 object per platform, NEVER id 0!)
      if (i >= 1 && !isLast) {
        // Hanging Cat-String Toy (~28% of trees)
        if (Math.random() < 0.28) {
          const sp = claimPlat([midPlat]);
          if (sp) {
            const above = byY.find((p) => p.y < sp.y - 50 && p.y >= sp.y - 140);
            if (above) {
              this.stringTraps.push({
                x: Math.round(sp.x + sp.w * 0.5),
                topY: above.y + above.h,
                bottomY: sp.y - 22,
                platY: sp.y,
                color: Math.random() < 0.5 ? '#ff6b9d' : '#ffd166',
                cooldown: 0,
                ringT: 0,
                swingBoost: 0
              });
            }
          }
        }

        // Litter Box (~30% of trees, guaranteed every 4th tree minimum so you never run out!)
        if (i % 4 === 2 || Math.random() < 0.14) {
          const lp = claimPlat(shuffledPlats);
          if (lp) {
            this.litterBoxes.push({ x: Math.round(lp.x + lp.w * 0.5), y: lp.y, cooldown: 0, useProgress: 0 });
          }
        }

        // Water Bowl (~28% of trees)
        if (Math.random() < 0.28) {
          const wp = claimPlat(shuffledPlats);
          if (wp) {
            this.waterBowls.push({ x: Math.round(wp.x + wp.w * 0.5), y: wp.y, cooldown: 0, ringT: 0 });
          }
        }

        // Ball of Yarn (~26% of trees, guaranteed every 5th tree so you always have disguise options!)
        if (i % 5 === 3 || Math.random() < 0.12) {
          const yp = claimPlat(shuffledPlats);
          if (yp) {
            this.yarnBalls.push({
              x: Math.round(yp.x + yp.w * 0.5),
              y: yp.y,
              color: yarnColors[randInt(0, yarnColors.length - 1)]
            });
          }
        }

        // Stuffed Rat Trap (~42% of trees)
        if (Math.random() < 0.42) {
          const mp = claimPlat(shuffledPlats);
          if (mp) {
            this.mouseTraps.push({
              x: Math.round(mp.x + mp.w * 0.5),
              y: mp.y,
              facing: Math.random() < 0.5 ? -1 : 1,
              cooldown: 0,
              ringT: 0,
              wiggleT: 0
            });
          }
        }
      }

      // Fill remaining unclaimed perches on this tree with Cat Treats (strictly 1 object per platform, never id 0!)
      let placedTreats = 0;
      for (const cand of shuffledPlats) {
        const tp = claimPlat([cand]);
        if (tp) {
          this.treats.push({
            x: Math.round(tp.x + tp.w * 0.5),
            y: tp.y - 18,
            platId: tp.id,
            eaten: false,
            respawnTimer: 0,
            phase: Math.random() * Math.PI * 2
          });
          placedTreats++;
        }
      }
    }
  }

  _spawnHouseCats() {
    this.houseCats = [];
    const playerSkin = this.callbacks ? this.callbacks.getSkinId() : 'mabel';
    const otherSkins = ['mittens', 'marmalade', 'mochi', 'nimbus', 'mabel'].filter((s) => s !== playerSkin);
    // Guarantee house cats right in the beginning area (Trees 2-3 & 4-5) plus 10 more spread evenly across the 42 cat trees!
    const numCats = 12;
    const restZoneSize = (this.racPlatformRoute.length - 8) / (numCats - 2);

    for (let idx = 0; idx < numCats; idx++) {
      let rIdx;
      if (idx === 0) {
        rIdx = 2 + (Math.random() < 0.5 ? 0 : 1); // Always right near the start (Tree 3 or 4)!
      } else if (idx === 1) {
        rIdx = 5 + (Math.random() < 0.5 ? 0 : 1); // Second cat just ahead (Tree 6 or 7)!
      } else {
        const k = idx - 2;
        const zMin = Math.max(7, Math.floor(7 + k * restZoneSize));
        const zMax = Math.min(this.racPlatformRoute.length - 2, Math.floor(7 + (k + 1) * restZoneSize - 0.1));
        rIdx = zMin + Math.floor(Math.random() * Math.max(1, zMax - zMin + 1));
      }
      const pid = this.racPlatformRoute[rIdx];
      const p = this.platforms[pid];
      const dir = Math.random() < 0.5 ? -1 : 1;
      this.houseCats.push({
        id: idx,
        skinId: otherSkins[Math.floor(Math.random() * otherSkins.length)],
        routeIdx: rIdx,
        homeRouteIdx: rIdx,
        platId: pid,
        nextPlatId: pid,
        routeDir: dir,
        x: p.x + p.w * (0.3 + Math.random() * 0.4),
        y: p.y,
        facing: dir,
        state: 'pause', // 'walk' | 'pause' | 'jump' | 'play'
        pauseTimer: 1.2 + Math.random() * 2.6,
        playTimer: 0,
        playCooldown: 0,
        playToy: null,
        playToyKind: null,
        investigateTarget: null,
        investigateTimer: 0,
        disguisedNearTimer: 0,
        leaveAreaTimer: 0,
        trackingTrail: false,
        visitedPaws: new Set(),
        jumpStartX: 0,
        jumpStartY: 0,
        jumpEndX: 0,
        jumpEndY: 0,
        jumpT: 0,
        jumpDur: 0.55,
        runPhase: 0,
        alert: false,
        chasing: false
      });
    }
  }

  _bindInputs() {
    window.addEventListener('keydown', (e) => {
      if (!this.active) return;
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') this.keys.left = true;
      if (e.code === 'KeyD' || e.code === 'ArrowRight') this.keys.right = true;
      if (e.code === 'KeyS' || e.code === 'ArrowDown') {
        if (!e.repeat) {
          if (this.time - this.lastDownTapT < 0.32) {
            this.dropQueued = true;
            this.lastDownTapT = -10;
          } else {
            this.lastDownTapT = this.time;
          }
        }
        this.keys.down = true;
      }
      if (e.code === 'KeyW' || e.code === 'ArrowUp' || e.code === 'Space') {
        if (!e.repeat) {
          this.jumpQueued = true;
          this.keys.up = true;
        }
        e.preventDefault();
      }
      if ((e.code === 'Enter' || e.code === 'KeyR') && this.phase === 'failed') {
        e.preventDefault();
        this.start(false, this.endless);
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

  start(playIntro = true, endless = false) {
    this.active = true;
    this.paused = false;
    this.endless = Boolean(endless);
    this.time = 0;
    this.introT = 0;
    this.clanged = false;
    this.racEntered = false;
    this.phase = playIntro ? 'intro' : 'play';
    this.keys = { left: false, right: false, up: false, down: false };
    this.jumpQueued = false;
    this.dropQueued = false;
    this.lastDownTapT = -10;
    this.tiredWarned = false;
    this.fatWarned = false;
    this.popups = [];
    this.pawprints = [];
    this.nextPawId = 1;
    this.lastPawX = 150;
    this.lastPawY = 500;
    this.hiddenNearTimer = 0;

    // Generate a brand-new randomized Cat Tree House layout every time you play or retry Level 2!
    this._buildCatTreePlatforms();

    const firstPlat = this.platforms[0];
    this.cat = {
      x: firstPlat.x + firstPlat.w * 0.5,
      y: firstPlat.y,
      vx: 0,
      vy: 0,
      facing: 1,
      onGround: true,
      coyote: 0,
      crawling: false,
      hidden: false,
      distractedTimer: 0,
      distractTarget: null,
      wetTimer: 0,
      stamina: 100,
      weight: 10,
      displayFatness: 0,
      bonkCooldown: 0,
      dropPlatId: -1,
      dropTimer: 0,
      yarnCollar: null,
      yarnBallRef: null,
      permCollar: null,
      runPhase: 0,
      scaleX: 1,
      scaleY: 1
    };

    this.score = 0;
    this.sleepAnimT = 0;
    this.sleepReason = null;
    this.escapeKey = { unlocked: false, collected: false, x: 4200, y: 300 };
    this.exitDoor = { unlocked: false, opened: false, x: 5080, y: 105, w: 150, h: 190 };
    for (const m of this.mouseTraps) { m.cooldown = 0; m.ringT = 0; }
    for (const s of this.stringTraps) { s.cooldown = 0; s.ringT = 0; s.swingBoost = 0; }
    for (const wb of this.waterBowls) { wb.cooldown = 0; wb.ringT = 0; }
    for (const t of this.treats) { t.eaten = false; t.respawnTimer = 0; }
    for (const lb of this.litterBoxes) { lb.cooldown = 0; lb.useProgress = 0; }
    this._syncHud();

    const startRouteIdx = Math.min(2, this.racPlatformRoute.length - 1);
    const startPlat = this.platforms[this.racPlatformRoute[startRouteIdx]];
    this.raccoon = {
      active: false, // Only spawns in to guard the Cracked Window once it unlocks!
      routeIdx: startRouteIdx,
      platId: startPlat.id,
      nextPlatId: startPlat.id,
      guardMinX: 0,
      guardMaxX: this.worldW,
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
      chaseTimer: 0,
      investigateTarget: null,
      investigateTimer: 0,
      leaveAreaTimer: 0,
      visitedPaws: new Set()
    };

    this._spawnHouseCats();

    // Camera starts locked at the left edge (x=0), vertically centered on the room!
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
    this.dropQueued = false;
    this.lastDownTapT = -10;
    this.tiredWarned = false;
    this.fatWarned = false;
    this.sound.setMusicPaused(paused);
  }

  _syncHud() {
    const scoreEl = document.getElementById('l2-score');
    const stamEl = document.getElementById('l2-stamina-bar');
    const wtEl = document.getElementById('l2-weight-bar');
    const wtValEl = document.getElementById('l2-weight-val');
    const hintEl = document.getElementById('l2-hint');

    if (scoreEl) {
      if (this.endless) {
        scoreEl.textContent = `${this.score.toLocaleString()} (BEST ${Math.max(this.endlessBest, this.score).toLocaleString()})`;
        scoreEl.style.color = '#7ce8ff';
      } else if (this.exitDoor.unlocked) {
        scoreEl.textContent = 'FIND THE WINDOW! 🪟';
        scoreEl.style.color = '#6ef7b7';
      } else if (this.escapeKey.unlocked) {
        scoreEl.textContent = 'FIND THE KEY! 🔑';
        scoreEl.style.color = '#ffd166';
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
        : 'linear-gradient(90deg, #ffd166, #ff9f43)';
      wtValEl.textContent = `${Math.round(this.cat.weight)} LBS`;
      const wtPill = wtEl.closest('.l2-bar-pill');
      if (wtPill) wtPill.classList.toggle('l2-warn-pulse', this.cat.weight >= 26);
    }
    if (hintEl) {
      if (this.cat.stamina <= 28) {
        hintEl.textContent = '⚠ GETTING TOO TIRED! Eat cat treats before you fall asleep!';
      } else if (this.cat.weight >= 26) {
        hintEl.textContent = '⚠ ALMOST TOO FAT! Use a litter box before hitting 30 lbs!';
      } else if (this.exitDoor.unlocked) {
        const dir = this.exitDoor.x + this.exitDoor.w * 0.5 >= this.cat.x ? 'RIGHT →' : '← LEFT';
        hintEl.textContent = this.cat.permCollar
          ? `🎀 Disguised! Stroll past the Raccoon ${dir} to unlock the Escape Window!`
          : `🔑 TIP: Walk over a Yarn Ball to cut a PERMANENT COLLAR with your Key, then head ${dir} to the Locked Window!`;
      } else if (this.escapeKey.unlocked) {
        const dir = this.escapeKey.x >= this.cat.x ? 'RIGHT →' : '← LEFT';
        hintEl.textContent = `🔑 Follow the arrow ${dir} to find the Golden Key!`;
      } else if (this.endless) {
        hintEl.textContent = '∞ ENDLESS LVL 2 • Eat respawning treats for high score & 🐟 tokens • S+Space: Drop';
      } else {
        hintEl.textContent = `Eat treats (${this.targetScore.toLocaleString()} pts) for Key directions • S+Space: Drop`;
      }
    }
  }

  _unlockKeyDirections() {
    this.escapeKey.unlocked = true;
    // Key MUST spawn on a platform that currently has an uneaten treat — and that treat immediately disappears!
    const goRight = this.cat.x < this.worldW - 1400;
    const desiredX = goRight
      ? Math.min(this.worldW - 500, this.cat.x + 1050)
      : Math.max(450, this.cat.x - 1050);

    const availableTreats = this.treats.filter((tr) => !tr.eaten);
    let chosenTreat = null;
    let bestDiff = Infinity;
    for (const tr of availableTreats) {
      const diff = Math.abs(tr.x - desiredX);
      if (diff < bestDiff) { bestDiff = diff; chosenTreat = tr; }
    }

    if (chosenTreat) {
      chosenTreat.eaten = true; // Treat disappears once the Key spawns on its platform!
      const hostPlat = this.platforms[chosenTreat.platId];
      this.escapeKey.x = chosenTreat.x;
      this.escapeKey.y = hostPlat ? (hostPlat.y - 26) : (chosenTreat.y - 8);
    } else {
      // Fallback only if every single treat in the entire house was eaten
      const fallback = this.platforms[Math.min(this.platforms.length - 1, Math.max(1, Math.round(desiredX / 248)))];
      this.escapeKey.x = Math.round(fallback.x + fallback.w * 0.5);
      this.escapeKey.y = fallback.y - 26;
    }

    const keyRight = this.escapeKey.x >= this.cat.x;
    this.sound.victory();
    this.addPopup(this.cat.x, this.cat.y - 68, `🔑 KEY DIRECTIONS UNLOCKED! GO ${keyRight ? 'RIGHT →' : '← LEFT'}`, '#ffd166', 21);
  }

  _unlockExitDoor() {
    this.exitDoor.unlocked = true;
    // Choose one of the EXISTING house windows (wx = 440 + k * 580, wy = 105, w = 150, h = 190) ~1,050px away from Mabel!
    const goRight = this.cat.x < this.worldW - 1400;
    const desiredX = goRight
      ? Math.min(this.worldW - 500, this.cat.x + 1050)
      : Math.max(440, this.cat.x - 1050);

    let bestWinX = 440;
    let bestWinDiff = Infinity;
    for (let wx = 440; wx < this.worldW - 360; wx += 580) {
      const diff = Math.abs((wx + 75) - desiredX);
      if (diff < bestWinDiff) { bestWinDiff = diff; bestWinX = wx; }
    }

    this.exitDoor.x = bestWinX;
    this.exitDoor.y = 105;
    this.exitDoor.w = 150;
    this.exitDoor.h = 190;

    // Spawn the Raccoon on the cat tree CLOSEST to this locked escape window to guard it!
    const winCenterX = bestWinX + 75;
    let guardTreeIdx = 0;
    let bestTreeDiff = Infinity;
    for (let rIdx = 0; rIdx < this.racPlatformRoute.length; rIdx++) {
      const rp = this.platforms[this.racPlatformRoute[rIdx]];
      const diff = Math.abs((rp.x + rp.w * 0.5) - winCenterX);
      if (diff < bestTreeDiff) { bestTreeDiff = diff; guardTreeIdx = rIdx; }
    }
    const guardPlat = this.platforms[this.racPlatformRoute[guardTreeIdx]];
    this.raccoon.active = true;
    this.raccoon.routeIdx = guardTreeIdx;
    this.raccoon.platId = guardPlat.id;
    this.raccoon.nextPlatId = guardPlat.id;
    this.raccoon.x = guardPlat.x + guardPlat.w * 0.5;
    this.raccoon.y = guardPlat.y;
    this.raccoon.facing = goRight ? -1 : 1;
    this.raccoon.state = 'pause';
    this.raccoon.pauseTimer = 0.4;
    this.raccoon.chasing = false;
    this.raccoon.alert = false;
    this.raccoon.guardMinX = Math.max(100, bestWinX - 150);
    this.raccoon.guardMaxX = Math.min(this.worldW - 100, bestWinX + 150 + 150);

    this.sound.victory();
    this.addPopup(this.cat.x, this.cat.y - 82, '🔑 GOT KEY! WALK OVER YARN TO CUT A PERMANENT COLLAR!', '#ffd166', 20, 4.4);
    this.addPopup(this.cat.x, this.cat.y - 48, `🪟 LOCKED WINDOW ${goRight ? 'RIGHT →' : '← LEFT'} (RACCOON GUARDING!)`, '#6ef7b7', 19, 4.4);
  }

  addPopup(x, y, text, color = '#fff', size = 22, duration = 1.15) {
    const vy = duration > 2.0 ? -16 : -52;
    this.popups.push({ x, y, vy, text, color, size, life: duration, maxLife: duration });
  }

  _startSleepFail(reason) {
    if (this.phase !== 'play') return;
    this.phase = 'fallingAsleep';
    this.sleepAnimT = 0;
    this.sleepReason = reason;
    this.cat.vx = 0;
    this.cat.vy = 0;
    this.cat.hidden = false;
    this.cat.crawling = false;
    this.sound.setMusicPaused(true);
    if (reason === 'fat') {
      this.addPopup(this.cat.x, this.cat.y - 54, 'SO FULL... FOOD COMA!', '#ff8fab', 21);
    } else {
      this.addPopup(this.cat.x, this.cat.y - 54, 'YAAAWN... SO SLEEPY...', '#a5d8ff', 21);
    }
    this._syncHud();
  }

  _triggerFail(title, sub) {
    if (this.phase !== 'play' && this.phase !== 'fallingAsleep') return;
    this.phase = 'failed';
    this.sound.setMusicPaused(true);
    this.sound.hurt();
    this.sound.gameOver();
    let finalSub = sub;
    if (this.endless) {
      if (this.score > this.endlessBest) {
        this.endlessBest = this.score;
        try { localStorage.setItem('mabel_l2_endless_best', String(this.endlessBest)); } catch (_) {}
      }
      const earned = Math.floor(this.score / 1000);
      if (earned > 0 && this.callbacks && this.callbacks.onVictory) {
        this.callbacks.onVictory(earned);
      }
      finalSub = `Score: ${this.score.toLocaleString()} • Best: ${this.endlessBest.toLocaleString()}${earned > 0 ? ` • +${earned} 🐟` : ''}`;
    }
    const res = document.getElementById('l2-result-screen');
    const ey = document.getElementById('l2-result-eyebrow');
    const ti = document.getElementById('l2-result-title');
    const su = document.getElementById('l2-result-sub');
    const retryBtn = document.getElementById('l2-retry-btn');
    if (ey) ey.textContent = this.endless ? '∞ ENDLESS LEVEL 2 • RUN OVER' : 'LEVEL 2 • TRY AGAIN';
    if (ti) ti.textContent = title;
    if (su) su.textContent = finalSub;
    if (retryBtn) {
      retryBtn.classList.remove('hidden');
      retryBtn.innerHTML = this.endless ? 'RETRY ENDLESS LVL 2 <kbd>ENTER</kbd>' : 'RETRY LEVEL 2 <kbd>ENTER</kbd>';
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

  _findBestTargetPlatform(currPlat, tx, ty) {
    // Pick the reachable cat-tree platform (up, down, or sideways) that brings the raccoon closest to (tx, ty)!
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

  _updateHouseCats(dt) {
    const cat = this.cat;
    for (const hc of this.houseCats) {
      if (hc.playCooldown > 0) hc.playCooldown = Math.max(0, hc.playCooldown - dt);
      const currPlat = this.platforms[hc.platId != null ? hc.platId : this.racPlatformRoute[hc.routeIdx]];

      // Check if this house cat spots Mabel in its sight cone (cats ignore Mabel when she wears a yarn collar!)
      const disguisedAsHouseCat = Boolean(cat.yarnCollar || cat.permCollar);
      const dxCat = cat.x - hc.x;
      const dyCat = cat.y - hc.y;
      const distCat = Math.hypot(dxCat, dyCat);
      const inFront = Math.sign(dxCat) === hc.facing;
      if (!disguisedAsHouseCat && !hc.chasing && inFront && Math.abs(dxCat) < 175 && Math.abs(dyCat) < 58) {
        hc.chasing = true;
        hc.alert = true;
        hc.playTimer = 0;
        hc.playToy = null;
        if (hc.state === 'play' || hc.state === 'pause') {
          hc.state = 'walk';
          hc.pauseTimer = 0;
        }
        this.sound.spottedAlert();
        this.addPopup(hc.x, hc.y - 56, '! SPOTTED!', '#ff5c7a', 21);
      }

      // If Mabel wears a yarn collar while a house cat is chasing her, the cat sniffs confused for 2s then walks away!
      if (hc.leaveAreaTimer > 0) hc.leaveAreaTimer = Math.max(0, hc.leaveAreaTimer - dt);
      if (hc.chasing && disguisedAsHouseCat) {
        hc.disguisedNearTimer += dt;
        if (hc.disguisedNearTimer >= 2.0) {
          hc.disguisedNearTimer = 0;
          hc.chasing = false;
          hc.alert = false;
          hc.investigateTarget = null;
          hc.investigateTimer = 0;
          hc.leaveAreaTimer = 3.8;
          // Walk & hop away normally perch-by-perch (never one giant leap across the house!)
          const awayDir = hc.x >= cat.x ? 1 : -1;
          hc.routeDir = awayDir;
          hc.leaveTarget = {
            x: Math.max(160, Math.min(this.worldW - 160, hc.x + awayDir * 420)),
            y: 460
          };
          hc.state = 'walk';
          this.addPopup(hc.x, hc.y - 46, 'OH, JUST A HOUSE CAT...', '#ffe066', 16);
          continue;
        }
      } else {
        hc.disguisedNearTimer = 0;
      }

      // If Mabel puts on a collar disguise, house cats think she is one of them and do NOT attack!
      if (hc.chasing && !disguisedAsHouseCat && distCat < 28) {
        this.sound.hurt();
        this._triggerFail('CAUGHT BY A HOUSE CAT!', 'Watch out for the other house cats playing on the cat trees—don’t let them spot you!');
        return true;
      }

      if (hc.investigateTarget && !hc.chasing) {
        hc.investigateTimer -= dt;
        if (hc.investigateTimer <= 0) hc.investigateTarget = null;
      }

      // Mark wet paw prints the house cat walks over as visited so it follows trails forward without bouncing!
      for (const fp of this.pawprints) {
        if (Math.hypot(fp.x - hc.x, fp.y - hc.y) < 34) {
          hc.visitedPaws.add(fp.id);
        }
      }

      // If not chasing, not walking away from a yarn disguise, and not investigating a noise, follow unvisited wet footsteps!
      let trailTarget = null;
      if (!hc.chasing && !hc.investigateTarget && hc.leaveAreaTimer <= 0 && this.pawprints.length > 0) {
        for (let i = 0; i < this.pawprints.length; i++) {
          const fp = this.pawprints[i];
          if (hc.visitedPaws.has(fp.id)) continue;
          if (Math.hypot(fp.x - hc.x, fp.y - hc.y) < 360) {
            trailTarget = { x: fp.x, y: fp.y };
            break;
          }
        }
      }
      hc.trackingTrail = Boolean(trailTarget);

      // While Mabel is disguised in yarn during the 2s sniff window, stop right near her instead of pacing on top of her
      if (hc.chasing && disguisedAsHouseCat && distCat < 85 && hc.state !== 'jump') {
        hc.facing = cat.x >= hc.x ? 1 : -1;
        hc.runPhase = 0;
        continue;
      }

      if (hc.leaveAreaTimer <= 0 && hc.leaveTarget) {
        hc.leaveTarget = null;
        // Anchor home territory near where the cat wandered to so it never giant-leaps back across the house!
        const nearestIdx = Math.max(1, Math.min(this.racPlatformRoute.length - 2, Math.round((hc.x - 145) / 248)));
        hc.homeRouteIdx = nearestIdx;
        hc.routeIdx = nearestIdx;
      }

      const activeTarget = hc.chasing ? { x: cat.x, y: cat.y } : (hc.leaveTarget || hc.investigateTarget || trailTarget);
      const hasGoal = Boolean(activeTarget);

      // Playing with a real hanging string or stuffed rat trap on the cat tree!
      if (hc.state === 'play') {
        if (hasGoal) {
          hc.state = 'walk';
          hc.playTimer = 0;
          hc.playToy = null;
          hc.playToyKind = null;
        } else {
          hc.playTimer -= dt;
          hc.runPhase += dt * 15;
          if (hc.playToy) {
            if (hc.playToyKind === 'string') {
              hc.playToy.swingBoost = 1.0;
            } else if (hc.playToyKind === 'mouse') {
              hc.playToy.wiggleT = 0.25;
            }
          }
          if (hc.playTimer <= 0) {
            hc.state = 'pause';
            hc.pauseTimer = 2.6 + (hc.id % 3) * 0.8;
            hc.playToy = null;
            hc.playToyKind = null;
            hc.playCooldown = 6.5;
          }
          continue;
        }
      }

      if (hc.state === 'pause') {
        if (hasGoal) {
          hc.pauseTimer = 0;
          hc.state = 'walk';
        } else {
          hc.pauseTimer -= dt;
          if (Math.floor(this.time * 0.85 + hc.id) % 2 === 0) hc.facing = -1;
          else hc.facing = 1;
          if (hc.pauseTimer > 0) continue;

          // Patrol slowly back & forth around home territory (+-2 trees) and avoid bunching up with sibling house cats!
          const rIdx = this.racPlatformRoute.indexOf(currPlat.id);
          if (rIdx !== -1) {
            hc.routeIdx = rIdx;
          } else {
            // If standing on an upper/lower perch not in racPlatformRoute, hop normally to the closest reachable perch!
            const nearP = this._findBestTargetPlatform(currPlat, currPlat.x + currPlat.w * 0.5 + hc.routeDir * 120, 465);
            if (nearP) {
              hc.nextPlatId = nearP.id;
              hc.facing = nearP.x >= currPlat.x ? 1 : -1;
              hc.state = 'walk';
              continue;
            }
          }
          let nextIdx = hc.routeIdx + hc.routeDir;
          const minIdx = Math.max(1, hc.homeRouteIdx - 2);
          const maxIdx = Math.min(this.racPlatformRoute.length - 2, hc.homeRouteIdx + 2);
          const candP = (nextIdx >= minIdx && nextIdx <= maxIdx) ? this.platforms[this.racPlatformRoute[nextIdx]] : null;
          const crowded = candP && this.houseCats.some(
            (other) => other.id !== hc.id && !other.chasing && Math.abs(other.x - (candP.x + candP.w * 0.5)) < 170
          );
          if (nextIdx < minIdx || nextIdx > maxIdx || crowded) {
            hc.routeDir *= -1;
            nextIdx = Math.max(minIdx, Math.min(maxIdx, hc.routeIdx + hc.routeDir));
          }
          const targetPlat = this.platforms[this.racPlatformRoute[nextIdx]];
          hc.nextPlatId = targetPlat.id;
          hc.facing = targetPlat.x >= currPlat.x ? 1 : -1;
          hc.state = 'walk';
        }
        continue;
      }

      if (hc.state === 'walk') {
        const walkSpeed = hc.chasing ? 162 : (hc.leaveTarget ? 78 : (hc.investigateTarget ? 88 : (hc.trackingTrail ? 96 : 68)));
        hc.y = currPlat.y;
        hc.runPhase += dt * (hc.chasing ? 13.5 : (hc.leaveTarget ? 7.0 : (hc.investigateTarget ? 7.8 : (hc.trackingTrail ? 8.2 : 6.2))));

        // If wandering (not chasing, leaving, or investigating noise), stop to play with any real string or rat trap on this perch!
        if (!hasGoal && hc.leaveAreaTimer <= 0 && hc.playCooldown <= 0) {
          const nearString = this.stringTraps.find((s) => Math.abs(s.x - hc.x) < 32 && Math.abs(s.platY - hc.y) < 18);
          const nearMouse = !nearString && this.mouseTraps.find((m) => Math.abs(m.x - hc.x) < 32 && Math.abs(m.y - hc.y) < 18);
          if (nearString || nearMouse) {
            hc.state = 'play';
            hc.playTimer = 3.8;
            hc.playToy = nearString || nearMouse;
            hc.playToyKind = nearString ? 'string' : 'mouse';
            hc.facing = hc.playToy.x >= hc.x ? 1 : -1;
            continue;
          }
        }

        // If chasing Mabel or investigating a noisy toy on the exact same perch, move straight to it!
        if (hasGoal && Math.abs(activeTarget.y - currPlat.y) <= 28 && activeTarget.x >= currPlat.x - 18 && activeTarget.x <= currPlat.x + currPlat.w + 18) {
          const dxOn = activeTarget.x - hc.x;
          if (Math.abs(dxOn) > 10) {
            hc.facing = dxOn >= 0 ? 1 : -1;
            hc.x = Math.max(currPlat.x + 18, Math.min(currPlat.x + currPlat.w - 18, hc.x + hc.facing * walkSpeed * dt));
          } else if (!hc.chasing && hc.leaveTarget) {
            hc.leaveTarget = null;
            hc.leaveAreaTimer = 0;
            const nearestIdx = Math.max(1, Math.min(this.racPlatformRoute.length - 2, Math.round((hc.x - 145) / 248)));
            hc.homeRouteIdx = nearestIdx;
            hc.routeIdx = nearestIdx;
            hc.state = 'pause';
            hc.pauseTimer = 2.2;
          } else if (!hc.chasing && hc.investigateTarget) {
            hc.investigateTarget = null;
            hc.investigateTimer = 0;
            hc.state = 'pause';
            hc.pauseTimer = 2.4;
          }
          continue;
        }

        let nextPlat = null;
        if (hasGoal) {
          nextPlat = this._findBestTargetPlatform(currPlat, activeTarget.x, activeTarget.y);
          if (nextPlat) hc.nextPlatId = nextPlat.id;
        } else {
          nextPlat = this.platforms[hc.nextPlatId != null ? hc.nextPlatId : this.racPlatformRoute[hc.routeIdx]];
        }

        if (!nextPlat || nextPlat.id === currPlat.id) {
          if (hasGoal) {
            const dx = activeTarget.x - hc.x;
            if (Math.abs(dx) > 12) {
              hc.facing = dx >= 0 ? 1 : -1;
              hc.x = Math.max(currPlat.x + 20, Math.min(currPlat.x + currPlat.w - 20, hc.x + hc.facing * walkSpeed * dt));
            } else if (!hc.chasing && hc.investigateTarget) {
              hc.investigateTarget = null;
              hc.investigateTimer = 0;
              hc.state = 'pause';
              hc.pauseTimer = 2.4;
            }
          } else {
            hc.state = 'pause';
            hc.pauseTimer = 2.6 + (hc.id % 3) * 0.8;
          }
          continue;
        }

        const targetCenterX = nextPlat.x + nextPlat.w * 0.5;
        let edgeX;
        if (nextPlat.x >= currPlat.x + currPlat.w - 20) edgeX = currPlat.x + currPlat.w - 24;
        else if (nextPlat.x + nextPlat.w <= currPlat.x + 20) edgeX = currPlat.x + 24;
        else edgeX = Math.max(currPlat.x + 24, Math.min(currPlat.x + currPlat.w - 24, hasGoal ? activeTarget.x : targetCenterX));

        const dxToEdge = edgeX - hc.x;
        if (Math.abs(dxToEdge) <= Math.max(10, walkSpeed * dt * 1.3)) {
          hc.x = edgeX;
          hc.state = 'jump';
          hc.jumpStartX = hc.x;
          hc.jumpStartY = currPlat.y;
          hc.jumpEndX = hasGoal
            ? Math.max(nextPlat.x + 26, Math.min(nextPlat.x + nextPlat.w - 26, activeTarget.x))
            : (nextPlat.x >= currPlat.x ? (nextPlat.x + 28) : (nextPlat.x + nextPlat.w - 28));
          hc.jumpEndY = nextPlat.y;
          hc.facing = hc.jumpEndX >= hc.jumpStartX ? 1 : -1;
          hc.jumpT = 0;
          const dist = Math.hypot(hc.jumpEndX - hc.jumpStartX, hc.jumpEndY - hc.jumpStartY);
          const jmpSpd = hc.chasing ? 320 : (hc.investigateTarget ? 175 : 195);
          hc.jumpDur = Math.max(hc.chasing ? 0.36 : 0.52, Math.min(0.95, dist / jmpSpd));
        } else {
          hc.facing = dxToEdge >= 0 ? 1 : -1;
          hc.x += hc.facing * walkSpeed * dt;
        }
        continue;
      }

      if (hc.state === 'jump') {
        hc.jumpT += dt / hc.jumpDur;
        const t = Math.min(1, hc.jumpT);
        const peakY = Math.min(hc.jumpStartY, hc.jumpEndY) - 60;
        const linY = hc.jumpStartY + (hc.jumpEndY - hc.jumpStartY) * t;
        const arcBoost = Math.max(46, (hc.jumpStartY + hc.jumpEndY) * 0.5 - peakY);
        hc.x = hc.jumpStartX + (hc.jumpEndX - hc.jumpStartX) * t;
        hc.y = linY - Math.sin(t * Math.PI) * arcBoost;
        hc.runPhase += dt * (hasGoal ? 18 : 11);
        if (t >= 1) {
          hc.platId = hc.nextPlatId;
          const rIdx = this.racPlatformRoute.indexOf(hc.platId);
          if (rIdx !== -1) hc.routeIdx = rIdx;
          const landedPlat = this.platforms[hc.platId];
          hc.x = hc.jumpEndX;
          hc.y = landedPlat.y;
          if (hasGoal) hc.state = 'walk';
          else { hc.state = 'pause'; hc.pauseTimer = 2.6 + (hc.id % 3) * 0.8; }
        }
      }
    }
    return false;
  }

  _updateRaccoonOnCatTrees(dt) {
    const rac = this.raccoon;
    if (!rac.active) return;

    // Keep the Raccoon close by the Exit Door when guarding it (break off chase if pulled too far from the door!)
    if (!this.endless && this.exitDoor.unlocked && rac.chasing) {
      const doorCX = this.exitDoor.x + this.exitDoor.w * 0.5;
      if (Math.abs(rac.x - doorCX) > 260) {
        rac.chasing = false;
        rac.alert = false;
        rac.chaseTimer = 0;
        rac.investigateTarget = { x: doorCX, y: this.exitDoor.y + this.exitDoor.h };
        rac.investigateTimer = 3.5;
      }
    }

    // Raccoon guards the Cracked Window exit area once it spawns in!
    const minGuardX = rac.guardMinX || 0;
    const maxGuardX = rac.guardMaxX || this.worldW;
    const currPlat = this.platforms[rac.platId != null ? rac.platId : this.racPlatformRoute[rac.routeIdx]];

    if (rac.investigateTarget && !rac.chasing) {
      rac.investigateTimer -= dt;
      if (rac.investigateTimer <= 0) {
        rac.investigateTarget = null;
      }
    }

    if (rac.leaveAreaTimer > 0) {
      rac.leaveAreaTimer = Math.max(0, rac.leaveAreaTimer - dt);
    }

    // Mark any paw prints the raccoon walks right over as visited so he NEVER bounces back and forth between two prints!
    for (const fp of this.pawprints) {
      if (Math.hypot(fp.x - rac.x, fp.y - rac.y) < 34) {
        rac.visitedPaws.add(fp.id);
      }
    }

    // If not chasing, not leaving the hiding area, and not investigating a splash/toy, follow unvisited WET footsteps forward!
    let trailTarget = null;
    if (!rac.chasing && !rac.investigateTarget && rac.leaveAreaTimer <= 0 && this.pawprints.length > 0) {
      // Pick the oldest unvisited paw print inside the guard zone so he follows wet trails near the exit!
      for (let i = 0; i < this.pawprints.length; i++) {
        const fp = this.pawprints[i];
        if (rac.visitedPaws.has(fp.id)) continue;
        if (fp.x < minGuardX || fp.x > maxGuardX) continue;
        const d = Math.hypot(fp.x - rac.x, fp.y - rac.y);
        if (d < 360) {
          trailTarget = { x: fp.x, y: fp.y, pawId: fp.id };
          break;
        }
      }
    }
    rac.trackingTrail = Boolean(trailTarget);

    const activeTarget = rac.chasing
      ? { x: this.cat.x, y: this.cat.y }
      : (rac.investigateTarget || trailTarget);
    const hasGoal = Boolean(activeTarget);

    if (rac.state === 'pause') {
      // If chasing Mabel or investigating a noisy toy, skip pausing and move right toward the target!
      if (hasGoal) {
        rac.pauseTimer = 0;
        rac.state = 'walk';
      } else {
        rac.pauseTimer -= dt;
        if (Math.floor(this.time * 2.2) % 2 === 0) rac.facing = -1;
        else rac.facing = 1;
        if (rac.pauseTimer > 0) return;

        // If off the main patrol route (e.g. after chasing up a tree), hop back onto the closest visible route platform!
        const rIdx = this.racPlatformRoute.indexOf(currPlat.id);
        if (rIdx === -1) {
          let bestRoutePlat = null;
          let bestD = Infinity;
          for (const pid of this.racPlatformRoute) {
            const rp = this.platforms[pid];
            const pcx = rp.x + rp.w * 0.5;
            if (pcx < minGuardX || pcx > maxGuardX) continue;
            const hGap = Math.max(0, rp.x - (currPlat.x + currPlat.w), currPlat.x - (rp.x + rp.w));
            const dyUp = currPlat.y - rp.y;
            const dyDown = rp.y - currPlat.y;
            if (hGap <= 285 && dyUp <= 200 && dyDown <= 280) {
              const d = Math.hypot(pcx - rac.x, rp.y - rac.y);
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

        // Keep raccoon patrol guarding the Cracked Window exit area!
        const candPlat = (nextIdx >= 0 && nextIdx < this.racPlatformRoute.length)
          ? this.platforms[this.racPlatformRoute[nextIdx]] : null;
        const candCenter = candPlat ? (candPlat.x + candPlat.w * 0.5) : null;

        if (!candPlat || candCenter < minGuardX || candCenter > maxGuardX) {
          rac.routeDir *= -1;
          nextIdx = Math.max(0, Math.min(this.racPlatformRoute.length - 1, rac.routeIdx + rac.routeDir));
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
      // Slightly slower when chasing Mabel (170), brisk when checking a toy (168), slow & methodical when tracking footsteps (115)!
      const walkSpeed = rac.chasing ? 170 : (rac.investigateTarget ? 168 : (rac.trackingTrail ? 115 : 132));
      rac.y = currPlat.y;
      rac.runPhase += dt * (rac.chasing ? 14 : (rac.investigateTarget ? 14 : (rac.trackingTrail ? 9.5 : 11)));

      // If chasing Mabel or investigating a toy on the EXACT same perch, walk right up to it!
      const onSameLevel = hasGoal && Math.abs(activeTarget.y - currPlat.y) <= 28;
      if (hasGoal && onSameLevel && activeTarget.x >= currPlat.x - 18 && activeTarget.x <= currPlat.x + currPlat.w + 18) {
        const dxOnPlat = activeTarget.x - rac.x;
        if (Math.abs(dxOnPlat) > 10) {
          rac.facing = dxOnPlat >= 0 ? 1 : -1;
          rac.x = Math.max(currPlat.x + 18, Math.min(currPlat.x + currPlat.w - 18, rac.x + rac.facing * walkSpeed * dt));
        } else if (!rac.chasing && rac.investigateTarget) {
          // Reached the noisy toy and didn't see Mabel — look around confused and return to patrolling!
          rac.investigateTarget = null;
          rac.investigateTimer = 0;
          rac.state = 'pause';
          rac.pauseTimer = 0.85;
          this.addPopup(rac.x, rac.y - 52, 'NOTHING HERE...', '#ffe066', 17);
        }
        return;
      }

      // If chasing or investigating on another platform (higher, lower, or next tree), dynamically pick the best reachable platform!
      let nextPlat = null;
      if (hasGoal) {
        nextPlat = this._findBestTargetPlatform(currPlat, activeTarget.x, activeTarget.y);
        if (nextPlat) rac.nextPlatId = nextPlat.id;
      } else {
        nextPlat = this.platforms[rac.nextPlatId != null ? rac.nextPlatId : this.racPlatformRoute[rac.nextRouteIdx]];
      }

      if (!nextPlat || nextPlat.id === currPlat.id) {
        if (hasGoal) {
          const dx = activeTarget.x - rac.x;
          if (Math.abs(dx) > 12) {
            rac.facing = dx >= 0 ? 1 : -1;
            rac.x = Math.max(currPlat.x + 20, Math.min(currPlat.x + currPlat.w - 20, rac.x + rac.facing * walkSpeed * dt));
          } else if (!rac.chasing && rac.investigateTarget) {
            rac.investigateTarget = null;
            rac.investigateTimer = 0;
            rac.state = 'pause';
            rac.pauseTimer = 0.85;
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
        // Overlapping X (jumping up or down to another tier of the same tree!): launch near target X or perch overlap
        const desiredX = hasGoal ? activeTarget.x : targetCenterX;
        edgeX = Math.max(currPlat.x + 24, Math.min(currPlat.x + currPlat.w - 24, desiredX));
      }

      const dxToEdge = edgeX - rac.x;
      if (Math.abs(dxToEdge) <= Math.max(10, walkSpeed * dt * 1.3)) {
        // Reached takeoff spot — leap in a real jump arc onto the target cat-tree perch!
        rac.x = edgeX;
        rac.state = 'jump';
        rac.jumpStartX = rac.x;
        rac.jumpStartY = currPlat.y;
        const landX = hasGoal
          ? Math.max(nextPlat.x + 26, Math.min(nextPlat.x + nextPlat.w - 26, activeTarget.x))
          : (nextPlat.x >= currPlat.x ? (nextPlat.x + 28) : (nextPlat.x + nextPlat.w - 28));
        rac.jumpEndX = landX;
        rac.jumpEndY = nextPlat.y;
        rac.facing = rac.jumpEndX >= rac.jumpStartX ? 1 : -1;
        rac.jumpT = 0;
        const dist = Math.hypot(rac.jumpEndX - rac.jumpStartX, rac.jumpEndY - rac.jumpStartY);
        const jumpSpd = rac.chasing ? 325 : (rac.investigateTarget ? 335 : (rac.trackingTrail ? 255 : 285));
        rac.jumpDur = Math.max(0.34, Math.min(0.72, dist / jumpSpd));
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
      rac.runPhase += dt * (hasGoal ? 22 : 18);

      if (t >= 1) {
        rac.platId = rac.nextPlatId;
        const rIdx = this.racPlatformRoute.indexOf(rac.platId);
        if (rIdx !== -1) rac.routeIdx = rIdx;
        const landedPlat = this.platforms[rac.platId];
        rac.x = rac.jumpEndX;
        rac.y = landedPlat.y;
        if (hasGoal) {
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
        this.sound.hurt();
      }
      if (this.introT >= 5.25) {
        this.phase = 'play';
        this.sound.startLevel2Music();
      }
      return;
    }

    // --- Falling Asleep Animation (too tired OR too fat!) ---
    if (this.phase === 'fallingAsleep') {
      this.sleepAnimT += dt;
      const cat = this.cat;
      // Gently settle onto the perch if triggered mid-hop
      if (!cat.onGround) {
        cat.vy += 1400 * dt;
        const prevY = cat.y;
        cat.y += cat.vy * dt;
        for (const p of this.platforms) {
          if (cat.x >= p.x - 14 && cat.x <= p.x + p.w + 14 && prevY <= p.y + 14 && cat.y >= p.y) {
            cat.y = p.y;
            cat.vy = 0;
            cat.onGround = true;
            break;
          }
        }
        if (cat.y >= this.floorY) { cat.y = this.floorY; cat.vy = 0; cat.onGround = true; }
      }
      if (this.sleepReason === 'fat') {
        cat.displayFatness += (1.18 - cat.displayFatness) * Math.min(1, dt * 4);
      }
      if (this.sleepAnimT >= 2.2) {
        if (this.sleepReason === 'fat') {
          this._triggerFail('FOOD COMA! TOO FAT!', 'Mabel ate too many treats (30 lbs) and fell asleep! Use a litter box to lose weight.');
        } else {
          this._triggerFail('MABEL FELL ASLEEP!', 'You ran out of stamina! Eat cat treats on the cat trees to stay awake.');
        }
      }
      return;
    }

    if (this.phase !== 'play') return;

    const cat = this.cat;
    cat.scaleX += (1 - cat.scaleX) * Math.min(1, dt * 12);
    cat.scaleY += (1 - cat.scaleY) * Math.min(1, dt * 12);

    // If distracted by a hanging cat-string toy, smoothly pull Mabel right under the string (no teleport!) while batting playfully!
    if (cat.distractedTimer > 0) {
      cat.distractedTimer = Math.max(0, cat.distractedTimer - dt);
      cat.crawling = false;
      cat.hidden = false;
      this.jumpQueued = false;
      if (cat.distractTarget) {
        const pullX = cat.distractTarget.x - 10;
        const pullY = cat.distractTarget.platY;
        const alpha = 1 - Math.exp(-9.5 * dt);
        cat.x += (pullX - cat.x) * alpha;
        cat.y += (pullY - cat.y) * alpha;
        cat.vy = 0;
        cat.onGround = true;
        cat.facing = cat.distractTarget.x >= cat.x ? 1 : -1;
        cat.distractTarget.swingBoost = 1.0;
      }
      cat.vx = 0;
      cat.runPhase += dt * 20;
      cat.scaleY = 1 + Math.sin(this.time * 20) * 0.08;
      if (cat.distractedTimer <= 0) {
        cat.distractTarget = null;
      }
    } else {
      cat.crawling = Boolean(this.keys.down);
      cat.hidden = false;

      const moveDir = (this.keys.right ? 1 : 0) - (this.keys.left ? 1 : 0);
      const wetMult = cat.wetTimer > 0 ? 0.74 : 1.0;
      const maxSpeed = (cat.crawling ? 145 : 255) * wetMult;
      if (moveDir !== 0) {
        cat.facing = moveDir;
        cat.vx += (moveDir * maxSpeed - cat.vx) * Math.min(1, dt * 14);
        if (cat.onGround) cat.runPhase += dt * (cat.crawling ? 8 : 13.5);
      } else {
        cat.vx *= Math.pow(0.001, dt);
        if (Math.abs(cat.vx) < 4) cat.vx = 0;
      }

      if (cat.dropTimer > 0) {
        cat.dropTimer = Math.max(0, cat.dropTimer - dt);
        if (cat.dropTimer <= 0) cat.dropPlatId = -1;
      }

      if (cat.onGround) cat.coyote = 0.11;
      else cat.coyote = Math.max(0, cat.coyote - dt);

      // Drop down to lower cat-tree levels via (S + Space/W) OR double-tapping S/Down!
      const wantsDrop = this.dropQueued || (this.jumpQueued && this.keys.down);
      if (wantsDrop && cat.onGround) {
        this.dropQueued = false;
        const standingPlat = this.platforms.find(
          (p) => Math.abs(cat.y - p.y) <= 6 && cat.x >= p.x - 14 && cat.x <= p.x + p.w + 14
        );
        const hasLowerPerch = standingPlat && this.platforms.some(
          (p) => p.id !== standingPlat.id && p.y > standingPlat.y + 10 && cat.x >= p.x - 42 && cat.x <= p.x + p.w + 42
        );
        if (hasLowerPerch) {
          this.jumpQueued = false;
          cat.dropPlatId = standingPlat.id;
          cat.dropTimer = 0.24;
          cat.onGround = false;
          cat.coyote = 0;
          cat.y += 4;
          cat.vy = 115;
          cat.scaleX = 0.9;
          cat.scaleY = 1.12;
          this.sound.carpetJump();
        }
      } else {
        this.dropQueued = false;
      }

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
    }

    const wasOnGround = cat.onGround;
    const prevY = cat.y;
    if (cat.distractedTimer <= 0) {
      cat.vy += 1750 * dt;
      cat.x = Math.max(40, Math.min(this.worldW - 40, cat.x + cat.vx * dt));
      cat.y += cat.vy * dt;

      cat.onGround = false;
      if (cat.vy >= 0) {
        for (const p of this.platforms) {
          if (cat.dropTimer > 0 && p.id === cat.dropPlatId) continue;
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
    }

    if (cat.y >= this.floorY) {
      this._triggerFail('YOU FELL OFF THE CAT TREES!', 'Stay on the cat-tree perches—don’t hit the floor!');
      return;
    }

    // Stamina drain & weight smoothing
    const targetFat = Math.max(0, Math.min(1, (cat.weight - 10) / (this.maxWeight - 10)));
    cat.displayFatness += (targetFat - cat.displayFatness) * Math.min(1, dt * 8);
    if (cat.bonkCooldown > 0) cat.bonkCooldown = Math.max(0, cat.bonkCooldown - dt);

    const moving = Math.abs(cat.vx) > 25 || !cat.onGround;
    const drainRate = moving ? 6.4 : 3.6;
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

    // Update & eat Cat Treats (+100 pts, +28 stamina, +2 lbs! Respawn after 16s in Endless Level 2 only!)
    for (const tr of this.treats) {
      if (tr.eaten) {
        if (this.endless) {
          tr.respawnTimer -= dt;
          if (tr.respawnTimer <= 0) tr.eaten = false;
        }
        continue;
      }
      if (Math.abs(cat.x - tr.x) < 26 && Math.abs((cat.y - 16) - tr.y) < 28) {
        tr.eaten = true;
        if (this.endless) tr.respawnTimer = 16.0;
        this.score += 100;
        cat.stamina = Math.min(100, cat.stamina + 28);
        cat.weight += 2;
        this.sound.collectTreat();
        this.addPopup(tr.x, tr.y - 18, '+100 🐟 +2 LBS', '#ffe066', 18);

        if (cat.weight >= this.maxWeight) {
          this._startSleepFail('fat');
          return;
        }
        if (this.endless && this.score >= 2000 && !this.raccoon.active) {
          // In Endless Level 2, spawn the Raccoon at 2,000 points to patrol the mansion!
          const rIdx = Math.min(this.racPlatformRoute.length - 2, Math.max(2, Math.round(cat.x / 248) + 3));
          const gp = this.platforms[this.racPlatformRoute[rIdx]];
          this.raccoon.active = true;
          this.raccoon.routeIdx = rIdx;
          this.raccoon.platId = gp.id;
          this.raccoon.nextPlatId = gp.id;
          this.raccoon.x = gp.x + gp.w * 0.5;
          this.raccoon.y = gp.y;
          this.raccoon.guardMinX = 100;
          this.raccoon.guardMaxX = this.worldW - 100;
          this.sound.dogBark(true);
          this.addPopup(cat.x, cat.y - 64, '⚠ RACCOON ENTERED THE HOUSE!', '#ff6b81', 21);
        } else if (!this.endless && this.score >= this.targetScore && !this.escapeKey.unlocked) {
          this._unlockKeyDirections();
        }
      }
    }

    // Update Litter Boxes: stay near a ready litter box for 2.0 seconds to lose weight back to 10 lbs!
    for (const lb of this.litterBoxes) {
      if (lb.cooldown > 0) {
        lb.cooldown = Math.max(0, lb.cooldown - dt);
        lb.useProgress = 0;
        continue;
      }
      const nearBox = cat.weight > 10 && Math.abs(cat.x - lb.x) < 34 && Math.abs(cat.y - lb.y) < 26;
      if (nearBox) {
        lb.useProgress = (lb.useProgress || 0) + dt;
        if (lb.useProgress >= 2.0) {
          lb.useProgress = 0;
          lb.cooldown = 5.5;
          cat.weight = 10;
          this.sound.litterBox();
          this.addPopup(lb.x, lb.y - 36, 'LIGHT AGAIN! 10 LBS', '#7ce8ff', 19, 1.5);
        }
      } else if (lb.useProgress > 0) {
        lb.useProgress = Math.max(0, lb.useProgress - dt * 2.5);
      }
    }

    // Stage 1: Collect the Golden Key -> reveals the Exit Door (guarded by the Raccoon!)
    const key = this.escapeKey;
    if (key.unlocked && !key.collected) {
      if (Math.abs(cat.x - key.x) < 30 && Math.abs((cat.y - 18) - key.y) < 34) {
        key.collected = true;
        this._unlockExitDoor();
      }
    }

    // Stage 2: Unlock & escape through the existing Locked House Window once Mabel has the key!
    const door = this.exitDoor;
    if (door.unlocked && !door.opened) {
      if (cat.x > door.x - 16 && cat.x < door.x + door.w + 16 && cat.y > door.y && cat.y < door.y + door.h + 44) {
        door.opened = true;
        this._syncHud();
        this._triggerWin();
        return;
      }
    }

    this._syncHud();

    // Only leave WET paw-print footsteps while Mabel has wet paws from stepping in a water bowl!
    if (cat.wetTimer > 0) cat.wetTimer = Math.max(0, cat.wetTimer - dt);
    for (let i = this.pawprints.length - 1; i >= 0; i--) {
      this.pawprints[i].life -= dt;
      if (this.pawprints[i].life <= 0) this.pawprints.splice(i, 1);
    }
    if (cat.wetTimer > 0 && cat.onGround && !cat.hidden && Math.hypot(cat.x - this.lastPawX, cat.y - this.lastPawY) >= 46) {
      this.pawprints.push({ id: this.nextPawId++, x: cat.x, y: cat.y, facing: cat.facing, life: 6.5, maxLife: 6.5 });
      if (this.pawprints.length > 20) this.pawprints.shift();
      this.lastPawX = cat.x;
      this.lastPawY = cat.y;
    }

    // Alert any house cats currently IN FRAME (and the raccoon guard if active) to the noisy toy's location!
    const zNow = this._getZoom(viewH);
    const effWNow = viewW / zNow;
    const alertRaccoonToToy = (tx, ty, label) => {
      // Alert every wandering house cat currently visible in frame!
      for (const hc of this.houseCats) {
        if (hc.chasing) continue;
        if (hc.x >= this.cam.x - 20 && hc.x <= this.cam.x + effWNow + 20) {
          hc.investigateTarget = { x: tx, y: ty };
          hc.investigateTimer = 4.8;
          hc.pauseTimer = 0;
          hc.playTimer = 0;
          hc.playToy = null;
          if (hc.state === 'pause' || hc.state === 'play') hc.state = 'walk';
          this.addPopup(hc.x, hc.y - 48, label, '#ffe066', 17);
        }
      }
      const rac = this.raccoon;
      if (!rac.active || rac.chasing) return;
      rac.investigateTarget = { x: tx, y: ty };
      rac.investigateTimer = 4.5;
      rac.pauseTimer = 0;
      this.addPopup(rac.x, rac.y - 54, label, '#ffe066', 19);
    };

    for (const m of this.mouseTraps) {
      if (m.cooldown > 0) m.cooldown = Math.max(0, m.cooldown - dt);
      if (m.ringT > 0) m.ringT = Math.max(0, m.ringT - dt);
      if (m.wiggleT > 0) m.wiggleT = Math.max(0, m.wiggleT - dt);
      if (m.cooldown <= 0 && Math.abs(cat.x - m.x) < 24 && Math.abs(cat.y - m.y) < 22) {
        m.cooldown = 4.2;
        m.ringT = 0.85;
        this.sound.toySqueak();
        this.addPopup(m.x, m.y - 32, 'SQUEAK!! 🐭', '#ff8fab', 19);
        alertRaccoonToToy(m.x, m.y, '? HEARD SQUEAK!');
      }
    }

    // Update Water Bowls (quiet splash — does NOT alert cats with noise, just slows Mabel & leaves wet footsteps!)
    for (const wb of this.waterBowls) {
      if (wb.cooldown > 0) wb.cooldown = Math.max(0, wb.cooldown - dt);
      if (wb.ringT > 0) wb.ringT = Math.max(0, wb.ringT - dt);
      if (wb.cooldown <= 0 && Math.abs(cat.x - wb.x) < 34 && Math.abs(cat.y - wb.y) < 20) {
        wb.cooldown = 4.5;
        wb.ringT = 0.9;
        cat.wetTimer = 4.5;
        this.lastPawX = wb.x;
        this.lastPawY = wb.y;
        this.sound.splash();
        this.addPopup(wb.x, wb.y - 34, 'WET PAWS! 🐾', '#7ce8ff', 19);
      }
    }

    // Update Balls of Yarn: standing near/passing over wraps a temporary yarn collar around Mabel (disappears when you walk away!).
    // If Mabel has the Golden Key, she cuts off a piece of yarn to craft a PERMANENT collar (fools both house cats AND the Raccoon)!
    let nearYarn = null;
    for (const yb of this.yarnBalls) {
      if (Math.hypot(cat.x - yb.x, cat.y - yb.y) < 56) {
        nearYarn = yb;
        break;
      }
    }
    if (nearYarn) {
      cat.yarnCollar = nearYarn.color;
      cat.yarnBallRef = nearYarn;
      if (this.escapeKey.collected && !cat.permCollar) {
        cat.permCollar = nearYarn.color;
        this.sound.collectTreat();
        this.addPopup(cat.x, cat.y - 58, '✂️ KEY CUT YARN! PERMANENT COLLAR!', '#ffd166', 20);
      }
    } else {
      cat.yarnCollar = null;
      cat.yarnBallRef = null;
    }

    // Update Hanging Cat-String Traps (passing through silently distracts Mabel for 2s — no noise, does NOT alert raccoon!)
    for (const s of this.stringTraps) {
      if (s.cooldown > 0) s.cooldown = Math.max(0, s.cooldown - dt);
      if (s.swingBoost > 0) s.swingBoost = Math.max(0, s.swingBoost - dt * 0.9);
      if (
        s.cooldown <= 0 &&
        cat.distractedTimer <= 0 &&
        Math.abs(cat.x - s.x) < 22 &&
        cat.y >= s.topY + 14 &&
        cat.y <= s.platY + 12
      ) {
        s.cooldown = 6.0;
        s.swingBoost = 1.0;
        cat.distractedTimer = 2.0;
        cat.distractTarget = s;
        this.addPopup(s.x, s.bottomY - 22, 'OOOOH STRING!! 🧶', '#ffd166', 19);
      }
    }

    // Center the screen vertically on the exact room bounds (y=40 ceiling to y=724 rugs -> center 382), scrolling horizontally with Mabel!
    const z = this._getZoom(viewH);
    const effW = viewW / z;
    const effH = viewH / z;
    const roomCenterY = 382;
    const targetCamX = Math.max(0, Math.min(Math.max(0, this.worldW - effW), cat.x - effW * 0.5));
    const targetCamY = roomCenterY - effH * 0.5;
    this.cam.x += (targetCamX - this.cam.x) * (1 - Math.exp(-7 * dt));
    this.cam.y = targetCamY;

    // Update wandering house cats (playing with toys & chasing Mabel relentlessly if spotted!)
    if (this._updateHouseCats(dt)) return;

    // Update raccoon guarding the Cracked Window once it spawns in!
    this._updateRaccoonOnCatTrees(dt);

    // Check raccoon detection: spotting in flashlight triggers "!" CHASE for 3 full seconds after leaving beam;
    // only goes back to searching once 3s have elapsed AND Mabel is outside the flashlight radius!
    const rac = this.raccoon;
    if (rac.active) {
      const dx = cat.x - rac.x;
      const dy = cat.y - rac.y;
      const dist = Math.hypot(dx, dy);
      const inFront = Math.sign(dx) === rac.facing;
      // If Mabel has the PERMANENT yarn collar (cut with the Key), the Raccoon thinks she's just a house cat leaving!
      const fooledByPermCollar = Boolean(cat.permCollar);
      const spottedInCone = !cat.hidden && !fooledByPermCollar && inFront && Math.abs(dx) < 185 && Math.abs(dy) < 62;

      if (fooledByPermCollar && rac.chasing) {
        rac.chasing = false;
        rac.alert = false;
        rac.chaseTimer = 0;
      }

      if (spottedInCone) {
        if (!rac.chasing) {
          rac.chasing = true;
          rac.alert = true;
          rac.investigateTarget = null;
          rac.investigateTimer = 0;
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

      // If Mabel stays hidden in a plush cat while the raccoon is near her area for 2 seconds, he gives up & leaves the area!
      if (cat.hidden && Math.abs(rac.x - cat.x) < 230) {
        this.hiddenNearTimer += dt;
        if (this.hiddenNearTimer >= 2.0) {
          this.hiddenNearTimer = 0;
          rac.chasing = false;
          rac.alert = false;
          rac.chaseTimer = 0;
          rac.investigateTarget = null;
          rac.investigateTimer = 0;
          rac.leaveAreaTimer = 3.2;
          // Mark all nearby paw prints as visited so he doesn't turn back to them!
          for (const fp of this.pawprints) {
            if (Math.abs(fp.x - cat.x) < 260) rac.visitedPaws.add(fp.id);
          }
          // Head away from Mabel's hiding spot (preferring whichever side has room inside the viewport!)
          const spaceRight = (this.cam.x + effW) - rac.x;
          const spaceLeft = rac.x - this.cam.x;
          rac.routeDir = (rac.x >= cat.x && spaceRight > 140) || spaceLeft < 140 ? 1 : -1;
          rac.state = 'pause';
          rac.pauseTimer = 0.05;
          this.addPopup(rac.x, rac.y - 52, 'GUESS SHE’S GONE...', '#ffe066', 17);
        }
      } else {
        this.hiddenNearTimer = 0;
      }

      // Only actually touching the cat (while not hidden and not wearing the permanent collar disguise) ends Level 2!
      if (!cat.hidden && !fooledByPermCollar && dist < 30) {
        rac.alert = true;
        this.sound.dogBark(true);
        this._triggerFail('THE RACCOON CAUGHT YOU!', 'Outrun him across the upper and lower cat-tree perches to reach the exit window!');
        return;
      }
    }
  }

  _drawCatThemedWalls(ctx) {
    // Cozy light-blue cat-house wallpaper stripes
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    for (let wx = 0; wx < this.worldW; wx += 96) {
      ctx.fillRect(wx, 48, 44, this.floorY - 48);
    }

    // Repeating subtle paw-print wallpaper pattern!
    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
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

    // Cozy medium-blue painted wainscot / baseboard trim along bottom of wall
    ctx.fillStyle = '#486c8c';
    ctx.fillRect(0, this.floorY - 64, this.worldW, 64);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.26)';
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

    // Draw cozy house windows synced to live outdoor sky!
    for (const wy of [105]) {
      for (let wx = 440; wx < this.worldW - 360; wx += 580) {
        // Live real-time sky glass pane
        const wGrad = ctx.createLinearGradient(wx, wy, wx, wy + 190);
        wGrad.addColorStop(0, winPal.top);
        wGrad.addColorStop(0.55, winPal.mid);
        wGrad.addColorStop(1, winPal.bot);
        ctx.fillStyle = wGrad;
        ctx.fillRect(wx, wy, 150, 190);

        // Show stars through the window at twilight/night, or soft sunlit glow during morning/sunset!
        if (winPal.starAlpha > 0.05) {
          ctx.fillStyle = `rgba(255, 250, 232, ${winPal.starAlpha * 0.85})`;
          ctx.beginPath();
          ctx.arc(wx + 32, wy + 31, 1.8, 0, Math.PI * 2);
          ctx.arc(wx + 112, wy + 47, 1.5, 0, Math.PI * 2);
          ctx.arc(wx + 58, wy + 73, 1.4, 0, Math.PI * 2);
          ctx.arc(wx + 124, wy + 23, 2.0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = winPal.sunGlow;
          ctx.beginPath();
          ctx.arc(wx + 110, wy + 43, 34, 0, Math.PI * 2);
          ctx.fill();
        }

        // Diagonal light shaft streaming into the house, colored by the exact live time of day!
        const shaftBottom = Math.min(this.floorY, wy + 520);
        const beamGrad = ctx.createLinearGradient(wx + 75, wy, wx + 155, shaftBottom);
        beamGrad.addColorStop(0, beamColor);
        beamGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.lineTo(wx + 150, wy);
        ctx.lineTo(wx + 240, shaftBottom);
        ctx.lineTo(wx + 60, shaftBottom);
        ctx.closePath();
        ctx.fill();

        // Cute curtains framing left & right of window
        ctx.fillStyle = '#8c3b55';
        ctx.beginPath();
        ctx.moveTo(wx - 8, wy - 7);
        ctx.lineTo(wx + 28, wy - 7);
        ctx.quadraticCurveTo(wx + 18, wy + 90, wx + 2, wy + 193);
        ctx.lineTo(wx - 8, wy + 193);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(wx + 158, wy - 7);
        ctx.lineTo(wx + 122, wy - 7);
        ctx.quadraticCurveTo(wx + 132, wy + 90, wx + 148, wy + 193);
        ctx.lineTo(wx + 158, wy + 193);
        ctx.closePath();
        ctx.fill();

        // Wooden window frame & mullions + windowsill
        ctx.strokeStyle = '#efe2cc';
        ctx.lineWidth = 6;
        ctx.strokeRect(wx, wy, 150, 190);
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(wx + 75, wy); ctx.lineTo(wx + 75, wy + 190);
        ctx.moveTo(wx, wy + 95); ctx.lineTo(wx + 150, wy + 95);
        ctx.stroke();
        ctx.fillStyle = '#dfd0b8';
        ctx.fillRect(wx - 10, wy + 190, 170, 10);
      }
    }

    // Framed cat-art portraits & cat-ear wall clocks spaced nicely between windows!
    for (const fyOff of [0]) {
      for (let fx = 280; fx < this.worldW - 260; fx += 580) {
        const idx = Math.floor(fx / 460) + (fyOff > 0 ? 1 : 0);
        if (idx % 2 === 0) {
          // Framed Cat Portrait Painting
          ctx.fillStyle = '#6e472b';
          ctx.fillRect(fx - 46, 128 + fyOff, 92, 104);
          ctx.fillStyle = '#f5e6cc';
          ctx.fillRect(fx - 38, 136 + fyOff, 76, 88);
          ctx.fillStyle = '#5c6b82';
          ctx.beginPath();
          ctx.arc(fx, 186 + fyOff, 20, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(fx - 18, 174 + fyOff); ctx.lineTo(fx - 14, 152 + fyOff); ctx.lineTo(fx - 2, 168 + fyOff);
          ctx.moveTo(fx + 18, 174 + fyOff); ctx.lineTo(fx + 14, 152 + fyOff); ctx.lineTo(fx + 2, 168 + fyOff);
          ctx.fill();
          ctx.fillStyle = '#ffcf56';
          ctx.beginPath();
          ctx.moveTo(fx - 9, 156 + fyOff); ctx.lineTo(fx - 11, 145 + fyOff); ctx.lineTo(fx - 4, 150 + fyOff);
          ctx.lineTo(fx, 142 + fyOff); ctx.lineTo(fx + 4, 150 + fyOff); ctx.lineTo(fx + 11, 145 + fyOff); ctx.lineTo(fx + 9, 156 + fyOff);
          ctx.closePath();
          ctx.fill();
        } else {
          // Cute Cat-Shaped Wall Clock!
          ctx.fillStyle = '#241c30';
          ctx.beginPath();
          ctx.moveTo(fx - 24, 154 + fyOff); ctx.lineTo(fx - 20, 128 + fyOff); ctx.lineTo(fx - 4, 144 + fyOff);
          ctx.moveTo(fx + 24, 154 + fyOff); ctx.lineTo(fx + 20, 128 + fyOff); ctx.lineTo(fx + 4, 144 + fyOff);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(fx, 172 + fyOff, 28, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fff5e4';
          ctx.beginPath();
          ctx.arc(fx, 172 + fyOff, 22, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#241c30';
          ctx.lineWidth = 2.6;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(fx, 172 + fyOff); ctx.lineTo(fx, 157 + fyOff);
          ctx.moveTo(fx, 172 + fyOff); ctx.lineTo(fx + 11, 176 + fyOff);
          ctx.stroke();
        }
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
    bgGrad.addColorStop(0, '#678fb0');
    bgGrad.addColorStop(0.55, '#81a8c9');
    bgGrad.addColorStop(1, '#5b82a3');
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

    // Stage 2: Highlight the chosen EXISTING House Window as the Locked Escape Window (glowing frame + padlock!)
    const door = this.exitDoor;
    if (door.unlocked) {
      const cxW = door.x + door.w * 0.5;
      const cyW = door.y + door.h * 0.5;
      const pulse = 0.72 + 0.28 * Math.sin(this.time * 5);
      const dGlow = ctx.createRadialGradient(cxW, cyW, 18, cxW, cyW, 145);
      dGlow.addColorStop(0, `rgba(110, 247, 183, ${0.52 * pulse})`);
      dGlow.addColorStop(1, 'rgba(110, 247, 183, 0)');
      ctx.fillStyle = dGlow;
      ctx.beginPath();
      ctx.arc(cxW, cyW, 145, 0, Math.PI * 2);
      ctx.fill();

      // Glowing mint-gold highlight around the existing window frame!
      ctx.strokeStyle = '#6ef7b7';
      ctx.lineWidth = 7;
      ctx.strokeRect(door.x - 3, door.y - 3, door.w + 6, door.h + 6);

      // Golden padlock right in the center of the window latch!
      ctx.save();
      ctx.translate(cxW, cyW + 8);
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.arc(0, -12, 11, Math.PI, 0);
      ctx.stroke();
      ctx.fillStyle = '#ffd166';
      ctx.strokeStyle = '#9c6610';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-16, -12, 32, 26, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#2b1b12';
      ctx.beginPath();
      ctx.arc(0, -1, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-1.8, 1, 3.6, 7);
      ctx.restore();

      ctx.fillStyle = '#6ef7b7';
      ctx.font = "700 15px 'Fredoka', sans-serif";
      ctx.textAlign = 'center';
      ctx.fillText('🔓 UNLOCK WINDOW & ESCAPE!', cxW, door.y - 12);
    }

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
      ctx.fillRect(postX - 9, topY, 18, this.floorY - topY);
      ctx.strokeStyle = 'rgba(110, 76, 40, 0.42)';
      ctx.lineWidth = 1.8;
      for (let ry = topY + 7; ry < this.floorY; ry += 9) {
        ctx.beginPath();
        ctx.moveTo(postX - 9, ry);
        ctx.lineTo(postX + 9, ry);
        ctx.stroke();
      }
      // Cozy wooden floor base plinth under each cat tree trunk
      ctx.fillStyle = '#8b5e3c';
      ctx.beginPath();
      ctx.roundRect(postX - 21, this.floorY - 7, 42, 9, 4);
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

    // Draw Cat-Tree Perches
    for (const p of this.platforms) {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.roundRect(p.x, p.y, p.w, p.h, 8);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.fillRect(p.x + 6, p.y + 2, p.w - 12, 4);
    }

    // Draw Mabel's fading WET paw-print footsteps along the cat-tree perches!
    for (const fp of this.pawprints) {
      const a = Math.max(0, Math.min(1, fp.life / fp.maxLife)) * 0.8;
      ctx.save();
      ctx.translate(fp.x, fp.y + 5);
      ctx.fillStyle = `rgba(92, 200, 255, ${a})`;
      // Main wet paw pad + 3 tiny toe beans
      ctx.beginPath();
      ctx.ellipse(0, 0, 4.4, 2.9, 0, 0, Math.PI * 2);
      ctx.arc(-4.2, -3.5, 1.55, 0, Math.PI * 2);
      ctx.arc(0, -4.5, 1.55, 0, Math.PI * 2);
      ctx.arc(4.2, -3.5, 1.55, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Draw Detailed 2D Side-View Water Bowls (slightly bigger 1.22x, grayed out while on cooldown!)
    for (const wb of this.waterBowls) {
      ctx.save();
      ctx.translate(wb.x, wb.y);
      ctx.scale(1.22, 1.22);
      if (wb.cooldown > 0) {
        ctx.filter = 'grayscale(0.95)';
        ctx.globalAlpha = 0.52;
      }
      // Shimmering water cresting slightly at the top of the 2D bowl
      ctx.fillStyle = '#56ccf2';
      ctx.beginPath();
      ctx.ellipse(0, -11, 15, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
      ctx.beginPath();
      ctx.ellipse(-4, -11.6, 5.5, 1.1, 0, 0, Math.PI * 2);
      ctx.fill();

      // Detailed 2D ceramic bowl body (flat side view with glossy highlight)
      ctx.fillStyle = '#2d82b7';
      ctx.strokeStyle = '#184e77';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-17, -11);
      ctx.lineTo(17, -11);
      ctx.quadraticCurveTo(15, 0, 12, 0);
      ctx.lineTo(-12, 0);
      ctx.quadraticCurveTo(-15, 0, -17, -11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Rolled white ceramic rim + side sheen + tiny paw badge
      ctx.fillStyle = '#e0f4ff';
      ctx.strokeStyle = '#184e77';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(-18.5, -12.5, 37, 3.2, 1.6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.fillRect(-13, -8.5, 4, 6.5);

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, -4.2, 1.6, 0, Math.PI * 2);
      ctx.arc(-2.3, -5.8, 0.8, 0, Math.PI * 2);
      ctx.arc(0, -6.3, 0.8, 0, Math.PI * 2);
      ctx.arc(2.3, -5.8, 0.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (wb.ringT > 0) {
        const p = 1 - wb.ringT / 0.9;
        ctx.strokeStyle = `rgba(124, 232, 255, ${1 - p})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(wb.x, wb.y - 10, 12 + p * 52, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Draw Detailed 2D Side-View Litter Bowls/Trays with sandy cat litter & scoop inside (grayed out while on cooldown!)
    for (const lb of this.litterBoxes) {
      ctx.save();
      ctx.translate(lb.x, lb.y);
      if (lb.cooldown > 0) {
        ctx.filter = 'grayscale(0.95)';
        ctx.globalAlpha = 0.52;
      }

      // Textured sandy cat litter mound rising cleanly inside the 2D bowl
      ctx.fillStyle = '#ebd7a7';
      ctx.strokeStyle = '#c2a66b';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-19, -11);
      ctx.quadraticCurveTo(0, -19, 19, -11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Little sandy litter grains/pebbles
      ctx.fillStyle = '#b99c61';
      for (const [gx, gy] of [[-10, -12.5], [-4, -14.5], [2, -13.2], [8, -12.8], [0, -15.5]]) {
        ctx.beginPath();
        ctx.arc(gx, gy, 1.1, 0, Math.PI * 2);
        ctx.fill();
      }

      // Yellow scoop handle peeking out of the sandy litter
      ctx.strokeStyle = '#e09f3e';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(10, -13); ctx.lineTo(18, -22);
      ctx.stroke();

      // Detailed 2D side-view teal litter bowl/pan
      ctx.fillStyle = '#38a3a5';
      ctx.strokeStyle = '#1b4965';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-22, -11);
      ctx.lineTo(22, -11);
      ctx.quadraticCurveTo(20, 0, 17, 0);
      ctx.lineTo(-17, 0);
      ctx.quadraticCurveTo(-20, 0, -22, -11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Crisp rounded top rim + side shine + cute paw emblem
      ctx.fillStyle = '#c8f4f5';
      ctx.strokeStyle = '#1b4965';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(-23.5, -12.5, 47, 3.2, 1.6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.fillRect(-17, -8.5, 4.5, 6.5);

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, -4.2, 1.7, 0, Math.PI * 2);
      ctx.arc(-2.5, -5.8, 0.85, 0, Math.PI * 2);
      ctx.arc(0, -6.4, 0.85, 0, Math.PI * 2);
      ctx.arc(2.5, -5.8, 0.85, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Clear 2-second progress bar & status label while Mabel is using the litter box!
      if (lb.useProgress > 0 && lb.cooldown <= 0) {
        const pct = Math.min(1, lb.useProgress / 2.0);
        ctx.save();
        ctx.fillStyle = 'rgba(20, 16, 36, 0.82)';
        ctx.beginPath();
        ctx.roundRect(lb.x - 28, lb.y - 34, 56, 8, 4);
        ctx.fill();
        ctx.fillStyle = '#7ce8ff';
        ctx.beginPath();
        ctx.roundRect(lb.x - 27, lb.y - 33, 54 * pct, 6, 3);
        ctx.fill();
        ctx.fillStyle = '#dff7ff';
        ctx.font = "700 11px 'Fredoka', sans-serif";
        ctx.textAlign = 'center';
        ctx.fillText('USING LITTER BOX...', lb.x, lb.y - 40);
        ctx.restore();
      }
    }

    // Draw Bobbing Golden Fish-Shaped Cat Treats (+100 pts, +stamina, +4 lbs!)
    for (const tr of this.treats) {
      if (tr.eaten) continue;
      const bob = Math.sin(this.time * 4.2 + tr.phase) * 4;
      ctx.save();
      ctx.translate(tr.x, tr.y + bob);
      // Warm treat glow
      const tg = ctx.createRadialGradient(0, 0, 2, 0, 0, 18);
      tg.addColorStop(0, 'rgba(255, 224, 102, 0.48)');
      tg.addColorStop(1, 'rgba(255, 224, 102, 0)');
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.fill();
      // Crunchy golden fish-cracker treat
      ctx.fillStyle = '#f4a261';
      ctx.strokeStyle = '#9c5221';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(2, 0, 9.5, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-7, 0); ctx.lineTo(-13, -5); ctx.lineTo(-13, 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Tiny eye dot
      ctx.fillStyle = '#6e3410';
      ctx.beginPath();
      ctx.arc(6.5, -1.2, 1.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Draw Glowing Floating Golden Key IN FRONT of cat-tree posts & perches so the entire key is 100% visible!
    const key = this.escapeKey;
    if (key.unlocked && !key.collected) {
      const bob = Math.sin(this.time * 4.5) * 6;
      ctx.save();
      ctx.translate(key.x, key.y + bob);
      const kGlow = ctx.createRadialGradient(0, 0, 4, 0, 0, 42);
      kGlow.addColorStop(0, 'rgba(255, 215, 80, 0.78)');
      kGlow.addColorStop(1, 'rgba(255, 215, 80, 0)');
      ctx.fillStyle = kGlow;
      ctx.beginPath();
      ctx.arc(0, 0, 42, 0, Math.PI * 2);
      ctx.fill();

      // Crisp Golden Key icon
      ctx.strokeStyle = '#9c6610';
      ctx.fillStyle = '#ffd166';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(-10, 0, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#678fb0';
      ctx.beginPath();
      ctx.arc(-10, 0, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(-2, -3, 22, 6);
      ctx.strokeRect(-2, -3, 22, 6);
      ctx.fillRect(10, 3, 4, 6);
      ctx.fillRect(16, 3, 4, 8);

      ctx.fillStyle = '#ffe066';
      ctx.font = "700 13px 'Fredoka', sans-serif";
      ctx.textAlign = 'center';
      ctx.fillText('🔑 KEY', 2, -18);
      ctx.restore();
    }

    // Draw Balls of Yarn on cat-tree perches (wrap around Mabel as a collar; cut with Key for a permanent collar!)
    for (const yb of this.yarnBalls) {
      ctx.save();
      ctx.translate(yb.x, yb.y - 12);
      // Soft contact shadow
      ctx.fillStyle = 'rgba(20, 12, 28, 0.22)';
      ctx.beginPath();
      ctx.ellipse(0, 12, 14, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();
      // Loose trailing yarn tail sitting on the perch
      ctx.strokeStyle = yb.color;
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(8, 8);
      ctx.quadraticCurveTo(18, 13, 24, 9);
      ctx.stroke();
      // Plump round wound yarn ball
      ctx.fillStyle = yb.color;
      ctx.strokeStyle = 'rgba(30, 18, 38, 0.48)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Crisscross wound yarn strand texture
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.36)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(-2, -1, 8.5, -0.8, 1.4);
      ctx.moveTo(-9, -4); ctx.quadraticCurveTo(0, -1, 9, 4);
      ctx.moveTo(-7, 6); ctx.quadraticCurveTo(1, 0, 7, -7);
      ctx.stroke();

      // Clear prompt above yarn balls once Mabel has the Key so the player knows she can cut a permanent collar!
      if (this.escapeKey.collected && !this.cat.permCollar) {
        const pulse = 0.72 + 0.28 * Math.sin(this.time * 7);
        ctx.fillStyle = `rgba(255, 224, 102, ${pulse})`;
        ctx.font = "700 11px 'Fredoka', sans-serif";
        ctx.textAlign = 'center';
        ctx.fillText('✂️ CUT COLLAR!', 0, -18);
      }
      ctx.restore();
    }

    // If Mabel is wearing a temporary uncut yarn collar, draw the yarn thread connecting her neck back to the ball!
    if (this.cat.yarnBallRef && !this.cat.permCollar) {
      ctx.save();
      ctx.strokeStyle = this.cat.yarnCollar;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(this.cat.yarnBallRef.x, this.cat.yarnBallRef.y - 10);
      ctx.quadraticCurveTo(
        (this.cat.yarnBallRef.x + this.cat.x) * 0.5,
        Math.max(this.cat.yarnBallRef.y, this.cat.y) - 6,
        this.cat.x + this.cat.facing * 8,
        this.cat.y - 16
      );
      ctx.stroke();
      ctx.restore();
    }

    // Draw Slightly Bigger (1.22x) Grey Stuffed-Animal Plush Mice (wiggle when batted, grayed out while on cooldown!)
    for (const m of this.mouseTraps) {
      const wigX = m.wiggleT > 0 ? Math.sin(this.time * 28) * 3 : 0;
      const wigY = m.wiggleT > 0 ? -Math.abs(Math.sin(this.time * 18)) * 3.5 : 0;
      ctx.save();
      ctx.translate(m.x + wigX, m.y + wigY);
      ctx.scale(m.facing * 1.22, 1.22);
      if (m.cooldown > 0) {
        ctx.filter = 'grayscale(0.95)';
        ctx.globalAlpha = 0.52;
      }

      // Soft contact shadow
      ctx.fillStyle = 'rgba(20, 12, 28, 0.22)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 15, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Curly pink yarn tail
      ctx.strokeStyle = '#f29cb0';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-12, -5);
      ctx.quadraticCurveTo(-21, -11, -18, -3);
      ctx.stroke();

      // Plump grey stuffed plush body + light grey belly
      ctx.fillStyle = '#9aa4b2';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(0, -7.5, 13.5, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#dfe4ea';
      ctx.beginPath();
      ctx.ellipse(1, -4.5, 8.5, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Single clean dashed plush seam along the back
      ctx.save();
      ctx.setLineDash([2.5, 2.5]);
      ctx.strokeStyle = 'rgba(51, 65, 85, 0.55)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-10, -10.5);
      ctx.quadraticCurveTo(0, -15, 9, -10.2);
      ctx.stroke();
      ctx.restore();

      // Round grey felt ear with pink inner felt
      ctx.fillStyle = '#7f8a99';
      ctx.beginPath();
      ctx.arc(4, -14.5, 4.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff9eb5';
      ctx.beginPath();
      ctx.arc(4.2, -14.5, 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Sewn black button eye + pink button nose
      ctx.fillStyle = '#1e1b2e';
      ctx.beginPath();
      ctx.arc(8.8, -8.8, 2.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff6b8b';
      ctx.beginPath();
      ctx.arc(13.8, -6.8, 2.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      if (m.ringT > 0) {
        const p = 1 - m.ringT / 0.85;
        ctx.strokeStyle = `rgba(255, 143, 171, ${1 - p})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(m.x, m.y - 8, 10 + p * 48, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Draw Hanging Cat-String Toys (silently distract Mabel into playing; grayed out while on cooldown!)
    for (const s of this.stringTraps) {
      const swayAmp = 7 + s.swingBoost * 16;
      const sway = Math.sin(this.time * (s.swingBoost > 0 ? 14 : 2.6) + s.x * 0.02) * swayAmp;
      const tipX = s.x + sway;
      const tipY = s.bottomY;
      ctx.save();
      if (s.cooldown > 0) {
        ctx.filter = 'grayscale(0.95)';
        ctx.globalAlpha = 0.52;
      }
      ctx.strokeStyle = '#f5e6cc';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(s.x, s.topY);
      ctx.quadraticCurveTo(s.x + sway * 0.45, (s.topY + tipY) * 0.5, tipX, tipY);
      ctx.stroke();
      // Fluffy colorful pom-pom at the tip
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(tipX, tipY, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Draw Wandering House Cats (no flashlight beam visual — still spot & chase Mabel if she enters their line of sight!)
    for (const hc of this.houseCats) {
      const playBounce = hc.state === 'play' ? (1 + Math.sin(this.time * 18) * 0.08) : 1;
      const collarColors = ['#e63946', '#2ec4b6', '#ff9f1c', '#9b5de5'];
      const collarColor = collarColors[hc.id % collarColors.length];
      ctx.save();
      ctx.translate(hc.x, hc.y);
      ctx.scale(hc.facing * 0.52, 0.52 * playBounce);
      this.renderer._drawCatBody(
        ctx,
        {
          x: 0,
          y: 0,
          vy: hc.state === 'jump' ? -120 : 0,
          onGround: hc.state !== 'jump',
          runPhase: hc.runPhase,
          scaleX: 1,
          scaleY: 1,
          displayFatness: 0.14,
          chompTimer: hc.state === 'play' ? 0.2 : 0,
          hurtTimer: 0,
          invulnTimer: 0,
          lookTarget: null
        },
        { skinId: hc.skinId, combo: 0 },
        this.time
      );
      // Sleek collar tucked neatly around the neck crease (below the chin/cheeks so it never covers the face!)
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(20, 14, 28, 0.65)';
      ctx.lineWidth = 6.2;
      ctx.beginPath();
      ctx.moveTo(11, -36);
      ctx.quadraticCurveTo(21, -24, 33, -29);
      ctx.stroke();
      ctx.strokeStyle = collarColor;
      ctx.lineWidth = 4.0;
      ctx.beginPath();
      ctx.moveTo(11, -36);
      ctx.quadraticCurveTo(21, -24, 33, -29);
      ctx.stroke();
      // Dainty golden bell hanging cleanly at the throat
      ctx.fillStyle = '#ffd166';
      ctx.strokeStyle = '#9c6610';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(26, -24, 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      if (hc.alert) {
        ctx.fillStyle = '#ff4757';
        ctx.font = "700 18px 'Fredoka', sans-serif";
        ctx.textAlign = 'center';
        ctx.fillText('!', hc.x, hc.y - 38);
      } else if (hc.investigateTarget) {
        ctx.fillStyle = '#ffe066';
        ctx.font = "700 17px 'Fredoka', sans-serif";
        ctx.textAlign = 'center';
        ctx.fillText('?', hc.x, hc.y - 38);
      } else if (hc.trackingTrail) {
        ctx.fillStyle = '#7ce8ff';
        ctx.font = "700 15px 'Fredoka', sans-serif";
        ctx.textAlign = 'center';
        ctx.fillText('🐾', hc.x, hc.y - 38);
      } else if (hc.state === 'play') {
        ctx.fillStyle = '#ffd166';
        ctx.font = "700 11px 'Fredoka', sans-serif";
        ctx.textAlign = 'center';
        ctx.fillText('PLAYING!', hc.x, hc.y - 38);
      }
    }

    // Draw Raccoon guarding the Cracked Window once it spawns in!
    if (this.raccoon.active) {
      const r = this.raccoon;
      ctx.save();
      const coneLen = 158;
      const coneGrad = ctx.createLinearGradient(r.x, r.y - 18, r.x + r.facing * coneLen, r.y - 18);
      coneGrad.addColorStop(0, r.alert ? 'rgba(255, 70, 90, 0.45)' : 'rgba(255, 232, 128, 0.34)');
      coneGrad.addColorStop(1, 'rgba(255, 232, 128, 0)');
      ctx.fillStyle = coneGrad;
      ctx.beginPath();
      ctx.moveTo(r.x + r.facing * 12, r.y - 20);
      ctx.lineTo(r.x + r.facing * coneLen, r.y - 48);
      ctx.lineTo(r.x + r.facing * coneLen, r.y + 5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.translate(r.x, r.y);
      ctx.scale(r.facing * 0.52, 0.52);
      this.renderer.drawDog(ctx, { x: 0, y: 0, groundY: 0, runPhase: r.runPhase, stunTimer: 0 }, { fenceY: 0 }, this.time);
      ctx.restore();

      ctx.fillStyle = r.alert ? '#ff4757' : (r.trackingTrail ? '#ffd166' : '#ffe066');
      ctx.font = "700 18px 'Fredoka', sans-serif";
      ctx.textAlign = 'center';
      ctx.fillText(r.alert ? '!' : (r.trackingTrail ? '🐾' : '?'), r.x, r.y - 38);
    }

    // Draw Mabel (or equipped cat!) comfortably scaled (0.52x) — with cozy falling-asleep animation when tired or too fat!
    const cat = this.cat;
    const isSleeping = this.phase === 'fallingAsleep' || (this.phase === 'failed' && this.sleepReason != null);
    const sp = isSleeping ? Math.min(1, this.sleepAnimT / 0.85) : 0;
    const sleepSX = isSleeping
      ? (this.sleepReason === 'fat' ? (1 + sp * 0.28 + Math.sin(this.time * 4) * 0.03) : (1 + sp * 0.18))
      : 1;
    const sleepSY = isSleeping
      ? (this.sleepReason === 'fat' ? (1 + sp * 0.12 - Math.sin(this.time * 4) * 0.03) : (1 - sp * 0.34))
      : 1;
    const sleepRot = isSleeping && this.sleepReason === 'fat' ? sp * 0.22 * cat.facing : 0;

    ctx.save();
    if (cat.hidden) ctx.globalAlpha = 0.34;
    ctx.translate(cat.x, cat.y);
    if (sleepRot) ctx.rotate(sleepRot);
    ctx.scale(cat.facing * 0.52 * (cat.crawling ? 1.12 : 1) * sleepSX, 0.52 * (cat.crawling ? 0.62 : 1) * sleepSY);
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
        displayFatness: Math.min(1.15, 0.08 + cat.displayFatness * 0.78),
        chompTimer: 0,
        hurtTimer: 0,
        invulnTimer: 0,
        lookTarget: null
      },
      { skinId, combo: 0 },
      this.time
    );
    // Draw Mabel's Yarn Collar — scales & shifts dynamically with Mabel's fatness so it ALWAYS fits her neck snugly!
    const activeCollar = cat.permCollar || cat.yarnCollar;
    if (activeCollar) {
      const f = Math.min(1.15, 0.08 + cat.displayFatness * 0.78);
      const df = f - 0.14;
      const cx0 = 11 + df * 13;
      const cy0 = -36 - df * 14;
      const cmx = 21 + df * 15;
      const cmy = -24 - df * 12;
      const cx1 = 33 + df * 17;
      const cy1 = -29 - df * 14;
      const bandW = 4.0 + Math.max(0, df) * 2.4;

      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(20, 14, 28, 0.62)';
      ctx.lineWidth = bandW + 2.2;
      ctx.beginPath();
      ctx.moveTo(cx0, cy0);
      ctx.quadraticCurveTo(cmx, cmy, cx1, cy1);
      ctx.stroke();
      ctx.strokeStyle = activeCollar;
      ctx.lineWidth = bandW;
      ctx.beginPath();
      ctx.moveTo(cx0, cy0);
      ctx.quadraticCurveTo(cmx, cmy, cx1, cy1);
      ctx.stroke();
      if (cat.permCollar) {
        // Little tied golden charm/knot showing it's permanently cut & tied!
        ctx.fillStyle = '#ffd166';
        ctx.strokeStyle = '#9c6610';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(cmx + 5, cmy + 1, 3.2 + Math.max(0, df) * 1.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
    ctx.restore();

    // Floating Zzz sleep bubbles when Mabel falls asleep from exhaustion or food coma!
    if (isSleeping) {
      const zColors = this.sleepReason === 'fat' ? '#ffb3c6' : '#a5d8ff';
      ctx.save();
      ctx.font = "700 16px 'Fredoka', sans-serif";
      ctx.textAlign = 'center';
      for (let k = 0; k < 3; k++) {
        const phase = (this.sleepAnimT * 0.9 + k * 0.33) % 1;
        const zx = cat.x + cat.facing * 14 + Math.sin(phase * 5 + k) * 9 + k * 6;
        const zy = cat.y - 26 - phase * 48;
        ctx.fillStyle = zColors;
        ctx.globalAlpha = Math.sin(phase * Math.PI);
        ctx.fillText(k % 2 === 0 ? 'Z' : 'z', zx, zy);
      }
      ctx.restore();
    } else if (cat.hidden) {
      ctx.fillStyle = 'rgba(110, 247, 183, 0.92)';
      ctx.font = "700 13px 'Fredoka', sans-serif";
      ctx.textAlign = 'center';
      ctx.fillText('HIDDEN', cat.x, cat.y - 34);
    } else if (cat.distractedTimer > 0) {
      ctx.fillStyle = '#ffd166';
      ctx.font = "700 13px 'Fredoka', sans-serif";
      ctx.textAlign = 'center';
      ctx.fillText('PLAYING!', cat.x, cat.y - 42);
    } else if (this.phase === 'play' && (cat.stamina <= 28 || cat.weight >= 26)) {
      const blink = 0.6 + 0.4 * Math.sin(this.time * 9);
      const warnText = cat.stamina <= 28 ? '⚠ SLEEPY! EAT TREATS!' : '⚠ TOO FAT! LITTER BOX!';
      ctx.save();
      ctx.globalAlpha = blink;
      ctx.fillStyle = cat.stamina <= 28 ? '#ff6b81' : '#ff8fab';
      ctx.font = "700 13px 'Fredoka', sans-serif";
      ctx.textAlign = 'center';
      ctx.fillText(warnText, cat.x, cat.y - 44);
      ctx.restore();
    }

    if (this.phase === 'intro') {
      const effW = viewW / z;
      ctx.fillStyle = 'rgba(20, 16, 36, 0.8)';
      ctx.beginPath();
      ctx.roundRect(this.cam.x + effW * 0.5 - 245, this.cam.y + 84, 490, 48, 24);
      ctx.fill();
      ctx.fillStyle = '#ffe066';
      ctx.font = "700 19px 'Fredoka', sans-serif";
      ctx.textAlign = 'center';
      const msg = this.introT < 4.25 ? 'Mabel jumped into the Cat Tree House!' : 'Watch out for the other house cats — DON’T GET SPOTTED!';
      ctx.fillText(msg, this.cam.x + effW * 0.5, this.cam.y + 114);
    }

    this.renderer.drawFloatingTexts(ctx, this.popups);
    ctx.restore();

    // Screen-edge directional pointer arrow for the Golden Key (after 3,000 pts) or Locked Window (after grabbing the Key)!
    if (this.phase === 'play' && (this.escapeKey.unlocked || this.exitDoor.unlocked)) {
      const target = this.exitDoor.unlocked
        ? { x: this.exitDoor.x + this.exitDoor.w * 0.5, label: '🪟 LOCKED WINDOW', color: '#6ef7b7' }
        : (!this.escapeKey.collected ? { x: this.escapeKey.x, label: '🔑 KEY', color: '#ffd166' } : null);
      if (target) {
        const effW = viewW / z;
        const onScreen = target.x >= this.cam.x + 30 && target.x <= this.cam.x + effW - 30;
        if (!onScreen) {
          const isRight = target.x > this.cam.x + effW * 0.5;
          const distM = Math.max(1, Math.round(Math.abs(target.x - this.cat.x) / 50));
          const px = isRight ? (viewW - 115) : 115;
          const py = 96;
          const bob = Math.sin(this.time * 6) * 5;
          ctx.save();
          ctx.fillStyle = 'rgba(20, 16, 36, 0.82)';
          ctx.strokeStyle = target.color;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(px - 88 + (isRight ? bob : -bob), py - 22, 176, 44, 22);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = target.color;
          ctx.font = "700 15px 'Fredoka', sans-serif";
          ctx.textAlign = 'center';
          const txt = isRight ? `${target.label} ${distM}m →` : `← ${distM}m ${target.label}`;
          ctx.fillText(txt, px + (isRight ? bob : -bob), py + 6);
          ctx.restore();
        }
      }
    }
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

    const snap = window.__l1EndingSnapshot || null;
    const bgScroll = snap ? snap.scroll : 0;

    this.renderer.drawSky(ctx, w, h, fy, this.time, pal);
    this.renderer.drawClouds(ctx, w, h, this.time, bgScroll, pal);
    this.renderer.drawHills(ctx, w, fy, bgScroll, pal);
    this.renderer.drawNeighborhood(ctx, w, fy, bgScroll, this.time, pal);
    this.renderer.drawGardenBackyard(ctx, w, fy, bgScroll, this.time, pal);

    if (snap && snap.segs && snap.segs.length > 0) {
      // Exact 1:1 continuation of the live Level 1 ending scene (exact fences, plants, lizards & birds)!
      const segs = snap.segs.map((s) => ({ x: cx + s.dx, w: s.w, y: fy + s.dy, seed: s.seed }));
      this.renderer.drawFence(ctx, w, h, segs, fy, bgScroll);

      for (const p of snap.plants) {
        this.renderer.drawPlant(ctx, { x: cx + p.dx, w: p.w, h: p.h, kind: p.kind, phase: p.phase }, fy + p.dy, this.time);
      }
      for (const l of snap.lizards) {
        this.renderer.drawLizard(ctx, { x: cx + l.dx, facing: l.facing, phase: l.phase, climbing: false, climbDir: 0 }, fy + l.dy, this.time);
      }
      for (const b of snap.birds) {
        this.renderer.drawBird(ctx, { x: cx + b.dx, y: fy + b.dy + Math.sin(this.time * 3.0 + b.phase) * 6, flapSpeed: b.flapSpeed, phase: b.phase, species: b.species, isGolden: b.isGolden }, this.time);
      }
    } else {
      // Default backyard scene when launching Level 2 directly from the Main Menu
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

      const leftY = fy - 36;
      const visLeftX = cx - 18 - (w * 0.5) / 1.55;
      const leftSpan = Math.max(180, midStart - visLeftX);

      this.renderer.drawPlant(ctx, { x: visLeftX + leftSpan * 0.12, w: 56, h: 58, kind: 'rose',   phase: 1.8 }, leftY, this.time);
      this.renderer.drawPlant(ctx, { x: visLeftX + leftSpan * 0.68, w: 46, h: 66, kind: 'cactus', phase: 0.4 }, leftY, this.time);

      const lizX = visLeftX + leftSpan * 0.36 + Math.sin(this.time * 1.3) * Math.min(24, leftSpan * 0.06);
      this.renderer.drawLizard(ctx, { x: lizX, facing: 1, phase: 0.9, climbing: false, climbDir: 0 }, leftY, this.time);

      const bx = visLeftX + leftSpan * 0.90 - ((this.time * 26) % (leftSpan * 0.45));
      const by = leftY - 142 + Math.sin(this.time * 3.0) * 12;
      this.renderer.drawBird(ctx, { x: bx, y: by, flapSpeed: 16, phase: 0.5, species: 'bluebird', isGolden: false }, this.time);
    }

    // Draw couch sitting completely flat on the middle fence section
    this.renderer.drawIntroCouchAndBucket(ctx, { mode: 'title', cat: { x: cx }, fenceY: fy, catFenceY: fy, intro: { couchX: cx, couchAlpha: 1 } }, this.time);

    // Raccoon creeps up beside couch (0..0.6s) with paws planted right on the fence (ry = fy), waits ~1.1s, then CLANGS at 1.75s!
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
