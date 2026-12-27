// Level 2: Cat Tree House — WASD platformer, crawling tunnels, and searching raccoon AI!

class Level2Controller {
  constructor(sound, renderer, callbacks) {
    this.sound = sound;
    this.renderer = renderer;
    this.callbacks = callbacks; // { getSkinId, onVictory, onReturnMenu }

    this.active = false;
    this.phase = 'intro'; // 'intro' | 'play' | 'failed' | 'won'
    this.time = 0;
    this.introT = 0;
    this.clanged = false;
    this.racEntered = false;

    this.worldW = 2420;
    this.worldH = 760;
    this.floorY = 710;

    this.keys = { left: false, right: false, up: false, down: false };
    this.jumpQueued = false;

    this.cam = { x: 0, y: 0 };
    this.particles = [];
    this.popups = [];

    this.cat = {
      x: 150,
      y: 440,
      vx: 0,
      vy: 0,
      facing: 1,
      onGround: false,
      coyote: 0,
      crawling: false,
      hidden: false,
      runPhase: 0,
      scaleX: 1,
      scaleY: 1
    };

    // Handcrafted Cat Tree House layout: towering trees, perches, bridges, and crawl tunnels!
    this.platforms = [
      // Tree 1 (Entry perch — Mabel drops in here!)
      { x: 60, y: 470, w: 210, h: 18, color: '#d8b892', postX: 165, tree: 1 },
      { x: 180, y: 350, w: 170, h: 18, color: '#e3c7a6', postX: 250, tree: 1 },

      // Tree 2 (With a cozy low crawl tunnel condo!)
      { x: 400, y: 420, w: 240, h: 18, color: '#c8a686', postX: 520, tree: 2 },
      { x: 440, y: 280, w: 180, h: 18, color: '#dfb99a', postX: 520, tree: 2 },

      // Rope bridge 1 -> Tree 3
      { x: 690, y: 360, w: 150, h: 14, color: '#b58458', bridge: true },

      // Tree 3 (Tall central scratching-post tower with lower & upper routes!)
      { x: 880, y: 460, w: 260, h: 18, color: '#d6b28f', postX: 1010, tree: 3 },
      { x: 920, y: 320, w: 210, h: 18, color: '#e5c6a8', postX: 1010, tree: 3 },
      { x: 960, y: 190, w: 170, h: 18, color: '#edd4bc', postX: 1045, tree: 3 },

      // Tree 4 (Raccoon enters near here — includes a stealth crawl cubby!)
      { x: 1200, y: 430, w: 260, h: 18, color: '#cfa984', postX: 1330, tree: 4 },
      { x: 1240, y: 270, w: 200, h: 18, color: '#e0be9c', postX: 1330, tree: 4 },

      // Bridge 2 -> Tree 5
      { x: 1510, y: 360, w: 155, h: 14, color: '#b58458', bridge: true },

      // Tree 5 (Multi-tier climbing maze with crawl tunnel!)
      { x: 1710, y: 450, w: 250, h: 18, color: '#d9b794', postX: 1835, tree: 5 },
      { x: 1750, y: 300, w: 210, h: 18, color: '#e6c9aa', postX: 1835, tree: 5 },

      // Tree 6 (Final Penthouse Tower with the EXIT WINDOW -> Level 3!)
      { x: 2030, y: 370, w: 170, h: 18, color: '#d4af8a', postX: 2140, tree: 6 },
      { x: 2110, y: 245, w: 250, h: 18, color: '#f0d6b8', postX: 2235, tree: 6 }
    ];

    // Crawl tunnels / cat-tree condo cubbies (hold S / Down to crawl through & hide from raccoon!)
    this.tunnels = [
      { x: 455, y: 420, w: 125, h: 42, color: '#b56c78' },
      { x: 960, y: 460, w: 130, h: 42, color: '#6b9487' },
      { x: 1265, y: 430, w: 130, h: 42, color: '#8f74a8' },
      { x: 1785, y: 300, w: 125, h: 42, color: '#b8865b' }
    ];

    // Exit window at the top of the final cat tree!
    this.exitZone = { x: 2265, y: 155, w: 72, h: 90 };

    // Raccoon searcher patrols across cat-tree waypoints (enters from a different spot than Mabel!)
    this.racWaypoints = [
      { x: 1330, y: 430 },
      { x: 1010, y: 460 },
      { x: 520, y: 420 },
      { x: 1010, y: 320 },
      { x: 1330, y: 270 },
      { x: 1835, y: 300 },
      { x: 1835, y: 450 },
      { x: 1330, y: 430 }
    ];

    this.raccoon = {
      active: false,
      x: 1330,
      y: 430,
      facing: -1,
      wpIndex: 1,
      pauseTimer: 0.6,
      runPhase: 0,
      alert: false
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
        this.start(false); // Quick retry without replaying full fence intro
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

    // Touch controls for phones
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
    this.time = 0;
    this.introT = 0;
    this.clanged = false;
    this.racEntered = false;
    this.phase = playIntro ? 'intro' : 'play';
    this.keys = { left: false, right: false, up: false, down: false };
    this.jumpQueued = false;
    this.particles = [];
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

    this.raccoon = {
      active: !playIntro,
      x: 1330,
      y: 430,
      facing: -1,
      wpIndex: 1,
      pauseTimer: 0.8,
      runPhase: 0,
      alert: false
    };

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
      this.sound.startMusic();
    }
  }

