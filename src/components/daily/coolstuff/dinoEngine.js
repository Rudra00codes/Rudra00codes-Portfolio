/**
 * Self-contained HTML5 Canvas Chrome Dino runner engine.
 * Keeps all 60fps physics, obstacles, particles, score, and rendering outside React.
 */
const STORAGE_KEY = 'coolstuff_dino_hi';

const WORLD_WIDTH = 720;
const WORLD_HEIGHT = 220;
const GROUND_Y = 182;

const DINO_X = 48;
const STAND_W = 34;
const STAND_H = 38;
const DUCK_W = 46;
const DUCK_H = 22;

const GRAVITY = 2150;
const JUMP_VELOCITY = -675;
const FAST_FALL_ACCEL = 3600;
const BASE_SPEED = 320;
const MAX_SPEED = 720;

const CACTUS_VARIANTS = [
  { w: 16, h: 32, stems: 1 },
  { w: 22, h: 42, stems: 1 },
  { w: 32, h: 34, stems: 2 },
  { w: 46, h: 40, stems: 3 },
];

const readHighScore = () => {
  try {
    const val = Number(localStorage.getItem(STORAGE_KEY) || 0);
    return Number.isFinite(val) && val > 0 ? Math.floor(val) : 0;
  } catch {
    return 0;
  }
};

const writeHighScore = (score) => {
  try {
    localStorage.setItem(STORAGE_KEY, String(Math.floor(score)));
  } catch {
    // ignore storage failures
  }
};

