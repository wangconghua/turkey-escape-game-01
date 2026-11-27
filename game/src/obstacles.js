// Obstacles: everything Tom must jump, slide under or dodge. Each
// type knows its size, its hitbox, how it moves (some swing, some
// roll toward the turkey) and how to draw itself. Spawning lives in
// main.js; this file only describes the things.

import { GROUND_Y } from './config.js';

// kind -> { width, height, y offset from ground, needsSlide, moves }
export const OBSTACLE_TYPES = {
  fence: { w: 26, h: 52, yOff: 0, slide: false, label: 'Fence' },
  haybale: { w: 58, h: 46, yOff: 0, slide: false, label: 'Hay bale' },
  puddle: { w: 74, h: 12, yOff: 0, slide: false, label: 'Mud puddle' },
  clothesline: { w: 30, h: 96, yOff: 0, slide: true, label: 'Clothesline' },
  scarecrow: { w: 34, h: 76, yOff: 0, slide: false, label: 'Scarecrow' },
  cornwall: { w: 40, h: 92, yOff: 0, slide: true, label: 'Corn wall' },
  oven: { w: 74, h: 78, yOff: 0, slide: false, label: 'Hot oven' },
  knife: { w: 20, h: 80, yOff: -20, slide: false, label: 'Carving knife', swing: true },
  rollingpin: { w: 44, h: 18, yOff: 0, slide: false, label: 'Rolling pin', rolls: true },
  table: { w: 84, h: 64, yOff: 0, slide: true, label: 'Kitchen table' },
  log: { w: 66, h: 30, yOff: 0, slide: false, label: 'Fallen log' },
};

export class Obstacle {
  constructor(kind, x, random) {
    this.kind = kind;
    this.def = OBSTACLE_TYPES[kind];
    this.x = x;
    this.y = GROUND_Y - this.def.h + this.def.yOff;
    this.phase = random() * Math.PI * 2;
    this.passed = false;
  }

  update(dt, speed) {
    this.x -= speed * dt;
    if (this.def.rolls) this.x -= speed * 0.35 * dt; // rolls toward Tom
    if (this.def.swing) this.phase += dt * 2.2;
  }

  // Hitbox, slightly forgiving so near-misses feel fair.
  hitbox() {
    const d = this.def;
    const shrinkX = 5;
    if (this.kind === 'knife') {
      // The blade swings; its box follows the swing angle. The tip
      // hangs just high enough that a sliding turkey ducks under it.
      const swing = Math.sin(this.phase) * 18;
      return { x: this.x + swing + shrinkX, y: this.y + 10, w: d.w - shrinkX * 2, h: d.h - 18 };
    }
    if (this.kind === 'puddle') {
      return { x: this.x + 6, y: GROUND_Y - 6, w: d.w - 12, h: 6 };
    }
    return { x: this.x + shrinkX, y: this.y + 4, w: d.w - shrinkX * 2, h: d.h - 4 };
  }

  get offScreen() {
    return this.x < -120;
  }

  draw(ctx, time) {
    const d = this.def;
    const x = this.x;
    const y = this.y;
    ctx.save();
    if (this.kind === 'fence') this.drawFence(ctx, x, y, d);
    else if (this.kind === 'haybale') this.drawHaybale(ctx, x, y, d);
    else if (this.kind === 'puddle') this.drawPuddle(ctx, x, y, d);
    else if (this.kind === 'clothesline') this.drawClothesline(ctx, x, y, d);
    else if (this.kind === 'scarecrow') this.drawScarecrow(ctx, x, y, d);
    else if (this.kind === 'cornwall') this.drawCornwall(ctx, x, y, d);
    else if (this.kind === 'oven') this.drawOven(ctx, x, y, d, time);
    else if (this.kind === 'knife') this.drawKnife(ctx, x, y, d);
    else if (this.kind === 'rollingpin') this.drawRollingPin(ctx, x, y, d, time);
    else if (this.kind === 'table') this.drawTable(ctx, x, y, d);
    else if (this.kind === 'log') this.drawLog(ctx, x, y, d);
    ctx.restore();
  }

  drawFence(ctx, x, y, d) {
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(x, y + 6, 6, d.h - 6);
    ctx.fillRect(x + d.w - 6, y + 6, 6, d.h - 6);
    ctx.fillStyle = '#a9713a';
    ctx.fillRect(x - 2, y + 12, d.w + 4, 8);
    ctx.fillRect(x - 2, y + 30, d.w + 4, 8);
  }