  stop() {
    this.active = false;
    this.keys = { left: false, right: false, up: false, down: false };
    const l2Hud = document.getElementById('l2-hud');
    const l2Touch = document.getElementById('l2-touch');
    const l2Res = document.getElementById('l2-result-screen');
    if (l2Hud) l2Hud.classList.add('hidden');
    if (l2Touch) l2Touch.classList.add('hidden');
    if (l2Res) l2Res.classList.add('hidden');
  }

  addPopup(x, y, text, color = '#fff', size = 22) {
    this.popups.push({ x, y, vy: -52, text, color, size, life: 1.15, maxLife: 1.15 });
  }

  _isInsideTunnel(x, y) {
    for (const t of this.tunnels) {
      if (x > t.x + 8 && x < t.x + t.w - 8 && Math.abs(y - t.y) < 12) {
        return t;
      }
    }
    return null;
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
    if (su) su.textContent = 'You earned +75 🐟 Fish Tokens! Level 3 is coming next — tell me what you want for Level 3!';
    if (retryBtn) retryBtn.classList.add('hidden');
    if (res) res.classList.remove('hidden');
  }

  update(dt, viewW, viewH) {
    if (!this.active) return;
    this.time += dt;

    // Update popups
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const p = this.popups[i];
      p.life -= dt;
      p.y += p.vy * dt;
      if (p.life <= 0) this.popups.splice(i, 1);
    }

