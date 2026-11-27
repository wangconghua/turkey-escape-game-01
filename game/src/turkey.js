// Tom the turkey: the player. He auto-runs; the player only jumps
// and slides. Physics are fixed-step; drawing is hand-made canvas
// vector art — a round brown body, a fanned tail, a red wattle and
// a very determined expression.

import { GROUND_Y, PLAYER } from './config.js';

export class Turkey {
  constructor() {
    this.reset();
  }

  reset() {
    this.y = GROUND_Y - PLAYER.height; // top of the turkey's box
    this.velocityY = 0;
    this.onGround = true;
    this.sliding = false;
    this.slideLeft = 0;
    this.runCycle = 0; // drives the leg animation
    this.squash = 0; // landing squash, 0..1
    this.blink = 0;
    this.jumpsUsed = 0; // jumps in this airtime: 1 ground + 1 double
  }

  get height() {
    return this.sliding ? PLAYER.slideHeight : PLAYER.height;
  }

  get bottom() {
    return this.y + this.height;
  }

  // One jump from the ground, plus one double jump in the air — the
  // second flap is what gets Tom over two obstacles in a row.
  jump() {
    if (this.onGround) {
      this.velocityY = PLAYER.jumpVelocity;
      this.onGround = false;
      this.sliding = false;
      this.jumpsUsed = 1;
      return true;
    }
    if (this.jumpsUsed < 2) {
      this.velocityY = PLAYER.jumpVelocity;
      this.jumpsUsed = 2;
      this.sliding = false;
      return true;
    }
    return false;
  }

  slide() {
    if (!this.onGround || this.sliding) return;
    this.sliding = true;
    this.slideLeft = PLAYER.slideTime;
  }

  update(dt, speed) {
    this.runCycle += dt * (this.onGround ? speed / 28 : 6);
    if (this.blink > 0) this.blink -= dt;
    if (this.squash > 0) this.squash = Math.max(0, this.squash - dt * 4);

    if (!this.onGround) {
      this.velocityY += PLAYER.gravity * dt;
      this.y += this.velocityY * dt;
      if (this.y >= GROUND_Y - PLAYER.height) {
        this.y = GROUND_Y - PLAYER.height;
        this.velocityY = 0;
        this.onGround = true;
        this.jumpsUsed = 0;
        this.squash = 1;
      }
    }
    if (this.sliding) {
      this.slideLeft -= dt;
      if (this.slideLeft <= 0) this.sliding = false;
    }
  }

  // The collision box is smaller than the drawing on purpose: the
  // tail feathers stick out behind, and clipping them should not hurt.
  hitbox() {
    const x = 220; // TURKEY_X, kept local so the drawing stays in sync
    if (this.sliding) {
      return { x: x + 2, y: this.y + 8, w: 62, h: PLAYER.slideHeight - 8 };
    }
    return { x: x + 10, y: this.y + 4, w: 44, h: PLAYER.height - 4 };
  }

  draw(ctx) {
    const x = 220;
    const y = this.y;
    const squash = 1 - this.squash * 0.12;
    const stretch = 1 + this.squash * 0.12;
    const legSwing = this.onGround ? Math.sin(this.runCycle) * 7 : 4;
    const airborne = !this.onGround;
    const bodyY = y + 14;

    ctx.save();
    ctx.translate(x + 32, y + PLAYER.height);
    ctx.scale(stretch, squash);
    ctx.translate(-(x + 32), -(y + PLAYER.height));

    // Fanned tail feathers (behind the body).
    const featherColors = ['#6b3f1d', '#8a5a2b', '#a9713a', '#8a5a2b', '#6b3f1d'];
    for (let i = 0; i < 5; i++) {
      const angle = -0.9 + i * 0.45;
      ctx.save();
      ctx.translate(x + 14, bodyY + 16);
      ctx.rotate(angle);
      ctx.fillStyle = featherColors[i];
      ctx.beginPath();
      ctx.ellipse(-16, -14, 9, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d9a441';
      ctx.beginPath();
      ctx.ellipse(-16, -30, 4, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Legs (running) or tucked (airborne).
    ctx.strokeStyle = '#e8a33d';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    if (airborne) {
      ctx.beginPath();
      ctx.moveTo(x + 26, bodyY + 26);
      ctx.lineTo(x + 20, bodyY + 38);
      ctx.moveTo(x + 38, bodyY + 26);
      ctx.lineTo(x + 44, bodyY + 38);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(x + 26, bodyY + 26);
      ctx.lineTo(x + 26 + legSwing, bodyY + 40);
      ctx.moveTo(x + 38, bodyY + 26);
      ctx.lineTo(x + 38 - legSwing, bodyY + 40);
      ctx.stroke();
    }

    // Body.
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath();
    ctx.ellipse(x + 32, bodyY + 14, 26, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    // Belly.
    ctx.fillStyle = '#c98d4e';
    ctx.beginPath();
    ctx.ellipse(x + 36, bodyY + 20, 15, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wing.
    ctx.fillStyle = '#6b3f1d';
    ctx.beginPath();
    ctx.ellipse(x + 26, bodyY + 12, 13, 9, -0.4, 0, Math.PI * 2);
    ctx.fill();

    // Head.
    const headX = x + 52;
    const headY = bodyY - 14;
    ctx.fillStyle = '#c65a3c';
    ctx.beginPath();
    ctx.arc(headX, headY, 11, 0, Math.PI * 2);
    ctx.fill();
    // Beak.
    ctx.fillStyle = '#e8a33d';
    ctx.beginPath();
    ctx.moveTo(headX + 8, headY - 2);
    ctx.lineTo(headX + 20, headY + 2);
    ctx.lineTo(headX + 8, headY + 5);
    ctx.closePath();
    ctx.fill();
    // Wattle.
    ctx.fillStyle = '#d9382b';
    ctx.beginPath();
    ctx.ellipse(headX + 10, headY + 9, 4, 6, 0.2, 0, Math.PI * 2);
    ctx.fill();
    // Eye: white, pupil, and a determined little brow.
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(headX + 4, headY - 4, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1d1d1d';
    ctx.beginPath();
    ctx.arc(headX + 5, headY - 4, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3a2410';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(headX, headY - 9);
    ctx.lineTo(headX + 8, headY - 7);
    ctx.stroke();

    ctx.restore();
  }
}