  drawHaybale(ctx, x, y, d) {
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.ellipse(x + d.w / 2, y + d.h / 2, d.w / 2, d.h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#a9713a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x + d.w / 2, y + d.h / 2, d.w / 2 - 8, d.h / 2 - 8, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(x + d.w / 2, y + d.h / 2, d.w / 2 - 16, d.h / 2 - 15, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  drawPuddle(ctx, x, y, d) {
    ctx.fillStyle = '#6b4a2a';
    ctx.beginPath();
    ctx.ellipse(x + d.w / 2, GROUND_Y + 2, d.w / 2, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a6a3a';
    ctx.beginPath();
    ctx.ellipse(x + d.w / 2 - 10, GROUND_Y + 1, 14, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  drawClothesline(ctx, x, y, d) {
    ctx.strokeStyle = '#3a2410';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 6, y + 6);
    ctx.lineTo(x + d.w + 6, y + 6);
    ctx.stroke();
    ctx.fillStyle = '#c65a3c';
    ctx.fillRect(x + 2, y + 6, 10, 16);
    ctx.fillStyle = '#4a6fa5';
    ctx.fillRect(x + 16, y + 6, 10, 18);
    ctx.fillStyle = '#7fae4c';
    ctx.fillRect(x + 2, y + 26, 10, 14);
    // The low line is what Tom slides under.
    ctx.strokeStyle = '#3a2410';
    ctx.beginPath();
    ctx.moveTo(x, y + 34);
    ctx.lineTo(x + d.w, y + 34);
    ctx.stroke();
  }

  drawScarecrow(ctx, x, y, d) {
    ctx.strokeStyle = '#6b3f1d';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + d.w / 2, y + 10);
    ctx.lineTo(x + d.w / 2, y + d.h);
    ctx.moveTo(x + 2, y + 26);
    ctx.lineTo(x + d.w - 2, y + 26);
    ctx.stroke();
    ctx.fillStyle = '#4a6fa5';
    ctx.fillRect(x + 4, y + 22, d.w - 8, 26);
    ctx.fillStyle = '#e8b98a';
    ctx.beginPath();
    ctx.arc(x + d.w / 2, y + 12, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9b36c';
    ctx.beginPath();
    ctx.ellipse(x + d.w / 2, y + 5, 13, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  drawCornwall(ctx, x, y, d) {
    for (let i = 0; i < 4; i++) {
      const cx = x + 4 + i * 10;
      ctx.strokeStyle = '#4e7d33';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx, y + d.h);
      ctx.lineTo(cx, y + 8);
      ctx.stroke();
      ctx.fillStyle = '#f2c230';
      ctx.beginPath();
      ctx.ellipse(cx + 3, y + 22, 4, 12, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawOven(ctx, x, y, d, time) {
    ctx.fillStyle = '#5b6770';
    ctx.fillRect(x, y, d.w, d.h);
    ctx.fillStyle = '#3d444b';
    ctx.fillRect(x, y, d.w, 10);
    // The oven door glows: fire inside.
    const flicker = Math.sin(time * 9 + this.phase) * 3;
    ctx.fillStyle = '#ff7b24';
    ctx.beginPath();
    ctx.ellipse(x + d.w / 2, y + 46, 20 + flicker, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd23d';
    ctx.beginPath();
    ctx.ellipse(x + d.w / 2, y + 50, 11 + flicker * 0.5, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    // Dials and a very hot warning.
    ctx.fillStyle = '#d7dee8';
    ctx.beginPath();
    ctx.arc(x + 14, y + 18, 4, 0, Math.PI * 2);
    ctx.arc(x + d.w - 14, y + 18, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
    ctx.fillText('HOT!', x + d.w / 2 - 13, y + d.h - 8);
  }

  drawKnife(ctx, x, y, d) {
    const swing = Math.sin(this.phase) * 0.3;
    ctx.save();
    ctx.translate(x + d.w / 2, y);
    ctx.rotate(swing);
    ctx.fillStyle = '#d7dee8';
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.lineTo(6, 0);
    ctx.lineTo(2, d.h - 18);
    ctx.lineTo(-2, d.h - 18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(-5, -12, 10, 14);
    ctx.restore();
    // The hook it hangs from.
    ctx.fillStyle = '#3a2410';
    ctx.fillRect(x + d.w / 2 - 2, y - 40, 4, 30);
  }

  drawRollingPin(ctx, x, y, d, time) {
    ctx.save();
    ctx.translate(x + d.w / 2, y + d.h / 2);
    ctx.rotate(time * 6);
    ctx.fillStyle = '#d9b36c';
    ctx.fillRect(-d.w / 2, -8, d.w, 16);
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(-d.w / 2 - 6, -5, 6, 10);
    ctx.fillRect(d.w / 2, -5, 6, 10);
    ctx.restore();
  }

  drawTable(ctx, x, y, d) {
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(x, y + 8, d.w, 10);
    ctx.fillRect(x + 6, y + 18, 8, d.h - 18);
    ctx.fillRect(x + d.w - 14, y + 18, 8, d.h - 18);
    // A pie cooling on top — so close, yet so far.
    ctx.fillStyle = '#c98d4e';
    ctx.beginPath();
    ctx.ellipse(x + d.w / 2, y + 4, 18, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9382b';
    ctx.beginPath();
    ctx.arc(x + d.w / 2, y + 1, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  drawLog(ctx, x, y, d) {
    ctx.fillStyle = '#6b4a2a';
    ctx.beginPath();
    ctx.ellipse(x + d.w / 2, y + d.h / 2, d.w / 2, d.h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a9713a';
    ctx.beginPath();
    ctx.ellipse(x + 8, y + d.h / 2, 7, d.h / 2 - 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6b4a2a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x + 8, y + d.h / 2, 3, d.h / 2 - 8, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}
