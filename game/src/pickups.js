// Pickups: corn (+50), pumpkin pie (+150) and the rare golden
// feather (+300). Corn often comes in little arcs over the jumps;
// pie and feathers are placed as treats on risky lines.

import { GROUND_Y } from './config.js';

export const PICKUP_TYPES = {
  corn: { value: 50, r: 12 },
  pie: { value: 150, r: 15 },
  feather: { value: 300, r: 13 },
};

export class Pickup {
  constructor(kind, x, y) {
    this.kind = kind;
    this.value = PICKUP_TYPES[kind].value;
    this.r = PICKUP_TYPES[kind].r;
    this.x = x;
    this.y = y;
    this.bob = Math.random() * Math.PI * 2;
    this.taken = false;
  }

  update(dt, speed, time) {
    this.x -= speed * dt;
    this.bob += dt * 3;
    void time;
  }

  get offScreen() {
    return this.x < -40;
  }

  draw(ctx) {
    const bobY = Math.sin(this.bob) * 4;
    const x = this.x;
    const y = this.y + bobY;
    if (this.kind === 'corn') {
      ctx.fillStyle = '#f2c230';
      ctx.beginPath();
      ctx.ellipse(x, y, 9, 13, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c98d2e';
      ctx.lineWidth = 1.5;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(x - 5, y + i * 6);
        ctx.lineTo(x + 5, y + i * 6);
        ctx.stroke();
      }
      ctx.fillStyle = '#4e7d33';
      ctx.beginPath();
      ctx.moveTo(x - 3, y + 12);
      ctx.lineTo(x + 3, y + 12);
      ctx.lineTo(x, y + 20);
      ctx.closePath();
      ctx.fill();
    } else if (this.kind === 'pie') {
      ctx.fillStyle = '#c98d4e';
      ctx.beginPath();
      ctx.moveTo(x - 14, y + 8);
      ctx.lineTo(x + 14, y + 8);
      ctx.lineTo(x, y - 12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#e07b39';
      ctx.beginPath();
      ctx.moveTo(x - 10, y + 6);
      ctx.lineTo(x + 10, y + 6);
      ctx.lineTo(x, y - 8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#d9382b';
      ctx.beginPath();
      ctx.arc(x, y - 4, 3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Golden feather: it shimmers.
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.sin(this.bob * 0.7) * 0.3);
      const grad = ctx.createLinearGradient(0, -14, 0, 14);
      grad.addColorStop(0, '#ffe98a');
      grad.addColorStop(1, '#d9a441');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, 0, 6, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#a9713a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, -13);
      ctx.lineTo(0, 14);
      ctx.stroke();
      ctx.restore();
    }
  }
}
