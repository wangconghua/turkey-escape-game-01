// Screenshot presets: ?shot=start|play|kitchen|end&seed=N
// They set up a fixed, good-looking scene and freeze it, so the
// screenshots in screenshots/ are real renders of this game's code,
// taken the same way every time. They are never used in normal play.

import { GROUND_Y, RUN } from './config.js';
import { makeRandom } from './random.js';
import { Obstacle } from './obstacles.js';
import { Pickup } from './pickups.js';

const STEP = 1 / 60;

// A tiny autopilot, used only inside the presets: jump the fences,
// slide under the lines, so the frozen frame shows Tom mid-escape.
function autopilot(game) {
  const turkey = game.turkey;
  const input = game.input;
  let nearest = null;
  let nearestDist = Infinity;
  for (const ob of game.obstacles) {
    const d = ob.x - 220;
    if (d > -20 && d < nearestDist) {
      nearest = ob;
      nearestDist = d;
    }
  }
  if (!nearest) return;
  // Jump and slide late: the jump carries ~200px at starting speed,
  // so acting at 120px lands Tom just past the obstacle, not on it.
  // The carving knife hangs low enough to slide under, like a line.
  const slideable = nearest.def.slide || nearest.kind === 'knife';
  if (turkey.onGround) {
    if (slideable && nearestDist < 120) {
      turkey.slide();
    } else if (!slideable && nearestDist < 120) {
      input.jumpPressed = true;
    }
  } else if (
    !turkey.onGround &&
    turkey.jumpsUsed < 2 &&
    turkey.velocityY > 0 &&
    nearestDist < 150
  ) {
    // Double jump: flap again while falling onto the next obstacle —
    // even over a line, when already airborne it beats landing on it.
    input.jumpPressed = true;
  }
}

function simulate(game, seconds) {
  const steps = Math.round(seconds / STEP);
  for (let i = 0; i < steps; i++) {
    autopilot(game);
    game.update(STEP);
    game.input.endFrame();
    if (game.state !== 'playing') break;
  }
}

export function applyShotPreset(game) {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot) return;
  const seed = Number(params.get('seed') || 1) || 1;
  game.random = makeRandom(seed);
  // Screenshots never need sound.
  game.audio.setMuted(true);

  if (shot === 'start') {
    // Title screen over a farmyard that has drifted a little; 120
    // steps leaves the "press SPACE" prompt blinking on.
    for (let i = 0; i < 120; i++) game.update(STEP);
    game.frozen = true;
    return;
  }

  if (shot === 'play') {
    game.startRun();
    game.audio.setMuted(true);
    simulate(game, 4.5);
    // A clean, lively frame: full hearts, the farmer clearly in
    // shot behind Tom, a fence ahead and corn above it.
    game.hearts = 3;
    game.invincible = 0;
    game.hud.toastTime = 0;
    game.farmer.gap = 110;
    game.obstacles.push(new Obstacle('fence', 560, game.random));
    game.pickups.push(new Pickup('corn', 560, GROUND_Y - 150));
    game.pickups.push(new Pickup('corn', 590, GROUND_Y - 168));
    game.pickups.push(new Pickup('corn', 620, GROUND_Y - 150));
    game.frozen = true;
    return;
  }

  if (shot === 'kitchen') {
    game.startRun();
    game.audio.setMuted(true);
    // Fast-forward into the kitchen stage, then play a little.
    game.pixelsRun = 950 * 50;
    game.distance = 950;
    game.stageIndex = 2;
    game.speed = 420;
    game.score = 2450;
    game.corn = 18;
    game.hud.showBanner('The Kitchen!');
    simulate(game, 3.2);
    // A clean frame for the shot: full hearts, no toast, the farmer
    // in view, an oven and a swinging knife ahead, Tom mid-jump.
    game.hearts = 3;
    game.invincible = 0;
    game.hud.toastTime = 0;
    game.farmer.gap = 130;
    game.obstacles.push(new Obstacle('oven', 620, game.random));
    game.obstacles.push(new Obstacle('knife', 760, game.random));
    game.pickups.push(new Pickup('pie', 690, GROUND_Y - 150));
    game.frozen = true;
    return;
  }

  if (shot === 'end') {
    game.startRun();
    game.audio.setMuted(true);
    game.distance = RUN.escapeDistance;
    game.pixelsRun = RUN.escapeDistance * 50;
    game.score = 5120;
    game.corn = 42;
    game.stageIndex = 3;
    game.endRun(true);
    game.frozen = true;
    return;
  }
}
