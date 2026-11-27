// Turkey Run: Thanksgiving Escape — the game loop.
// States: title -> playing -> paused, and playing -> caught / escaped.
// The world scrolls, the farmer chases, obstacles and corn spawn by
// distance, and the stages (farmyard, cornfield, kitchen, woods) get
// harder as Tom runs toward freedom at 1500m.
//
// Screenshot presets (used by shots.js): ?shot=start|play|kitchen|end
// with an optional &seed= — they set up a fixed scene and freeze it,
// so the screenshots are real renders of this code, every time.

import { GROUND_Y, PLAYER, RUN, SCORE, STAGES, VIEW } from './config.js';
import { makeRandom, pick, range } from './random.js';
import { Input } from './input.js';
import { AudioEngine } from './audio.js';
import { Turkey } from './turkey.js';
import { Farmer } from './farmer.js';
import { Obstacle } from './obstacles.js';
import { Pickup } from './pickups.js';
import { World } from './world.js';
import { Hud } from './hud.js';
import { drawTitle, drawPaused, drawEnd } from './screens.js';
import { applyShotPreset } from './shots.js';

const STEP = 1 / 60; // fixed timestep

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.input = new Input(canvas);
    this.audio = new AudioEngine();
    this.turkey = new Turkey();
    this.farmer = new Farmer();
    this.world = new World();
    this.hud = new Hud();
    this.random = makeRandom((Math.random() * 1e9) | 0);

    this.state = 'title'; // title | playing | paused | ended
    this.time = 0; // game clock, seconds (drives blinks and animation)
    this.distance = 0; // metres run
    this.pixelsRun = 0;
    this.score = 0;
    this.corn = 0;
    this.hearts = PLAYER.maxHearts;
    this.speed = RUN.startSpeed;
    this.invincible = 0;
    this.obstacles = [];
    this.pickups = [];
    this.spawnIn = 320; // px until the next obstacle spawns
    this.stageIndex = 0;
    this.frozen = false; // screenshot mode: render one fixed frame
    this.result = null;
    this.best = 0;
    try {
      this.best = Number(window.localStorage.getItem('turkey-run-best') || 0) || 0;
    } catch {
      this.best = 0;
    }

    this._accumulator = 0;
    this._last = performance.now();
    this._raf = null;
  }

  get stage() {
    return STAGES[this.stageIndex];
  }

  start() {
    this._raf = requestAnimationFrame((t) => this.frame(t));
  }

  frame(now) {
    const dt = Math.min(0.1, (now - this._last) / 1000);
    this._last = now;
    if (!this.frozen) {
      this._accumulator += dt;
      while (this._accumulator >= STEP) {
        this.update(STEP);
        this._accumulator -= STEP;
      }
    }
    this.render();
    this.input.endFrame();
    this._raf = requestAnimationFrame((t) => this.frame(t));
  }

  // ---- state changes -------------------------------------------------

  startRun() {
    this.turkey.reset();
    this.farmer.reset();
    this.obstacles = [];
    this.pickups = [];
    this.distance = 0;
    this.pixelsRun = 0;
    this.score = 0;
    this.corn = 0;
    this.hearts = PLAYER.maxHearts;
    this.speed = RUN.startSpeed;
    this.invincible = 0;
    this.spawnIn = 420;
    this.stageIndex = 0;
    this.result = null;
    this.state = 'playing';
    this.audio.unlock();
    this.audio.startMusic();
    this.hud.showBanner('The Farmyard — RUN!');
  }

  endRun(escaped) {
    this.state = 'ended';
    this.audio.stopMusic();
    this.hud.bannerTime = 0;
    this.hud.toastTime = 0;
    const newBest = this.score > this.best;
    if (newBest) {
      this.best = this.score;
      try {
        window.localStorage.setItem('turkey-run-best', String(this.best));
      } catch {
        // Private browsing: the best score just lives for this session.
      }
    }
    this.result = {
      escaped,
      score: this.score,
      distance: this.distance,
      best: this.best,
      corn: this.corn,
      newBest,
    };
    if (escaped) this.audio.escaped();
    else this.audio.caught();
  }

  stumble(obstacle) {
    if (this.invincible > 0) return;
    this.hearts -= 1;
    this.invincible = RUN.invincibleTime;
    this.farmer.stumbleClosesIn(RUN.stumbleGapLoss);
    this.audio.stumble();
    this.hud.showToast(obstacle ? `Ouch! The ${obstacle.def.label}!` : 'The farmer is gaining!');
    if (this.hearts <= 0) this.endRun(false);
  }

  // ---- spawning ------------------------------------------------------

  spawnObstacle() {
    const stage = this.stage;
    const kind = pick(this.random, stage.obstacles);
    const x = VIEW.width + 60;
    this.obstacles.push(new Obstacle(kind, x, this.random));
    // Corn often arcs over the thing Tom has to jump (middle highest).
    if (this.random() < 0.65) {
      const arcY = GROUND_Y - 150;
      for (let i = 0; i < 3; i++) {
        this.pickups.push(new Pickup('corn', x + 10 + i * 26, arcY + Math.abs(i - 1) * 16));
      }
    }
    if (this.random() < 0.08) {
      this.pickups.push(new Pickup('pie', x + 140, GROUND_Y - 120));
    }
    if (this.random() < 0.05) {
      this.pickups.push(new Pickup('feather', x + 200, GROUND_Y - 170));
    }
    this.spawnIn = range(this.random, stage.minGap, stage.maxGap);
  }

  // ---- update ---------------------------------------------------------

  update(dt) {
    this.time += dt;
    const input = this.input;

    if (input.mutePressed) {
      this.audio.setMuted(!this.audio.muted);
    }

    if (this.state === 'title') {
      this.world.update(dt, 60); // the farm drifts by behind the title
      if (input.jumpPressed || input.clicked || input.restartPressed) {
        this.audio.unlock();
        this.startRun();
      }
      return;
    }

    if (this.state === 'ended') {
      this.world.update(dt, 0);
      if (input.jumpPressed || input.clicked || input.restartPressed) {
        this.startRun();
      }
      return;
    }

    if (this.state === 'paused') {
      if (input.pausePressed || input.clicked) this.state = 'playing';
      return;
    }

    // Playing.
    if (input.pausePressed) {
      this.state = 'paused';
      return;
    }
    if (input.jumpPressed) {
      if (this.turkey.jump()) this.audio.jump();
    }
    if (input.slideHeld) this.turkey.slide();

    const speed = this.speed;
    this.pixelsRun += speed * dt;
    this.distance = this.pixelsRun / 50;
    this.score += SCORE.perMeter * speed * dt / 50;

    // Stages: harder, and a new banner, as Tom runs on.
    if (this.stageIndex < STAGES.length - 1 && this.distance >= STAGES[this.stageIndex + 1].from) {
      this.stageIndex++;
      this.hud.showBanner(`${this.stage.name}`);
      this.audio.farmerShout();
    }

    // Speed grows with distance.
    this.speed = Math.min(RUN.maxSpeed, RUN.startSpeed + this.distance * RUN.speedGainPerMeter);

    this.turkey.update(dt, speed);
    this.farmer.update(dt, speed, this.invincible <= 0);
    if (this.invincible > 0) this.invincible -= dt;
    this.world.update(dt, speed);
    this.hud.update(dt);

    // The farmer catches Tom if the gap closes completely.
    if (this.farmer.gap <= RUN.farmerCatchGap) {
      this.endRun(false);
      return;
    }

    // Spawn obstacles.
    this.spawnIn -= speed * dt;
    if (this.spawnIn <= 0) this.spawnObstacle();

    // Move and cull obstacles; check collisions.
    const turkeyBox = this.turkey.hitbox();
    for (const ob of this.obstacles) {
      ob.update(dt, speed);
      if (!ob.passed && ob.x + ob.def.w < 220) {
        ob.passed = true;
      }
      if (this.invincible <= 0) {
        const b = ob.hitbox();
        if (this.boxesOverlap(turkeyBox, b)) {
          // Sliding under a tall obstacle works (lines, corn walls,
          // and the low-hanging carving knife); jumping over a low
          // one works; anything else is a stumble.
          const slidingUnder =
            this.turkey.sliding && (ob.def.slide || ob.kind === 'knife');
          const jumpedOver = this.turkey.bottom <= b.y + 10;
          if (!slidingUnder && !jumpedOver) {
            this.stumble(ob);
            if (this.state !== 'playing') return;
          }
        }
      }
    }
    this.obstacles = this.obstacles.filter((o) => !o.offScreen);

    // Pickups.
    for (const p of this.pickups) {
      p.update(dt, speed, this.time);
      if (!p.taken) {
        const dx = p.x - (220 + 32);
        const dy = p.y - (this.turkey.y + 30);
        if (dx * dx + dy * dy < (p.r + 26) * (p.r + 26)) {
          p.taken = true;
          this.score += p.value;
          if (p.kind === 'corn') {
            this.corn++;
            this.audio.pickup();
          } else if (p.kind === 'pie') {
            this.audio.pie();
            this.hud.showToast('Pumpkin pie! +150');
          } else {
            this.audio.feather();
            this.hud.showToast('Golden feather! +300');
          }
        }
      }
    }
    this.pickups = this.pickups.filter((p) => !p.taken && !p.offScreen);

    // Freedom!
    if (this.distance >= RUN.escapeDistance) {
      this.endRun(true);
    }
  }

  boxesOverlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  // ---- render ----------------------------------------------------------

  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, VIEW.width, VIEW.height);
    this.world.draw(ctx, this.stage, this.pixelsRun, this.time);

    // Farmer first (behind), then obstacles, pickups, then Tom.
    if (this.state !== 'title') {
      this.farmer.draw(ctx);
    }
    for (const ob of this.obstacles) ob.draw(ctx, this.time);
    for (const p of this.pickups) p.draw(ctx);

    if (this.state !== 'title') {
      // Flash while invincible after a stumble.
      if (this.invincible <= 0 || Math.floor(this.time * 12) % 2 === 0) {
        this.turkey.draw(ctx);
      }
    }

    if (this.state === 'title') {
      drawTitle(ctx, this.best, this.time);
    } else if (this.state === 'paused') {
      this.hud.draw(ctx, this.hudState());
      drawPaused(ctx, this.time);
    } else if (this.state === 'ended') {
      this.hud.draw(ctx, this.hudState());
      drawEnd(ctx, this.result, this.time);
    } else {
      this.hud.draw(ctx, this.hudState());
    }
  }

  hudState() {
    return {
      score: Math.floor(this.score),
      distance: this.distance,
      hearts: Math.max(0, this.hearts),
      maxHearts: PLAYER.maxHearts,
      speed: this.speed,
      farmerGap: this.farmer.gap,
      time: this.time,
    };
  }
}

// Boot: the page only needs a canvas with this id.
export function boot() {
  const canvas = document.getElementById('game');
  const game = new Game(canvas);
  // Screenshot presets (?shot=...) set up a fixed scene before the
  // first frame, so screenshots are deterministic renders.
  applyShotPreset(game);
  game.start();
  return game;
}
