// Procedural Canvas 2D Art & Parallax Renderer for Mabel on the Fence

const CAT_SKINS = [
  {
    id: 'mabel',
    name: 'Mabel',
    breed: 'Russian Blue',
    price: 0,
    coatLight: '#96adc7',
    coatMid: '#6d8099',
    coatDark: '#4c5c73',
    headLight: '#9db3cc',
    headMid: '#6e819a',
    headDark: '#4f6078',
    cheek: '#7e92ad',
    belly: 'rgba(176, 198, 224, 0.34)',
    muzzle: '#8fa4bf',
    earBack: '#5a6b82',
    earFront: '#6c7f98',
    earInner: '#9aa0b5',
    tail: '#5e7087',
    tailStripe: 'rgba(166, 190, 219, 0.28)',
    pawBack: '#55667d',
    pawFront: '#6e819a',
    pawTip: '#8fa4bf',
    toeBean: '#8d7890',
    eyeInner: '#7bf59b',
    eyeMid: '#2ed573',
    eyeOuter: '#128a49',
    nose: '#3b4454',
    blush: 'rgba(218, 152, 182, 0.28)',
    pattern: 'russian'
  },
  {
    id: 'mittens',
    name: 'Mittens',
    breed: 'Tuxedo Cat',
    price: 500,
    coatLight: '#3d4554',
    coatMid: '#232833',
    coatDark: '#12151c',
    headLight: '#3c4452',
    headMid: '#222732',
    headDark: '#12151c',
    cheek: '#2d3340',
    belly: '#f5f8fc',
    muzzle: '#f5f8fc',
    earBack: '#1c202a',
    earFront: '#282e3b',
    earInner: '#f2a7bb',
    tail: '#202530',
    tailTip: '#f5f8fc',
    pawBack: '#202530',
    pawFront: '#272d3a',
    pawTip: '#ffffff',
    toeBean: '#ff9eb5',
    eyeInner: '#fff08a',
    eyeMid: '#ffbe2e',
    eyeOuter: '#c97b00',
    nose: '#ff8da8',
    blush: 'rgba(255, 134, 162, 0.34)',
    pattern: 'tuxedo'
  },
  {
    id: 'marmalade',
    name: 'Marmalade',
    breed: 'Orange Tabby',
    price: 500,
    coatLight: '#ffb35c',
    coatMid: '#f08232',
    coatDark: '#c25717',
    headLight: '#ffba69',
    headMid: '#f28738',
    headDark: '#c95c1a',
    cheek: '#f79c52',
    belly: '#fff0d6',
    muzzle: '#fff3de',
    earBack: '#d96b20',
    earFront: '#ed7f2f',
    earInner: '#ffb3c1',
    tail: '#e8792c',
    tailStripe: '#b0480e',
    stripeColor: '#b84b10',
    pawBack: '#d96b20',
    pawFront: '#f08535',
    pawTip: '#fff2db',
    toeBean: '#ff9eb5',
    eyeInner: '#d8ff7a',
    eyeMid: '#76d947',
    eyeOuter: '#2d8a22',
    nose: '#ff7d95',
    blush: 'rgba(255, 120, 140, 0.36)',
    pattern: 'tabby'
  },
  {
    id: 'mochi',
    name: 'Mochi',
    breed: 'Calico',
    price: 500,
    coatLight: '#ffffff',
    coatMid: '#f5efe6',
    coatDark: '#dcd2c4',
    headLight: '#ffffff',
    headMid: '#f7f1e8',
    headDark: '#dfd5c7',
    cheek: '#f5eee4',
    belly: '#ffffff',
    muzzle: '#ffffff',
    earBack: '#2a2e38',
    earFront: '#eb8234',
    earInner: '#ffb5c5',
    tail: '#2a2e38',
    tailStripe: '#eb8234',
    pawBack: '#e6ddd0',
    pawFront: '#f7f2eb',
    pawTip: '#ffffff',
    toeBean: '#ff9eb5',
    eyeInner: '#ffe878',
    eyeMid: '#f0a52b',
    eyeOuter: '#a66308',
    nose: '#ff8da8',
    blush: 'rgba(255, 134, 162, 0.38)',
    pattern: 'calico'
  },
  {
    id: 'nimbus',
    name: 'Nimbus',
    breed: 'Siamese',
    price: 500,
    coatLight: '#fff8ec',
    coatMid: '#efe0c8',
    coatDark: '#d1ba9a',
    headLight: '#fff7e8',
    headMid: '#ecdac0',
    headDark: '#c9b08e',
    cheek: '#e6d2b5',
    belly: '#fff9f0',
    muzzle: '#543c2e',
    earBack: '#4a3427',
    earFront: '#5c4132',
    earInner: '#9e8270',
    tail: '#4f382b',
    tailStripe: '#3a271d',
    pawBack: '#543c2e',
    pawFront: '#614636',
    pawTip: '#453024',
    toeBean: '#3a271d',
    eyeInner: '#a8ecff',
    eyeMid: '#38bdf8',
    eyeOuter: '#0369a1',
    nose: '#3a271d',
    blush: 'rgba(218, 152, 162, 0.25)',
    pattern: 'siamese'
  }
];

window.CAT_SKINS = CAT_SKINS;

function getSkinById(id) {
  return CAT_SKINS.find((s) => s.id === id) || CAT_SKINS[0];
}

// Unified 10-minute real-time Day/Night cycle shared across Title, Level 1, and Level 2!
// Starts at 0 (Morning) when you first open the game -> Sunset -> Twilight -> Night -> back to Morning in 10 minutes.
window.GAME_START_MS = performance.now();
window.getDayPhase = function () {
  const elapsedSec = (performance.now() - window.GAME_START_MS) / 1000;
  return ((elapsedSec / 600) * 4) % 4;
};

const SKY_PHASES = [
  {
    // Fresh Sunny Morning (starts here when you first open the game!)
    top: [74, 168, 245],
    mid: [158, 214, 250],
    bot: [255, 236, 194],
    sunColor: '#fff8d4',
    sunGlow: 'rgba(255, 232, 152, 0.6)',
    hillFar: '#6b8cc2',
    hillNear: '#4d6ea1',
    house: '#3b4a6e',
    windowAlpha: 0.14,
    tree: '#2e5952',
    bush: '#26543f',
    starAlpha: 0,
    fireflyAlpha: 0.08,
    cloudFill: 'rgba(255, 252, 248, 0.9)',
    cloudRim: 'rgba(255, 238, 198, 0.92)'
  },
  {
    // Sunset Glow
    top: [54, 42, 112],
    mid: [212, 86, 122],
    bot: [255, 168, 102],
    sunColor: '#ffd384',
    sunGlow: 'rgba(255, 118, 92, 0.58)',
    hillFar: '#53356b',
    hillNear: '#3b2554',
    house: '#2a1c42',
    windowAlpha: 0.72,
    tree: '#242342',
    bush: '#1d2b36',
    starAlpha: 0.35,
    fireflyAlpha: 0.55,
    cloudFill: 'rgba(255, 178, 156, 0.65)',
    cloudRim: 'rgba(255, 222, 146, 0.9)'
  },
  {
    // Neon Twilight
    top: [20, 22, 62],
    mid: [72, 44, 118],
    bot: [146, 74, 134],
    sunColor: '#ffe9b8',
    sunGlow: 'rgba(202, 138, 255, 0.4)',
    hillFar: '#2e2459',
    hillNear: '#211945',
    house: '#171333',
    windowAlpha: 0.96,
    tree: '#151936',
    bush: '#13212e',
    starAlpha: 0.85,
    fireflyAlpha: 0.95,
    cloudFill: 'rgba(130, 96, 178, 0.45)',
    cloudRim: 'rgba(232, 158, 212, 0.6)'
  },
  {
    // Starry Midnight
    top: [11, 15, 38],
    mid: [26, 38, 82],
    bot: [56, 68, 118],
    sunColor: '#eef5ff',
    sunGlow: 'rgba(154, 198, 255, 0.36)',
    hillFar: '#1d2852',
    hillNear: '#151e40',
    house: '#10152e',
    windowAlpha: 0.85,
    tree: '#0f1c2e',
    bush: '#0e1f26',
    starAlpha: 1.0,
    fireflyAlpha: 1.0,
    cloudFill: 'rgba(72, 92, 146, 0.38)',
    cloudRim: 'rgba(176, 206, 255, 0.45)'
  }
];

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpRGB(c1, c2, t) {
  const r = Math.round(lerp(c1[0], c2[0], t));
  const g = Math.round(lerp(c1[1], c2[1], t));
  const b = Math.round(lerp(c1[2], c2[2], t));
  return `rgb(${r},${g},${b})`;
}

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function lerpHex(h1, h2, t) {
  return lerpRGB(hexToRgb(h1), hexToRgb(h2), t);
}

class GameRenderer {
  constructor() {
    // Pre-generate deterministic decorative scenery elements
    this.stars = Array.from({ length: 75 }, (_, i) => ({
      x: ((i * 197) % 1000) / 1000,
      y: ((i * 353) % 550) / 1000,
      r: 0.8 + (i % 3) * 0.7,
      phase: i * 0.9
    }));

    this.clouds = Array.from({ length: 9 }, (_, i) => ({
      x: i * 240 + (i % 2) * 80,
      y: 0.1 + ((i * 37) % 28) / 100,
      scale: 0.75 + (i % 4) * 0.25,
      speed: 10 + (i % 3) * 6
    }));

    this.houses = Array.from({ length: 14 }, (_, i) => ({
      w: 85 + (i * 29) % 65,
      h: 72 + (i * 43) % 64,
      roofH: 34 + (i * 17) % 28,
      gap: 28 + (i * 19) % 52,
      chimney: i % 2 === 0,
      windows: 2 + (i % 3),
      hasTree: i % 3 !== 1
    }));

    this.fireflies = Array.from({ length: 28 }, (_, i) => ({
      x: ((i * 239) % 1000) / 1000,
      y: 0.42 + ((i * 131) % 42) / 100,
      phase: i * 1.37,
      speed: 0.5 + (i % 4) * 0.25
    }));
  }

  getPalette(phaseFloat) {
    const count = SKY_PHASES.length;
    const wrapped = ((phaseFloat % count) + count) % count;
    const i0 = Math.floor(wrapped);
    const i1 = (i0 + 1) % count;
    const t = wrapped - i0;
    const p0 = SKY_PHASES[i0];
    const p1 = SKY_PHASES[i1];

    return {
      top: lerpRGB(p0.top, p1.top, t),
      mid: lerpRGB(p0.mid, p1.mid, t),
      bot: lerpRGB(p0.bot, p1.bot, t),
      sunColor: lerpHex(p0.sunColor, p1.sunColor, t),
      sunGlow: t < 0.5 ? p0.sunGlow : p1.sunGlow,
      hillFar: lerpHex(p0.hillFar, p1.hillFar, t),
      hillNear: lerpHex(p0.hillNear, p1.hillNear, t),
      house: lerpHex(p0.house, p1.house, t),
      windowAlpha: lerp(p0.windowAlpha, p1.windowAlpha, t),
      tree: lerpHex(p0.tree, p1.tree, t),
      bush: lerpHex(p0.bush, p1.bush, t),
      starAlpha: lerp(p0.starAlpha, p1.starAlpha, t),
      fireflyAlpha: lerp(p0.fireflyAlpha, p1.fireflyAlpha, t),
      cloudFill: t < 0.5 ? p0.cloudFill : p1.cloudFill,
      cloudRim: t < 0.5 ? p0.cloudRim : p1.cloudRim,
      isNight: wrapped > 2.35 && wrapped < 3.75
    };
  }

