// Main game engine & physics loop for Chonk on the Fence

(function () {
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  const sound = new window.SoundEngine();
  const renderer = new window.GameRenderer();

  // UI references
  const hudEl = document.getElementById('hud');
  const lizardCountEl = document.getElementById('lizard-count');
  const birdCountEl = document.getElementById('bird-count');
  const catNameHudEl = document.getElementById('cat-name-hud');
  const chonkWeightEl = document.getElementById('chonk-weight');
  const chonkBarEl = document.getElementById('chonk-bar');
  const fartPipsEl = document.getElementById('fart-pips');
  const treatsHudEl = document.getElementById('treats-hud');
  const scoreValEl = document.getElementById('score-value');
  const bestValEl = document.getElementById('best-value');
  const comboBadgeEl = document.getElementById('combo-badge');
  const comboTextEl = document.getElementById('combo-text');
  const comboBarEl = document.getElementById('combo-bar');
  const fullscreenBtn = document.getElementById('fullscreen-btn');
  const pauseBtn = document.getElementById('pause-btn');
  const muteBtn = document.getElementById('mute-btn');
  const iconSoundOn = document.getElementById('icon-sound-on');
  const iconSoundOff = document.getElementById('icon-sound-off');

  const titleScreen = document.getElementById('title-screen');
  const pauseScreen = document.getElementById('pause-screen');
  const pauseTitleEl = document.getElementById('pause-title');
  const gameoverScreen = document.getElementById('gameover-screen');
  const victoryScreen = document.getElementById('victory-screen');
  const victoryTitleEl = document.getElementById('victory-title');
  const victoryScoreEl = document.getElementById('victory-score');
  const victoryTreatsTag = document.getElementById('victory-treats-tag');
  const victoryLizardsEl = document.getElementById('victory-lizards');
  const victoryBirdsEl = document.getElementById('victory-birds');
  const victoryWeightEl = document.getElementById('victory-weight');
  const victoryDistanceEl = document.getElementById('victory-distance');
  const victoryMenuBtn = document.getElementById('victory-menu-btn');
  const openShopVictoryBtn = document.getElementById('open-shop-victory-btn');
  const shopCountVictoryEl = document.getElementById('shop-count-victory');
  const shopScreen = document.getElementById('shop-screen');
  const skinGridEl = document.getElementById('skin-grid');
  const shopBalanceEl = document.getElementById('shop-balance');
  const shopCountTitleEl = document.getElementById('shop-count-title');
  const shopCountOverEl = document.getElementById('shop-count-over');
  const openShopTitleBtn = document.getElementById('open-shop-title-btn');
  const openShopOverBtn = document.getElementById('open-shop-over-btn');
  const closeShopBtn = document.getElementById('close-shop-btn');
  const startBtn = document.getElementById('start-btn');
  const startLevel2Btn = document.getElementById('start-level2-btn');
  const startEndlessBtn = document.getElementById('start-endless-btn');
  const startEndlessL2Btn = document.getElementById('start-endless-l2-btn');
  const victoryLevel2Btn = document.getElementById('victory-level2-btn');
  const l2PauseBtn = document.getElementById('l2-pause-btn');
  const l2RetryBtn = document.getElementById('l2-retry-btn');
  const l2BackBtn = document.getElementById('l2-back-btn');
  const resumeBtn = document.getElementById('resume-btn');
  const pauseMenuBtn = document.getElementById('pause-menu-btn');
  const restartBtn = document.getElementById('restart-btn');

  const chonkRankLabel = document.getElementById('chonk-rank-label');
  const chonkRankTitle = document.getElementById('chonk-rank-title');
  const finalScoreEl = document.getElementById('final-score');
  const newBestTag = document.getElementById('new-best-tag');
  const treatsEarnedTag = document.getElementById('treats-earned-tag');
  const summaryLizards = document.getElementById('summary-lizards');
  const summaryBirds = document.getElementById('summary-birds');
  const summaryWeight = document.getElementById('summary-weight');
  const summaryDistance = document.getElementById('summary-distance');

  const BEST_KEY = 'chonk_fence_best_v1';
  const SHOP_KEY = 'mabel_cat_shop_v1';
  const MAX_LIVES = 3;
  const GRAVITY = 2150;
  const JUMP_VEL = -820;
  const FART_BOOST_VEL = -715;
  const MAX_FOOD_FOR_FULL_CHONK = 22;
  const COMBO_DURATION = 4.2;

  function loadShopData() {
    try {
      const raw = JSON.parse(localStorage.getItem(SHOP_KEY) || '{}');
      const owned = Array.isArray(raw.owned) && raw.owned.includes('mabel') ? raw.owned : ['mabel'];
      const equipped = owned.includes(raw.equipped) ? raw.equipped : 'mabel';
      const treats = Number.isFinite(raw.treats) && raw.treats >= 0 ? Math.floor(raw.treats) : 0;
      const level2Unlocked = Boolean(raw.level2Unlocked);
      return { treats, owned, equipped, level2Unlocked };
    } catch {
      return { treats: 0, owned: ['mabel'], equipped: 'mabel', level2Unlocked: false };
    }
  }

  const shop = loadShopData();
  let shopReturnTarget = 'title';

  function saveShopData() {
    try {
      localStorage.setItem(SHOP_KEY, JSON.stringify(shop));
    } catch {}
  }

  function getEquippedSkin() {
    const skins = window.CAT_SKINS || [];
    return skins.find((s) => s.id === shop.equipped) || skins[0] || { id: 'mabel', name: 'Mabel', breed: 'Russian Blue', price: 0 };
  }

  function syncSkinLabels() {
    const skin = getEquippedSkin();
    const upper = skin.name.toUpperCase();
    state.skinId = skin.id;
    if (catNameHudEl) catNameHudEl.textContent = upper;
    if (pauseTitleEl) pauseTitleEl.textContent = `${upper}'S CAT NAP`;
    if (chonkRankLabel) chonkRankLabel.textContent = `${upper}'S CHONK RANK`;
    if (treatsHudEl) treatsHudEl.textContent = shop.treats.toLocaleString();
    if (shopBalanceEl) shopBalanceEl.textContent = shop.treats.toLocaleString();
    if (shopCountTitleEl) shopCountTitleEl.textContent = `🐟 ${shop.treats.toLocaleString()}`;
    if (shopCountOverEl) shopCountOverEl.textContent = `🐟 ${shop.treats.toLocaleString()}`;
    if (shopCountVictoryEl) shopCountVictoryEl.textContent = `🐟 ${shop.treats.toLocaleString()}`;
    if (startLevel2Btn) {
      const unlocked = Boolean(shop.level2Unlocked);
      startLevel2Btn.classList.toggle('locked', !unlocked);
      startLevel2Btn.innerHTML = unlocked
        ? '<span>LEVEL 2: CAT TREES</span>'
        : '<span>🔒 LEVEL 2 (BEAT LVL 1)</span>';
    }
    if (startEndlessL2Btn) {
      const unlocked = Boolean(shop.level2Unlocked);
      startEndlessL2Btn.classList.toggle('locked', !unlocked);
      startEndlessL2Btn.innerHTML = unlocked
        ? '<span>∞ ENDLESS LEVEL 2</span>'
        : '<span>🔒 ENDLESS LVL 2</span>';
    }
  }

  const state = {
    mode: 'title', // 'title' | 'intro' | 'playing' | 'outro' | 'paused' | 'gameover' | 'victory' | 'shop'
    gameMode: 'story', // 'story' (beat Level 1 at 50k) | 'endless' (play forever on Level 1)
    skinId: shop.equipped,
    runTreats: 0,
    intro: null,
    outro: null,
    goalCouch: null,
    camera: {
      zoom: 1.55,
      worldX: 200,
      worldY: 420,
      screenX: 400,
      screenY: 360
    },
    playTime: 0,
    width: window.innerWidth,
    height: window.innerHeight,
    fenceY: window.innerHeight * 0.74,
    catFenceY: window.innerHeight * 0.74,
    fenceSegments: [],
    lastFenceTier: 1, // 0=low, 1=std, 2=med-tall, 3=tall
    time: 0,
    scroll: 0,
    speed: 370,
    distance: 0,
    score: 0,
    bestScore: Number(localStorage.getItem(BEST_KEY) || 0),
    lizardsEaten: 0,
    birdsEaten: 0,
    hasEatenFirstPrey: false,
    combo: 0,
    bestCombo: 1,
    comboTimer: 0,
    phaseFloat: 0,
    shake: 0,
    hitstop: 0,
    gameOverAt: 0,

    cat: {
      x: 200,
      y: 0,
      vy: 0,
      onGround: true,
      jumpsLeft: 2,
      fartsLeft: 0,
      maxFarts: 0,
      animalsEaten: 0,
      animalsSinceFart: 0,
      lastFartAt: 0,
      coyoteTimer: 0,
      jumpBufferTimer: 0,
      runPhase: 0,
      scaleX: 1,
      scaleY: 1,
      foodEaten: 0,
      fatness: 0,
      displayFatness: 0,
      chompTimer: 0,
      hurtTimer: 0,
      invulnTimer: 0,
      slowTimer: 0,
      boostTimer: 0,
      lookTarget: null
    },

    dog: {
      active: false,
      offset: -190,
      x: 0,
      y: 0,
      groundY: 0,
      runPhase: 0,
      stunTimer: 0,
      stunPushRate: 56,
      fartsEndured: 0,
      barkCooldown: 0
    },

    plants: [],
    lizards: [],
    birds: [],
    hawks: [],
    litterBoxes: [],
    hazards: [],
    hawkCarry: null,
    particles: [],
    popups: [],

    nextPlantDist: 440,
    nextLizardDist: 560,
    nextBirdDist: 520,
    nextHawkDist: 12000,
    nextLitterDist: 8500,
    nextHazardDist: 700,
    movingHazardsAnnounced: false,
    reached100k: false
  };

  bestValEl.textContent = state.bestScore.toLocaleString();
  syncSkinLabels();

  // Start cozy lobby music immediately on page load (and auto-resume on first gesture if browser suspends autoplay)
  sound.startLobbyMusic();
  sound.onFirstUnlock = () => {
    if (state.mode === 'title' || state.mode === 'shop') {
      sound.startLobbyMusic();
    }
  };

  function getTierOffset(tier) {
    // 3 clean, natural fence heights (never double-height!): low, standard, raised
    const offsets = [34, 0, -36];
    return offsets[Math.max(0, Math.min(offsets.length - 1, tier))];
  }

  function initFenceSegments() {
    state.fenceSegments = [];
    state.lastFenceTier = 1;
    // Start with a wide flat opening fence snapped to plank width (54px) for clean dividers
    const plankW = 54;
    const rawW = Math.max(state.width * 1.25, 1180) + 420;
    const snappedW = Math.ceil(rawW / plankW) * plankW;
    state.fenceSegments.push({
      x: -420,
      w: snappedW,
      tier: 1,
      seed: 1,
      y: state.fenceY + getTierOffset(1)
    });
    ensureFenceCoverage();
  }

  function ensureFenceCoverage() {
    const plankW = 54;
    while (state.fenceSegments.length > 0 && state.fenceSegments[0].x + state.fenceSegments[0].w < -460) {
      state.fenceSegments.shift();
    }
    let rightEdge = state.fenceSegments.length > 0
      ? state.fenceSegments[state.fenceSegments.length - 1].x + state.fenceSegments[state.fenceSegments.length - 1].w
      : -420;

    while (rightEdge < state.width + 600) {
      let nextTier = state.lastFenceTier;
      if (state.mode === 'playing') {
        // Always step by strictly 1 tier up or 1 tier down — never double-height jumps or drops!
        const options = [];
        for (let t = 0; t <= 2; t++) {
          if (Math.abs(t - state.lastFenceTier) === 1) options.push(t);
        }
        nextTier = options[Math.floor(Math.random() * options.length)];
      } else {
        nextTier = 1;
      }

      // Snap segment width to exact multiple of plankW (54px) so dividers fit cleanly!
      const planks = 13 + Math.floor(Math.random() * 10); // 702px to 1188px
      const segW = planks * plankW;
      state.fenceSegments.push({
        x: rightEdge,
        w: segW,
        tier: nextTier,
        seed: Math.random() * 100,
        y: state.fenceY + getTierOffset(nextTier)
      });
      state.lastFenceTier = nextTier;
      rightEdge += segW;
    }
  }

  function getFenceYAt(x) {
    for (const seg of state.fenceSegments) {
      if (x >= seg.x && x < seg.x + seg.w) {
        return seg.y;
      }
    }
    return state.fenceY;
  }

  function isNearFenceSeam(x, margin = 52) {
    for (const seg of state.fenceSegments) {
      if (Math.abs(x - seg.x) < margin) return true;
      if (Math.abs(x - (seg.x + seg.w)) < margin) return true;
    }
    return false;
  }

  function getMaxFarts(foodEaten) {
    if (foodEaten >= 7) return 2;
    if (foodEaten >= 3) return 1;
    return 0;
  }

  function getCatStartX() {
    // Position couch & cat slightly left of center so the close-up & transition into center is one clean motion!
    return Math.round(state.width * (state.width < 560 ? 0.34 : 0.36));
  }

  function getCatCenterX() {
    return Math.round(state.width * (state.width < 560 ? 0.42 : 0.46));
  }

  function getTitleScreenX() {
    return state.width < 760 ? state.width * 0.24 : state.width * 0.16;
  }

  function setCameraImmediate(zoom, worldX, worldY, screenX = state.width * 0.5) {
    state.camera.zoom = zoom;
    state.camera.worldX = worldX;
    state.camera.worldY = worldY;
    state.camera.screenX = screenX;
    state.camera.screenY = state.height * 0.64;
  }

  function lerpCamera(targetZoom, targetWorldX, targetWorldY, rate, dt, targetScreenX = state.width * 0.5) {
    const k = 1 - Math.exp(-rate * dt);
    state.camera.zoom += (targetZoom - state.camera.zoom) * k;
    state.camera.worldX += (targetWorldX - state.camera.worldX) * k;
    state.camera.worldY += (targetWorldY - state.camera.worldY) * k;
    state.camera.screenX += (targetScreenX - state.camera.screenX) * k;
    state.camera.screenY = state.height * 0.64;
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const oldFenceY = state.fenceY;
    state.width = window.innerWidth;
    state.height = window.innerHeight;
    state.fenceY = Math.round(state.height * 0.74);
    const deltaY = oldFenceY ? (state.fenceY - oldFenceY) : 0;
    canvas.width = Math.floor(state.width * dpr);
    canvas.height = Math.floor(state.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Re-sync fence segment heights after resize
    for (const seg of state.fenceSegments) {
      seg.y = state.fenceY + getTierOffset(seg.tier);
    }

    // Re-sync ALL active obstacles, animals, litter boxes, hazards, raccoon & camera to the new fence height!
    for (const p of state.plants) {
      p.baseY = getFenceYAt(p.x);
    }
    for (const lb of state.litterBoxes) {
      lb.baseY = getFenceYAt(lb.x);
    }
    for (const l of state.lizards) {
      l.y = getFenceYAt(l.x);
    }
    if (deltaY !== 0) {
      for (const b of state.birds) {
        b.y += deltaY;
        if (b.baseY != null) b.baseY += deltaY;
      }
      for (const hz of state.hazards) {
        if (hz.kind === 'tumbleweed') {
          hz.baseY = getFenceYAt(hz.x);
          hz.y = hz.baseY;
        } else {
          hz.y += deltaY;
          if (hz.baseY != null) hz.baseY += deltaY;
        }
      }
      for (const h of state.hawks) {
        h.y += deltaY;
        if (h.baseY != null) h.baseY += deltaY;
      }
      state.camera.worldY += deltaY;
    }
    state.camera.screenY = state.height * 0.64;
    if (state.goalCouch) {
      state.goalCouch.baseY = getFenceYAt(state.goalCouch.x);
    }

    if (state.mode !== 'playing') {
      state.cat.x = getCatStartX();
    } else if (state.playTime > 1.2) {
      state.cat.x = getCatCenterX();
    }
    state.catFenceY = getFenceYAt(state.cat.x);
    state.dog.y = getFenceYAt(state.dog.x);
    if (state.mode === 'title' || (state.mode === 'shop' && state.intro && state.intro.onTitleCouch)) {
      state.intro = {
        t: 0,
        splashed: false,
        readyToRun: false,
        queuedStart: false,
        onTitleCouch: true,
        couchX: state.cat.x,
        couchAlpha: 1
      };
      setCameraImmediate(1.55, state.cat.x, state.catFenceY - 68, getTitleScreenX());
    }
    if (state.cat.onGround || state.mode === 'title') {
      state.cat.y = state.catFenceY;
    } else if (deltaY !== 0) {
      state.cat.y += deltaY;
    }
  }

  window.addEventListener('resize', resize);
  initFenceSegments();
  resize();

  function getCatWeightLbs() {
    return Math.max(10, Math.round(10 + state.cat.foodEaten * 2.2));
  }

  function updateHUD() {
    scoreValEl.textContent = Math.floor(state.score).toLocaleString();
    bestValEl.textContent = Math.max(state.bestScore, Math.floor(state.score)).toLocaleString();
    lizardCountEl.textContent = state.lizardsEaten;
    birdCountEl.textContent = state.birdsEaten;

    chonkWeightEl.textContent = `${getCatWeightLbs()} lbs`;
    const pct = Math.max(0, Math.min(100, Math.round(state.cat.fatness * 100)));
    chonkBarEl.style.width = `${pct}%`;
    if (treatsHudEl) treatsHudEl.textContent = shop.treats.toLocaleString();

    // Render 2 permanent fart charge slots (always visible: empty grey when spent, glowing green when charged!)
    const farts = Math.max(0, Math.min(2, state.cat.fartsLeft));
    const key = `2:${farts}`;
    if (fartPipsEl.dataset.key !== key) {
      fartPipsEl.dataset.key = key;
      fartPipsEl.innerHTML = '';
      for (let i = 0; i < 2; i++) {
        const pip = document.createElement('span');
        pip.className = `fart-pip${i >= farts ? ' spent' : ''}`;
        fartPipsEl.appendChild(pip);
      }
    }

    if (state.combo >= 2 && state.comboTimer > 0) {
      comboBadgeEl.classList.remove('hidden');
      comboTextEl.textContent = `x${state.combo} COMBO`;
      comboBarEl.style.transform = `scaleX(${Math.max(0, state.comboTimer / COMBO_DURATION)})`;
    } else {
      comboBadgeEl.classList.add('hidden');
    }
  }

  function spawnParticles({ x, y, count = 10, colors = ['#fff'], shape = 'circle', speedMin = 60, speedMax = 240, sizeMin = 3, sizeMax = 7, gravity = 520, lifeMin = 0.35, lifeMax = 0.75 }) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd = speedMin + Math.random() * (speedMax - speedMin);
      const maxLife = lifeMin + Math.random() * (lifeMax - lifeMin);
      state.particles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 60,
        size: sizeMin + Math.random() * (sizeMax - sizeMin),
        color: colors[i % colors.length],
        shape,
        gravity,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 8,
        life: maxLife,
        maxLife
      });
    }
  }

  let lastRaccoonFartIdx = -1;
  const RACCOON_FART_LINES = [
    'COUGH! EWW!',
    'BLEGH!! STINKY!!',
    'ACK!! MY EYES!!',
    'WHOA!! TOXIC!!',
    'PU!! GROSS!!',
    'GAG!! WHAT DID SHE EAT?!',
    'NOT AGAIN!! *COUGH*',
    'YUCK!! TOO SMELLY!!'
  ];

  function addPopup(x, y, text, color = '#fff', size = 22) {
    // Prevent ANY floating text from overlapping another active popup!
    const estHalfW = (txt, sz) => Math.max(68, String(txt || '').length * (sz || 22) * 0.34);
    const myHalfW = estHalfW(text, size);
    let finalY = y;
    for (let pass = 0; pass < 10; pass++) {
      let collided = false;
      for (const p of state.popups) {
        const pHalfW = estHalfW(p.text, p.size);
        const minGapY = Math.max(28, ((size || 22) + (p.size || 22)) * 0.68);
        if (Math.abs(p.x - x) < (myHalfW + pHalfW) && Math.abs(p.y - finalY) < minGapY) {
          finalY = p.y - minGapY;
          collided = true;
        }
      }
      if (!collided) break;
    }
    state.popups.push({
      x,
      y: finalY,
      vy: -62,
      text,
      color,
      size,
      life: 1.0,
      maxLife: 1.0
    });
  }

  function triggerJump() {
    sound.unlock();
    if (state.mode === 'title') {
      return;
    }
    if (state.mode === 'intro') {
      if (state.intro) {
        if (state.intro.readyToRun) {
          finishIntro();
        } else if (state.intro.splashed) {
          // Buffer Space if pressed right as the cat is landing from the splash!
          state.intro.queuedStart = true;
        }
      }
      return;
    }
    if (state.mode !== 'playing') return;
    // Cannot jump or fart while soaring with the rare hawk!
    if (state.hawkCarry) return;

    const cat = state.cat;
    // The fatter the cat gets, the lower it jumps! (Single jump only, excluding fart boosts)
    const jumpPower = JUMP_VEL * (1 - cat.fatness * 0.22);

    // Allow single jump on ground or within coyote time
    if (cat.onGround || cat.coyoteTimer > 0) {
      sound.jump();
      cat.vy = jumpPower;
      cat.onGround = false;
      cat.coyoteTimer = 0;
      cat.jumpBufferTimer = 0;
      cat.jumpsLeft = 0;
      cat.scaleX = 0.82;
      cat.scaleY = 1.24;
      spawnParticles({
        x: cat.x,
        y: state.catFenceY,
        count: 8 + Math.round(cat.fatness * 6),
        colors: ['#e5c39c', '#fff4e0', '#b88256'],
        speedMin: 40,
        speedMax: 140,
        sizeMin: 3,
        sizeMax: 6,
        gravity: 340,
        lifeMin: 0.25,
        lifeMax: 0.5
      });
    } else if (cat.fartsLeft > 0) {
      // Anti-bounce guard so one tap/keypress can NEVER fire 2 farts at once
      const nowMs = performance.now();
      if (nowMs - cat.lastFartAt < 120) return;
      cat.lastFartAt = nowMs;

      // FART BOOST EXTRA JUMP! Uses strictly 1 fart charge, usable immediately anytime!
      cat.vy = FART_BOOST_VEL;
      cat.fartsLeft = Math.max(0, cat.fartsLeft - 1);
      cat.jumpBufferTimer = 0;
      cat.scaleX = 0.74;
      cat.scaleY = 1.3;
      state.shake = Math.max(state.shake, 4.5);

      const prevWeight = getCatWeightLbs();
      const prevFatness = cat.fatness;
      cat.foodEaten = Math.max(0, cat.foodEaten - (5 / 2.2));
      cat.fatness = Math.min(1, cat.foodEaten / MAX_FOOD_FOR_FULL_CHONK);
      const lostLbs = Math.max(0, prevWeight - getCatWeightLbs());

      sound.fart(prevFatness);

      const buttX = cat.x - (32 + cat.displayFatness * 22);
      const buttY = cat.y - (20 + cat.displayFatness * 10);
      for (let i = 0; i < 12; i++) {
        state.particles.push({
          x: buttX + (Math.random() - 0.5) * 10,
          y: buttY + (Math.random() - 0.5) * 10,
          vx: -(120 + Math.random() * 190),
          vy: 40 + (Math.random() - 0.5) * 110,
          size: 7 + Math.random() * 9,
          color: i % 3 === 0 ? '#d8ff85' : (i % 3 === 1 ? '#8be866' : '#57c85c'),
          shape: 'cloud',
          gravity: -40,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 4,
          life: 0.55 + Math.random() * 0.35,
          maxLife: 0.9
        });
      }
      const fartWords = ['PFFFT!', 'TOOT BOOST!', 'BRAAAP!'];
      const word = fartWords[Math.floor(Math.random() * fartWords.length)];
      const fartText = lostLbs > 0 ? `${word} -${lostLbs} lbs` : word;
      addPopup(buttX - 10, buttY - 18, fartText, '#c4ff70', 22);

      // Farting blasts the chasing dog in the face — slowly less effective as the dog gets used to it!
      if (state.dog && state.dog.active) {
        state.dog.fartsEndured += 1;
        const eff = Math.max(0.38, 1 - (state.dog.fartsEndured - 1) * 0.08);
        state.dog.stunTimer = 2.6 * eff;
        state.dog.stunPushRate = 56 * eff;
        setTimeout(() => sound.dogCough(), 120);
        let pick = Math.floor(Math.random() * RACCOON_FART_LINES.length);
        if (pick === lastRaccoonFartIdx) pick = (pick + 1) % RACCOON_FART_LINES.length;
        lastRaccoonFartIdx = pick;
        addPopup(Math.max(70, state.dog.x + 15), state.dog.y - 76, RACCOON_FART_LINES[pick], '#b8ff70', 22);
      }
    } else {
      // Buffer jump slightly before landing
      cat.jumpBufferTimer = 0.13;
    }
  }

  function releaseJump() {
    if (state.mode !== 'playing') return;
    // Cannot jump or fart while soaring with the rare hawk!
    if (state.hawkCarry) return;
    if (state.cat.vy < -320) {
      state.cat.vy *= 0.62;
    }
  }

  function triggerFastDrop() {
    if (state.mode !== 'playing') return;
    // Cannot jump or fart while soaring with the rare hawk!
    if (state.hawkCarry) return;
    const cat = state.cat;
    if (!cat.onGround && cat.vy < 760) {
      cat.vy = 880;
      cat.scaleX = 0.84;
      cat.scaleY = 1.22;
      sound.fastDrop();
    }
  }

  function resetRun() {
    state.speed = 385;
    state.distance = 0;
    state.score = 0;
    state.lizardsEaten = 0;
    state.birdsEaten = 0;
    state.hasEatenFirstPrey = false;
    state.combo = 0;
    state.bestCombo = 1;
    state.comboTimer = 0;
    state.phaseFloat = window.getDayPhase ? window.getDayPhase() : 0;
    state.shake = 0;
    state.hitstop = 0;

    state.plants = [];
    state.lizards = [];
    state.birds = [];
    state.hawks = [];
    state.litterBoxes = [];
    state.hazards = [];
    state.hawkCarry = null;
    state.particles = [];
    state.popups = [];
    state.runTreats = 0;

    state.nextPlantDist = 680;
    state.nextLizardDist = 580;
    state.nextBirdDist = 520;
    state.nextHawkDist = 11000 + Math.random() * 9000;
    state.nextLitterDist = 7500 + Math.random() * 5500;
    state.nextHazardDist = 920;
    state.movingHazardsAnnounced = false;
    state.reached100k = false;
    state.outro = null;
    state.goalCouch = null;

    initFenceSegments();
    state.playTime = 0;
    state.cat.x = getCatStartX();
    state.catFenceY = getFenceYAt(state.cat.x);

    const cat = state.cat;
    cat.y = state.catFenceY;
    cat.vy = 0;
    cat.onGround = true;
    cat.jumpsLeft = 1;
    cat.fartsLeft = 0;
    cat.maxFarts = 0;
    cat.animalsEaten = 0;
    cat.animalsSinceFart = 0;
    cat.lastFartAt = 0;
    cat.coyoteTimer = 0;
    cat.jumpBufferTimer = 0;
    cat.scaleX = 1;
    cat.scaleY = 1;
    cat.foodEaten = 0;
    cat.fatness = 0;
    cat.displayFatness = 0;
    cat.chompTimer = 0;
    cat.hurtTimer = 0;
    cat.invulnTimer = 0;
    cat.slowTimer = 0;
    cat.boostTimer = 0;
    cat.lookTarget = null;

    state.dog.active = false;
    state.dog.offset = -190;
    state.dog.stunTimer = 0;
    state.dog.stunPushRate = 56;
    state.dog.fartsEndured = 0;
    state.dog.barkCooldown = 0;
    state.dog.x = cat.x + state.dog.offset;
    state.dog.y = state.catFenceY;
    state.dog.groundY = state.catFenceY;

    updateHUD();
  }

  function startGame(selectedMode = 'story') {
    if (document.activeElement && document.activeElement.blur) {
      document.activeElement.blur();
    }
    state.gameMode = selectedMode === 'endless' ? 'endless' : 'story';
    sound.unlock();
    sound.stopMusic();
    resetRun();
    state.mode = 'intro';
    state.intro = {
      t: 0,
      splashed: false,
      readyToRun: false,
      queuedStart: false,
      couchX: state.cat.x,
      couchAlpha: 1
    };
    state.cat.y = state.catFenceY - 40;
    state.cat.onGround = false;
    titleScreen.classList.add('hidden');
    pauseScreen.classList.add('hidden');
    gameoverScreen.classList.add('hidden');
    if (victoryScreen) victoryScreen.classList.add('hidden');
    shopScreen.classList.add('hidden');
    hudEl.classList.remove('hidden');
  }

  function finishIntro() {
    if (state.mode !== 'intro') return;
    if (document.activeElement && document.activeElement.blur) {
      document.activeElement.blur();
    }
    state.mode = 'playing';
    state.cat.y = state.catFenceY;
    state.cat.vy = 0;
    state.cat.onGround = true;
    state.cat.jumpsLeft = 1;
    state.cat.hurtTimer = 0;
    state.cat.slowTimer = 0;
    state.dog.active = true;
    state.dog.offset = -195;
    state.dog.stunTimer = 0;
    state.dog.x = state.cat.x + state.dog.offset;
    state.dog.y = getFenceYAt(state.dog.x);
    state.dog.groundY = state.dog.y;
    sound.dogBark(true);
    sound.startMusic();
  }

  const level2 = window.Level2Controller
    ? new window.Level2Controller(sound, renderer, {
        getSkinId: () => state.skinId,
        onVictory: (tokens) => {
          shop.treats += tokens;
          saveShopData();
          syncSkinLabels();
        },
        onReturnMenu: () => returnToTitle()
      })
    : null;

  function startLevel2(playIntro = true, endless = false) {
    if (!level2) return;
    if (document.activeElement && document.activeElement.blur) {
      document.activeElement.blur();
    }
    sound.unlock();
    state.mode = 'level2';
    titleScreen.classList.add('hidden');
    pauseScreen.classList.add('hidden');
    gameoverScreen.classList.add('hidden');
    if (victoryScreen) victoryScreen.classList.add('hidden');
    shopScreen.classList.add('hidden');
    hudEl.classList.add('hidden');
    level2.start(playIntro, endless);
  }

  function returnToTitle() {
    if (document.activeElement && document.activeElement.blur) {
      document.activeElement.blur();
    }
    if (level2 && level2.active) {
      level2.stop();
    }
    resetRun();
    state.mode = 'title';
    sound.startLobbyMusic();
    state.intro = {
      t: 0,
      splashed: false,
      readyToRun: false,
      queuedStart: false,
      onTitleCouch: true,
      couchX: state.cat.x,
      couchAlpha: 1
    };
    hudEl.classList.add('hidden');
    pauseScreen.classList.add('hidden');
    gameoverScreen.classList.add('hidden');
    if (victoryScreen) victoryScreen.classList.add('hidden');
    shopScreen.classList.add('hidden');
    titleScreen.classList.remove('hidden');
    syncSkinLabels();
  }

  function renderShopGrid() {
    skinGridEl.innerHTML = '';
    const skins = window.CAT_SKINS || [];
    for (const skin of skins) {
      const owned = shop.owned.includes(skin.id);
      const equipped = shop.equipped === skin.id;
      const canAfford = shop.treats >= skin.price;

      const card = document.createElement('button');
      card.type = 'button';
      card.className = `skin-item${equipped ? ' equipped' : ''}`;

      const prevCanvas = document.createElement('canvas');
      prevCanvas.className = 'skin-preview';
      prevCanvas.width = 160;
      prevCanvas.height = 120;
      renderer.drawCatPreview(prevCanvas, skin.id);

      const nameEl = document.createElement('div');
      nameEl.className = 'skin-name';
      nameEl.textContent = skin.name;

      const breedEl = document.createElement('div');
      breedEl.className = 'skin-breed';
      breedEl.textContent = skin.breed;

      const actionEl = document.createElement('div');
      if (equipped) {
        actionEl.className = 'skin-action equipped';
        actionEl.textContent = 'EQUIPPED';
      } else if (owned) {
        actionEl.className = 'skin-action owned';
        actionEl.textContent = 'SELECT';
      } else if (canAfford) {
        actionEl.className = 'skin-action buy';
        actionEl.textContent = `BUY 🐟 ${skin.price}`;
      } else {
        actionEl.className = 'skin-action locked';
        actionEl.textContent = `🐟 ${skin.price}`;
      }

      card.appendChild(prevCanvas);
      card.appendChild(nameEl);
      card.appendChild(breedEl);
      card.appendChild(actionEl);

      card.addEventListener('click', () => {
        sound.unlock();
        if (equipped) {
          sound.equipSkin();
          return;
        }
        if (owned) {
          shop.equipped = skin.id;
          saveShopData();
          syncSkinLabels();
          sound.equipSkin();
          renderShopGrid();
          return;
        }
        if (shop.treats >= skin.price) {
          shop.treats -= skin.price;
          shop.owned.push(skin.id);
          shop.equipped = skin.id;
          saveShopData();
          syncSkinLabels();
          sound.buySkin();
          renderShopGrid();
        } else {
          sound.cantAfford();
          card.classList.remove('shake-no');
          void card.offsetWidth;
          card.classList.add('shake-no');
        }
      });

      skinGridEl.appendChild(card);
    }
  }

  function openShop(fromMode) {
    sound.unlock();
    shopReturnTarget = fromMode;
    state.mode = 'shop';
    if (fromMode === 'title') {
      state.intro = {
        t: 0,
        splashed: false,
        readyToRun: false,
        queuedStart: false,
        onTitleCouch: true,
        couchX: state.cat.x,
        couchAlpha: 1
      };
    }
    titleScreen.classList.add('hidden');
    gameoverScreen.classList.add('hidden');
    if (victoryScreen) victoryScreen.classList.add('hidden');
    shopScreen.classList.remove('hidden');
    syncSkinLabels();
    renderShopGrid();
  }

  function closeShop() {
    shopScreen.classList.add('hidden');
    if (shopReturnTarget === 'gameover') {
      state.mode = 'gameover';
      gameoverScreen.classList.remove('hidden');
    } else if (shopReturnTarget === 'victory' && victoryScreen) {
      state.mode = 'victory';
      victoryScreen.classList.remove('hidden');
    } else {
      state.mode = 'title';
      titleScreen.classList.remove('hidden');
    }
    syncSkinLabels();
  }

  function togglePause() {
    if (state.mode === 'level2' && level2 && level2.phase === 'play') {
      const nextPaused = !level2.paused;
      level2.setPaused(nextPaused);
      pauseScreen.classList.toggle('hidden', !nextPaused);
      return;
    }
    if (state.mode === 'playing') {
      state.mode = 'paused';
      sound.setMusicPaused(true);
      pauseScreen.classList.remove('hidden');
    } else if (state.mode === 'paused') {
      state.mode = 'playing';
      sound.setMusicPaused(false);
      pauseScreen.classList.add('hidden');
    }
  }

  function getChonkRank(score) {
    if (score >= 12000) return 'MYTHIC MEGA-CHONK';
    if (score >= 7000) return 'ABSOLUTE UNIT';
    if (score >= 4000) return 'SUPREME FENCE KING';
    if (score >= 2000) return 'HEFTY HUNTER';
    if (score >= 900) return 'PLUMP PROWLER';
    return 'CHUBBY KITTEN';
  }

  function triggerGameOver(customTitle = null) {
    state.mode = 'gameover';
    state.gameOverAt = performance.now();
    sound.setMusicPaused(true);
    sound.gameOver();
    hudEl.classList.add('hidden');
    gameoverScreen.classList.remove('hidden');

    const final = Math.floor(state.score);
    let isNewBest = false;
    if (final > state.bestScore) {
      state.bestScore = final;
      localStorage.setItem(BEST_KEY, String(final));
      isNewBest = true;
    }

    // Award Fish Tokens ONLY after dying: 1 Fish Token per 1,000 score (e.g. 5000 -> 5)
    const earnedTokens = Math.floor(final / 1000);
    state.runTreats = earnedTokens;
    if (earnedTokens > 0) {
      shop.treats += earnedTokens;
      setTimeout(() => sound.collectTreat(), 260);
    }
    saveShopData();
    syncSkinLabels();

    chonkRankTitle.textContent = customTitle || getChonkRank(final);
    finalScoreEl.textContent = final.toLocaleString();
    newBestTag.classList.toggle('hidden', !isNewBest);
    if (treatsEarnedTag) {
      treatsEarnedTag.textContent = `+${earnedTokens} 🐟 Fish Token${earnedTokens === 1 ? '' : 's'} Earned`;
    }
    summaryLizards.textContent = state.lizardsEaten;
    summaryBirds.textContent = state.birdsEaten;
    summaryWeight.textContent = `${getCatWeightLbs()} lbs`;
    summaryDistance.textContent = `${Math.floor(state.distance / 18)}m`;
  }

  function spawnGoalCouchInDistance() {
    state.reached100k = true;
    const plankW = 54;
    const fy = state.fenceY;
    // Trim off-screen future fence segments and build the exact 3-height flat-center landing zone
    // so the couch sits dead-center on a 432px flat fence (never hanging off a ledge!) and matches Level 2's intro!
    let anchorX = state.width + 120;
    const kept = [];
    for (const seg of state.fenceSegments) {
      if (seg.x < state.width + 120) {
        if (seg.x + seg.w > state.width + 120) {
          seg.w = Math.max(plankW, Math.ceil((state.width + 120 - seg.x) / plankW) * plankW);
        }
        kept.push(seg);
        anchorX = seg.x + seg.w;
      }
    }
    state.fenceSegments = kept;
    const leftW = 6 * plankW;
    const midStart = anchorX + leftW;
    const midW = 8 * plankW; // 432px wide flat section under couch & raccoon
    const rightW = 16 * plankW;
    state.fenceSegments.push(
      { x: anchorX, w: leftW, tier: 2, seed: 1, y: fy - 36 },
      { x: midStart, w: midW, tier: 1, seed: 2, y: fy },
      { x: midStart + midW, w: rightW, tier: 0, seed: 3, y: fy + 34 }
    );
    state.lastFenceTier = 0;

    const spawnX = midStart + midW * 0.5;
    state.goalCouch = {
      x: spawnX,
      baseY: fy,
      midStart
    };
    addPopup(state.cat.x + 20, state.cat.y - 106, '50,000! COUCH AHEAD!', '#ffe066', 25);
  }

  function start100kCouchOutro(couchX) {
    state.mode = 'outro';
    state.goalCouch = null;
    state.hawkCarry = null;
    state.hazards = [];
    state.hawks = [];
    const fy = getFenceYAt(couchX);
    state.catFenceY = fy;
    state.dog.active = false;
    sound.victory();

    // Keep the EXACT live fences, plants, lizards, birds & scroll position from the moment Mabel reached the couch,
    // and snapshot them so Level 2's intro animation renders the EXACT same scene!
    const snapSegs = state.fenceSegments.map((s) => ({
      dx: s.x - couchX,
      w: s.w,
      dy: s.y - fy,
      seed: s.seed
    }));
    const snapPlants = state.plants
      .filter((p) => p.x > couchX - 900 && p.x < couchX + 900)
      .map((p) => ({
        dx: p.x - couchX,
        w: p.w,
        h: p.h,
        kind: p.kind,
        phase: p.phase,
        dy: (p.baseY != null ? p.baseY : getFenceYAt(p.x)) - fy
      }));
    const snapLizards = state.lizards
      .filter((l) => l.x > couchX - 900 && l.x < couchX + 900)
      .map((l) => ({
        dx: l.x - couchX,
        dy: (l.y != null ? l.y : getFenceYAt(l.x)) - fy,
        facing: l.facing || 1,
        phase: l.phase || 0
      }));
    const snapBirds = state.birds
      .filter((b) => b.x > couchX - 900 && b.x < couchX + 900)
      .map((b) => ({
        dx: b.x - couchX,
        dy: b.y - fy,
        flapSpeed: b.flapSpeed || 16,
        phase: b.phase || 0,
        species: b.species || 'bluebird',
        isGolden: Boolean(b.isGolden)
      }));

    window.__l1EndingSnapshot = {
      scroll: state.scroll,
      segs: snapSegs,
      plants: snapPlants,
      lizards: snapLizards,
      birds: snapBirds
    };

    state.outro = {
      t: 0,
      startCatX: state.cat.x,
      startCatY: state.cat.y,
      couchX,
      startRacX: Math.min(state.dog.x, couchX - 240),
      racX: Math.min(state.dog.x, couchX - 240),
      targetRacX: couchX - 115,
      spoke: false
    };
  }

  function triggerLevelComplete() {
    state.mode = 'victory';
    state.shake = 0;
    state.gameOverAt = performance.now();
    sound.setMusicPaused(true);
    sound.victory();
    hudEl.classList.add('hidden');
    if (victoryScreen) victoryScreen.classList.remove('hidden');

    const final = state.gameMode === 'story' ? Math.min(50000, Math.floor(state.score)) : Math.floor(state.score);
    if (final > state.bestScore) {
      state.bestScore = final;
      localStorage.setItem(BEST_KEY, String(final));
    }

    const earnedTokens = Math.floor(final / 1000);
    state.runTreats = earnedTokens;
    if (earnedTokens > 0) {
      shop.treats += earnedTokens;
    }
    shop.level2Unlocked = true;
    saveShopData();
    syncSkinLabels();

    const skin = getEquippedSkin();
    if (victoryTitleEl) victoryTitleEl.textContent = `${skin.name.toUpperCase()} BEAT LEVEL 1!`;
    if (victoryScoreEl) victoryScoreEl.textContent = final.toLocaleString();
    if (victoryTreatsTag) {
      victoryTreatsTag.textContent = `+${earnedTokens} 🐟 Fish Token${earnedTokens === 1 ? '' : 's'} Earned`;
    }
    if (victoryLizardsEl) victoryLizardsEl.textContent = state.lizardsEaten;
    if (victoryBirdsEl) victoryBirdsEl.textContent = state.birdsEaten;
    if (victoryWeightEl) victoryWeightEl.textContent = `${getCatWeightLbs()} lbs`;
    if (victoryDistanceEl) victoryDistanceEl.textContent = `${Math.floor(state.distance / 18)}m`;

    spawnParticles({
      x: state.cat.x,
      y: state.cat.y - 40,
      count: 42,
      colors: ['#ffe066', '#6ef7b7', '#5cc8ff', '#ff6b8b', '#ffffff'],
      shape: 'star',
      speedMin: 120,
      speedMax: 380,
      sizeMin: 5,
      sizeMax: 10,
      gravity: 260,
      lifeMin: 0.9,
      lifeMax: 1.6
    });
  }

  // Spawners
  function spawnPlant() {
    const kinds = ['cactus', 'rose', 'agave', 'chomper'];
    const kind = kinds[Math.floor(Math.random() * kinds.length)];
    let w = 48;
    let h = 64;
    if (kind === 'cactus') {
      w = 46;
      h = 60 + Math.random() * 14;
    } else if (kind === 'rose') {
      w = 56;
      h = 52 + Math.random() * 14;
    } else if (kind === 'agave') {
      w = 54;
      h = 50 + Math.random() * 12;
    } else {
      w = 44;
      h = 64 + Math.random() * 12;
    }

    const x = state.width + 80;
    // Keep well away from any visible couch, fence height changes, and litter boxes!
    if (state.intro && state.intro.couchAlpha > 0 && Math.abs((x + w * 0.5) - state.intro.couchX) < 360) return;
    if (isNearFenceSeam(x + w * 0.5, 225)) return;
    for (const box of state.litterBoxes) {
      if (Math.abs(box.x - (x + w * 0.5)) < 260) return;
    }
    const localFenceY = getFenceYAt(x + w * 0.5);

    state.plants.push({
      x,
      w,
      h,
      baseY: localFenceY,
      kind,
      phase: Math.random() * Math.PI * 2,
      hit: false
    });

    // Occasionally place a tempting bird right above a plant
    if (Math.random() < 0.24) {
      spawnBird(x + w * 0.5 + 30, localFenceY - h - 78 - Math.random() * 34);
    }
  }

  function spawnLizard() {
    const x = state.width + 70;
    if (isNearFenceSeam(x, 45)) return;
    // Don't spawn lizard right on top of a plant
    for (const p of state.plants) {
      if (Math.abs(p.x + p.w * 0.5 - x) < 95) return;
    }
    state.lizards.push({
      x,
      y: getFenceYAt(x),
      climbing: false,
      climbDir: 0,
      speedOffset: -(28 + Math.random() * 44), // always scurry forward (away from the cat!)
      facing: 1, // head always facing right, away from the cat
      phase: Math.random() * Math.PI * 2
    });
  }

  function spawnLitterBox() {
    const x = state.width + 90;
    if (isNearFenceSeam(x, 180)) return false;
    for (const p of state.plants) {
      if (Math.abs(p.x + p.w * 0.5 - x) < 260) return false;
    }
    const baseY = getFenceYAt(x);
    state.litterBoxes.push({
      x,
      baseY,
      phase: Math.random() * Math.PI * 2,
      used: false
    });
    return true;
  }

  function spawnMovingHazard() {
    const spawnX = state.width + 90;
    if (state.intro && state.intro.couchAlpha > 0 && Math.abs(spawnX - state.intro.couchX) < 380) return;
    const localFenceY = getFenceYAt(spawnX);
    const kind = Math.random() < 0.55 ? 'tumbleweed' : 'wasp';
    if (kind === 'tumbleweed') {
      state.hazards.push({
        kind,
        x: spawnX,
        y: localFenceY - 18,
        speedExtra: 155 + Math.random() * 55,
        rot: 0,
        phase: Math.random() * Math.PI * 2,
        hit: false
      });
    } else {
      const baseY = Math.max(95, localFenceY - (58 + Math.random() * 88));
      state.hazards.push({
        kind,
        x: spawnX,
        y: baseY,
        baseY,
        speedExtra: 125 + Math.random() * 65,
        phase: Math.random() * Math.PI * 2,
        hit: false
      });
    }
  }

  function spawnHawk() {
    const spawnX = state.width + 110;
    const localFenceY = getFenceYAt(spawnX);
    const baseY = Math.max(105, localFenceY - (125 + Math.random() * 55));
    state.hawks.push({
      x: spawnX,
      y: baseY,
      baseY,
      phase: Math.random() * Math.PI * 2,
      speedExtra: 95,
      carrying: false,
      leaving: false
    });
    sound.hawkScreech();
    addPopup(state.width - 110, Math.max(95, baseY - 26), 'RARE HAWK!', '#ffe066', 23);
  }

  function spawnBird(forcedX, forcedY) {
    const isGolden = Math.random() < 0.055;
    const speciesList = ['bluebird', 'cardinal', 'finch'];
    const species = isGolden ? 'golden' : speciesList[Math.floor(Math.random() * speciesList.length)];
    const spawnX = forcedX != null ? forcedX : state.width + 80;
    const localFenceY = getFenceYAt(spawnX);
    const baseY = forcedY != null
      ? Math.max(80, Math.min(localFenceY - 82, forcedY))
      : Math.max(80, localFenceY - (95 + Math.random() * 165));

    state.birds.push({
      x: spawnX,
      y: baseY,
      baseY,
      amp: 14 + Math.random() * 20,
      freq: 2.6 + Math.random() * 2.2,
      speedExtra: 55 + Math.random() * 95 + (isGolden ? 45 : 0),
      flapSpeed: isGolden ? 24 : 15 + Math.random() * 5,
      phase: Math.random() * Math.PI * 2,
      species,
      isGolden
    });
  }

  function registerPreyEaten({ x, y, basePoints, isBird, isGolden }) {
    state.combo += 1;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    state.comboTimer = COMBO_DURATION;

    const mult = Math.min(8, 1 + Math.floor((state.combo - 1) / 2));
    const gained = basePoints * mult;
    state.score += gained;
    if (state.gameMode === 'story') {
      state.score = Math.min(50000, state.score);
    }

    if (!state.hasEatenFirstPrey) {
      state.hasEatenFirstPrey = true;
      sound.dogBark(true);
      addPopup(Math.max(90, state.dog.x + 25), state.dog.y - 84, 'RACCOON SPEEDS UP!', '#ff8585', 21);
    }

    // Grow fatter with every lizard and bird eaten — capped at MAX_FOOD_FOR_FULL_CHONK!
    const foodValue = isGolden ? 2.0 : (isBird ? 1.4 : 1.0);
    state.cat.foodEaten = Math.min(MAX_FOOD_FOR_FULL_CHONK, state.cat.foodEaten + foodValue);
    state.cat.fatness = Math.min(1, state.cat.foodEaten / MAX_FOOD_FOR_FULL_CHONK);

    // 1st animal eaten immediately grants a fart charge; after that, +1 fart charge every 3 animals eaten (max 2)!
    state.cat.animalsEaten += 1;
    let earnedFart = false;
    if (state.cat.animalsEaten === 1) {
      state.cat.animalsSinceFart = 0;
      earnedFart = true;
    } else {
      state.cat.animalsSinceFart += 1;
      if (state.cat.animalsSinceFart >= 3) {
        state.cat.animalsSinceFart = 0;
        earnedFart = true;
      }
    }

    if (earnedFart && state.cat.fartsLeft < 2) {
      state.cat.fartsLeft += 1;
      state.cat.maxFarts = Math.max(state.cat.maxFarts, state.cat.fartsLeft);
      const msg = state.cat.fartsLeft === 1
        ? '+1 FART CHARGE!'
        : `FART CHARGES: ${state.cat.fartsLeft}!`;
      addPopup(state.cat.x, state.cat.y - 88, msg, '#c4ff70', 22);
    }

    state.cat.chompTimer = 0.28;
    state.cat.scaleX = 1.24;
    state.cat.scaleY = 0.84;
    state.hitstop = 0.028;
    state.shake = Math.max(state.shake, isBird ? 6 : 3.5);

    if (isBird) {
      state.birdsEaten += 1;
      // Gentle playful bounce on air-chomp (no extra normal jump)
      if (!state.cat.onGround) {
        const bounce = -320 * (1 - state.cat.fatness * 0.18);
        state.cat.vy = Math.min(state.cat.vy, bounce);
      }

      if (isGolden) {
        sound.heal();
        if (state.dog && state.dog.active) {
          state.dog.offset = Math.max(-235, state.dog.offset - 65);
        }
        addPopup(x, y - 24, `GOLDEN CATCH! +${gained}`, '#ffe066', 25);
        spawnParticles({
          x,
          y,
          count: 18,
          colors: ['#ffe066', '#ff8fab', '#ffffff'],
          shape: 'star',
          speedMin: 80,
          speedMax: 280,
          sizeMin: 5,
          sizeMax: 10,
          gravity: 220
        });
      } else {
        sound.chompBird(state.combo);
        const label = state.combo >= 3 ? `AIR CHOMP x${mult}! +${gained}` : `AIR CHOMP! +${gained}`;
        addPopup(x, y - 20, label, '#7ce8ff', 23);
      }

      spawnParticles({
        x,
        y,
        count: 14,
        colors: isGolden ? ['#ffe066', '#fff'] : ['#5cc8ff', '#ff6b81', '#ffe066', '#ffffff'],
        shape: 'feather',
        speedMin: 70,
        speedMax: 240,
        sizeMin: 4,
        sizeMax: 7,
        gravity: 150,
        lifeMin: 0.45,
        lifeMax: 0.95
      });
    } else {
      state.lizardsEaten += 1;
      sound.chompLizard(state.combo);
      const label = mult > 1 ? `CRUNCH x${mult}! +${gained}` : `+${gained}`;
      addPopup(x, y - 18, label, '#6ef7b7', 21);
      spawnParticles({
        x,
        y,
        count: 12,
        colors: ['#4de6a0', '#b8ff9c', '#fff'],
        shape: 'star',
        speedMin: 65,
        speedMax: 210,
        sizeMin: 3.5,
        sizeMax: 6.5,
        gravity: 360
      });
    }

    // Re-trigger combo pulse animation cleanly
    if (state.combo >= 2) {
      comboBadgeEl.style.animation = 'none';
      void comboBadgeEl.offsetWidth;
      comboBadgeEl.style.animation = '';
    }
  }

  function handlePlantHit(plant) {
    const cat = state.cat;
    if (cat.invulnTimer > 0) return;
    plant.hit = true;

    state.combo = 0;
    state.comboTimer = 0;
    cat.invulnTimer = 1.6;
    cat.hurtTimer = 0.55;
    cat.slowTimer = 1.65;
    cat.vy = -440;
    cat.onGround = false;
    cat.scaleX = 0.78;
    cat.scaleY = 1.25;
    state.shake = 12;
    state.hitstop = 0.055;

    sound.hurt();
    addPopup(cat.x, cat.y - 68, 'MEOW! SLOWED!', '#ff758f', 26);

    const plantBaseY = plant.baseY != null ? plant.baseY : state.fenceY;
    spawnParticles({
      x: plant.x + plant.w / 2,
      y: plantBaseY - plant.h * 0.5,
      count: 16,
      colors: ['#33a35e', '#ff6b81', '#ffe066', '#258544'],
      speedMin: 90,
      speedMax: 280,
      sizeMin: 4,
      sizeMax: 8,
      gravity: 480
    });
  }

  function handleFenceBonk(groundY) {
    const cat = state.cat;
    // Always lift cat onto the higher fence so it doesn't get stuck in the wall
    cat.y = groundY;
    cat.vy = -380;
    cat.onGround = false;
    cat.jumpsLeft = 0;

    if (cat.invulnTimer > 0) return;

    state.combo = 0;
    state.comboTimer = 0;
    cat.invulnTimer = 1.6;
    cat.hurtTimer = 0.55;
    cat.slowTimer = 1.65;
    cat.scaleX = 0.76;
    cat.scaleY = 1.26;
    state.shake = 12;
    state.hitstop = 0.055;

    sound.hurt();
    addPopup(cat.x, cat.y - 68, 'MEOW! SLOWED!', '#ff758f', 26);

    spawnParticles({
      x: cat.x + 18,
      y: groundY + 14,
      count: 14,
      colors: ['#d6ad82', '#a66b41', '#fff0d9'],
      speedMin: 80,
      speedMax: 240,
      sizeMin: 3.5,
      sizeMax: 7,
      gravity: 480
    });
  }

  function update(dt) {
    // Freeze EVERYTHING cleanly on pause, gameover, victory, or shop-from-endscreen!
    if (
      state.mode === 'paused' ||
      state.mode === 'gameover' ||
      state.mode === 'victory' ||
      (state.mode === 'shop' && !(state.intro && state.intro.onTitleCouch))
    ) {
      return;
    }

    state.time += dt;
    // Unified 10-minute real-time day/night cycle across Title, Intro, Level 1, and Outro!
    if (window.getDayPhase) {
      state.phaseFloat = window.getDayPhase();
    }

    if (state.hitstop > 0) {
      state.hitstop = Math.max(0, state.hitstop - dt);
      return;
    }

    if (state.shake > 0) {
      state.shake = Math.max(0, state.shake - dt * 34);
    }

    // Couch-splash wake-up intro animation (close-up on couch, then slow zoom out!)
    if (state.mode === 'intro' && state.intro) {
      const intro = state.intro;
      intro.t += dt;
      state.catFenceY = getFenceYAt(state.cat.x);
      const cat = state.cat;

      // Keep the camera completely still right where it was on the Main Menu while the raccoon pours the water!
      // Once Mabel lands and starts running (mode === 'playing'), the camera smoothly pans out to the normal running view!
      lerpCamera(1.55, intro.couchX, state.catFenceY - 68, 8, dt, getTitleScreenX());

      if (intro.t >= 1.35 && !intro.splashed) {
        intro.splashed = true;
        // SPLASH! Raccoon dumps water, chitters mischievously, startled meow launches cat off couch!
        sound.splash();
        setTimeout(() => sound.dogBark(true), 60);
        setTimeout(() => sound.hurt(), 130);
        state.shake = 11;
        cat.y = state.catFenceY - 46;
        cat.vy = -760;
        cat.onGround = false;
        cat.hurtTimer = 0.85;
        cat.scaleX = 0.74;
        cat.scaleY = 1.34;
        addPopup(intro.couchX - 24, state.catFenceY - 165, 'HEHE!', '#ffcf56', 23);
        addPopup(intro.couchX + 10, state.catFenceY - 125, 'SPLASH!!', '#74d6ff', 28);
        addPopup(intro.couchX + 26, state.catFenceY - 92, 'MROOW!!', '#ff8fab', 24);
        spawnParticles({
          x: intro.couchX + 6,
          y: state.catFenceY - 58,
          count: 34,
          colors: ['#74d6ff', '#28a9f5', '#dff7ff', '#ffffff'],
          speedMin: 90,
          speedMax: 350,
          sizeMin: 3.5,
          sizeMax: 8,
          gravity: 760,
          lifeMin: 0.5,
          lifeMax: 1.05
        });
      }

      if (intro.splashed) {
        // Cat leaps off couch, scrambles mid-air dripping water, lands on fence & waits for Space!
        cat.scaleX += (1 - cat.scaleX) * Math.min(1, dt * 10);
        cat.scaleY += (1 - cat.scaleY) * Math.min(1, dt * 10);
        if (cat.hurtTimer > 0) cat.hurtTimer = Math.max(0, cat.hurtTimer - dt);
        cat.runPhase += dt * (cat.onGround ? 12 : 24);

        // Shake off little water droplets while startled
        if (!intro.readyToRun && Math.random() < 0.45) {
          state.particles.push({
            x: cat.x + (Math.random() - 0.5) * 44,
            y: cat.y - 24 + (Math.random() - 0.5) * 26,
            vx: -70 - Math.random() * 120,
            vy: -40 - Math.random() * 90,
            size: 2.5 + Math.random() * 3,
            color: '#9ee6ff',
            shape: 'circle',
            gravity: 680,
            life: 0.45,
            maxLife: 0.45
          });
        }

        if (!cat.onGround) {
          cat.vy += GRAVITY * 0.88 * dt;
          cat.y += cat.vy * dt;
          if (cat.y >= state.catFenceY) {
            cat.y = state.catFenceY;
            cat.vy = 0;
            cat.onGround = true;
            cat.scaleX = 1.26;
            cat.scaleY = 0.76;
            sound.land(0);
            spawnParticles({
              x: cat.x,
              y: state.catFenceY,
              count: 12,
              colors: ['#74d6ff', '#dff7ff', '#fff0d9'],
              speedMin: 40,
              speedMax: 170,
              sizeMin: 3,
              sizeMax: 6,
              gravity: 420,
              lifeMin: 0.28,
              lifeMax: 0.55
            });
            // Automatically bolt straight into the run once Mabel lands from the splash!
            finishIntro();
            return;
          }
        }
      }

      updateParticles(dt);
      updatePopups(dt);
      updateHUD();
      return;
    }

    // 50,000 Couch Victory / Milestone Outro (happens in BOTH modes — longer cinematic pacing!)
    if (state.mode === 'outro' && state.outro) {
      const outro = state.outro;
      outro.t += dt;
      state.catFenceY = getFenceYAt(outro.couchX);
      const cat = state.cat;

      // Smoothly zoom in to the exact 1.55x framing used by Level 2's intro!
      lerpCamera(1.55, outro.couchX - 18, state.catFenceY - 68, 2.8, dt, state.width * 0.5);

      if (outro.t < 1.15) {
        // Cat arcs gracefully through the air onto the couch cushions!
        const p = Math.min(1, outro.t / 1.15);
        const arc = Math.sin(p * Math.PI) * 115;
        cat.x = outro.startCatX + (outro.couchX - outro.startCatX) * p;
        cat.y = outro.startCatY * (1 - p) + (state.catFenceY - 40) * p - arc;
        cat.onGround = false;
        cat.vy = (0.5 - p) * 480;
        cat.runPhase += dt * 14;
      } else {
        // Curled up sleeping on the couch!
        cat.x = outro.couchX;
        cat.y = state.catFenceY - 40;
        cat.vy = 0;
        cat.onGround = true;
      }

      // Raccoon trots up beside the couch and sits down glaring!
      const rp = Math.min(1, Math.max(0, (outro.t - 0.35) / 1.55));
      const rEase = 1 - Math.pow(1 - rp, 3);
      outro.racX = outro.startRacX + (outro.targetRacX - outro.startRacX) * rEase;

      if (outro.t >= 2.0 && !outro.spoke) {
        outro.spoke = true;
        sound.dogBark(false);
      }

      updateParticles(dt);
      updatePopups(dt);
      updateHUD();

      if (outro.t >= 5.8) {
        if (state.gameMode === 'story') {
          triggerLevelComplete();
        } else {
          // Endless Mode: hop right back off the couch and keep running forever!
          const savedCouchX = outro.couchX;
          state.outro = null;
          state.mode = 'playing';
          state.intro = { couchX: savedCouchX, couchAlpha: 1, onTitleCouch: false };
          cat.x = getCatCenterX();
          cat.y = state.catFenceY;
          cat.vy = -420;
          cat.onGround = false;
          cat.jumpsLeft = 1;
          cat.invulnTimer = 2.0;
          state.dog.active = true;
          state.dog.offset = -220;
          state.dog.stunTimer = 0;
          state.nextPlantDist = 680;
          state.nextHazardDist = 960;
          sound.dogBark(true);
          addPopup(cat.x, cat.y - 96, '50,000! KEEP GOING!!', '#ffe066', 26);
        }
      }
      return;
    }

    // Title screen / shop-from-title: close-up camera on cat sleeping peacefully on the couch!
    if (state.mode === 'title' || (state.mode === 'shop' && state.intro && state.intro.onTitleCouch)) {
      state.catFenceY = getFenceYAt(state.cat.x);
      if (state.intro) {
        state.intro.couchX = state.cat.x;
        state.intro.couchAlpha = 1;
      }
      lerpCamera(1.55, state.cat.x, state.catFenceY - 68, 5, dt, getTitleScreenX());
      updateParticles(dt);
      updatePopups(dt);
      return;
    }

    // Any other non-playing state stays completely frozen!
    if (state.mode !== 'playing') {
      return;
    }

    // Active gameplay speed ramps up smoothly (slowed when hurt; boosted from litter box or hawk!)
    state.playTime += dt;
    // Anti-cheese: after 10 seconds of running, the raccoon speeds up even if no animal was eaten yet!
    if (!state.hasEatenFirstPrey && state.playTime >= 10) {
      state.hasEatenFirstPrey = true;
      sound.dogBark(true);
      addPopup(Math.max(90, state.dog.x + 25), state.dog.y - 84, 'RACCOON SPEEDS UP!', '#ff8585', 21);
    }
    // One single smooth pan & zoom directly from 1.55x (couch) to 1.16x (running) — no second zoom!
    const centerCatX = getCatCenterX();
    state.cat.x += (centerCatX - state.cat.x) * (1 - Math.exp(-3.2 * dt));
    lerpCamera(1.16, centerCatX + 24, state.fenceY - 68, 2.6, dt);

    const baseSpeed = Math.min(720, 385 + state.distance * 0.0085);
    let slowStrength = 0;
    if (state.cat.slowTimer > 0) {
      const slowFade = Math.min(1, state.cat.slowTimer / 1.25);
      slowStrength = slowFade * slowFade * (3 - 2 * slowFade);
    }
    const slowMult = 1 - 0.32 * slowStrength;
    let boostStrength = 0;
    if (state.cat.boostTimer > 0) {
      const fade = Math.min(1, state.cat.boostTimer / 1.1);
      boostStrength = fade * fade * (3 - 2 * fade);
    }
    const boostMult = 1 + 0.35 * boostStrength;
    state.speed = state.hawkCarry ? baseSpeed * 1.75 : baseSpeed * slowMult * boostMult;
    const dx = state.speed * dt;
    state.scroll += dx;
    state.distance += dx;
    // Cap score at 50,000 in Story Mode once reached!
    if (state.gameMode === 'story') {
      state.score = Math.min(50000, state.score + dx * 0.045);
    } else {
      state.score += dx * 0.045;
    }

    // 50,000 Score Milestone: Spawn the couch in the distance so you run toward it!
    if (state.score >= 50000 && !state.reached100k) {
      spawnGoalCouchInDistance();
    }

    // Update distant goal couch scrolling toward Mabel (just like walking up to a litter box!)
    if (state.goalCouch) {
      state.goalCouch.x -= dx;
      state.goalCouch.baseY = getFenceYAt(state.goalCouch.x);
      if (state.goalCouch.x <= state.cat.x + 105) {
        start100kCouchOutro(state.goalCouch.x);
        return;
      }
    }

    // 25,000 Score Milestone: Moving Hazards Begin!
    if (state.score >= 25000 && !state.movingHazardsAnnounced) {
      state.movingHazardsAnnounced = true;
      sound.hazardAlert();
      state.shake = Math.max(state.shake, 7);
      addPopup(state.cat.x + 20, state.cat.y - 108, '25,000! MOVING HAZARDS!', '#ff6b6b', 25);
    }

    // Scroll couch off-screen smoothly right after the intro finishes
    if (state.intro && state.intro.couchAlpha > 0) {
      state.intro.couchX -= dx;
      if (state.intro.couchX < -180) {
        state.intro.couchAlpha = 0;
      }
    }

    // Scroll multi-height fence segments
    for (const seg of state.fenceSegments) {
      seg.x -= dx;
    }
    ensureFenceCoverage();
    const groundY = getFenceYAt(state.cat.x);
    state.catFenceY = groundY;

    // Combo decay
    if (state.comboTimer > 0) {
      state.comboTimer -= dt;
      if (state.comboTimer <= 0) {
        state.combo = 0;
        state.comboTimer = 0;
      }
    }

    // Update cat physics
    const cat = state.cat;
    if (cat.chompTimer > 0) cat.chompTimer = Math.max(0, cat.chompTimer - dt);
    if (cat.hurtTimer > 0) cat.hurtTimer = Math.max(0, cat.hurtTimer - dt);
    if (cat.invulnTimer > 0) cat.invulnTimer = Math.max(0, cat.invulnTimer - dt);
    if (cat.slowTimer > 0) cat.slowTimer = Math.max(0, cat.slowTimer - dt);
    if (cat.boostTimer > 0) {
      cat.boostTimer = Math.max(0, cat.boostTimer - dt);
      if (Math.random() < 0.4) {
        state.particles.push({
          x: cat.x - 24,
          y: cat.y - 18 + (Math.random() - 0.5) * 20,
          vx: -160 - Math.random() * 100,
          vy: (Math.random() - 0.5) * 40,
          size: 3 + Math.random() * 3,
          color: '#6ef7b7',
          shape: 'star',
          gravity: 40,
          rot: Math.random() * Math.PI * 2,
          vrot: 6,
          life: 0.4,
          maxLife: 0.4
        });
      }
    }
    if (cat.coyoteTimer > 0) cat.coyoteTimer = Math.max(0, cat.coyoteTimer - dt);
    if (cat.jumpBufferTimer > 0) cat.jumpBufferTimer = Math.max(0, cat.jumpBufferTimer - dt);

    // Elastic squash & stretch recovery + smooth chonk growth
    cat.scaleX += (1 - cat.scaleX) * Math.min(1, dt * 13);
    cat.scaleY += (1 - cat.scaleY) * Math.min(1, dt * 13);
    cat.displayFatness += (cat.fatness - cat.displayFatness) * Math.min(1, dt * 7);

    // If carried by the rare Hawk, soar high above the fence racking up bonus score!
    if (state.hawkCarry) {
      const carry = state.hawkCarry;
      const hawk = carry.hawk;
      carry.timer -= dt;
      carry.popupTick -= dt;

      // Rack up soaring bonus points! (Still capped at 50,000 in Story Mode)
      state.score += 480 * dt;
      if (state.gameMode === 'story') {
        state.score = Math.min(50000, state.score);
      }
      cat.onGround = false;
      cat.vy = 0;
      cat.runPhase += dt * 14;
      cat.invulnTimer = Math.max(cat.invulnTimer, 0.25);

      const soarY = Math.max(125, state.fenceY - 230) + Math.sin(state.time * 4.2) * 14;
      cat.y += (soarY - cat.y) * Math.min(1, dt * 6);
      hawk.x = cat.x - 4;
      hawk.y = cat.y - (68 + cat.displayFatness * 22);

      if (Math.random() < 0.35) {
        state.particles.push({
          x: hawk.x - 24,
          y: hawk.y + (Math.random() - 0.5) * 20,
          vx: -140 - Math.random() * 120,
          vy: (Math.random() - 0.5) * 40,
          size: 3.5 + Math.random() * 3,
          color: Math.random() < 0.5 ? '#ffe066' : '#ffffff',
          shape: 'star',
          gravity: 30,
          rot: Math.random() * Math.PI * 2,
          vrot: 5,
          life: 0.45,
          maxLife: 0.45
        });
      }

      if (carry.popupTick <= 0) {
        carry.popupTick = 0.85;
        addPopup(cat.x + 12, cat.y - 88, '+200 SOAR!', '#ffe066', 21);
      }

      const couchInView = Boolean(state.goalCouch && state.goalCouch.x <= state.width + 80);
      if (carry.timer <= 0 || couchInView) {
        hawk.carrying = false;
        hawk.leaving = true;
        state.hawkCarry = null;
        cat.vy = couchInView ? 120 : -120;
        cat.jumpsLeft = 1;
        cat.invulnTimer = 1.4;
        addPopup(cat.x, cat.y - 60, couchInView ? 'COUCH AHEAD!' : 'SAFE DROP!', '#7ce8ff', 23);
      }
    } else if (cat.onGround) {
      cat.runPhase += dt * (state.speed * 0.036);
      cat.coyoteTimer = 0.11;

      if (groundY > cat.y + 6) {
        // Fence dropped lower — step off cleanly into the air
        cat.onGround = false;
        cat.jumpsLeft = 0;
      } else if (groundY < cat.y - 12) {
        // Ran into a higher fence without jumping — bonk & lose a life!
        handleFenceBonk(groundY);
      } else {
        cat.y = groundY;
      }

      if (cat.jumpBufferTimer > 0) {
        triggerJump();
      }
    } else {
      const effectiveGravity = GRAVITY * (1 + cat.fatness * 0.1);
      const prevY = cat.y;
      cat.vy += effectiveGravity * dt;
      cat.y += cat.vy * dt;

      if (cat.vy >= 0 && cat.y >= groundY && prevY <= groundY + 20) {
        cat.y = groundY;
        cat.vy = 0;
        cat.onGround = true;
        cat.jumpsLeft = 1;
        cat.scaleX = 1.24 + cat.fatness * 0.14;
        cat.scaleY = 0.78 - cat.fatness * 0.1;
        sound.land(cat.fatness);
        if (cat.fatness > 0.35) {
          state.shake = Math.max(state.shake, cat.fatness * 4.2);
        }
        spawnParticles({
          x: cat.x,
          y: groundY,
          count: 6 + Math.round(cat.fatness * 10),
          colors: ['#d6ad82', '#fff0d9'],
          speedMin: 30,
          speedMax: 110 + cat.fatness * 80,
          sizeMin: 2.5,
          sizeMax: 5 + cat.fatness * 3,
          gravity: 340,
          lifeMin: 0.2,
          lifeMax: 0.45
        });
        if (cat.jumpBufferTimer > 0) {
          triggerJump();
        }
      } else if (cat.y > groundY + 20) {
        // Clipped the vertical side of a taller fence mid-air — bonk & lose a life!
        handleFenceBonk(groundY);
      }
    }

    // Spawners (stop spawning obstacles once the 50k goal couch is approaching!)
    if (!state.goalCouch) {
      state.nextPlantDist -= dx;
      if (state.nextPlantDist <= 0) {
        spawnPlant();
        const speedFactor = (state.speed - 385) / 335;
        const minGap = 350 + speedFactor * 140;
        const maxGap = 590 + speedFactor * 180;
        state.nextPlantDist = minGap + Math.random() * (maxGap - minGap);
      }

      state.nextLizardDist -= dx;
      if (state.nextLizardDist <= 0) {
        spawnLizard();
        state.nextLizardDist = 680 + Math.random() * 620;
      }

      state.nextBirdDist -= dx;
      if (state.nextBirdDist <= 0) {
        spawnBird();
        state.nextBirdDist = 480 + Math.random() * 480;
      }

      state.nextHawkDist -= dx;
      if (state.nextHawkDist <= 0 && !state.hawkCarry && state.hawks.length === 0) {
        spawnHawk();
        state.nextHawkDist = 14000 + Math.random() * 12000;
      }

      state.nextLitterDist -= dx;
      if (state.nextLitterDist <= 0) {
        if (spawnLitterBox()) {
          state.nextLitterDist = 9500 + Math.random() * 7500;
        } else {
          state.nextLitterDist = 180;
        }
      }

      // Spawn moving obstacles once the player reaches 25,000+ score!
      if (state.score >= 25000) {
        state.nextHazardDist -= dx;
        if (state.nextHazardDist <= 0) {
          spawnMovingHazard();
          state.nextHazardDist = 760 + Math.random() * 580;
        }
      }
    }

    // Cat collision boxes — both grow bigger as the cat gets fatter!
    const fat = cat.fatness;
    const hurtLeft = cat.x - (22 + fat * 24);
    const hurtRight = cat.x + (26 + fat * 24);
    const hurtTop = cat.y - (46 + fat * 38);
    const hurtBot = cat.y - 3;

    // Eatbox (also grows with the cat's chonkiness!)
    const eatCx = cat.x + 16 + fat * 12;
    const eatCy = cat.y - (34 + fat * 14);
    const lizardEatW = 46 + fat * 24;
    const lizardEatH = 38 + fat * 20;
    const birdEatR = 52 + fat * 24;

    // Update plants
    for (let i = state.plants.length - 1; i >= 0; i--) {
      const p = state.plants[i];
      p.x -= dx;
      if (p.x + p.w < -80) {
        state.plants.splice(i, 1);
        continue;
      }
      if (!p.hit && !state.hawkCarry) {
        const plantY = p.baseY != null ? p.baseY : state.fenceY;
        const pl = p.x + 10;
        const pr = p.x + p.w - 10;
        const pt = plantY - p.h + 12;
        const pb = plantY;
        if (hurtRight > pl && hurtLeft < pr && hurtBot > pt && hurtTop < pb) {
          handlePlantHit(p);
        }
      }
    }

    // Track nearest prey so the cat's eyes follow lizards & birds!
    let nearestTarget = null;
    let nearestDistSq = 360 * 360;

    // Update rare litter boxes! (Running over one resets all gained fat + gives a speed boost!)
    for (let i = state.litterBoxes.length - 1; i >= 0; i--) {
      const box = state.litterBoxes[i];
      box.x -= dx;
      if (box.x < -90) {
        state.litterBoxes.splice(i, 1);
        continue;
      }
      if (!box.used && !state.hawkCarry) {
        const by = box.baseY != null ? box.baseY : state.fenceY;
        if (Math.abs(box.x - cat.x) < 48 + fat * 16 && Math.abs(by - cat.y) < 42) {
          box.used = true;
          const prevWeight = getCatWeightLbs();
          cat.foodEaten = 0;
          cat.fatness = 0;
          cat.fartsLeft = 0;
          cat.maxFarts = 0;
          cat.animalsSinceFart = 0;
          cat.slowTimer = 0;
          cat.boostTimer = 2.4;
          cat.invulnTimer = Math.max(cat.invulnTimer, 1.0);
          cat.coyoteTimer = 0.14;
          cat.jumpsLeft = 1;
          cat.scaleX = 1.24;
          cat.scaleY = 0.82;
          const lostLbs = Math.max(0, prevWeight - 10);
          sound.litterBox();
          state.shake = Math.max(state.shake, 5);
          const msg = lostLbs > 0 ? `LITTER BOX! -${lostLbs} lbs + BOOST!` : 'LITTER BOX BOOST!';
          addPopup(box.x, by - 56, msg, '#6ef7b7', 23);
          spawnParticles({
            x: box.x,
            y: by - 16,
            count: 20,
            colors: ['#e5cfa3', '#fff4d6', '#6ef7b7', '#ffffff'],
            speedMin: 70,
            speedMax: 240,
            sizeMin: 3,
            sizeMax: 6.5,
            gravity: 460,
            lifeMin: 0.35,
            lifeMax: 0.75
          });
        }
      }
    }

    // Update moving hazards (50,000+ score!)
    for (let i = state.hazards.length - 1; i >= 0; i--) {
      const hz = state.hazards[i];
      hz.x -= (state.speed + hz.speedExtra) * dt;
      if (hz.kind === 'tumbleweed') {
        const fy = getFenceYAt(hz.x);
        const hop = Math.abs(Math.sin(state.time * 7.5 + hz.phase)) * 22;
        hz.y = fy - 18 - hop;
        hz.rot -= dt * 9;
      } else {
        hz.y = hz.baseY + Math.sin(state.time * 6.2 + hz.phase) * 16;
      }
      if (hz.x < -100) {
        state.hazards.splice(i, 1);
        continue;
      }
      if (!hz.hit && !state.hawkCarry && cat.invulnTimer <= 0) {
        const cx = (hurtLeft + hurtRight) * 0.5;
        const cy = (hurtTop + hurtBot) * 0.5;
        const hitR = 24 + fat * 16;
        if ((hz.x - cx) ** 2 + (hz.y - cy) ** 2 < hitR * hitR) {
          hz.hit = true;
          handlePlantHit({ x: hz.x - 16, w: 32, h: 32, baseY: hz.y + 16, hit: false });
        }
      }
    }

    // Update lizards (with smooth vertical climbing animation when fence height changes!)
    for (let i = state.lizards.length - 1; i >= 0; i--) {
      const liz = state.lizards[i];
      liz.x -= dx + liz.speedOffset * dt;
      if (liz.x < -80) {
        state.lizards.splice(i, 1);
        continue;
      }
      const targetFenceY = getFenceYAt(liz.x);
      const yDiff = targetFenceY - liz.y;
      if (Math.abs(yDiff) > 2.5) {
        liz.climbing = true;
        liz.climbDir = yDiff < 0 ? -1 : 1;
        const climbStep = 230 * dt;
        if (Math.abs(yDiff) <= climbStep) {
          liz.y = targetFenceY;
          liz.climbing = false;
        } else {
          liz.y += Math.sign(yDiff) * climbStep;
        }
      } else {
        liz.y = targetFenceY;
        liz.climbing = false;
        liz.climbDir = 0;
      }
      const ly = liz.y - 10;
      const distSq = (liz.x - eatCx) ** 2 + (ly - eatCy) ** 2;
      if (liz.x > cat.x - 10 && distSq < nearestDistSq) {
        nearestDistSq = distSq;
        nearestTarget = { x: liz.x, y: ly };
      }

      if (Math.abs(liz.x - (cat.x + 10 + fat * 8)) < lizardEatW && Math.abs(ly - (cat.y - 22 - fat * 10)) < lizardEatH) {
        state.lizards.splice(i, 1);
        registerPreyEaten({ x: liz.x, y: ly, basePoints: 100, isBird: false, isGolden: false });
      }
    }

    // Update birds
    for (let i = state.birds.length - 1; i >= 0; i--) {
      const b = state.birds[i];
      b.x -= (state.speed + b.speedExtra) * dt;
      b.y = b.baseY + Math.sin(state.time * b.freq + b.phase) * b.amp;

      // Golden hummingbird leaves sparkle trail
      if (b.isGolden && Math.random() < 0.35) {
        state.particles.push({
          x: b.x + 12,
          y: b.y,
          vx: 30,
          vy: (Math.random() - 0.5) * 30,
          size: 3.5,
          color: '#ffe066',
          shape: 'star',
          gravity: 0,
          rot: 0,
          vrot: 4,
          life: 0.45,
          maxLife: 0.45
        });
      }

      if (b.x < -90) {
        state.birds.splice(i, 1);
        continue;
      }

      const distSq = (b.x - eatCx) ** 2 + (b.y - eatCy) ** 2;
      if (b.x > cat.x - 10 && distSq < nearestDistSq) {
        nearestDistSq = distSq;
        nearestTarget = { x: b.x, y: b.y };
      }

      if (distSq < birdEatR * birdEatR) {
        state.birds.splice(i, 1);
        registerPreyEaten({
          x: b.x,
          y: b.y,
          basePoints: b.isGolden ? 500 : 250,
          isBird: true,
          isGolden: b.isGolden
        });
      }
    }

    // Update rare hawks!
    for (let i = state.hawks.length - 1; i >= 0; i--) {
      const h = state.hawks[i];
      if (h.carrying) continue;

      if (h.leaving) {
        h.x += 260 * dt;
        h.y -= 170 * dt;
        if (h.x > state.width + 140 || h.y < -120) {
          state.hawks.splice(i, 1);
        }
        continue;
      }

      h.x -= (state.speed + h.speedExtra) * dt;
      h.y = h.baseY + Math.sin(state.time * 3.1 + h.phase) * 18;
      if (h.x < -120) {
        state.hawks.splice(i, 1);
        continue;
      }

      // Catching the rare hawk starts a high-flying Hawk Ride!
      if (!state.hawkCarry && !state.goalCouch) {
        const grabR = 64 + fat * 24;
        const hdSq = (h.x - cat.x) ** 2 + (h.y - (cat.y - 36)) ** 2;
        if (hdSq < grabR * grabR) {
          h.carrying = true;
          state.hawkCarry = {
            hawk: h,
            timer: 3.8,
            popupTick: 0.65
          };
          sound.hawkScreech();
          state.shake = 7;
          addPopup(cat.x, cat.y - 96, 'HAWK RIDE!!', '#ffe066', 28);
          spawnParticles({
            x: h.x,
            y: h.y,
            count: 16,
            colors: ['#ffe066', '#d97736', '#ffffff'],
            shape: 'feather',
            speedMin: 70,
            speedMax: 240,
            sizeMin: 4,
            sizeMax: 8,
            gravity: 120,
            lifeMin: 0.5,
            lifeMax: 1.0
          });
        }
      }
    }

    cat.lookTarget = nearestTarget;

    // Update the chasing dog! (Runs faster than Mabel; farts stun & push him back; catching Mabel = Game Over!)
    const dog = state.dog;
    if (dog && dog.active) {
      if (dog.barkCooldown > 0) dog.barkCooldown = Math.max(0, dog.barkCooldown - dt);

      if (dog.stunTimer > 0) {
        dog.stunTimer = Math.max(0, dog.stunTimer - dt);
        dog.offset -= (dog.stunPushRate || 56) * dt;
        dog.runPhase += dt * 7;
      } else if (state.hawkCarry || cat.boostTimer > 0) {
        // Pulling way ahead while soaring on the rare hawk or zooming from a litter box boost!
        const pushRate = state.hawkCarry ? 68 : (44 * Math.min(1, cat.boostTimer / 1.1));
        dog.offset -= pushRate * dt;
        dog.runPhase += dt * 16;
      } else {
        // Raccoon matches the cat's speed until the cat eats its first lizard or bird,
        // then gradually gets slightly faster as the run goes on (capped so it stays fair!)
        const ramp = Math.min(10.0, state.distance * 0.00022);
        const baseCloseRate = state.hasEatenFirstPrey ? (8.5 + ramp) : 0;
        const closeRate = baseCloseRate + (58 - baseCloseRate) * slowStrength;
        dog.offset += closeRate * dt;
        dog.runPhase += dt * (cat.slowTimer > 0 ? 22 : (state.hasEatenFirstPrey ? 16.5 + ramp * 0.35 : 14));

        if (dog.offset > -105 && dog.barkCooldown <= 0) {
          dog.barkCooldown = 2.4;
          sound.dogBark(false);
        }
      }

      dog.offset = Math.max(-320, dog.offset);
      dog.x = cat.x + dog.offset;
      dog.groundY = getFenceYAt(Math.max(10, dog.x));
      dog.y += (dog.groundY - dog.y) * Math.min(1, dt * 12);

      // If the raccoon catches up to the cat, the cat loses!
      if (!state.hawkCarry && dog.offset >= -44) {
        sound.dogBark(true);
        sound.hurt();
        state.shake = 14;
        addPopup(cat.x, cat.y - 78, 'CAUGHT BY THE RACCOON!', '#ff5c7a', 26);
        triggerGameOver('CAUGHT BY THE RACCOON!');
      }
    }

    updateParticles(dt);
    updatePopups(dt);
    updateHUD();
  }

  function updateParticles(dt) {
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        state.particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += (p.vrot || 0) * dt;
    }
  }

  function updatePopups(dt) {
    for (let i = state.popups.length - 1; i >= 0; i--) {
      const pop = state.popups[i];
      pop.life -= dt;
      if (pop.life <= 0) {
        state.popups.splice(i, 1);
        continue;
      }
      pop.y += pop.vy * dt;
      pop.vy *= 0.96;
    }
  }

  // Input listeners
  window.addEventListener('keydown', (e) => {
    const isSpace = e.code === 'Space' || e.key === ' ' || e.keyCode === 32;
    if (e.repeat) return;
    if (isSpace || e.code === 'ArrowUp' || e.code === 'KeyW') {
      e.preventDefault();
      triggerJump();
    } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
      e.preventDefault();
      triggerFastDrop();
    } else if (e.code === 'KeyP' || e.code === 'Escape') {
      if (state.mode === 'shop' && e.code === 'Escape') {
        closeShop();
      } else if (state.mode === 'playing' || state.mode === 'paused' || (state.mode === 'level2' && level2 && level2.phase === 'play')) {
        togglePause();
      }
    } else if (e.code === 'Enter' || e.code === 'KeyR') {
      if (state.mode === 'victory' && performance.now() - state.gameOverAt > 350) {
        e.preventDefault();
        startLevel2(true);
      } else if (state.mode === 'gameover' && performance.now() - state.gameOverAt > 350) {
        e.preventDefault();
        returnToTitle();
      }
    } else if (e.code === 'KeyM') {
      toggleMuteUI();
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
      releaseJump();
    }
  });

  let touchStartY = null;
  let touchSwipedDown = false;

  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();
    touchStartY = e.clientY;
    touchSwipedDown = false;
    triggerJump();
  });

  canvas.addEventListener('pointermove', (e) => {
    if (touchStartY === null || touchSwipedDown) return;
    if (e.clientY - touchStartY > 42) {
      touchSwipedDown = true;
      triggerFastDrop();
    }
  });

  canvas.addEventListener('pointerup', () => {
    touchStartY = null;
    touchSwipedDown = false;
    releaseJump();
  });

  canvas.addEventListener('pointercancel', () => {
    touchStartY = null;
    touchSwipedDown = false;
    releaseJump();
  });

  pauseBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    togglePause();
  });

  if (fullscreenBtn) {
    const canFs = document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen;
    if (!canFs) {
      fullscreenBtn.classList.add('hidden');
    } else {
      fullscreenBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const doc = document;
        const el = document.documentElement;
        if (!doc.fullscreenElement && !doc.webkitFullscreenElement) {
          (el.requestFullscreen || el.webkitRequestFullscreen).call(el).catch?.(() => {});
        } else {
          (doc.exitFullscreen || doc.webkitExitFullscreen).call(doc).catch?.(() => {});
        }
      });
    }
  }

  // Main Menu Level 1 / Level 2 How-To-Play Legend Tabs
  const legTab1 = document.getElementById('legend-tab-1');
  const legTab2 = document.getElementById('legend-tab-2');
  const legGrid1 = document.getElementById('legend-l1');
  const legGrid2 = document.getElementById('legend-l2');
  if (legTab1 && legTab2 && legGrid1 && legGrid2) {
    legTab1.addEventListener('click', () => {
      legTab1.classList.add('active');
      legTab2.classList.remove('active');
      legGrid1.classList.remove('hidden');
      legGrid2.classList.add('hidden');
    });
    legTab2.addEventListener('click', () => {
      legTab2.classList.add('active');
      legTab1.classList.remove('active');
      legGrid2.classList.remove('hidden');
      legGrid1.classList.add('hidden');
    });
  }

  startBtn.addEventListener('click', () => startGame('story'));
  if (startLevel2Btn) {
    startLevel2Btn.addEventListener('click', () => {
      if (!shop.level2Unlocked) {
        sound.unlock();
        sound.cantAfford();
        startLevel2Btn.classList.remove('shake-no');
        void startLevel2Btn.offsetWidth;
        startLevel2Btn.classList.add('shake-no');
        return;
      }
      startLevel2(true);
    });
  }
  if (startEndlessBtn) startEndlessBtn.addEventListener('click', () => startGame('endless'));
  if (startEndlessL2Btn) {
    startEndlessL2Btn.addEventListener('click', () => {
      if (!shop.level2Unlocked) {
        sound.unlock();
        sound.cantAfford();
        startEndlessL2Btn.classList.remove('shake-no');
        void startEndlessL2Btn.offsetWidth;
        startEndlessL2Btn.classList.add('shake-no');
        return;
      }
      startLevel2(false, true);
    });
  }
  if (victoryLevel2Btn) victoryLevel2Btn.addEventListener('click', () => startLevel2(true, false));
  if (l2PauseBtn) l2PauseBtn.addEventListener('click', (e) => { e.stopPropagation(); togglePause(); });
  if (l2RetryBtn) l2RetryBtn.addEventListener('click', () => startLevel2(false, Boolean(level2 && level2.endless)));
  if (l2BackBtn) l2BackBtn.addEventListener('click', returnToTitle);
  resumeBtn.addEventListener('click', togglePause);
  if (pauseMenuBtn) pauseMenuBtn.addEventListener('click', returnToTitle);
  restartBtn.addEventListener('click', returnToTitle);
  if (victoryMenuBtn) victoryMenuBtn.addEventListener('click', returnToTitle);
  openShopTitleBtn.addEventListener('click', () => openShop('title'));
  openShopOverBtn.addEventListener('click', () => openShop('gameover'));
  if (openShopVictoryBtn) openShopVictoryBtn.addEventListener('click', () => openShop('victory'));
  closeShopBtn.addEventListener('click', closeShop);

  function toggleMuteUI() {
    sound.unlock();
    const muted = sound.toggleMute();
    iconSoundOn.classList.toggle('hidden', muted);
    iconSoundOff.classList.toggle('hidden', !muted);
  }

  muteBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleMuteUI();
  });

  // Main animation loop
  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    if (state.mode === 'level2' && level2) {
      level2.update(dt, state.width, state.height);
      level2.render(ctx, state.width, state.height);
    } else {
      update(dt);
      renderer.render(ctx, state);
    }
    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
})();