    // --- Intro Cutscene: Raccoon sneaks up, waits ~1s holding trash-can lids, CLANGS!, cat jumps off fence into Cat Tree House! ---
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
        this.addPopup(1330, 360, 'WHERE ARE YOU?!', '#ffcf56', 22);
      }
      if (this.introT >= 5.25) {
        this.phase = 'play';
        this.sound.startMusic();
      }
      return;
    }

    if (this.phase !== 'play') return;

    const cat = this.cat;
    cat.scaleX += (1 - cat.scaleX) * Math.min(1, dt * 12);
    cat.scaleY += (1 - cat.scaleY) * Math.min(1, dt * 12);

    // Check if inside a low cat-tree crawl tunnel
    const inTunnel = this._isInsideTunnel(cat.x, cat.y);
    cat.crawling = Boolean(this.keys.down || inTunnel);
    cat.hidden = Boolean(inTunnel && cat.onGround);

    // Horizontal WASD movement (screen does NOT auto-scroll!)
    const moveDir = (this.keys.right ? 1 : 0) - (this.keys.left ? 1 : 0);
    const maxSpeed = cat.crawling ? 165 : 310;
    if (moveDir !== 0) {
      cat.facing = moveDir;
      cat.vx += (moveDir * maxSpeed - cat.vx) * Math.min(1, dt * 14);
      if (cat.onGround) cat.runPhase += dt * (cat.crawling ? 9 : 16);
    } else {
      cat.vx *= Math.pow(0.001, dt);
      if (Math.abs(cat.vx) < 4) cat.vx = 0;
    }

    // Jump (W / Space / Up) — blocked while crouched inside a tunnel ceiling
    if (cat.onGround) cat.coyote = 0.11;
    else cat.coyote = Math.max(0, cat.coyote - dt);

    if (this.jumpQueued) {
      this.jumpQueued = false;
      if ((cat.onGround || cat.coyote > 0) && !inTunnel) {
        cat.vy = -665;
        cat.onGround = false;
        cat.coyote = 0;
        cat.scaleX = 0.84;
        cat.scaleY = 1.22;
        this.sound.jump();
      }
    }

    // Gravity & platform collision (one-way cat-tree perches so you can jump UP through them!)
    const prevY = cat.y;
    cat.vy += 1750 * dt;
    cat.x = Math.max(40, Math.min(this.worldW - 40, cat.x + cat.vx * dt));
    cat.y += cat.vy * dt;

    // Prevent standing-cat from walking into a tunnel without holding S (crawl)!
    if (!this.keys.down && !inTunnel) {
      for (const t of this.tunnels) {
        if (Math.abs(cat.y - t.y) < 14) {
          if (cat.x > t.x - 16 && cat.x < t.x + 12 && cat.vx > 0) {
            cat.x = t.x - 16;
            cat.vx = 0;
          } else if (cat.x < t.x + t.w + 16 && cat.x > t.x + t.w - 12 && cat.vx < 0) {
            cat.x = t.x + t.w + 16;
            cat.vx = 0;
          }
        }
      }
    }

    cat.onGround = false;
    if (cat.vy >= 0) {
      for (const p of this.platforms) {
        if (cat.x >= p.x - 12 && cat.x <= p.x + p.w + 12) {
          if (prevY <= p.y + 12 && cat.y >= p.y) {
            cat.y = p.y;
            cat.vy = 0;
            cat.onGround = true;
            break;
          }
        }
      }
    }

    // Fall to bottom floor = restart Level 2!
    if (cat.y >= this.floorY) {
      this._triggerFail('YOU FELL OFF THE CAT TREES!', 'Stay on the cat-tree perches and bridges—don’t hit the floor!');
      return;
    }

    // Check Exit Window -> Beat Level 2!
    const ex = this.exitZone;
    if (cat.x > ex.x - 20 && cat.x < ex.x + ex.w + 20 && cat.y > ex.y && cat.y < ex.y + ex.h + 24) {
      this._triggerWin();
      return;
    }

    // --- Update Searching Raccoon AI ---
    const rac = this.raccoon;
    if (rac.active) {
      if (rac.pauseTimer > 0) {
        rac.pauseTimer -= dt;
        // Look around curiously while pausing!
        if (Math.floor(this.time * 2) % 2 === 0) rac.facing = -1;
        else rac.facing = 1;
      } else {
        const target = this.racWaypoints[rac.wpIndex];
        const dx = target.x - rac.x;
        const dy = target.y - rac.y;
        const dist = Math.hypot(dx, dy);
        const speed = 175;
        if (dist < 10) {
          rac.x = target.x;
          rac.y = target.y;
          rac.wpIndex = (rac.wpIndex + 1) % this.racWaypoints.length;
          rac.pauseTimer = 0.75;
        } else {
          rac.facing = dx >= 0 ? 1 : -1;
          rac.x += (dx / dist) * speed * dt;
          rac.y += (dy / dist) * speed * dt;
          rac.runPhase += dt * 13;
        }
      }

      // Check if raccoon spots Mabel (vision cone or close touch — blocked if Mabel is hidden inside a crawl tunnel!)
      if (!cat.hidden) {
        const dx = cat.x - rac.x;
        const dy = cat.y - rac.y;
        const dist = Math.hypot(dx, dy);
        const inFront = Math.sign(dx) === rac.facing;
        const spottedInCone = inFront && Math.abs(dx) < 205 && Math.abs(dy) < 62;
        const touched = dist < 48;
        if (spottedInCone || touched) {
          rac.alert = true;
          this.sound.spottedAlert();
          this._triggerFail('THE RACCOON FOUND YOU!', 'Hide inside the carpeted cat-tree crawl tunnels (hold S) when he searches nearby!');
          return;
        }
      }
    }

    // Smooth camera follows Mabel across the Cat Tree House (clamped to room edges)
    const targetCamX = Math.max(0, Math.min(this.worldW - viewW, cat.x - viewW * 0.45));
    const targetCamY = Math.max(0, Math.min(this.worldH - viewH, cat.y - viewH * 0.56));
    this.cam.x += (targetCamX - this.cam.x) * Math.min(1, dt * 6);
    this.cam.y += (targetCamY - this.cam.y) * Math.min(1, dt * 6);
  }

  render(ctx, viewW, viewH) {
    if (!this.active) return;

    if (this.phase === 'intro' && this.introT < 3.15) {
      this._renderFenceWakeupScene(ctx, viewW, viewH);
      return;
    }

    ctx.save();
    // Cozy warm indoor Cat Tree House background!
    const bgGrad = ctx.createLinearGradient(0, 0, 0, viewH);
    bgGrad.addColorStop(0, '#2a223b');
    bgGrad.addColorStop(0.55, '#3b2d4d');
    bgGrad.addColorStop(1, '#261d33');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, viewW, viewH);

    ctx.translate(-Math.round(this.cam.x), -Math.round(this.cam.y));

    // Subtle striped cozy wallpaper
    ctx.fillStyle = 'rgba(255, 240, 220, 0.035)';
    for (let wx = 0; wx < this.worldW; wx += 90) {
      ctx.fillRect(wx, 0, 42, this.floorY);
    }

    // Large glowing backyard windows in the background
    for (let wx = 220; wx < this.worldW - 300; wx += 540) {
      ctx.fillStyle = 'rgba(130, 195, 255, 0.14)';
      ctx.fillRect(wx, 110, 150, 210);
      ctx.strokeStyle = 'rgba(255, 240, 220, 0.22)';
      ctx.lineWidth = 6;
      ctx.strokeRect(wx, 110, 150, 210);
      ctx.beginPath();
      ctx.moveTo(wx + 75, 110); ctx.lineTo(wx + 75, 320);
      ctx.moveTo(wx, 215); ctx.lineTo(wx + 150, 215);
      ctx.stroke();
    }

    // Entry window on top-left (where Mabel jumped in!)
    ctx.fillStyle = 'rgba(120, 210, 255, 0.25)';
    ctx.fillRect(95, 140, 110, 140);
    ctx.strokeStyle = '#d9c2a3';
    ctx.lineWidth = 6;
    ctx.strokeRect(95, 140, 110, 140);

    // Glowing EXIT WINDOW -> Level 3 on top-right!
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
    ctx.fillStyle = '#18242e';
    ctx.font = "700 13px 'Fredoka', sans-serif";
    ctx.textAlign = 'center';
    ctx.fillText('EXIT', ex.x + ex.w / 2, ex.y - 12);

    // Hardwood floor (danger zone — don't fall!)
    ctx.fillStyle = '#5c3824';
    ctx.fillRect(0, this.floorY, this.worldW, 120);
    ctx.fillStyle = 'rgba(255, 82, 102, 0.35)';
    ctx.fillRect(0, this.floorY, this.worldW, 6);

    // Draw Sisal Scratching Posts underneath each cat-tree platform
    for (const p of this.platforms) {
      if (p.postX) {
        ctx.fillStyle = '#c29b6c';
        ctx.fillRect(p.postX - 13, p.y + p.h, 26, this.floorY - (p.y + p.h));
        // Rope texture rings
        ctx.strokeStyle = 'rgba(110, 76, 40, 0.4)';
        ctx.lineWidth = 2;
        for (let ry = p.y + p.h + 8; ry < this.floorY; ry += 10) {
          ctx.beginPath();
          ctx.moveTo(p.postX - 13, ry);
          ctx.lineTo(p.postX + 13, ry);
          ctx.stroke();
        }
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

      // Cute hanging pom-pom toy on some cat trees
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

    // Draw Cat-Tree Crawl Tunnels / Condo Cubbies (back interior)
    for (const t of this.tunnels) {
      ctx.fillStyle = '#241a2e';
      ctx.beginPath();
      ctx.roundRect(t.x, t.y - t.h, t.w, t.h, [18, 18, 2, 2]);
      ctx.fill();
    }

    // Draw Raccoon Searcher & Flashlight Vision Cone!
    if (this.raccoon.active) {
      const r = this.raccoon;
      // Searchlight cone
      ctx.save();
      const coneLen = 205;
      const coneGrad = ctx.createLinearGradient(r.x, r.y - 30, r.x + r.facing * coneLen, r.y - 30);
      coneGrad.addColorStop(0, r.alert ? 'rgba(255, 70, 90, 0.45)' : 'rgba(255, 232, 128, 0.34)');
      coneGrad.addColorStop(1, 'rgba(255, 232, 128, 0)');
      ctx.fillStyle = coneGrad;
      ctx.beginPath();
      ctx.moveTo(r.x + r.facing * 20, r.y - 34);
      ctx.lineTo(r.x + r.facing * coneLen, r.y - 76);
      ctx.lineTo(r.x + r.facing * coneLen, r.y + 8);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Draw raccoon flipped to facing direction
      ctx.save();
      ctx.translate(r.x, r.y);
      ctx.scale(r.facing, 1);
      this.renderer.drawDog(ctx, { x: 0, y: 0, groundY: 0, runPhase: r.runPhase, stunTimer: 0 }, { fenceY: 0 }, this.time);
      ctx.restore();

      // Floating ? or ! over raccoon
      ctx.fillStyle = r.alert ? '#ff4757' : '#ffe066';
      ctx.font = "700 24px 'Fredoka', sans-serif";
      ctx.textAlign = 'center';
      ctx.fillText(r.alert ? '!' : '?', r.x, r.y - 66);
    }

    // Draw Mabel (or equipped cat!) with crawl squash & left/right flip!
    const cat = this.cat;
    ctx.save();
    ctx.translate(cat.x, cat.y);
    ctx.scale(cat.facing * (cat.crawling ? 1.12 : 1), cat.crawling ? 0.62 : 1);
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

    // Draw Cat-Tree Crawl Tunnel Roofs OVER Mabel so she visibly crawls INSIDE them!
    for (const t of this.tunnels) {
      ctx.save();
      ctx.fillStyle = t.color;
      ctx.globalAlpha = cat.hidden && this._isInsideTunnel(cat.x, cat.y) === t ? 0.62 : 0.94;
      ctx.beginPath();
      ctx.roundRect(t.x, t.y - t.h - 10, t.w, 16, [12, 12, 2, 2]);
      ctx.fill();
      // Tunnel arch side pillars
      ctx.fillRect(t.x, t.y - t.h, 12, t.h);
      ctx.fillRect(t.x + t.w - 12, t.y - t.h, 12, t.h);
      ctx.restore();
    }

    // "HIDDEN!" badge when safely tucked in a cat-tree tunnel
    if (cat.hidden) {
      ctx.fillStyle = '#6ef7b7';
      ctx.font = "700 15px 'Fredoka', sans-serif";
      ctx.textAlign = 'center';
      ctx.fillText('HIDDEN!', cat.x, cat.y - 54);
    }

    // Intro banner inside house as Mabel drops in and raccoon enters elsewhere
    if (this.phase === 'intro') {
      ctx.fillStyle = 'rgba(20, 16, 36, 0.8)';
      ctx.beginPath();
      ctx.roundRect(this.cam.x + viewW * 0.5 - 230, this.cam.y + 84, 460, 48, 24);
      ctx.fill();
      ctx.fillStyle = '#ffe066';
      ctx.font = "700 19px 'Fredoka', sans-serif";
      ctx.textAlign = 'center';
      const msg = this.introT < 4.25 ? 'Mabel jumped into the Cat Tree House!' : 'The raccoon climbed in elsewhere — DON’T GET CAUGHT!';
      ctx.fillText(msg, this.cam.x + viewW * 0.5, this.cam.y + 114);
    }

    // Popups
    this.renderer.drawFloatingTexts(ctx, this.popups);
    ctx.restore();
  }

  _renderFenceWakeupScene(ctx, w, h) {
    // Scene A of Level 2 Intro: Full backyard background stays! Raccoon waits ~1s, then bangs trash-can lids -> Mabel jumps off fence!
    const fy = Math.round(h * 0.74);
    const cx = Math.round(w * 0.48);
    const skinId = this.callbacks ? this.callbacks.getSkinId() : 'mabel';
    const pal = this.renderer.getPalette(1.35);

    // Keep the exact full layered backyard background (sky, clouds, hills, neighborhood, bushes, fence)!
    this.renderer.drawSky(ctx, w, h, fy, this.time, pal);
    this.renderer.drawClouds(ctx, w, h, this.time, 0, pal);
    this.renderer.drawHills(ctx, w, fy, 0, pal);
    this.renderer.drawNeighborhood(ctx, w, fy, 0, this.time, pal);
    this.renderer.drawGardenBackyard(ctx, w, fy, 0, this.time, pal);
    this.renderer.drawFence(ctx, w, h, [{ x: -420, w: w + 840, y: fy, seed: 2 }], fy, 0);

    // Draw couch
    this.renderer.drawIntroCouchAndBucket(ctx, { mode: 'title', cat: { x: cx }, fenceY: fy, catFenceY: fy, intro: { couchX: cx, couchAlpha: 1 } }, this.time);

    // Raccoon creeps up beside couch (0..0.6s), waits menacingly ~1.1s holding lids wide, then CLANGS at 1.75s!
    const sneakP = Math.min(1, this.introT / 0.6);
    const rx = (cx - 170) + sneakP * 75;
    const ry = fy - 18;
    const lidGap = this.introT < 1.72 ? 28 + Math.sin(this.time * 8) * 2 : (this.introT < 2.02 ? 2 : 20);
    ctx.save();
    this.renderer.drawDog(ctx, { x: rx, y: ry, groundY: fy, runPhase: sneakP < 1 ? this.time * 12 : 0, stunTimer: 0 }, { fenceY: fy }, this.time);
    // Two shiny metal trash-can lids!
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

    // Sleeping cat -> startled jump DOWN off the fence into the house after the CLANG at 1.75s!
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

      // Comic CLANG!! shockwave rings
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
  }
}

window.Level2Controller = Level2Controller;