  render(ctx, state) {
    const { width: w, height: h, fenceY, time, scroll, phaseFloat } = state;
    const pal = this.getPalette(phaseFloat);

    ctx.save();
    // Apply cinematic camera zoom (close-up on couch -> slow zoom out -> slight zoom in when centered!)
    const cam = state.camera;
    if (cam && Math.abs(cam.zoom - 1) > 0.002) {
      ctx.translate(cam.screenX, cam.screenY);
      ctx.scale(cam.zoom, cam.zoom);
      ctx.translate(-cam.worldX, -cam.worldY);
    }

    // Apply subtle screen shake only during active gameplay/cutscenes (never on pause, gameover, victory, or menus!)
    if ((state.mode === 'playing' || state.mode === 'intro' || state.mode === 'outro') && state.shake > 0.2) {
      const sx = (Math.random() - 0.5) * state.shake * 2;
      const sy = (Math.random() - 0.5) * state.shake * 2;
      ctx.translate(sx, sy);
    }

    this.drawSky(ctx, w, h, fenceY, time, pal);
    this.drawClouds(ctx, w, h, time, scroll, pal);
    this.drawHills(ctx, w, fenceY, scroll, pal);
    this.drawNeighborhood(ctx, w, fenceY, scroll, time, pal);
    this.drawGardenBackyard(ctx, w, fenceY, scroll, time, pal);
    this.drawFence(ctx, w, h, state.fenceSegments, fenceY, scroll);

    // Draw plants on/behind fence rail
    for (const plant of state.plants) {
      this.drawPlant(ctx, plant, plant.baseY != null ? plant.baseY : fenceY, time);
    }

    // Draw rare litter boxes on top of fence!
    if (state.litterBoxes) {
      for (const box of state.litterBoxes) {
        this.drawLitterBox(ctx, box, box.baseY != null ? box.baseY : fenceY, time);
      }
    }

    // Draw moving hazards (unlocked at 50,000+ score!)
    if (state.hazards) {
      for (const hz of state.hazards) {
        this.drawHazard(ctx, hz, time);
      }
    }

    // Draw lizards on top of fence
    for (const lizard of state.lizards) {
      this.drawLizard(ctx, lizard, lizard.y != null ? lizard.y : fenceY, time);
    }

    // Draw birds in the sky
    for (const bird of state.birds) {
      this.drawBird(ctx, bird, time);
    }

    // Draw rare hawks!
    if (state.hawks) {
      for (const hawk of state.hawks) {
        if (!hawk.carrying) this.drawHawk(ctx, hawk, time);
      }
    }

    // Draw collectible Golden Fish Treats
    if (state.treats) {
      for (const treat of state.treats) {
        this.drawTreat(ctx, treat, time);
      }
    }

    // Draw cozy couch & water bucket on title screen, shop (from title), wake-up intro, distant goal couch, and 50k outro!
    const isSleepingOnTitle = state.mode === 'title' || (state.mode === 'shop' && state.intro && state.intro.onTitleCouch);
    const isOutro = (state.mode === 'outro' || state.mode === 'victory' || (state.mode === 'shop' && state.outro)) && state.outro;
    if (isSleepingOnTitle || isOutro || state.goalCouch || (state.intro && state.intro.couchAlpha > 0.01)) {
      this.drawIntroCouchAndBucket(ctx, state, time);
    }

    // Draw the equipped cat (curled up sleeping on the couch on title screen, before splash, or after landing on couch in 50k outro!)
    const isSleepingInOutro = isOutro && state.outro.t >= 1.15;
    if (isSleepingOnTitle || isSleepingInOutro || (state.mode === 'intro' && state.intro && state.intro.t < 1.35)) {
      this.drawSleepingCatOnCouch(ctx, state, time);
    } else {
      this.drawCat(ctx, state.cat, state, time);
    }

    // Draw sitting raccoon saying "Just you wait..." during the 100k couch outro!
    if (isOutro) {
      this.drawSittingRaccoonOutro(ctx, state, time);
    }

    // Draw carrying hawk right on top of the cat's shoulders so its talons clutch the cat!
    if (state.hawkCarry && state.hawkCarry.hawk) {
      this.drawHawk(ctx, state.hawkCarry.hawk, time);
    }

    // Draw the chasing dog during gameplay (and when catching Mabel!)
    if (state.dog && state.dog.active) {
      this.drawDog(ctx, state.dog, state, time);
    }

    // Draw "PRESS SPACE / TAP TO RUN!" prompt once the cat has woken up and landed on the fence
    if (state.mode === 'intro' && state.intro && state.intro.readyToRun) {
      this.drawPressSpacePrompt(ctx, w, h, time);
    }

    // Draw particles & speed lines
    this.drawParticles(ctx, state.particles);
    if (state.combo >= 4 && state.mode === 'playing') {
      this.drawSpeedLines(ctx, w, h, time, state.combo);
    }

    // Subtle red edge pulse when the chasing dog is dangerously close!
    if (state.mode === 'playing' && state.dog && state.dog.active && state.dog.offset > -115) {
      const danger = Math.min(1, (state.dog.offset + 115) / 75);
      const pulse = 0.5 + 0.5 * Math.sin(time * 12);
      const edgeGrad = ctx.createLinearGradient(0, 0, w * 0.28, 0);
      edgeGrad.addColorStop(0, `rgba(255, 56, 86, ${danger * (0.22 + 0.16 * pulse)})`);
      edgeGrad.addColorStop(1, 'rgba(255, 56, 86, 0)');
      ctx.fillStyle = edgeGrad;
      ctx.fillRect(0, 0, w * 0.28, h);
    }

    // Floating score popups
    this.drawFloatingTexts(ctx, state.popups);

    // Subtle fireflies in foreground
    this.drawFireflies(ctx, w, h, time, pal.fireflyAlpha);

    ctx.restore();
  }