function createSfx() {
  let ctx = null;
  const ensure = () => {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) ctx = new AudioCtx();
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  };

  const beep = (freqStart, freqEnd, duration, gainPeak = 0.06) => {
    try {
      const audio = ensure();
      if (!audio) return;
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = 'square';
      const now = audio.currentTime;
      osc.frequency.setValueAtTime(freqStart, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
      gain.gain.setValueAtTime(gainPeak, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(audio.destination);
      osc.start(now);
      osc.stop(now + duration);
    } catch {}
  };

  return {
    jump: () => beep(420, 680, 0.08, 0.045),
    milestone: () => beep(660, 990, 0.14, 0.05),
    crash: () => beep(190, 65, 0.22, 0.07),
    destroy: () => {
      if (ctx) {
        ctx.close().catch(() => {});
        ctx = null;
      }
    },
  };
}

export function createDinoEngine(canvas, { isDark = false, onPhaseChange, onScoreMeta } = {}) {
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return {
      jump: () => {},
      setDuck: () => {},
      restart: () => {},
      setDark: () => {},
      destroy: () => {},
    };
  }

  const sfx = createSfx();
  const reduceMotion =
    typeof window !== 'undefined' &&
    (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);

  let dark = isDark;
  let phase = 'ready'; // 'ready' | 'running' | 'gameover'
  let rafId = 0;
  let lastTime = 0;

  let dinoY = GROUND_Y - STAND_H;
  let dinoVy = 0;
  let isDucking = false;
  let legTimer = 0;
  let legFrame = 0;

  let speed = BASE_SPEED;
  let distance = 0;
  let score = 0;
  let hiScore = readHighScore();
  let lastMilestone = 0;
  let flashTimer = 0;

  let obstacles = [];
  let spawnTimer = 0.8;
  let groundScroll = 0;
  let clouds = [
    { x: 160, y: 42, w: 36 },
    { x: 420, y: 62, w: 46 },
    { x: 640, y: 34, w: 30 },
  ];

  const notifyPhase = (next) => {
    if (phase !== next) {
      phase = next;
      onPhaseChange?.(next);
    }
  };

  const syncCanvasSize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = WORLD_WIDTH * dpr;
    canvas.height = WORLD_HEIGHT * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;
  };
  syncCanvasSize();

  const palette = () =>
    dark
      ? {
          bg: '#141514',
          fg: '#e5e5e5',
          muted: '#737373',
          accent: '#A7EF9E',
          cloud: '#2a2d2a',
        }
      : {
          bg: '#f7f7f7',
          fg: '#535353',
          muted: '#9ca3af',
          accent: '#15803d',
          cloud: '#e5e7eb',
        };

  const drawCloud = (c, pal) => {
    ctx.fillStyle = pal.cloud;
    ctx.fillRect(Math.round(c.x), c.y + 6, c.w, 8);
    ctx.fillRect(Math.round(c.x + 8), c.y, c.w - 16, 10);
  };

  const drawGround = (pal) => {
    ctx.fillStyle = pal.fg;
    ctx.fillRect(0, GROUND_Y, WORLD_WIDTH, 1.5);

    // Repeating horizon pebbles & bumps
    ctx.fillStyle = pal.muted;
    const step = 48;
    const offset = groundScroll % step;
    for (let x = -offset; x < WORLD_WIDTH + step; x += step) {
      const rx = Math.round(x);
      ctx.fillRect(rx + 6, GROUND_Y + 6, 4, 2);
      ctx.fillRect(rx + 20, GROUND_Y + 10, 2, 2);
      ctx.fillRect(rx + 34, GROUND_Y + 5, 6, 2);
    }
  };

  const drawCactus = (obs, pal) => {
    ctx.fillStyle = pal.fg;
    const x = Math.round(obs.x);
    const y = Math.round(obs.y);
    const stems = obs.stems || 1;
    const stemW = 6;
    const spacing = stems === 1 ? 0 : Math.floor((obs.w - stems * stemW) / (stems - 1));

    for (let i = 0; i < stems; i++) {
      const sx = x + i * (stemW + spacing);
      const h = i % 2 === 1 ? Math.round(obs.h * 0.78) : obs.h;
      const sy = y + (obs.h - h);
      // Trunk
      ctx.fillRect(sx, sy, stemW, h);
      // Left & right arms
      ctx.fillRect(sx - 4, sy + 7, 4, 4);
      ctx.fillRect(sx - 4, sy + 4, 3, 7);
      ctx.fillRect(sx + stemW, sy + 11, 4, 4);
      ctx.fillRect(sx + stemW + 1, sy + 7, 3, 8);
    }
  };

  const drawBird = (obs, pal) => {
    ctx.fillStyle = pal.fg;
    const x = Math.round(obs.x);
    const y = Math.round(obs.y);
    const wingUp = obs.wingFrame === 0;
    // Beak & head
    ctx.fillRect(x, y + 6, 8, 4);
    ctx.fillRect(x + 6, y + 4, 8, 6);
    // Body & tail
    ctx.fillRect(x + 12, y + 7, 16, 6);
    ctx.fillRect(x + 28, y + 8, 6, 3);
    // Wing
    if (wingUp) {
      ctx.fillRect(x + 14, y, 8, 7);
      ctx.fillRect(x + 16, y - 3, 4, 3);
    } else {
      ctx.fillRect(x + 14, y + 13, 8, 7);
    }
  };

  const drawDino = (pal) => {
    const x = DINO_X;
    const y = Math.round(dinoY);
    const isAirborne = dinoY < GROUND_Y - (isDucking ? DUCK_H : STAND_H) - 1;

    ctx.fillStyle = phase === 'gameover' ? pal.fg : pal.fg;

    if (isDucking && !isAirborne && phase !== 'gameover') {
      // Crouched low profile
      ctx.fillRect(x, y + 6, 8, 5); // tail
      ctx.fillRect(x + 6, y + 4, 24, 11); // torso
      ctx.fillRect(x + 28, y + 1, 16, 11); // head
      ctx.fillStyle = pal.bg;
      ctx.fillRect(x + 33, y + 3, 3, 3); // eye
      ctx.fillStyle = pal.fg;
      // Alternating running legs
      if (legFrame === 0) {
        ctx.fillRect(x + 12, y + 15, 4, 7);
        ctx.fillRect(x + 22, y + 15, 4, 4);
      } else {
        ctx.fillRect(x + 12, y + 15, 4, 4);
        ctx.fillRect(x + 22, y + 15, 4, 7);
      }
      return;
    }

    // Standing / Running / Jumping T-Rex
    // Head + snout + jaw
    ctx.fillRect(x + 15, y, 18, 12);
    ctx.fillRect(x + 22, y + 12, 9, 3);
    // Eye
    ctx.fillStyle = pal.bg;
    if (phase === 'gameover') {
      ctx.fillRect(x + 19, y + 3, 5, 5);
      ctx.fillStyle = pal.fg;
      ctx.fillRect(x + 20, y + 4, 3, 3);
    } else {
      ctx.fillRect(x + 20, y + 3, 3, 3);
      ctx.fillStyle = pal.fg;
    }
    // Neck & torso
    ctx.fillRect(x + 12, y + 12, 11, 8);
    ctx.fillRect(x + 7, y + 16, 15, 13);
    // Tail
    ctx.fillRect(x, y + 16, 5, 7);
    ctx.fillRect(x + 3, y + 19, 5, 7);
    // Little T-Rex arm
    ctx.fillRect(x + 22, y + 20, 5, 3);
    ctx.fillRect(x + 25, y + 20, 2, 5);

    // Legs
    if (isAirborne || phase === 'ready' || phase === 'gameover') {
      ctx.fillRect(x + 9, y + 29, 4, 9);
      ctx.fillRect(x + 17, y + 29, 4, 9);
    } else if (legFrame === 0) {
      ctx.fillRect(x + 9, y + 29, 4, 9);
      ctx.fillRect(x + 17, y + 29, 4, 5);
    } else {
      ctx.fillRect(x + 9, y + 29, 4, 5);
      ctx.fillRect(x + 17, y + 29, 4, 9);
    }
  };

  const drawHud = (pal) => {
    const scoreStr = String(score).padStart(5, '0');
    const hiStr = String(hiScore).padStart(5, '0');

    ctx.font = 'bold 14px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'right';

    if (hiScore > 0) {
      ctx.fillStyle = pal.muted;
      ctx.fillText(`HI ${hiStr}`, WORLD_WIDTH - 78, 26);
    }

    const hideBlink = flashTimer > 0 && Math.floor(flashTimer * 12) % 2 === 1;
    if (!hideBlink) {
      ctx.fillStyle = pal.fg;
      ctx.fillText(scoreStr, WORLD_WIDTH - 16, 26);
    }

    if (phase === 'ready') {
      ctx.textAlign = 'center';
      ctx.fillStyle = pal.muted;
      ctx.font = 'bold 12px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText('PRESS SPACE OR TAP TO START', WORLD_WIDTH / 2, 108);
    } else if (phase === 'gameover') {
      ctx.textAlign = 'center';
      ctx.fillStyle = pal.fg;
      ctx.font = 'bold 16px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText('G A M E   O V E R', WORLD_WIDTH / 2, 92);

      ctx.fillStyle = pal.muted;
      ctx.font = 'bold 11px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText('PRESS SPACE / TAP TO RETRY', WORLD_WIDTH / 2, 114);
    }
  };

  const draw = () => {
    const pal = palette();
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    for (let i = 0; i < clouds.length; i++) {
      drawCloud(clouds[i], pal);
    }
    drawGround(pal);
    for (let i = 0; i < obstacles.length; i++) {
      const obs = obstacles[i];
      if (obs.kind === 'bird') drawBird(obs, pal);
      else drawCactus(obs, pal);
    }
    drawDino(pal);
    drawHud(pal);
  };

  const spawnObstacle = () => {
    const canSpawnBird = score >= 220 && Math.random() < 0.28;
    if (canSpawnBird) {
      const heights = [GROUND_Y - 26, GROUND_Y - 46, GROUND_Y - 64];
      const y = heights[Math.floor(Math.random() * heights.length)];
      obstacles.push({
        kind: 'bird',
        x: WORLD_WIDTH + 20,
        y,
        w: 34,
        h: 20,
        wingTimer: 0,
        wingFrame: 0,
      });
    } else {
      const variant = CACTUS_VARIANTS[Math.floor(Math.random() * CACTUS_VARIANTS.length)];
      obstacles.push({
        kind: 'cactus',
        x: WORLD_WIDTH + 20,
        y: GROUND_Y - variant.h,
        w: variant.w,
        h: variant.h,
        stems: variant.stems,
      });
    }

    const minGap = Math.max(0.62, 1.35 - (speed - BASE_SPEED) / 620);
    spawnTimer = minGap + Math.random() * 0.72;
  };

  const checkCollision = () => {
    const curH = isDucking && dinoY >= GROUND_Y - STAND_H ? DUCK_H : STAND_H;
    const curW = isDucking && dinoY >= GROUND_Y - STAND_H ? DUCK_W : STAND_W;

    // Forgiving inset bounding box for fair arcade feel
    const dx1 = DINO_X + 6;
    const dy1 = dinoY + 5;
    const dx2 = DINO_X + curW - 6;
    const dy2 = dinoY + curH - 4;

    for (let i = 0; i < obstacles.length; i++) {
      const o = obstacles[i];
      const ox1 = o.x + 4;
      const oy1 = o.y + 4;
      const ox2 = o.x + o.w - 4;
      const oy2 = o.y + o.h - 4;

      if (dx1 < ox2 && dx2 > ox1 && dy1 < oy2 && dy2 > oy1) {
        return true;
      }
    }
    return false;
  };

  const resetRun = () => {
    dinoY = GROUND_Y - STAND_H;
    dinoVy = 0;
    isDucking = false;
    speed = BASE_SPEED;
    distance = 0;
    score = 0;
    lastMilestone = 0;
    flashTimer = 0;
    obstacles = [];
    spawnTimer = 0.65;
    notifyPhase('running');
  };

  const step = (now) => {
    rafId = 0;
    if (document.hidden || phase !== 'running') return;

    const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 1 / 60;
    lastTime = now;

    speed = Math.min(MAX_SPEED, BASE_SPEED + score * 0.24);
    distance += speed * dt;
    score = Math.floor(distance / 14);
    groundScroll += speed * dt;

    if (score >= lastMilestone + 100 && score > 0) {
      lastMilestone = Math.floor(score / 100) * 100;
      flashTimer = 0.65;
      sfx.milestone();
    }
    if (flashTimer > 0) {
      flashTimer = Math.max(0, flashTimer - dt);
    }

    // Update clouds gently
    if (!reduceMotion) {
      for (let i = 0; i < clouds.length; i++) {
        clouds[i].x -= speed * 0.14 * dt;
        if (clouds[i].x + clouds[i].w < -10) {
          clouds[i].x = WORLD_WIDTH + 20 + Math.random() * 80;
          clouds[i].y = 26 + Math.random() * 52;
        }
      }
    }

    // Dino vertical physics
    const targetFloor =
      isDucking && dinoY >= GROUND_Y - STAND_H ? GROUND_Y - DUCK_H : GROUND_Y - STAND_H;

    if (dinoY < targetFloor || dinoVy < 0) {
      const accel = isDucking ? GRAVITY + FAST_FALL_ACCEL : GRAVITY;
      dinoVy += accel * dt;
      dinoY += dinoVy * dt;
      if (dinoY >= targetFloor) {
        dinoY = targetFloor;
        dinoVy = 0;
      }
    } else {
      dinoY = targetFloor;
    }

    // Leg animation
    legTimer += dt * (speed / BASE_SPEED);
    if (legTimer >= 0.095) {
      legTimer = 0;
      legFrame = 1 - legFrame;
    }

    // Obstacles
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnObstacle();
    }

    for (let i = obstacles.length - 1; i >= 0; i--) {
      const obs = obstacles[i];
      const obsSpeed = obs.kind === 'bird' ? speed * 1.12 : speed;
      obs.x -= obsSpeed * dt;
      if (obs.kind === 'bird') {
        obs.wingTimer += dt;
        if (obs.wingTimer >= 0.18) {
          obs.wingTimer = 0;
          obs.wingFrame = 1 - obs.wingFrame;
        }
      }
      if (obs.x + obs.w < -20) {
        obstacles.splice(i, 1);
      }
    }

    if (checkCollision()) {
      sfx.crash();
      if (score > hiScore) {
        hiScore = score;
        writeHighScore(hiScore);
        onScoreMeta?.({ hiScore });
      }
      notifyPhase('gameover');
      draw();
      return;
    }

    draw();
    rafId = requestAnimationFrame(step);
  };

  const startLoop = () => {
    if (rafId || document.hidden || phase !== 'running') return;
    lastTime = 0;
    rafId = requestAnimationFrame(step);
  };

  const handleVisibility = () => {
    if (document.hidden) {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    } else if (phase === 'running') {
      startLoop();
    }
  };

  document.addEventListener('visibilitychange', handleVisibility);
  onScoreMeta?.({ hiScore });
  draw();

  return {
    jump() {
      if (phase === 'ready') {
        resetRun();
        dinoVy = JUMP_VELOCITY;
        sfx.jump();
        startLoop();
        return;
      }
      if (phase === 'gameover') {
        resetRun();
        startLoop();
        return;
      }
      const floorY = isDucking ? GROUND_Y - DUCK_H : GROUND_Y - STAND_H;
      if (dinoY >= floorY - 2) {
        dinoVy = JUMP_VELOCITY;
        sfx.jump();
      }
    },

    setDuck(duck) {
      isDucking = Boolean(duck);
      if (phase === 'ready' && isDucking) {
        resetRun();
        startLoop();
      }
    },

    restart() {
      resetRun();
      startLoop();
    },

    setDark(nextDark) {
      dark = Boolean(nextDark);
      draw();
    },

    getSnapshot() {
      return { phase, score, hiScore };
    },

    destroy() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      document.removeEventListener('visibilitychange', handleVisibility);
      sfx.destroy();
    },
  };
}
