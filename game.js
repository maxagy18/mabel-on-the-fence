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
  const shopScreen = document.getElementById('shop-screen');
  const skinGridEl = document.getElementById('skin-grid');
  const shopBalanceEl = document.getElementById('shop-balance');
  const shopCountTitleEl = document.getElementById('shop-count-title');
  const shopCountOverEl = document.getElementById('shop-count-over');
  const openShopTitleBtn = document.getElementById('open-shop-title-btn');
  const openShopOverBtn = document.getElementById('open-shop-over-btn');
  const closeShopBtn = document.getElementById('close-shop-btn');
  const startBtn = document.getElementById('start-btn');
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
      return { treats, owned, equipped };
    } catch {
      return { treats: 0, owned: ['mabel'], equipped: 'mabel' };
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
  }

  const state = {
    mode: 'title', // 'title' | 'intro' | 'playing' | 'paused' | 'gameover' | 'shop'
    skinId: shop.equipped,
    runTreats: 0,
    intro: null,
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
      fartFuel: 0,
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
    hawkCarry: null,
    particles: [],
    popups: [],

    nextPlantDist: 440,
    nextLizardDist: 560,
    nextBirdDist: 520,
    nextHawkDist: 12000,
    nextLitterDist: 8500
  };

  bestValEl.textContent = state.bestScore.toLocaleString();
  syncSkinLabels();

  // Start cozy lobby music automatically as soon as the browser unlocks audio on title/shop!
  sound.onFirstUnlock = () => {
    if (state.mode === 'title' || state.mode === 'shop') {
      sound.startLobbyMusic();
    }
  };

  function getTierOffset(tier) {
    // 0: low fence, 1: standard, 2: medium-tall, 3: tall privacy fence
    const offsets = [46, 0, -48, -90];
    return offsets[Math.max(0, Math.min(offsets.length - 1, tier))];
  }

  function initFenceSegments() {
    state.fenceSegments = [];
    state.lastFenceTier = 1;
    // Start with a comfortable flat opening fence
    const startW = Math.max(state.width * 0.9, 820);
    state.fenceSegments.push({
      x: -80,
      w: startW,
      tier: 1,
      y: state.fenceY + getTierOffset(1)
    });
    ensureFenceCoverage();
  }

  function ensureFenceCoverage() {
    while (state.fenceSegments.length > 0 && state.fenceSegments[0].x + state.fenceSegments[0].w < -160) {
      state.fenceSegments.shift();
    }
    let rightEdge = state.fenceSegments.length > 0
      ? state.fenceSegments[state.fenceSegments.length - 1].x + state.fenceSegments[state.fenceSegments.length - 1].w
      : -80;

    while (rightEdge < state.width + 600) {
      let nextTier = state.lastFenceTier;
      if (state.mode === 'playing') {
        // Step up or down by 1 tier (or occasionally 2 tiers down) so heights vary dynamically
        const options = [];
        for (let t = 0; t <= 3; t++) {
          if (t === state.lastFenceTier) continue;
          if (t - state.lastFenceTier <= 1) options.push(t);
        }
        nextTier = options[Math.floor(Math.random() * options.length)];
      } else {
        // Gentle variety on title screen
        nextTier = 1;
      }

      const segW = 680 + Math.random() * 540;
      state.fenceSegments.push({
        x: rightEdge,
        w: segW,
        tier: nextTier,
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
    return state.width < 560
      ? Math.max(76, Math.round(state.width * 0.21))
      : Math.max(115, Math.min(240, state.width * 0.22));
  }

  function getCatCenterX() {
    return Math.round(state.width * (state.width < 560 ? 0.38 : 0.44));
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    state.width = window.innerWidth;
    state.height = window.innerHeight;
    state.fenceY = Math.round(state.height * 0.74);
    canvas.width = Math.floor(state.width * dpr);
    canvas.height = Math.floor(state.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Re-sync fence segment heights after resize
    for (const seg of state.fenceSegments) {
      seg.y = state.fenceY + getTierOffset(seg.tier);
    }

    if (state.mode !== 'playing') {
      state.cat.x = getCatStartX();
    } else if (state.playTime > 1.4) {
      state.cat.x = getCatCenterX();
    }
    state.catFenceY = getFenceYAt(state.cat.x);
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
      state.camera.zoom = 1.58;
      state.camera.worldX = state.cat.x + 8;
      state.camera.worldY = state.catFenceY - 62;
      state.camera.screenX = state.width * 0.5;
      state.camera.screenY = state.height * 0.62;
    }
    if (state.cat.onGround || state.mode === 'title') {
      state.cat.y = state.catFenceY;
    }
  }

  window.addEventListener('resize', resize);
  initFenceSegments();
  resize();

  function getCatWeightLbs() {
    return Math.round(12 + state.cat.foodEaten * 2.2);
  }

  function updateHUD() {
    scoreValEl.textContent = Math.floor(state.score).toLocaleString();
    bestValEl.textContent = Math.max(state.bestScore, Math.floor(state.score)).toLocaleString();
    lizardCountEl.textContent = state.lizardsEaten;
    birdCountEl.textContent = state.birdsEaten;

    chonkWeightEl.textContent = `${getCatWeightLbs()} lbs`;
    const pct = Math.min(100, Math.round(8 + state.cat.fatness * 92));
    chonkBarEl.style.width = `${pct}%`;
    if (treatsHudEl) treatsHudEl.textContent = shop.treats.toLocaleString();

    // Render fart charges pill (exact 1-to-1 with cat.fartsLeft, up to 3 max)
    const farts = state.cat.fartsLeft;
    if (farts === 0 && state.cat.foodEaten < 3) {
      if (!fartPipsEl.dataset.skinny) {
        fartPipsEl.innerHTML = '<span class="fart-skinny">TOO SKINNY</span>';
        fartPipsEl.dataset.skinny = '1';
        delete fartPipsEl.dataset.key;
      }
    } else {
      delete fartPipsEl.dataset.skinny;
      const totalSlots = Math.max(farts, Math.min(2, Math.max(1, state.cat.maxFarts)));
      const key = `${totalSlots}:${farts}`;
      if (fartPipsEl.dataset.key !== key) {
        fartPipsEl.dataset.key = key;
        fartPipsEl.innerHTML = '';
        for (let i = 0; i < totalSlots; i++) {
          const pip = document.createElement('span');
          pip.className = `fart-pip${i >= farts ? ' spent' : ''}`;
          fartPipsEl.appendChild(pip);
        }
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

  function addPopup(x, y, text, color = '#fff', size = 22) {
    state.popups.push({
      x,
      y,
      vy: -68,
      text,
      color,
      size,
      life: 0.95,
      maxLife: 0.95
    });
  }

  function triggerJump() {
    sound.unlock();
    if (state.mode === 'title') {
      startGame();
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
      cat.vy = jumpPower;
      cat.onGround = false;
      cat.coyoteTimer = 0;
      cat.jumpBufferTimer = 0;
      cat.jumpsLeft = 0;
      cat.scaleX = 0.82;
      cat.scaleY = 1.24;
      sound.jump();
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
      addPopup(buttX - 10, buttY - 18, `${word} -${lostLbs} lbs`, '#c4ff70', 22);

      // Farting blasts the chasing dog in the face — slowly less effective as the dog gets used to it!
      if (state.dog && state.dog.active) {
        state.dog.fartsEndured += 1;
        const eff = Math.max(0.38, 1 - (state.dog.fartsEndured - 1) * 0.08);
        state.dog.stunTimer = 2.6 * eff;
        state.dog.stunPushRate = 56 * eff;
        setTimeout(() => sound.dogCough(), 120);
        const coughText = eff < 0.65 ? 'UGH... AGAIN?!' : 'COUGH! EWW!';
        addPopup(Math.max(70, state.dog.x + 15), state.dog.y - 76, coughText, '#b8ff70', 22);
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
    state.phaseFloat = 0;
    state.shake = 0;
    state.hitstop = 0;

    state.plants = [];
    state.lizards = [];
    state.birds = [];
    state.hawks = [];
    state.litterBoxes = [];
    state.hawkCarry = null;
    state.particles = [];
    state.popups = [];
    state.runTreats = 0;

    state.nextPlantDist = 450;
    state.nextLizardDist = 580;
    state.nextBirdDist = 520;
    state.nextHawkDist = 11000 + Math.random() * 9000;
    state.nextLitterDist = 7500 + Math.random() * 5500;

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
    cat.fartFuel = 0;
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

  function startGame() {
    if (document.activeElement && document.activeElement.blur) {
      document.activeElement.blur();
    }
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
    state.camera.zoom = 1.62;
    state.camera.worldX = state.cat.x + 8;
    state.camera.worldY = state.catFenceY - 72;
    state.camera.screenX = state.width * 0.5;
    state.camera.screenY = state.height * 0.62;
    titleScreen.classList.add('hidden');
    pauseScreen.classList.add('hidden');
    gameoverScreen.classList.add('hidden');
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

  function returnToTitle() {
    if (document.activeElement && document.activeElement.blur) {
      document.activeElement.blur();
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
    shopScreen.classList.remove('hidden');
    syncSkinLabels();
    renderShopGrid();
  }

  function closeShop() {
    shopScreen.classList.add('hidden');
    if (shopReturnTarget === 'gameover') {
      state.mode = 'gameover';
      gameoverScreen.classList.remove('hidden');
    } else {
      state.mode = 'title';
      titleScreen.classList.remove('hidden');
    }
    syncSkinLabels();
  }

  function togglePause() {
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
    // Leave plenty of room on both sides of fence height changes & litter boxes!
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
      speedOffset: (Math.random() < 0.5 ? -1 : 1) * (25 + Math.random() * 45),
      facing: Math.random() < 0.5 ? -1 : 1,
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

    if (!state.hasEatenFirstPrey) {
      state.hasEatenFirstPrey = true;
      sound.dogBark(true);
      addPopup(Math.max(90, state.dog.x + 25), state.dog.y - 84, 'RACCOON SPEEDS UP!', '#ff8585', 21);
    }

    // Grow fatter with every lizard and bird eaten — capped at MAX_FOOD_FOR_FULL_CHONK!
    const foodValue = isGolden ? 2.0 : (isBird ? 1.4 : 1.0);
    state.cat.foodEaten = Math.min(MAX_FOOD_FOR_FULL_CHONK, state.cat.foodEaten + foodValue);
    state.cat.fatness = Math.min(1, state.cat.foodEaten / MAX_FOOD_FOR_FULL_CHONK);
    state.cat.maxFarts = Math.max(state.cat.maxFarts, getMaxFarts(state.cat.foodEaten));

    // Earn +1 fart charge every 3.0 food eaten (up to 2 stored charges max, immediately usable even mid-air!)
    state.cat.fartFuel += foodValue;
    while (state.cat.fartFuel >= 3.0 && state.cat.fartsLeft < 2) {
      state.cat.fartFuel -= 3.0;
      state.cat.fartsLeft += 1;
      state.cat.maxFarts = Math.max(state.cat.maxFarts, state.cat.fartsLeft);
      const msg = state.cat.fartsLeft === 1
        ? '+1 FART CHARGE!'
        : `FART CHARGES: ${state.cat.fartsLeft}!`;
      addPopup(state.cat.x, state.cat.y - 88, msg, '#c4ff70', 22);
    }
    if (state.cat.fartsLeft >= 2) {
      state.cat.fartFuel = 0;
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
    state.time += dt;

    if (state.mode === 'paused') return;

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

      // Smooth cinematic camera: close-up (1.62x) on couch & raccoon, then slowly zoom out to 1.0x!
      const zoomOutProg = Math.min(1, Math.max(0, (intro.t - 0.55) / 1.75));
      const easeOut = 1 - Math.pow(1 - zoomOutProg, 2);
      const targetZoom = 1.62 - easeOut * 0.62;
      const targetWorldX = (intro.couchX + 8) * (1 - easeOut) + (state.width * 0.5) * easeOut;
      const targetWorldY = (state.catFenceY - 72) * (1 - easeOut) + (state.height * 0.5) * easeOut;
      const targetScreenX = state.width * 0.5;
      const targetScreenY = (state.height * 0.62) * (1 - easeOut) + (state.height * 0.5) * easeOut;
      state.camera.zoom += (targetZoom - state.camera.zoom) * Math.min(1, dt * 6);
      state.camera.worldX += (targetWorldX - state.camera.worldX) * Math.min(1, dt * 6);
      state.camera.worldY += (targetWorldY - state.camera.worldY) * Math.min(1, dt * 6);
      state.camera.screenX += (targetScreenX - state.camera.screenX) * Math.min(1, dt * 6);
      state.camera.screenY += (targetScreenY - state.camera.screenY) * Math.min(1, dt * 6);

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

    // Title screen / shop-from-title: close-up camera on cat sleeping peacefully on the couch!
    if (state.mode === 'title' || (state.mode === 'shop' && state.intro && state.intro.onTitleCouch)) {
      state.catFenceY = getFenceYAt(state.cat.x);
      if (state.intro) {
        state.intro.couchX = state.cat.x;
        state.intro.couchAlpha = 1;
      }
      state.camera.zoom += (1.58 - state.camera.zoom) * Math.min(1, dt * 5);
      state.camera.worldX += ((state.cat.x + 8) - state.camera.worldX) * Math.min(1, dt * 5);
      state.camera.worldY += ((state.catFenceY - 62) - state.camera.worldY) * Math.min(1, dt * 5);
      state.camera.screenX = state.width * 0.5;
      state.camera.screenY = state.height * 0.62;
      state.phaseFloat += dt * 0.02;
      updateParticles(dt);
      updatePopups(dt);
      return;
    }

    // Background idle run on gameover / shop-from-gameover
    if (state.mode !== 'playing') {
      state.camera.zoom += (1.0 - state.camera.zoom) * Math.min(1, dt * 4);
      state.camera.worldX += (state.width * 0.5 - state.camera.worldX) * Math.min(1, dt * 4);
      state.camera.worldY += (state.height * 0.5 - state.camera.worldY) * Math.min(1, dt * 4);
      state.camera.screenX = state.width * 0.5;
      state.camera.screenY = state.height * 0.5;
      const idleSpeed = 165;
      const idx = idleSpeed * dt;
      state.scroll += idx;
      for (const seg of state.fenceSegments) seg.x -= idx;
      ensureFenceCoverage();
      state.catFenceY = getFenceYAt(state.cat.x);
      state.phaseFloat += dt * 0.035;
      state.cat.y = state.catFenceY;
      state.cat.onGround = true;
      state.cat.runPhase += dt * 11;
      state.cat.scaleX += (1 - state.cat.scaleX) * Math.min(1, dt * 12);
      state.cat.scaleY += (1 - state.cat.scaleY) * Math.min(1, dt * 12);
      updateParticles(dt);
      updatePopups(dt);
      return;
    }

    // Active gameplay speed ramps up smoothly (slowed when hurt; boosted from litter box or hawk!)
    state.playTime += dt;
    // Smoothly glide cat to the horizontal center of the screen at the start of the run,
    // then gently zoom in slightly once centered!
    const centerCatX = getCatCenterX();
    state.cat.x += (centerCatX - state.cat.x) * Math.min(1, dt * 2.8);
    const centered = Math.abs(state.cat.x - centerCatX) < 18 || state.playTime > 1.25;
    const targetPlayZoom = centered ? 1.1 : 1.0;
    state.camera.zoom += (targetPlayZoom - state.camera.zoom) * Math.min(1, dt * 2.2);
    state.camera.worldX += ((state.cat.x + 30) - state.camera.worldX) * Math.min(1, dt * 3);
    state.camera.worldY += ((state.fenceY - 55) - state.camera.worldY) * Math.min(1, dt * 3);
    state.camera.screenX += (state.width * 0.5 - state.camera.screenX) * Math.min(1, dt * 3);
    state.camera.screenY += (state.height * 0.58 - state.camera.screenY) * Math.min(1, dt * 3);

    const baseSpeed = Math.min(720, 385 + state.distance * 0.0085);
    const slowMult = state.cat.slowTimer > 0 ? 0.68 : 1.0;
    const boostMult = state.cat.boostTimer > 0 ? 1.35 : 1.0;
    state.speed = state.hawkCarry ? baseSpeed * 1.48 : baseSpeed * slowMult * boostMult;
    const dx = state.speed * dt;
    state.scroll += dx;
    state.distance += dx;
    state.score += dx * 0.045;
    state.phaseFloat = (state.distance / 5200) % 4;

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

      // Rack up soaring bonus points!
      state.score += 480 * dt;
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

      if (carry.timer <= 0) {
        hawk.carrying = false;
        hawk.leaving = true;
        state.hawkCarry = null;
        cat.vy = -120;
        cat.jumpsLeft = 1;
        cat.invulnTimer = 1.4;
        addPopup(cat.x, cat.y - 60, 'SAFE DROP!', '#7ce8ff', 23);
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

    // Spawners (cleaner, less crowded pacing)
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
          cat.fartFuel = 0;
          cat.slowTimer = 0;
          cat.boostTimer = 2.2;
          cat.coyoteTimer = 0.14;
          cat.jumpsLeft = 1;
          cat.scaleX = 1.24;
          cat.scaleY = 0.82;
          const lostLbs = prevWeight - 12;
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
      if (!state.hawkCarry) {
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
        // Pulling ahead while soaring on the rare hawk or zooming from a litter box boost!
        dog.offset -= (state.hawkCarry ? 36 : 44) * dt;
        dog.runPhase += dt * 16;
      } else {
        // Dog matches the cat's speed until the cat eats its first lizard or bird,
        // then gradually gets slightly faster as the run goes on (capped so it stays fair!)
        const ramp = Math.min(10.0, state.distance * 0.00022);
        const baseCloseRate = state.hasEatenFirstPrey ? (8.5 + ramp) : 0;
        const closeRate = cat.slowTimer > 0 ? 58 : baseCloseRate;
        dog.offset += closeRate * dt;
        dog.runPhase += dt * (cat.slowTimer > 0 ? 22 : (state.hasEatenFirstPrey ? 16.5 + ramp * 0.35 : 14));

        if (dog.offset > -105 && dog.barkCooldown <= 0) {
          dog.barkCooldown = 2.4;
          sound.dogBark(false);
        }
      }

      dog.offset = Math.max(-235, dog.offset);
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
      } else if (state.mode === 'playing' || state.mode === 'paused') {
        togglePause();
      }
    } else if (e.code === 'Enter' || e.code === 'KeyR') {
      if (state.mode === 'gameover' && performance.now() - state.gameOverAt > 350) {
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

  startBtn.addEventListener('click', startGame);
  resumeBtn.addEventListener('click', togglePause);
  if (pauseMenuBtn) pauseMenuBtn.addEventListener('click', returnToTitle);
  restartBtn.addEventListener('click', returnToTitle);
  openShopTitleBtn.addEventListener('click', () => openShop('title'));
  openShopOverBtn.addEventListener('click', () => openShop('gameover'));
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
    update(dt);
    renderer.render(ctx, state);
    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
})();