  drawSky(ctx, w, h, fenceY, time, pal) {
    const grad = ctx.createLinearGradient(0, -120, 0, fenceY + 140);
    grad.addColorStop(0, pal.top);
    grad.addColorStop(0.55, pal.mid);
    grad.addColorStop(1, pal.bot);
    ctx.fillStyle = grad;
    ctx.fillRect(-260, -240, w + 520, h + 480);

    // Stars
    if (pal.starAlpha > 0.02) {
      ctx.save();
      for (const s of this.stars) {
        const twinkle = 0.5 + 0.5 * Math.sin(time * 2.6 + s.phase);
        ctx.fillStyle = `rgba(255, 250, 232, ${pal.starAlpha * (0.35 + 0.65 * twinkle)})`;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * fenceY, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Sun or Moon
    const sunX = w * 0.76;
    const sunY = fenceY * 0.3;
    const sunR = Math.min(w, h) * 0.072;

    const halo = ctx.createRadialGradient(sunX, sunY, sunR * 0.3, sunX, sunY, sunR * 3.4);
    halo.addColorStop(0, pal.sunGlow);
    halo.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR * 3.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = pal.sunColor;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
    ctx.fill();

    if (pal.isNight) {
      // Crescent cutout look
      ctx.fillStyle = pal.top;
      ctx.beginPath();
      ctx.arc(sunX + sunR * 0.38, sunY - sunR * 0.16, sunR * 0.84, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawClouds(ctx, w, h, time, scroll, pal) {
    const span = w + 500;
    ctx.save();
    for (const c of this.clouds) {
      const cx = (((c.x - scroll * 0.04 - time * c.speed) % span) + span) % span - 250;
      const cy = c.y * h;
      const s = c.scale;

      ctx.fillStyle = pal.cloudRim;
      this._cloudShape(ctx, cx, cy + 3, s);
      ctx.fillStyle = pal.cloudFill;
      this._cloudShape(ctx, cx, cy, s);
    }
    ctx.restore();
  }

  _cloudShape(ctx, x, y, s) {
    ctx.beginPath();
    ctx.arc(x, y, 26 * s, 0, Math.PI * 2);
    ctx.arc(x + 26 * s, y - 10 * s, 32 * s, 0, Math.PI * 2);
    ctx.arc(x + 58 * s, y - 4 * s, 27 * s, 0, Math.PI * 2);
    ctx.arc(x + 80 * s, y + 6 * s, 20 * s, 0, Math.PI * 2);
    ctx.arc(x - 22 * s, y + 7 * s, 19 * s, 0, Math.PI * 2);
    ctx.fill();
  }

  drawHills(ctx, w, fenceY, scroll, pal) {
    // Far hill wave (extended past viewport edges for smooth camera zoom)
    ctx.fillStyle = pal.hillFar;
    ctx.beginPath();
    ctx.moveTo(-420, fenceY + 60);
    for (let x = -420; x <= w + 460; x += 40) {
      const worldX = x + scroll * 0.08;
      const y = fenceY - 125 - Math.sin(worldX * 0.0028) * 34 - Math.cos(worldX * 0.0013) * 22;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w + 460, fenceY + 60);
    ctx.closePath();
    ctx.fill();

    // Near hill wave
    ctx.fillStyle = pal.hillNear;
    ctx.beginPath();
    ctx.moveTo(-420, fenceY + 60);
    for (let x = -420; x <= w + 460; x += 36) {
      const worldX = x + scroll * 0.14;
      const y = fenceY - 82 - Math.sin(worldX * 0.0042 + 1.4) * 24 - Math.cos(worldX * 0.002) * 14;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w + 460, fenceY + 60);
    ctx.closePath();
    ctx.fill();
  }

  drawNeighborhood(ctx, w, fenceY, scroll, time, pal) {
    const patternW = this.houses.reduce((sum, h) => sum + h.w + h.gap, 0);
    const offset = ((scroll * 0.24) % patternW + patternW) % patternW;
    const baseY = fenceY - 22;

    // Draw 2 loops to cover viewport
    for (let loop = -1; loop <= 1; loop++) {
      let cursor = loop * patternW - offset;
      for (const h of this.houses) {
        if (cursor + h.w + h.gap > -100 && cursor < w + 120) {
          // Optional backyard tree next to house
          if (h.hasTree) {
            const tx = cursor + h.w + h.gap * 0.52;
            const sway = Math.sin(time * 1.4 + cursor * 0.02) * 3;
            ctx.fillStyle = pal.tree;
            ctx.fillRect(tx - 6, baseY - 68, 12, 68);
            ctx.beginPath();
            ctx.arc(tx + sway, baseY - 82, 34, 0, Math.PI * 2);
            ctx.arc(tx - 20 + sway * 0.7, baseY - 68, 24, 0, Math.PI * 2);
            ctx.arc(tx + 20 + sway * 0.7, baseY - 66, 25, 0, Math.PI * 2);
            ctx.fill();
          }

          // House silhouette
          ctx.fillStyle = pal.house;
          ctx.fillRect(cursor, baseY - h.h, h.w, h.h + 28);

          // Peaked roof
          ctx.beginPath();
          ctx.moveTo(cursor - 10, baseY - h.h + 2);
          ctx.lineTo(cursor + h.w / 2, baseY - h.h - h.roofH);
          ctx.lineTo(cursor + h.w + 10, baseY - h.h + 2);
          ctx.closePath();
          ctx.fill();

          if (h.chimney) {
            ctx.fillRect(cursor + h.w * 0.72, baseY - h.h - h.roofH * 0.85, 13, 28);
          }

          // Warm glowing windows
          if (pal.windowAlpha > 0.05) {
            const winW = 14;
            const winH = 18;
            const spacing = h.w / (h.windows + 1);
            ctx.fillStyle = `rgba(255, 224, 130, ${pal.windowAlpha})`;
            for (let i = 1; i <= h.windows; i++) {
              const wx = cursor + spacing * i - winW / 2;
              const wy = baseY - h.h + 18;
              ctx.fillRect(wx, wy, winW, winH);
            }
          }
        }
        cursor += h.w + h.gap;
      }
    }
  }

  drawGardenBackyard(ctx, w, fenceY, scroll, time, pal) {
    // Lush scrolling bushes behind the fence (extended for camera zoom)
    ctx.fillStyle = pal.bush;
    const step = 64;
    const shift = (scroll * 0.48) % step;
    ctx.beginPath();
    ctx.moveTo(-420, fenceY + 60);
    for (let x = -420; x <= w + 460; x += step) {
      const idx = Math.floor((x + scroll * 0.48) / step);
      const r = 28 + Math.abs(Math.sin(idx * 2.1)) * 20;
      const bx = x - shift;
      const sway = Math.sin(time * 1.8 + idx) * 2;
      ctx.arc(bx + sway, fenceY - 4, r, Math.PI, 0);
    }
    ctx.lineTo(w + 460, fenceY + 60);
    ctx.closePath();
    ctx.fill();
  }

  drawFence(ctx, w, h, segments, fallbackFenceY, scroll) {
    const segs = segments && segments.length > 0
      ? segments
      : [{ x: -420, w: w + 840, y: fallbackFenceY }];
    const plankW = 54;

    // Pass 1: Draw all fence segments (planks aligned cleanly to each segment start!)
    for (const seg of segs) {
      if (seg.x + seg.w < -440 || seg.x > w + 440) continue;
      const sx = Math.floor(seg.x);
      const sw = Math.ceil(seg.w) + 2;
      const fy = Math.round(seg.y);
      const fenceDepth = h - fy + 520;

      ctx.save();
      ctx.beginPath();
      ctx.rect(sx, fy - 12, sw, fenceDepth + 20);
      ctx.clip();

      // Base backdrop behind gaps
      ctx.fillStyle = '#241614';
      ctx.fillRect(sx, fy, sw, fenceDepth);

      // Vertical wooden planks aligned cleanly to this segment's start so no thin slivers appear at posts!
      const plankCount = Math.ceil(sw / plankW) + 1;
      for (let p = 0; p < plankCount; p++) {
        const x = sx + p * plankW;
        const idx = p + Math.round((seg.seed || 0) * 10);
        const tone = (Math.sin(idx * 12.9898) * 43758.5453) % 1;
        const shade = Math.abs(tone);

        const r = Math.round(138 + shade * 28);
        const g = Math.round(86 + shade * 20);
        const b = Math.round(56 + shade * 14);
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillRect(x + 2, fy + 14, plankW - 4, fenceDepth);

        // Subtle wood grain streaks
        ctx.fillStyle = 'rgba(64, 34, 18, 0.16)';
        ctx.fillRect(x + 11 + (Math.abs(idx) % 3) * 4, fy + 18, 3, fenceDepth);
        ctx.fillRect(x + 32, fy + 24, 2, fenceDepth);

        // Highlight edge
        ctx.fillStyle = 'rgba(255, 218, 178, 0.14)';
        ctx.fillRect(x + 3, fy + 16, 2, fenceDepth);

        // Nail heads
        ctx.fillStyle = '#3d251b';
        ctx.beginPath();
        ctx.arc(x + 12, fy + 34, 2.6, 0, Math.PI * 2);
        ctx.arc(x + plankW - 12, fy + 34, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }

      // Horizontal cross-beam lower down
      ctx.fillStyle = '#6f422a';
      ctx.fillRect(sx, fy + 86, sw, 18);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
      ctx.fillRect(sx, fy + 104, sw, 7);

      // Top fence cap rail (where Mabel runs!)
      const railGrad = ctx.createLinearGradient(0, fy - 4, 0, fy + 20);
      railGrad.addColorStop(0, '#c88c5d');
      railGrad.addColorStop(0.28, '#a66b41');
      railGrad.addColorStop(1, '#704125');
      ctx.fillStyle = railGrad;
      ctx.fillRect(sx, fy - 2, sw, 20);

      // Crisp sunlit top bevel highlight
      ctx.fillStyle = 'rgba(255, 236, 204, 0.48)';
      ctx.fillRect(sx, fy - 2, sw, 3);

      // Drop shadow under top rail
      ctx.fillStyle = 'rgba(20, 10, 8, 0.36)';
      ctx.fillRect(sx, fy + 18, sw, 9);

      ctx.restore();
    }

    // Pass 2: Draw one clean shared wooden divider post at every seam, capped at the TALLER of the two fences!
    for (let i = 1; i < segs.length; i++) {
      const prev = segs[i - 1];
      const curr = segs[i];
      const sx = Math.round(curr.x);
      if (sx < -420 || sx > w + 420) continue;

      const topY = Math.round(Math.min(prev.y, curr.y));
      const postW = 20;
      const postX = sx - postW / 2;
      const postDepth = h - topY + 520;

      // Subtle shadow behind post on both sides
      ctx.fillStyle = 'rgba(18, 10, 6, 0.32)';
      ctx.fillRect(postX - 3, topY - 4, postW + 6, postDepth);

      // Sturdy cedar post body
      const postGrad = ctx.createLinearGradient(postX, 0, postX + postW, 0);
      postGrad.addColorStop(0, '#8f5734');
      postGrad.addColorStop(0.35, '#b87a4e');
      postGrad.addColorStop(1, '#5c331c');
      ctx.fillStyle = postGrad;
      ctx.fillRect(postX, topY - 6, postW, postDepth);

      // Clean beveled wooden pyramid cap right on top of the post
      ctx.fillStyle = '#d49a68';
      ctx.beginPath();
      ctx.roundRect(postX - 4, topY - 11, postW + 8, 7, [3, 3, 1, 1]);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 242, 218, 0.55)';
      ctx.fillRect(postX - 3, topY - 11, postW + 6, 2);
      ctx.fillStyle = 'rgba(24, 12, 6, 0.35)';
      ctx.fillRect(postX - 3, topY - 4, postW + 6, 3);
    }
  }

  drawPlant(ctx, plant, fenceY, time) {
    const { x, w, h, kind, phase } = plant;
    const cx = x + w / 2;
    const sway = Math.sin(time * 3.1 + phase) * 3;

    ctx.save();
    // Ground contact shadow on fence
    ctx.fillStyle = 'rgba(20, 10, 8, 0.32)';
    ctx.beginPath();
    ctx.ellipse(cx, fenceY + 2, w * 0.48, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    if (kind === 'cactus') {
      // Terracotta pot
      const potW = w * 0.72;
      const potH = 18;
      ctx.fillStyle = '#c85d3b';
      ctx.beginPath();
      ctx.moveTo(cx - potW / 2, fenceY - potH);
      ctx.lineTo(cx + potW / 2, fenceY - potH);
      ctx.lineTo(cx + potW * 0.38, fenceY);
      ctx.lineTo(cx - potW * 0.38, fenceY);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#e0724c';
      ctx.fillRect(cx - potW * 0.56, fenceY - potH - 5, potW * 1.12, 7);

      // Main cactus body
      const bodyH = h - potH;
      ctx.fillStyle = '#2d9d5f';
      ctx.beginPath();
      ctx.roundRect(cx - 14, fenceY - h, 28, bodyH, [14, 14, 4, 4]);
      ctx.fill();

      // Left arm
      ctx.beginPath();
      ctx.roundRect(cx - 28, fenceY - h * 0.72, 16, 10, 5);
      ctx.roundRect(cx - 28, fenceY - h * 0.92, 10, h * 0.25, 5);
      ctx.fill();

      // Right arm
      ctx.beginPath();
      ctx.roundRect(cx + 12, fenceY - h * 0.62, 16, 10, 5);
      ctx.roundRect(cx + 18, fenceY - h * 0.84, 10, h * 0.26, 5);
      ctx.fill();

      // Vertical ribs
      ctx.strokeStyle = 'rgba(18, 86, 46, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 5, fenceY - h + 6);
      ctx.lineTo(cx - 5, fenceY - potH - 2);
      ctx.moveTo(cx + 5, fenceY - h + 6);
      ctx.lineTo(cx + 5, fenceY - potH - 2);
      ctx.stroke();

      // Spines
      ctx.strokeStyle = '#fff3c4';
      ctx.lineWidth = 1.6;
      for (let sy = fenceY - h + 12; sy < fenceY - potH - 4; sy += 11) {
        ctx.beginPath();
        ctx.moveTo(cx - 14, sy);
        ctx.lineTo(cx - 19, sy - 2);
        ctx.moveTo(cx + 14, sy);
        ctx.lineTo(cx + 19, sy - 2);
        ctx.stroke();
      }

      // Cute pink flower on top
      ctx.fillStyle = '#ff6b9d';
      ctx.beginPath();
      ctx.arc(cx - 5, fenceY - h - 2, 5, 0, Math.PI * 2);
      ctx.arc(cx + 5, fenceY - h - 2, 5, 0, Math.PI * 2);
      ctx.arc(cx, fenceY - h - 6, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffe066';
      ctx.beginPath();
      ctx.arc(cx, fenceY - h - 2, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 'rose') {
      // Thorny climbing rose bush
      ctx.fillStyle = '#1f6e43';
      const blobs = [
        { ox: -14, oy: -16, r: 17 },
        { ox: 14, oy: -15, r: 16 },
        { ox: 0, oy: -32, r: 20 },
        { ox: -12, oy: -38, r: 14 },
        { ox: 13, oy: -36, r: 14 },
        { ox: 0, oy: -h + 16, r: 16 }
      ];
      for (const b of blobs) {
        ctx.beginPath();
        ctx.arc(cx + b.ox + sway * 0.5, fenceY + b.oy, b.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Brighter leaves
      ctx.fillStyle = '#33a35e';
      ctx.beginPath();
      ctx.arc(cx - 7 + sway * 0.6, fenceY - 26, 11, 0, Math.PI * 2);
      ctx.arc(cx + 9 + sway * 0.6, fenceY - 40, 10, 0, Math.PI * 2);
      ctx.fill();

      // Thorns sticking out
      ctx.fillStyle = '#f2d399';
      const thorns = [
        [cx - 26, fenceY - 22, -7, -4],
        [cx + 26, fenceY - 26, 7, -4],
        [cx - 18, fenceY - h + 14, -6, -6],
        [cx + 18, fenceY - h + 16, 6, -6]
      ];
      for (const [tx, ty, dx, dy] of thorns) {
        ctx.beginPath();
        ctx.moveTo(tx, ty - 3);
        ctx.lineTo(tx + dx, ty + dy);
        ctx.lineTo(tx, ty + 3);
        ctx.closePath();
        ctx.fill();
      }

      // Crimson roses
      const roses = [
        [cx - 12 + sway * 0.6, fenceY - 34],
        [cx + 10 + sway * 0.7, fenceY - 24],
        [cx + 1 + sway * 0.8, fenceY - h + 14]
      ];
      for (const [rx, ry] of roses) {
        ctx.fillStyle = '#ff3864';
        ctx.beginPath();
        ctx.arc(rx, ry, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ff8fab';
        ctx.beginPath();
        ctx.arc(rx - 1.5, ry - 1.5, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (kind === 'agave') {
      // Spiky teal-green agave blades
      const blades = [
        { angle: -0.78, len: h * 0.78, color: '#1b7a6e' },
        { angle: 0.78, len: h * 0.78, color: '#1b7a6e' },
        { angle: -0.42, len: h * 0.94, color: '#28a38c' },
        { angle: 0.42, len: h * 0.94, color: '#28a38c' },
        { angle: 0, len: h * 1.05, color: '#3bc4a5' }
      ];
      for (const b of blades) {
        ctx.save();
        ctx.translate(cx, fenceY);
        ctx.rotate(b.angle + sway * 0.012);
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.moveTo(-9, 0);
        ctx.quadraticCurveTo(-8, -b.len * 0.6, 0, -b.len);
        ctx.quadraticCurveTo(8, -b.len * 0.6, 9, 0);
        ctx.closePath();
        ctx.fill();
        // Sharp cream tip
        ctx.fillStyle = '#ffe9b0';
        ctx.beginPath();
        ctx.moveTo(-2.5, -b.len + 10);
        ctx.lineTo(0, -b.len - 4);
        ctx.lineTo(2.5, -b.len + 10);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    } else {
      // Chomper snap-plant
      ctx.strokeStyle = '#2d9950';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx, fenceY);
      ctx.quadraticCurveTo(cx + sway * 1.5, fenceY - h * 0.5, cx + sway, fenceY - h + 18);
      ctx.stroke();

      // Base leaves
      ctx.fillStyle = '#258544';
      ctx.beginPath();
      ctx.ellipse(cx - 14, fenceY - 6, 15, 7, -0.3, 0, Math.PI * 2);
      ctx.ellipse(cx + 14, fenceY - 6, 15, 7, 0.3, 0, Math.PI * 2);
      ctx.fill();

      // Snapping bulb head
      const hx = cx + sway;
      const hy = fenceY - h + 18;
      const mouth = 0.25 + Math.abs(Math.sin(time * 5 + phase)) * 0.35;
      ctx.save();
      ctx.translate(hx, hy);
      // Upper jaw
      ctx.fillStyle = '#9c36b5';
      ctx.beginPath();
      ctx.arc(0, 0, 16, Math.PI + mouth, Math.PI * 2 - 0.1);
      ctx.lineTo(0, 0);
      ctx.fill();
      // Lower jaw
      ctx.fillStyle = '#c2255c';
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0.1, Math.PI - mouth);
      ctx.lineTo(0, 0);
      ctx.fill();
      // Cute white teeth
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.moveTo(-12, -3);
      ctx.lineTo(-9, 2);
      ctx.lineTo(-6, -3);
      ctx.fill();
      // Spots
      ctx.fillStyle = '#ffd43b';
      ctx.beginPath();
      ctx.arc(5, -7, 2.5, 0, Math.PI * 2);
      ctx.arc(9, 6, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  drawHazard(ctx, hz, time) {
    ctx.save();
    ctx.translate(hz.x, hz.y);

    // Subtle crimson danger aura so moving obstacles stand out clearly from edible prey!
    const aura = ctx.createRadialGradient(0, 0, 5, 0, 0, 30);
    aura.addColorStop(0, 'rgba(255, 71, 87, 0.42)');
    aura.addColorStop(1, 'rgba(255, 71, 87, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, 30, 0, Math.PI * 2);
    ctx.fill();

    if (hz.kind === 'tumbleweed') {
      // Rolling spiky bur-ball / tumbleweed bouncing along the fence!
      ctx.rotate(hz.rot);
      ctx.fillStyle = '#8d5524';
      ctx.beginPath();
      ctx.arc(0, 0, 17, 0, Math.PI * 2);
      ctx.fill();

      // Tangled inner twigs
      ctx.strokeStyle = '#5c3312';
      ctx.lineWidth = 2.4;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.arc(0, 0, 10, i * 1.4, i * 1.4 + 2.2);
        ctx.stroke();
      }

      // Sharp outer spines
      ctx.fillStyle = '#ffe08a';
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI * 2) / 10;
        ctx.save();
        ctx.rotate(a);
        ctx.beginPath();
        ctx.moveTo(14, -3);
        ctx.lineTo(23, 0);
        ctx.lineTo(14, 3);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    } else {
      // Swooping angry black-and-yellow buzzing wasp!
      const wing = Math.sin(time * 44 + hz.phase) * 9;
      // Translucent buzzing wings
      ctx.fillStyle = 'rgba(235, 248, 255, 0.78)';
      ctx.beginPath();
      ctx.ellipse(2, -10 - wing * 0.5, 11, 5.5, -0.35, 0, Math.PI * 2);
      ctx.ellipse(7, -8 + wing * 0.5, 9, 4.5, 0.25, 0, Math.PI * 2);
      ctx.fill();

      // Striped body
      ctx.fillStyle = '#ffd43b';
      ctx.beginPath();
      ctx.ellipse(0, 0, 16, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1a1a22';
      ctx.fillRect(-5, -9, 4.5, 18);
      ctx.fillRect(3, -9, 4.5, 18);

      // Sharp stinger in back
      ctx.fillStyle = '#1a1a22';
      ctx.beginPath();
      ctx.moveTo(15, -2.5);
      ctx.lineTo(24, 0.5);
      ctx.lineTo(15, 3);
      ctx.closePath();
      ctx.fill();

      // Angry red eye & brow
      ctx.fillStyle = '#ff3838';
      ctx.beginPath();
      ctx.arc(-10, -2, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#1a1a22';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-14, -6);
      ctx.lineTo(-7, -3.5);
      ctx.stroke();
    }

    ctx.restore();
  }

  drawLitterBox(ctx, box, fenceY, time) {
    const cx = box.x;
    const pulse = 0.75 + 0.25 * Math.sin(time * 6 + box.phase);

    ctx.save();
    // Shimmering mint-gold aura so players immediately spot the rare litter box!
    const aura = ctx.createRadialGradient(cx, fenceY - 14, 6, cx, fenceY - 14, 46);
    aura.addColorStop(0, `rgba(110, 247, 183, ${0.42 * pulse})`);
    aura.addColorStop(1, 'rgba(110, 247, 183, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, fenceY - 14, 46, 0, Math.PI * 2);
    ctx.fill();

    // Ground shadow
    ctx.fillStyle = 'rgba(18, 10, 8, 0.34)';
    ctx.beginPath();
    ctx.ellipse(cx, fenceY + 2, 34, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Mounded sandy kitty litter inside
    ctx.fillStyle = '#e5cfa3';
    ctx.beginPath();
    ctx.ellipse(cx, fenceY - 22, 26, 8, 0, Math.PI, 0);
    ctx.fill();
    // Speckled litter grains
    ctx.fillStyle = '#bfa373';
    ctx.beginPath();
    ctx.arc(cx - 10, fenceY - 24, 1.8, 0, Math.PI * 2);
    ctx.arc(cx + 4, fenceY - 26, 2, 0, Math.PI * 2);
    ctx.arc(cx + 13, fenceY - 23, 1.6, 0, Math.PI * 2);
    ctx.fill();

    // Cute little yellow litter scoop sticking out the right side
    ctx.save();
    ctx.translate(cx + 22, fenceY - 26);
    ctx.rotate(0.45);
    ctx.fillStyle = '#ffd43b';
    ctx.fillRect(-2.5, -14, 5, 16);
    ctx.beginPath();
    ctx.roundRect(-6, -18, 12, 7, 3);
    ctx.fill();
    ctx.restore();

    // Teal plastic litter tray body (trapezoid)
    const trayGrad = ctx.createLinearGradient(cx, fenceY - 22, cx, fenceY);
    trayGrad.addColorStop(0, '#38d9a9');
    trayGrad.addColorStop(1, '#12b886');
    ctx.fillStyle = trayGrad;
    ctx.beginPath();
    ctx.moveTo(cx - 32, fenceY - 21);
    ctx.lineTo(cx + 32, fenceY - 21);
    ctx.lineTo(cx + 27, fenceY);
    ctx.lineTo(cx - 27, fenceY);
    ctx.closePath();
    ctx.fill();

    // Crisp white top rim
    ctx.fillStyle = '#f8f9fa';
    ctx.beginPath();
    ctx.roundRect(cx - 35, fenceY - 25, 70, 6, 3);
    ctx.fill();

    // Cute paw print emblem on the front of the tray
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.beginPath();
    ctx.arc(cx, fenceY - 9, 4, 0, Math.PI * 2);
    ctx.arc(cx - 5, fenceY - 14, 2, 0, Math.PI * 2);
    ctx.arc(cx, fenceY - 16, 2, 0, Math.PI * 2);
    ctx.arc(cx + 5, fenceY - 14, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  drawLizard(ctx, liz, fenceY, time) {
    const x = liz.x;
    const y = fenceY - 8;
    const wiggle = Math.sin(time * (liz.climbing ? 28 : 18) + liz.phase);

    ctx.save();
    ctx.translate(x, y);

    if (liz.climbing) {
      // Rotate lizard vertically along the fence post as it climbs up or down!
      ctx.rotate(liz.climbDir < 0 ? -Math.PI * 0.48 : Math.PI * 0.48);
    }

    // Subtle emerald glow so prey reads as tasty & collectible
    ctx.fillStyle = 'rgba(77, 230, 160, 0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 26, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Wiggling tail
    const dir = liz.climbing ? 1 : liz.facing;
    ctx.scale(dir, 1);

    ctx.strokeStyle = '#2ed573';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-10, 1);
    ctx.quadraticCurveTo(-20, -4 + wiggle * 5, -29, 2 - wiggle * 5);
    ctx.stroke();

    // Scurrying / climbing little legs
    ctx.strokeStyle = '#1eae59';
    ctx.lineWidth = 2.6;
    const legAmp = liz.climbing ? 5.5 : 3;
    ctx.beginPath();
    ctx.moveTo(-6, 3);
    ctx.lineTo(-9 + wiggle * legAmp, 8);
    ctx.moveTo(6, 3);
    ctx.lineTo(9 - wiggle * legAmp, 8);
    if (liz.climbing) {
      ctx.moveTo(-5, -3);
      ctx.lineTo(-8 - wiggle * legAmp, -8);
      ctx.moveTo(5, -3);
      ctx.lineTo(8 + wiggle * legAmp, -8);
    }
    ctx.stroke();

    // Body
    ctx.fillStyle = '#4de6a0';
    ctx.beginPath();
    ctx.ellipse(0, 1, 13, 6.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Dorsal stripe
    ctx.fillStyle = '#b8ff9c';
    ctx.beginPath();
    ctx.ellipse(-1, -1.5, 9, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Head
    ctx.fillStyle = '#4de6a0';
    ctx.beginPath();
    ctx.ellipse(13, -1, 7.5, 5.2, -0.15, 0, Math.PI * 2);
    ctx.fill();

    // Eye
    ctx.fillStyle = '#18241d';
    ctx.beginPath();
    ctx.arc(15.5, -2.5, 2.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(16.1, -3.1, 0.8, 0, Math.PI * 2);
    ctx.fill();

    // Occasional flicking tongue
    if (Math.sin(time * 5 + liz.phase) > 0.72) {
      ctx.strokeStyle = '#ff6b81';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(20, -1);
      ctx.lineTo(26, -1 + wiggle * 1.5);
      ctx.stroke();
    }

    ctx.restore();
  }

  drawBird(ctx, bird, time) {
    const flap = Math.sin(time * bird.flapSpeed + bird.phase);
    const wingY = flap * 14;

    ctx.save();
    ctx.translate(bird.x, bird.y);

    // Subtle glowing aura for readability in the sky
    const auraColor = bird.isGolden ? 'rgba(255, 224, 92, 0.42)' : 'rgba(255, 255, 255, 0.16)';
    ctx.fillStyle = auraColor;
    ctx.beginPath();
    ctx.arc(0, 0, bird.isGolden ? 26 : 20, 0, Math.PI * 2);
    ctx.fill();

    // Palette by species
    let bodyColor = '#38bdf8';
    let bellyColor = '#e0f2fe';
    let wingColor = '#0284c7';
    if (bird.species === 'cardinal') {
      bodyColor = '#ff4757';
      bellyColor = '#ff8fa3';
      wingColor = '#c0392b';
    } else if (bird.species === 'finch') {
      bodyColor = '#ffd43b';
      bellyColor = '#fff3bf';
      wingColor = '#f59f00';
    } else if (bird.isGolden) {
      bodyColor = '#ffe066';
      bellyColor = '#ffffff';
      wingColor = '#ff9f1c';
    }

    // Birds fly right-to-left (facing left)
    // Back wing
    ctx.fillStyle = wingColor;
    ctx.beginPath();
    ctx.moveTo(-2, -2);
    ctx.quadraticCurveTo(6, -16 - wingY * 0.7, 14, -4 - wingY * 0.8);
    ctx.quadraticCurveTo(6, 2, -2, -2);
    ctx.fill();

    // Tail feathers
    ctx.fillStyle = wingColor;
    ctx.beginPath();
    ctx.moveTo(12, 0);
    ctx.lineTo(24, -5);
    ctx.lineTo(22, 3);
    ctx.lineTo(12, 4);
    ctx.closePath();
    ctx.fill();

    // Plump bird body
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.ellipse(0, 1, 14, 10, -0.1, 0, Math.PI * 2);
    ctx.fill();

    // Soft belly
    ctx.fillStyle = bellyColor;
    ctx.beginPath();
    ctx.ellipse(-2, 4.5, 9, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cardinal crest or golden crown
    if (bird.species === 'cardinal' || bird.isGolden) {
      ctx.fillStyle = bodyColor;
      ctx.beginPath();
      ctx.moveTo(-9, -6);
      ctx.lineTo(-2, -15);
      ctx.lineTo(2, -7);
      ctx.closePath();
      ctx.fill();
    }

    // Front flapping wing
    ctx.fillStyle = wingColor;
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.quadraticCurveTo(4, -12 + wingY, 13, 2 + wingY * 0.9);
    ctx.quadraticCurveTo(4, 6, -4, 0);
    ctx.fill();

    // Beak
    ctx.fillStyle = '#ff9f1c';
    ctx.beginPath();
    ctx.moveTo(-13, -2);
    ctx.lineTo(-22, 0.5);
    ctx.lineTo(-13, 3.5);
    ctx.closePath();
    ctx.fill();

    // Bright eye
    ctx.fillStyle = '#1b1b2f';
    ctx.beginPath();
    ctx.arc(-8.5, -2.5, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(-9.3, -3.3, 0.9, 0, Math.PI * 2);
    ctx.fill();

    // Golden star icon above golden hummingbird
    if (bird.isGolden) {
      const bob = Math.sin(time * 8) * 3;
      ctx.fillStyle = '#ffe066';
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
        const b = a + Math.PI / 5;
        ctx.lineTo(Math.cos(a) * 6, -22 + bob + Math.sin(a) * 6);
        ctx.lineTo(Math.cos(b) * 2.8, -22 + bob + Math.sin(b) * 2.8);
      }
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  }

  drawHawk(ctx, hawk, time) {
    const flap = Math.sin(time * (hawk.carrying ? 11 : 8.5) + hawk.phase);
    const wingLift = flap * 24;
    // Hawk faces right when carrying the cat forward, faces left when swooping in!
    const facing = hawk.carrying || hawk.leaving ? 1 : -1;

    ctx.save();
    ctx.translate(hawk.x, hawk.y);
    ctx.scale(facing, 1);

    // Subtle golden mythic aura so players spot the rare hawk immediately
    const aura = ctx.createRadialGradient(0, 0, 10, 0, 0, 56);
    aura.addColorStop(0, 'rgba(255, 212, 92, 0.36)');
    aura.addColorStop(1, 'rgba(255, 212, 92, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.fill();

    // Back majestic wing
    ctx.fillStyle = '#5e351e';
    ctx.beginPath();
    ctx.moveTo(-6, -4);
    ctx.quadraticCurveTo(-24, -36 - wingLift * 0.7, -46, -12 - wingLift);
    ctx.quadraticCurveTo(-24, -2, -6, 2);
    ctx.closePath();
    ctx.fill();

    // Red-tailed hawk fan tail
    ctx.fillStyle = '#b84a27';
    ctx.beginPath();
    ctx.moveTo(-24, 2);
    ctx.lineTo(-50, -8);
    ctx.lineTo(-48, 9);
    ctx.lineTo(-24, 9);
    ctx.closePath();
    ctx.fill();

    // Strong talons reaching down to grab the cat!
    ctx.strokeStyle = '#f5b82e';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-2, 12); ctx.lineTo(-6, 24);
    ctx.moveTo(6, 12); ctx.lineTo(10, 24);
    // Curved claws
    ctx.moveTo(-6, 24); ctx.lineTo(-10, 28);
    ctx.moveTo(-6, 24); ctx.lineTo(-2, 28);
    ctx.moveTo(10, 24); ctx.lineTo(6, 28);
    ctx.moveTo(10, 24); ctx.lineTo(14, 28);
    ctx.stroke();

    // Muscular chestnut-brown body
    ctx.fillStyle = '#7a4526';
    ctx.beginPath();
    ctx.ellipse(0, 2, 28, 14, -0.08, 0, Math.PI * 2);
    ctx.fill();

    // Cream speckled chest
    ctx.fillStyle = '#f5e1c0';
    ctx.beginPath();
    ctx.ellipse(8, 6, 16, 8.5, -0.1, 0, Math.PI * 2);
    ctx.fill();

    // Front broad wing with feather tips
    ctx.fillStyle = '#8f522e';
    ctx.beginPath();
    ctx.moveTo(-4, -2);
    ctx.quadraticCurveTo(-20, -28 + wingLift, -48, 2 + wingLift * 0.95);
    ctx.quadraticCurveTo(-20, 14 + wingLift * 0.3, -4, 6);
    ctx.closePath();
    ctx.fill();

    // Lighter wing highlight bar
    ctx.strokeStyle = '#c48352';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-8, 0);
    ctx.quadraticCurveTo(-22, -12 + wingLift * 0.6, -40, 2 + wingLift * 0.85);
    ctx.stroke();

    // Fierce hawk head
    ctx.fillStyle = '#6b3b20';
    ctx.beginPath();
    ctx.ellipse(26, -5, 13, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Sharp hooked golden beak
    ctx.fillStyle = '#ffbe2e';
    ctx.beginPath();
    ctx.moveTo(36, -8);
    ctx.quadraticCurveTo(48, -6, 46, 3);
    ctx.lineTo(35, -1);
    ctx.closePath();
    ctx.fill();

    // Fierce bright amber eye + brow
    ctx.fillStyle = '#ffe066';
    ctx.beginPath();
    ctx.arc(30, -7, 3.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#181414';
    ctx.beginPath();
    ctx.arc(31, -7, 1.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3d1f0e';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(25, -11);
    ctx.lineTo(34, -9.5);
    ctx.stroke();

    ctx.restore();
  }

  drawDog(ctx, dog, state, time) {
    // Chasing Mischievous Raccoon!
    const x = dog.x;
    const y = dog.y;
    const stunned = dog.stunTimer > 0;
    const run = dog.runPhase;
    const bounce = Math.sin(run * 2) * (stunned ? 1.5 : 4.2);

    ctx.save();
    const groundY = dog.groundY != null ? dog.groundY : state.fenceY;
    const hAbove = Math.max(0, groundY - y);
    const sScale = Math.max(0.3, 1 - hAbove / 220);
    ctx.fillStyle = `rgba(18, 10, 8, ${0.34 * sScale})`;
    ctx.beginPath();
    ctx.ellipse(x, groundY + 2, 33 * sScale, 6 * sScale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(x, y + bounce);
    ctx.rotate(stunned ? -0.12 : Math.sin(run) * 0.06);

    if (stunned) {
      ctx.fillStyle = 'rgba(139, 232, 102, 0.36)';
      ctx.beginPath();
      ctx.arc(24, -40 + Math.sin(time * 9) * 4, 24, 0, Math.PI * 2);
      ctx.arc(38, -28 + Math.cos(time * 8) * 4, 16, 0, Math.PI * 2);
      ctx.fill();
    }

    // Fluffy ringed raccoon tail streaming behind!
    const tailWag = Math.sin(time * 16) * 7;
    ctx.strokeStyle = '#737a85';
    ctx.lineWidth = 13;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-26, -24);
    ctx.quadraticCurveTo(-50, -30 + tailWag, -56, -42 + tailWag);
    ctx.stroke();
    ctx.strokeStyle = '#1e2229';
    ctx.lineWidth = 13;
    ctx.setLineDash([6, 7]);
    ctx.beginPath();
    ctx.moveTo(-30, -25);
    ctx.quadraticCurveTo(-50, -30 + tailWag, -55, -41 + tailWag);
    ctx.stroke();
    ctx.setLineDash([]);

    // Back legs (dark charcoal raccoon feet)
    const legA = Math.sin(run) * 15;
    const legB = Math.sin(run + Math.PI) * 15;
    ctx.strokeStyle = '#383e47';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-16, -15); ctx.lineTo(-20 + legB, -2);
    ctx.moveTo(14, -15); ctx.lineTo(18 + legA, -2);
    ctx.stroke();

    // Plump fuzzy charcoal-grey raccoon body
    const bodyGrad = ctx.createRadialGradient(4, -30, 6, 0, -24, 36);
    bodyGrad.addColorStop(0, '#969ea8');
    bodyGrad.addColorStop(0.55, '#686f7a');
    bodyGrad.addColorStop(1, '#3f454f');
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.ellipse(0, -25, 32, 19, -0.05, 0, Math.PI * 2);
    ctx.fill();

    // Silvery-white belly trim
    ctx.fillStyle = '#c8cfd8';
    ctx.beginPath();
    ctx.ellipse(8, -17, 19, 9.5, -0.06, 0, Math.PI * 2);
    ctx.fill();

    // Front legs & little bandit paws
    ctx.strokeStyle = '#282d36';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-12, -14); ctx.lineTo(-12 + legA, -1);
    ctx.moveTo(18, -14); ctx.lineTo(22 + legB, -1);
    ctx.stroke();

    // Raccoon head leaning forward in hot pursuit!
    ctx.save();
    ctx.translate(28, -38);

    // Pointed white-rimmed ears
    ctx.fillStyle = '#555c66';
    ctx.beginPath();
    ctx.moveTo(-12, -8); ctx.lineTo(-9, -24); ctx.lineTo(1, -12);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(4, -12); ctx.lineTo(12, -24); ctx.lineTo(16, -8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e4e9ef';
    ctx.beginPath();
    ctx.moveTo(-10, -10); ctx.lineTo(-8, -19); ctx.lineTo(-2, -12);
    ctx.closePath();
    ctx.fill();

    // Fuzzy round head
    ctx.fillStyle = '#7a818c';
    ctx.beginPath();
    ctx.ellipse(0, 0, 18, 15, 0, 0, Math.PI * 2);
    ctx.fill();

    // White cheek & pointed snout fur
    ctx.fillStyle = '#eef2f6';
    ctx.beginPath();
    ctx.ellipse(12, 3, 12.5, 8.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Iconic black bandit mask!
    ctx.fillStyle = '#1a1d24';
    ctx.beginPath();
    ctx.ellipse(5, -3, 12.5, 6.8, -0.06, 0, Math.PI * 2);
    ctx.fill();

    // Glossy black nose
    ctx.fillStyle = '#111418';
    ctx.beginPath();
    ctx.arc(24, 1, 3.8, 0, Math.PI * 2);
    ctx.fill();

    if (stunned) {
      // Dizzy X_X fart-stunned eyes & coughing mouth!
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(4, -6); ctx.lineTo(10, 0);
      ctx.moveTo(10, -6); ctx.lineTo(4, 0);
      ctx.stroke();
      ctx.fillStyle = '#8b2635';
      ctx.beginPath();
      ctx.ellipse(15, 8, 5.5, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Determined glowing raccoon eye inside mask
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(8, -3.5, 3.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#111418';
      ctx.beginPath();
      ctx.arc(9.2, -3.5, 1.8, 0, Math.PI * 2);
      ctx.fill();
      // Cheeky chittering grin
      ctx.strokeStyle = '#2c3038';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(14, 6, 5.5, 0.1, Math.PI * 0.78);
      ctx.stroke();
    }

    ctx.restore();
    ctx.restore();
  }

  drawCat(ctx, cat, state, time) {
    const { combo } = state;
    const groundY = state.catFenceY != null ? state.catFenceY : state.fenceY;

    // Blink during invulnerability
    if (cat.invulnTimer > 0 && Math.floor(cat.invulnTimer * 16) % 2 === 0) {
      ctx.save();
      ctx.globalAlpha = 0.45;
      this._drawCatBody(ctx, cat, state, time);
      ctx.restore();
      return;
    }

    // Ground shadow on fence rail (wider as Mabel gets fatter!)
    const fat = cat.displayFatness || 0;
    const heightAbove = Math.max(0, groundY - cat.y);
    const shadowScale = Math.max(0.28, 1 - heightAbove / 280);
    ctx.fillStyle = `rgba(18, 10, 8, ${0.34 * shadowScale})`;
    ctx.beginPath();
    ctx.ellipse(cat.x, groundY + 2, (34 + fat * 24) * shadowScale, (6 + fat * 3) * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Combo fiery/golden aura behind cat
    if (combo >= 3) {
      const auraR = 56 + fat * 26;
      const glow = ctx.createRadialGradient(cat.x, cat.y - (30 + fat * 14), 8, cat.x, cat.y - (30 + fat * 14), auraR);
      glow.addColorStop(0, combo >= 6 ? 'rgba(255, 214, 72, 0.5)' : 'rgba(255, 148, 86, 0.35)');
      glow.addColorStop(1, 'rgba(255, 148, 86, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cat.x, cat.y - (30 + fat * 14), auraR, 0, Math.PI * 2);
      ctx.fill();
    }

    this._drawCatBody(ctx, cat, state, time);
  }

  drawIntroCouchAndBucket(ctx, state, time) {
    const isOutro = (state.mode === 'outro' || state.mode === 'victory' || (state.mode === 'shop' && state.outro)) && state.outro;
    const isGoal = !isOutro && Boolean(state.goalCouch);
    const intro = isOutro
      ? { t: 99, couchX: state.outro.couchX, couchAlpha: 1 }
      : isGoal
        ? { t: 99, couchX: state.goalCouch.x, couchAlpha: 1 }
        : (state.intro || { t: 0, couchX: state.cat.x, couchAlpha: 1 });
    const cx = intro.couchX != null ? intro.couchX : state.cat.x;
    const cy = isGoal
      ? (state.goalCouch.baseY != null ? state.goalCouch.baseY : state.fenceY)
      : (state.catFenceY != null ? state.catFenceY : state.fenceY);

    // Subtle warm welcoming glow behind the distant goal couch at 50,000!
    if (isGoal) {
      ctx.save();
      const pulse = 0.75 + 0.25 * Math.sin(time * 4.5);
      const glow = ctx.createRadialGradient(cx, cy - 48, 12, cx, cy - 48, 115);
      glow.addColorStop(0, `rgba(255, 224, 110, ${0.42 * pulse})`);
      glow.addColorStop(1, 'rgba(255, 224, 110, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy - 48, 115, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, intro.couchAlpha));

    // --- Cozy Plush Couch sitting at the start of the porch/fence ---
    // Wooden feet
    ctx.fillStyle = '#4a2b1a';
    ctx.fillRect(cx - 72, cy - 8, 12, 10);
    ctx.fillRect(cx + 60, cy - 8, 12, 10);

    // Backrest
    const backGrad = ctx.createLinearGradient(cx, cy - 92, cx, cy - 20);
    backGrad.addColorStop(0, '#c85a6e');
    backGrad.addColorStop(1, '#8c3147');
    ctx.fillStyle = backGrad;
    ctx.beginPath();
    ctx.roundRect(cx - 78, cy - 92, 156, 62, [22, 22, 8, 8]);
    ctx.fill();

    // Cushion tufting buttons on backrest
    ctx.fillStyle = 'rgba(70, 18, 34, 0.45)';
    ctx.beginPath();
    ctx.arc(cx - 32, cy - 64, 4, 0, Math.PI * 2);
    ctx.arc(cx + 32, cy - 64, 4, 0, Math.PI * 2);
    ctx.fill();

    // Cozy mustard throw pillow on the left side
    ctx.save();
    ctx.translate(cx - 52, cy - 54);
    ctx.rotate(-0.18);
    ctx.fillStyle = '#ffca57';
    ctx.beginPath();
    ctx.roundRect(-16, -16, 32, 32, 9);
    ctx.fill();
    ctx.strokeStyle = '#e09f24';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    // Seat cushions
    ctx.fillStyle = '#db6b7f';
    ctx.beginPath();
    ctx.roundRect(cx - 72, cy - 42, 71, 24, 10);
    ctx.roundRect(cx + 1, cy - 42, 71, 24, 10);
    ctx.fill();

    // Lower sofa base
    ctx.fillStyle = '#99374f';
    ctx.beginPath();
    ctx.roundRect(cx - 78, cy - 24, 156, 18, 6);
    ctx.fill();

    // Left & right plush armrests
    ctx.fillStyle = '#b5495e';
    ctx.beginPath();
    ctx.roundRect(cx - 88, cy - 62, 24, 54, 12);
    ctx.roundRect(cx + 64, cy - 62, 24, 54, 12);
    ctx.fill();

    // --- Mischievous Dog Standing Right Behind the Couch Pouring the Bucket ---
    if (state.mode === 'intro' && intro.t < 2.35) {
      // Dog peeks up directly behind the couch backrest so his arms naturally hold the bucket!
      let dogX = cx - 18;
      let dogY = cy - 95;
      let bx = cx + 8;
      let by = cy - 150;
      let tilt = 0;

      if (intro.t < 0.95) {
        // Dog pops up right behind the couch backrest carrying the bucket overhead!
        const p = Math.min(1, Math.max(0, (intro.t - 0.1) / 0.85));
        const ease = 1 - Math.pow(1 - p, 3);
        dogX = cx - 34 + ease * 18;
        dogY = cy - 42 - ease * 62;
        bx = dogX + 26;
        by = dogY - 38;
        tilt = -0.14 * ease;
      } else if (intro.t < 1.48) {
        // Dog leans slightly forward over the couch and tips the bucket onto Mabel!
        const p = (intro.t - 0.95) / 0.53;
        dogX = cx - 16 + p * 8;
        dogY = cy - 104;
        bx = dogX + 26;
        by = dogY - 38 + p * 4;
        tilt = -0.14 - p * 2.25;
      } else {
        // Dog drops back down behind the couch to start the chase!
        const p = Math.min(1, Math.max(0, (intro.t - 1.65) / 0.65));
        dogX = cx - 8 - p * 55;
        dogY = cy - 104 + p * 75;
        bx = dogX + 26;
        by = dogY - 38 - p * 90;
        tilt = -2.39;
      }

      // Draw the mischievous RACCOON standing on hind legs behind the couch holding the bucket!
      ctx.save();
      ctx.translate(dogX, dogY);

      // Fluffy ringed raccoon tail!
      const wag = Math.sin(time * 16) * 8;
      ctx.strokeStyle = '#6c737d';
      ctx.lineWidth = 11;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-18, 28);
      ctx.quadraticCurveTo(-38, 22 + wag, -34, 4 + wag);
      ctx.stroke();
      ctx.strokeStyle = '#1f2329';
      ctx.lineWidth = 11;
      ctx.setLineDash([5, 6]);
      ctx.beginPath();
      ctx.moveTo(-21, 27);
      ctx.quadraticCurveTo(-38, 21 + wag, -34, 5 + wag);
      ctx.stroke();
      ctx.setLineDash([]);

      // Hind legs & dark raccoon paws standing upright
      ctx.strokeStyle = '#585f69';
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-10, 28);
      ctx.lineTo(-14, 58);
      ctx.moveTo(8, 28);
      ctx.lineTo(12, 58);
      ctx.stroke();
      ctx.fillStyle = '#242830';
      ctx.beginPath();
      ctx.ellipse(-12, 60, 8, 4.5, 0, 0, Math.PI * 2);
      ctx.ellipse(14, 60, 8, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Fluffy grey raccoon torso
      ctx.fillStyle = '#6c737d';
      ctx.beginPath();
      ctx.ellipse(0, 12, 22, 24, 0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#b9c0ca';
      ctx.beginPath();
      ctx.ellipse(6, 15, 11, 16, 0.12, 0, Math.PI * 2);
      ctx.fill();

      // Raccoon head with iconic black bandit mask!
      ctx.save();
      ctx.translate(4, -20);
      // Pointy white-rimmed ears
      ctx.fillStyle = '#5b616b';
      ctx.beginPath();
      ctx.moveTo(-14, -8); ctx.lineTo(-11, -24); ctx.lineTo(-1, -12);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(4, -12); ctx.lineTo(12, -25); ctx.lineTo(17, -9);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#e6ebf0';
      ctx.beginPath();
      ctx.moveTo(-12, -10); ctx.lineTo(-10, -20); ctx.lineTo(-4, -12);
      ctx.closePath();
      ctx.fill();

      // Round fuzzy head
      ctx.fillStyle = '#7b828c';
      ctx.beginPath();
      ctx.ellipse(0, 0, 18, 15, 0, 0, Math.PI * 2);
      ctx.fill();

      // White cheek & eyebrow trim
      ctx.fillStyle = '#eef2f6';
      ctx.beginPath();
      ctx.ellipse(12, 3, 12, 8.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Iconic black bandit eye mask!
      ctx.fillStyle = '#1b1e24';
      ctx.beginPath();
      ctx.ellipse(5, -3, 12, 6.5, -0.08, 0, Math.PI * 2);
      ctx.fill();

      // Glossy black button nose at tip of pointed snout
      ctx.fillStyle = '#14171c';
      ctx.beginPath();
      ctx.arc(23, 1, 3.8, 0, Math.PI * 2);
      ctx.fill();

      // Mischievous bright eyes peeking out of the bandit mask
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(8, -3.5, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#14171c';
      ctx.beginPath();
      ctx.arc(9, -3.5, 1.8, 0, Math.PI * 2);
      ctx.fill();

      // Cheeky snickering grin
      ctx.strokeStyle = '#2b2f38';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(13, 5, 5.5, 0.1, Math.PI * 0.78);
      ctx.stroke();
      ctx.restore();

      // Short proportional bent arms with dark raccoon paws gripping the bucket!
      const relBx = bx - dogX;
      const relBy = by - dogY;
      ctx.strokeStyle = '#5b616b';
      ctx.lineWidth = 7.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(10, 0);
      ctx.quadraticCurveTo(relBx + 8, relBy + 18, relBx + 14, relBy + 4);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(2, 2);
      ctx.quadraticCurveTo(relBx - 12, relBy + 18, relBx - 14, relBy + 6);
      ctx.stroke();
      ctx.fillStyle = '#22262e';
      ctx.beginPath();
      ctx.arc(relBx - 14, relBy + 6, 5.2, 0, Math.PI * 2);
      ctx.arc(relBx + 14, relBy + 4, 5.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // Pouring blue water cascade from bucket onto the cat!
      if (intro.t >= 1.12 && intro.t <= 1.82) {
        const streamProg = Math.min(1, (intro.t - 1.12) / 0.24);
        const streamFade = intro.t > 1.56 ? Math.max(0, 1 - (intro.t - 1.56) / 0.26) : 1;
        const topY = by + 18;
        const botY = topY + (cy - 44 - topY) * streamProg;

        ctx.save();
        ctx.globalAlpha = 0.86 * streamFade;
        const waterGrad = ctx.createLinearGradient(bx, topY, bx, botY);
        waterGrad.addColorStop(0, '#74d6ff');
        waterGrad.addColorStop(0.6, '#28a9f5');
        waterGrad.addColorStop(1, '#b8efff');
        ctx.fillStyle = waterGrad;
        ctx.beginPath();
        ctx.moveTo(bx - 22, topY);
        ctx.lineTo(bx + 6, topY);
        ctx.quadraticCurveTo(bx + 24, (topY + botY) * 0.5, bx + 28, botY);
        ctx.lineTo(bx - 34, botY);
        ctx.quadraticCurveTo(bx - 28, (topY + botY) * 0.5, bx - 22, topY);
        ctx.closePath();
        ctx.fill();

        // White foam streaks inside stream
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(bx - 10, topY + 10);
        ctx.lineTo(bx - 14, botY - 8);
        ctx.moveTo(bx + 2, topY + 16);
        ctx.lineTo(bx + 8, botY - 12);
        ctx.stroke();
        ctx.restore();
      }

      // Draw galvanized metal bucket
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(tilt);

      // Bucket handle
      ctx.strokeStyle = '#d4dde8';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(0, -14, 24, Math.PI, 0);
      ctx.stroke();

      // Bucket body (trapezoid)
      const bGrad = ctx.createLinearGradient(-24, 0, 24, 0);
      bGrad.addColorStop(0, '#7f8fa3');
      bGrad.addColorStop(0.35, '#d5e0ec');
      bGrad.addColorStop(0.75, '#96a7bc');
      bGrad.addColorStop(1, '#5d6c7e');
      ctx.fillStyle = bGrad;
      ctx.beginPath();
      ctx.moveTo(-24, -18);
      ctx.lineTo(24, -18);
      ctx.lineTo(18, 22);
      ctx.lineTo(-18, 22);
      ctx.closePath();
      ctx.fill();

      // Bucket rim & band
      ctx.fillStyle = '#4f5d6e';
      ctx.fillRect(-26, -21, 52, 5);
      ctx.fillStyle = 'rgba(40, 50, 64, 0.35)';
      ctx.fillRect(-21, 2, 42, 4);

      // Blue water sloshing at top rim
      ctx.fillStyle = '#4cc9f0';
      ctx.beginPath();
      ctx.ellipse(0, -18, 21, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    ctx.restore();
  }

  drawSleepingCatOnCouch(ctx, state, time) {
    const skin = getSkinById(state.skinId || 'mabel');
    const isOutro = (state.mode === 'outro' || state.mode === 'victory' || (state.mode === 'shop' && state.outro)) && state.outro;
    const refX = isOutro ? state.outro.couchX : (state.intro && state.intro.couchX != null ? state.intro.couchX : state.cat.x);
    const cx = refX + 4;
    const cy = (state.catFenceY != null ? state.catFenceY : state.fenceY) - 42;
    const breathe = Math.sin(time * 3.4) * 2.2;

    ctx.save();
    ctx.translate(cx, cy);

    // Curled tail tucked around sleeping loaf
    ctx.strokeStyle = skin.tail;
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-26, 2);
    ctx.quadraticCurveTo(-40, 12, -16, 12);
    ctx.stroke();

    // Curled sleeping body loaf
    const furGrad = ctx.createRadialGradient(0, -10, 5, 0, 0, 38);
    furGrad.addColorStop(0, skin.coatLight);
    furGrad.addColorStop(0.55, skin.coatMid);
    furGrad.addColorStop(1, skin.coatDark);
    ctx.fillStyle = furGrad;
    ctx.beginPath();
    ctx.ellipse(-4, -8 - breathe * 0.4, 34, 20 + breathe * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cute markings on sleeping loaf
    if (skin.pattern === 'tabby') {
      ctx.fillStyle = skin.stripeColor;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.ellipse(-6 + i * 11, -20 - breathe * 0.4, 3.8, 7.5, -0.1, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (skin.pattern === 'calico') {
      ctx.fillStyle = '#eb8234';
      ctx.beginPath();
      ctx.ellipse(-16, -15, 11, 8, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2a2e38';
      ctx.beginPath();
      ctx.ellipse(4, -18, 9, 7, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sleeping head resting on front paws
    ctx.save();
    ctx.translate(22, -10);

    // Ears
    ctx.fillStyle = skin.earBack;
    ctx.beginPath();
    ctx.moveTo(2, -12); ctx.lineTo(10, -26); ctx.lineTo(15, -9);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = skin.earFront;
    ctx.beginPath();
    ctx.moveTo(-12, -9); ctx.lineTo(-9, -25); ctx.lineTo(1, -12);
    ctx.closePath();
    ctx.fill();

    // Round head
    ctx.fillStyle = skin.headMid;
    ctx.beginPath();
    ctx.ellipse(0, 0, 18, 15.5, 0, 0, Math.PI * 2);
    ctx.fill();

    if (skin.pattern === 'siamese') {
      ctx.fillStyle = 'rgba(79, 56, 43, 0.85)';
      ctx.beginPath();
      ctx.ellipse(5, 1, 11.5, 9, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Muzzle
    ctx.fillStyle = skin.muzzle;
    ctx.beginPath();
    ctx.ellipse(7, 4.5, 8, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Peaceful closed sleeping eyes (u u)
    ctx.strokeStyle = skin.pattern === 'tuxedo' || skin.pattern === 'siamese' ? '#f5f8fc' : '#1f2633';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-1, -1, 4, 0.15, Math.PI - 0.15);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(10, -1, 4, 0.15, Math.PI - 0.15);
    ctx.stroke();

    // Nose
    ctx.fillStyle = skin.nose;
    ctx.beginPath();
    ctx.moveTo(4.5, 1.5); ctx.lineTo(9.5, 1.5); ctx.lineTo(7, 4.2);
    ctx.closePath();
    ctx.fill();

    ctx.restore();

    // Tucked paws
    this._drawPaw(ctx, 18, 5, skin.pawFront, false, skin);
    this._drawPaw(ctx, 30, 5, skin.pawFront, false, skin);

    // Floating Z z z sleep bubbles!
    ctx.fillStyle = 'rgba(255, 250, 235, 0.9)';
    ctx.font = "700 18px 'Fredoka', sans-serif";
    const zRise = (time * 24) % 34;
    ctx.fillText('z', 34, -30 - zRise * 0.7);
    ctx.font = "700 22px 'Fredoka', sans-serif";
    ctx.fillText('Z', 46, -42 - ((zRise + 16) % 34) * 0.8);

    ctx.restore();
  }

  drawSittingRaccoonOutro(ctx, state, time) {
    const outro = state.outro;
    if (!outro) return;
    const rx = outro.racX;
    const ry = state.catFenceY != null ? state.catFenceY : state.fenceY;
    const wag = Math.sin(time * 5) * 4;

    ctx.save();
    ctx.translate(rx, ry);

    // Shadow
    ctx.fillStyle = 'rgba(18, 10, 8, 0.34)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 26, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Fluffy ringed tail curled beside sitting raccoon
    ctx.strokeStyle = '#737a85';
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-14, -8);
    ctx.quadraticCurveTo(-36, -6 + wag, -40, -24 + wag);
    ctx.stroke();
    ctx.strokeStyle = '#1e2229';
    ctx.lineWidth = 11;
    ctx.setLineDash([5, 6]);
    ctx.beginPath();
    ctx.moveTo(-18, -8);
    ctx.quadraticCurveTo(-36, -6 + wag, -40, -23 + wag);
    ctx.stroke();
    ctx.setLineDash([]);

    // Sitting plump grey body
    ctx.fillStyle = '#686f7a';
    ctx.beginPath();
    ctx.ellipse(0, -24, 22, 24, 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c4cbd4';
    ctx.beginPath();
    ctx.ellipse(6, -22, 12, 16, 0.08, 0, Math.PI * 2);
    ctx.fill();

    // Sitting hind paws & crossed front paws
    ctx.fillStyle = '#242830';
    ctx.beginPath();
    ctx.ellipse(8, -3, 10, 5, 0, 0, Math.PI * 2);
    ctx.ellipse(-6, -3, 9, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Crossed grumpy front arms
    ctx.strokeStyle = '#323741';
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(-4, -28); ctx.lineTo(14, -22);
    ctx.moveTo(14, -28); ctx.lineTo(-2, -22);
    ctx.stroke();

    // Head glaring toward sleeping Mabel on the couch!
    ctx.save();
    ctx.translate(4, -56);
    // Ears
    ctx.fillStyle = '#555c66';
    ctx.beginPath();
    ctx.moveTo(-12, -8); ctx.lineTo(-9, -23); ctx.lineTo(1, -11);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(4, -11); ctx.lineTo(11, -23); ctx.lineTo(15, -8);
    ctx.closePath();
    ctx.fill();
    // Head
    ctx.fillStyle = '#7a818c';
    ctx.beginPath();
    ctx.ellipse(0, 0, 17, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    // White snout & cheek
    ctx.fillStyle = '#eef2f6';
    ctx.beginPath();
    ctx.ellipse(11, 3, 11.5, 7.8, 0, 0, Math.PI * 2);
    ctx.fill();
    // Black bandit mask
    ctx.fillStyle = '#1a1d24';
    ctx.beginPath();
    ctx.ellipse(5, -3, 12, 6.2, -0.05, 0, Math.PI * 2);
    ctx.fill();
    // Nose
    ctx.fillStyle = '#111418';
    ctx.beginPath();
    ctx.arc(22, 1, 3.6, 0, Math.PI * 2);
    ctx.fill();
    // Determined narrowed eyes + furrowed brow
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(8, -3, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111418';
    ctx.beginPath();
    ctx.arc(9.2, -3, 1.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3b404a';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(3, -8); ctx.lineTo(13, -5.5);
    ctx.stroke();
    // Grumpy smirk
    ctx.strokeStyle = '#2c3038';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(10, 6); ctx.quadraticCurveTo(15, 4, 19, 7);
    ctx.stroke();
    ctx.restore();

    // Comic speech bubble: "Just you wait..."
    if (outro.t >= 2.0) {
      const pop = Math.min(1, (outro.t - 2.0) / 0.28);
      const s = 0.75 + 0.25 * pop;
      ctx.save();
      ctx.translate(-8, -108);
      ctx.scale(s, s);
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#221c35';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(-84, -24, 168, 42, 16);
      ctx.fill();
      ctx.stroke();
      // Speech bubble pointer tail
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(-4, 17);
      ctx.lineTo(8, 29);
      ctx.lineTo(14, 17);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-4, 18);
      ctx.lineTo(8, 29);
      ctx.lineTo(14, 18);
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = "700 18px 'Fredoka', sans-serif";
      ctx.fillStyle = '#1d162e';
      ctx.fillText('Just you wait...', 0, -2);
      ctx.restore();
    }

    ctx.restore();
  }

  drawPressSpacePrompt(ctx, w, h, time) {
    const pulse = 1 + Math.sin(time * 5.5) * 0.05;
    const cx = w * 0.5;
    const cy = h * 0.42;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(pulse, pulse);

    // Sleek glowing pill backdrop
    ctx.fillStyle = 'rgba(20, 16, 36, 0.82)';
    ctx.strokeStyle = 'rgba(255, 207, 86, 0.75)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-190, -32, 380, 64, 32);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = "700 24px 'Fredoka', sans-serif";
    ctx.fillStyle = '#fff9f2';
    ctx.fillText('PRESS SPACE OR TAP TO RUN!', 0, 1);

    ctx.restore();
  }

  drawTreat(ctx, treat, time) {
    const bob = Math.sin(time * 5.2 + treat.phase) * 5;
    const pulse = 1 + Math.sin(time * 7 + treat.phase) * 0.08;
    const x = treat.x;
    const y = treat.y + bob;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(pulse, pulse);

    // Golden sparkle halo
    const halo = ctx.createRadialGradient(0, 0, 3, 0, 0, 22);
    halo.addColorStop(0, 'rgba(255, 226, 102, 0.65)');
    halo.addColorStop(1, 'rgba(255, 200, 60, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fill();

    // Golden fish-coin disc
    ctx.fillStyle = '#f59f00';
    ctx.beginPath();
    ctx.arc(0, 0, 12.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffe066';
    ctx.beginPath();
    ctx.arc(0, 0, 10.2, 0, Math.PI * 2);
    ctx.fill();

    // Cute fish silhouette stamped inside coin
    ctx.fillStyle = '#d96b00';
    ctx.beginPath();
    ctx.ellipse(-1.5, 0, 5.2, 3.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(3, 0);
    ctx.lineTo(7.2, -3.4);
    ctx.lineTo(7.2, 3.4);
    ctx.closePath();
    ctx.fill();

    // Shine glint
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-4.5, -4.5, 2.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  drawCatPreview(canvasEl, skinId) {
    const pctx = canvasEl.getContext('2d');
    const w = canvasEl.width;
    const h = canvasEl.height;
    pctx.clearRect(0, 0, w, h);
    pctx.save();
    pctx.scale(0.84, 0.84);
    const fakeCat = {
      x: (w / 0.84) * 0.44,
      y: (h / 0.84) * 0.9,
      vy: 0,
      onGround: true,
      runPhase: 0.4,
      scaleX: 1,
      scaleY: 1,
      displayFatness: 0.14,
      chompTimer: 0,
      hurtTimer: 0,
      invulnTimer: 0,
      lookTarget: null
    };
    this._drawCatBody(pctx, fakeCat, { skinId, combo: 0 }, 0.8);
    pctx.restore();
  }

  _drawCatBody(ctx, cat, state, time) {
    const skin = getSkinById(state.skinId || 'mabel');
    const runCycle = cat.runPhase;
    const onGround = cat.onGround;
    const fat = cat.displayFatness || 0;
    const jiggleAmp = 2.5 + fat * 4.5;
    const bellyBounce = onGround ? Math.sin(runCycle * 2) * jiggleAmp : Math.sin(time * 14) * (1.5 + fat * 2.5);

    // Pitch tilt based on vertical velocity
    let tilt = 0;
    if (!onGround) {
      tilt = Math.max(-0.34, Math.min(0.32, cat.vy * 0.00042));
    } else {
      tilt = Math.sin(runCycle) * (0.04 + fat * 0.03);
    }

    ctx.save();
    ctx.translate(cat.x, cat.y);
    ctx.scale(cat.scaleX, cat.scaleY);
    ctx.rotate(tilt);

    // Body dimensions scale dramatically with fatness!
    const bodyRx = 34 + fat * 26;
    const bodyRy = 26 + fat * 23;
    const bodyY = -(28 + fat * 18) + bellyBounce;

    // 1. Tail
    ctx.save();
    const tailWag = Math.sin(time * 8.5 + runCycle * 0.5) * 9;
    const tailAnchorX = -(bodyRx - 6);
    const tailAnchorY = bodyY + 2;
    ctx.strokeStyle = skin.tail;
    ctx.lineWidth = 12 + fat * 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(tailAnchorX, tailAnchorY);
    ctx.bezierCurveTo(tailAnchorX - 20, tailAnchorY - 8 + tailWag * 0.4, tailAnchorX - 28, tailAnchorY - 26 + tailWag, tailAnchorX - 16, tailAnchorY - 38 + tailWag);
    ctx.stroke();

    if (skin.tailStripe) {
      ctx.strokeStyle = skin.tailStripe;
      ctx.lineWidth = 10 + fat * 2;
      ctx.setLineDash([4, 8]);
      ctx.beginPath();
      ctx.moveTo(tailAnchorX - 10, tailAnchorY - 8);
      ctx.bezierCurveTo(tailAnchorX - 22, tailAnchorY - 14 + tailWag * 0.4, tailAnchorX - 27, tailAnchorY - 27 + tailWag, tailAnchorX - 18, tailAnchorY - 36 + tailWag);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    if (skin.tailTip) {
      // Mittens' crisp white tuxedo tail tip!
      ctx.fillStyle = skin.tailTip;
      ctx.beginPath();
      ctx.arc(tailAnchorX - 16, tailAnchorY - 38 + tailWag, 6.2 + fat * 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 2. Back paws (behind body)
    const pawSwing = onGround ? Math.sin(runCycle) * 12 : -8;
    const pawSwing2 = onGround ? Math.sin(runCycle + Math.PI) * 12 : 10;
    const pawSpread = fat * 8;
    this._drawPaw(ctx, -18 - pawSpread + pawSwing2 * 0.7, -7 + (onGround ? Math.max(0, -Math.cos(runCycle) * 6) : 3), skin.pawBack, false, skin);
    this._drawPaw(ctx, 16 + pawSpread + pawSwing * 0.7, -7 + (onGround ? Math.max(0, Math.cos(runCycle) * 6) : -2), skin.pawBack, false, skin);

    // 3. CHONKY CAT BODY!
    const furGrad = ctx.createRadialGradient(6, bodyY - 12, 6, 0, bodyY, bodyRx * 1.18);
    furGrad.addColorStop(0, skin.coatLight);
    furGrad.addColorStop(0.48, skin.coatMid);
    furGrad.addColorStop(1, skin.coatDark);
    ctx.fillStyle = furGrad;
    ctx.beginPath();
    ctx.ellipse(-2, bodyY, bodyRx, bodyRy, 0, 0, Math.PI * 2);
    ctx.fill();

    // Belly / tuxedo bib
    ctx.fillStyle = skin.belly;
    if (skin.pattern === 'tuxedo') {
      // Crisp white tuxedo chest & belly bib for Mittens!
      ctx.beginPath();
      ctx.ellipse(8, bodyY + 6 + fat * 5, bodyRx * 0.62, bodyRy * 0.64, -0.1, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.ellipse(2, bodyY + 9 + fat * 6, bodyRx * (0.64 + fat * 0.08), bodyRy * (0.54 + fat * 0.08), 0.08, 0, Math.PI * 2);
      ctx.fill();
    }

    // Breed-specific coat markings
    if (skin.pattern === 'russian') {
      ctx.strokeStyle = 'rgba(205, 224, 246, 0.42)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(-2, bodyY, bodyRx * 0.88, -Math.PI * 0.78, -Math.PI * 0.25);
      ctx.stroke();
    } else if (skin.pattern === 'tabby') {
      ctx.fillStyle = skin.stripeColor;
      const stripeSpread = 11 + fat * 5;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.ellipse(-8 + i * stripeSpread, bodyY - bodyRy + 9 + fat * 3, 4.4 + fat * 1.8, 10 + fat * 4.5, -0.18 + i * 0.12, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (skin.pattern === 'calico') {
      // Warm orange & charcoal calico patches on Mochi's back
      ctx.fillStyle = '#eb8234';
      ctx.beginPath();
      ctx.ellipse(-14, bodyY - bodyRy * 0.45, 13 + fat * 6, 10 + fat * 5, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2a2e38';
      ctx.beginPath();
      ctx.ellipse(6, bodyY - bodyRy * 0.55, 11 + fat * 5, 8.5 + fat * 4, 0.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (skin.pattern === 'tuxedo') {
      // Sleek subtle glossy black back highlight
      ctx.strokeStyle = 'rgba(180, 200, 235, 0.22)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(-4, bodyY, bodyRx * 0.85, -Math.PI * 0.8, -Math.PI * 0.3);
      ctx.stroke();
    }

    // 4. Front paws (in front of body)
    this._drawPaw(ctx, -12 - pawSpread + pawSwing, -6 + (onGround ? Math.max(0, Math.cos(runCycle) * 7) : 5), skin.pawFront, !onGround, skin);
    this._drawPaw(ctx, 20 + pawSpread + pawSwing2, -6 + (onGround ? Math.max(0, -Math.cos(runCycle) * 7) : -4), skin.pawFront, !onGround, skin);

    // 5. Expressive Cat Head
    const headX = 25 + fat * 16;
    const headY = -(44 + fat * 16) + bellyBounce * 0.6;
    const earTilt = cat.chompTimer > 0 ? -0.18 : (onGround ? 0 : -0.1);

    ctx.save();
    ctx.translate(headX, headY);
    const headScale = 1 + fat * 0.14;
    ctx.scale(headScale, headScale);

    // Back ear
    ctx.save();
    ctx.rotate(earTilt);
    ctx.fillStyle = skin.earBack;
    ctx.beginPath();
    ctx.moveTo(4, -14);
    ctx.lineTo(14, -33);
    ctx.lineTo(19, -11);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = skin.earInner;
    ctx.beginPath();
    ctx.moveTo(7, -15);
    ctx.lineTo(13.5, -27);
    ctx.lineTo(16, -13);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Head base
    const headGrad = ctx.createRadialGradient(4, -6, 3, 0, 0, 24);
    headGrad.addColorStop(0, skin.headLight);
    headGrad.addColorStop(0.6, skin.headMid);
    headGrad.addColorStop(1, skin.headDark);
    ctx.fillStyle = headGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, 21, 18.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Whisker pads / cheeks
    ctx.fillStyle = skin.cheek;
    ctx.beginPath();
    ctx.ellipse(-6, 6, 11, 8.5, 0, 0, Math.PI * 2);
    ctx.ellipse(11, 6, 10, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Head pattern accents
    if (skin.pattern === 'calico') {
      ctx.fillStyle = '#eb8234';
      ctx.beginPath();
      ctx.ellipse(-10, -8, 10, 8, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2a2e38';
      ctx.beginPath();
      ctx.ellipse(11, -10, 8, 6.5, 0.3, 0, Math.PI * 2);
      ctx.fill();
    } else if (skin.pattern === 'siamese') {
      // Classic Siamese seal-point face mask!
      ctx.fillStyle = 'rgba(79, 56, 43, 0.85)';
      ctx.beginPath();
      ctx.ellipse(7, 1, 13.5, 11, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (skin.pattern === 'tabby') {
      ctx.strokeStyle = skin.stripeColor;
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-4, -15); ctx.lineTo(-2, -9);
      ctx.moveTo(2, -16); ctx.lineTo(3, -9);
      ctx.moveTo(8, -14); ctx.lineTo(7, -9);
      ctx.stroke();
    }

    // Front ear
    ctx.save();
    ctx.rotate(earTilt);
    ctx.fillStyle = skin.earFront;
    ctx.beginPath();
    ctx.moveTo(-14, -11);
    ctx.lineTo(-10, -32);
    ctx.lineTo(3, -14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = skin.earInner;
    ctx.beginPath();
    ctx.moveTo(-11, -13);
    ctx.lineTo(-9, -26);
    ctx.lineTo(-1, -14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Muzzle
    ctx.fillStyle = skin.muzzle;
    ctx.beginPath();
    ctx.ellipse(10, 5.5, 9.2, 6.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eyes (look toward nearest prey!)
    let lookX = 1.6;
    let lookY = 0;
    if (cat.lookTarget) {
      const dx = cat.lookTarget.x - (cat.x + headX);
      const dy = cat.lookTarget.y - (cat.y + headY);
      const dist = Math.hypot(dx, dy) || 1;
      lookX = (dx / dist) * 2.2;
      lookY = (dy / dist) * 2.2;
    }

    if (cat.hurtTimer > 0) {
      ctx.strokeStyle = skin.pattern === 'tuxedo' || skin.pattern === 'siamese' ? '#f5f8fc' : '#1f2633';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-3, -5); ctx.lineTo(2, -2); ctx.lineTo(-3, 1);
      ctx.moveTo(15, -5); ctx.lineTo(10, -2); ctx.lineTo(15, 1);
      ctx.stroke();
    } else {
      const eyePositions = [[0, -2.5], [12.5, -2.5]];
      for (const [ex, ey] of eyePositions) {
        const irisGrad = ctx.createRadialGradient(ex - 1, ey - 1, 1, ex, ey, 5.6);
        irisGrad.addColorStop(0, skin.eyeInner);
        irisGrad.addColorStop(0.55, skin.eyeMid);
        irisGrad.addColorStop(1, skin.eyeOuter);
        ctx.fillStyle = irisGrad;
        ctx.beginPath();
        ctx.ellipse(ex, ey, 5.4, 5.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#141a24';
        ctx.beginPath();
        ctx.ellipse(ex + lookX, ey + lookY, 2.8, 3.9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex + lookX - 1.2, ey + lookY - 1.6, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Subtle rosy blush
    ctx.fillStyle = skin.blush;
    ctx.beginPath();
    ctx.ellipse(-6, 5, 4.2, 2.6, 0, 0, Math.PI * 2);
    ctx.ellipse(17, 5, 3.6, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Nose
    ctx.fillStyle = skin.nose;
    ctx.beginPath();
    ctx.moveTo(7.5, 1.5);
    ctx.lineTo(13, 1.5);
    ctx.lineTo(10.2, 4.8);
    ctx.closePath();
    ctx.fill();

    // Mouth: BIG CHOMP when eating, cute :3 smile otherwise!
    if (cat.chompTimer > 0) {
      ctx.fillStyle = '#d6336c';
      ctx.beginPath();
      ctx.ellipse(10.5, 8.5, 6.2, 5.2, 0, 0, Math.PI * 2);
      ctx.fill();
      // Little white fangs
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.moveTo(6.5, 5.2); ctx.lineTo(8, 8.5); ctx.lineTo(9.5, 5.2);
      ctx.moveTo(11.5, 5.2); ctx.lineTo(13, 8.5); ctx.lineTo(14.5, 5.2);
      ctx.fill();
    } else {
      ctx.strokeStyle = '#3f4554';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(7.8, 6.8, 2.6, 0.1, Math.PI - 0.15);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(12.8, 6.8, 2.6, 0.15, Math.PI - 0.1);
      ctx.stroke();
    }

    // Whiskers
    ctx.strokeStyle = 'rgba(240, 244, 250, 0.85)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-4, 5); ctx.lineTo(-17, 3);
    ctx.moveTo(-4, 8); ctx.lineTo(-16, 9.5);
    ctx.moveTo(16, 4.5); ctx.lineTo(27, 2.5);
    ctx.moveTo(16, 7.5); ctx.lineTo(26, 9);
    ctx.stroke();

    ctx.restore(); // end head
    ctx.restore(); // end cat
  }

  _drawPaw(ctx, x, y, color, showBeans = false, skin = null) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, 8.5, 6.2, 0, 0, Math.PI * 2);
    ctx.fill();
    // Paw tip / mittens!
    ctx.fillStyle = skin ? skin.pawTip : '#8fa4bf';
    const tipRx = skin && skin.pattern === 'tuxedo' ? 6.4 : 4.8;
    const tipRy = skin && skin.pattern === 'tuxedo' ? 4.8 : 3.4;
    ctx.beginPath();
    ctx.ellipse(x + 2, y + 1.0, tipRx, tipRy, 0, 0, Math.PI * 2);
    ctx.fill();
    if (showBeans) {
      ctx.fillStyle = skin ? skin.toeBean : '#8d7890';
      ctx.beginPath();
      ctx.arc(x + 2, y + 2, 1.9, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawParticles(ctx, particles) {
    for (const p of particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot || 0);

      if (p.shape === 'cloud') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.arc(p.size * 0.65, -p.size * 0.25, p.size * 0.72, 0, Math.PI * 2);
        ctx.arc(-p.size * 0.6, p.size * 0.15, p.size * 0.68, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.shape === 'feather') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 1.9, p.size * 0.65, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.shape === 'star') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
          const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
          const b = a + Math.PI / 5;
          ctx.lineTo(Math.cos(a) * p.size, Math.sin(a) * p.size);
          ctx.lineTo(Math.cos(b) * p.size * 0.45, Math.sin(b) * p.size * 0.45);
        }
        ctx.closePath();
        ctx.fill();
      } else if (p.shape === 'heart') {
        ctx.fillStyle = p.color;
        const s = p.size * 0.65;
        ctx.beginPath();
        ctx.arc(-s * 0.5, -s * 0.3, s * 0.6, 0, Math.PI * 2);
        ctx.arc(s * 0.5, -s * 0.3, s * 0.6, 0, Math.PI * 2);
        ctx.moveTo(-s * 1.05, -s * 0.1);
        ctx.lineTo(0, s * 1.1);
        ctx.lineTo(s * 1.05, -s * 0.1);
        ctx.fill();
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  drawSpeedLines(ctx, w, h, time, combo) {
    const intensity = Math.min(0.28, (combo - 3) * 0.045);
    ctx.save();
    ctx.strokeStyle = `rgba(255, 245, 220, ${intensity})`;
    ctx.lineWidth = 2;
    for (let i = 0; i < 10; i++) {
      const y = ((i * 97 + time * 140) % h);
      const len = 70 + (i % 3) * 45;
      const x = w - (((time * 1200 + i * 270) % (w + len)));
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + len, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawFloatingTexts(ctx, popups) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const pop of popups) {
      const progress = 1 - pop.life / pop.maxLife;
      const alpha = progress < 0.7 ? 1 : 1 - (progress - 0.7) / 0.3;
      const scale = progress < 0.18 ? 0.7 + (progress / 0.18) * 0.45 : 1.05;
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.translate(pop.x, pop.y);
      ctx.scale(scale, scale);
      ctx.font = `700 ${pop.size || 22}px 'Fredoka', sans-serif`;
      ctx.lineWidth = 5;
      ctx.strokeStyle = 'rgba(22, 16, 36, 0.85)';
      ctx.strokeText(pop.text, 0, 0);
      ctx.fillStyle = pop.color || '#fff';
      ctx.fillText(pop.text, 0, 0);
      ctx.restore();
    }
    ctx.restore();
  }

  drawFireflies(ctx, w, h, time, alpha) {
    if (alpha <= 0.02) return;
    ctx.save();
    for (const f of this.fireflies) {
      const fx = ((f.x * w + Math.sin(time * f.speed + f.phase) * 32) + w) % w;
      const fy = f.y * h + Math.cos(time * f.speed * 1.3 + f.phase) * 18;
      const glow = (0.35 + 0.65 * Math.sin(time * 3 + f.phase)) * alpha;
      ctx.fillStyle = `rgba(255, 240, 145, ${glow})`;
      ctx.beginPath();
      ctx.arc(fx, fy, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

window.GameRenderer = GameRenderer;
