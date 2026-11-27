// The farmer: he chases Tom from behind the whole run. His gap is
// the pressure gauge — every stumble lets him close in, clean running
// lets Tom pull away. He waves his rolling pin, shouts, and when he
// gets close he lunges. He is drawn in the same hand-made style as Tom.

import { GROUND_Y } from './config.js';

export class Farmer {
  constructor() {
    this.reset();
  }

  reset() {
    this.gap = 170; // px behind the turkey
    this.runCycle = 0;
    this.shoutTimer = 0;
    this.lunge = 0; // 0..1, how far he is leaning into a grab
    this.shout = ''; // the current shout text, drawn as a bubble
  }

  // The gap closes when Tom stumbles and re-opens while he runs clean.
  update(dt, speed, cleanRunning) {
    this.runCycle += dt * (speed / 24);
    if (cleanRunning) this.gap = Math.min(260, this.gap + 7 * dt);
    this.lunge = this.gap < 60 ? 1 - this.gap / 60 : 0;
    this.shoutTimer -= dt;
    if (this.shoutTimer <= 0) {
      this.shoutTimer = 4 + Math.random() * 3;
      this.shout = this.pickShout();
    }
  }

  pickShout() {
    const lines = [
      'GET BACK HERE!',
      'THAT’S MY DINNER!',
      'STOP, YOU BIRD!',
      'COME BACK, TOM!',
      'NO ESCAPING!',
    ];
    return lines[Math.floor(Math.random() * lines.length)];
  }

  stumbleClosesIn(px) {
    this.gap = Math.max(0, this.gap - px);
  }

  // The farmer's screen x: the turkey sits at 220, the farmer trails.
  get x() {
    return 220 - this.gap - 46;
  }

  draw(ctx) {
    const x = this.x;
    const y = GROUND_Y - 92;
    const legSwing = Math.sin(this.runCycle) * 8;
    const lean = 0.12 + this.lunge * 0.25;

    ctx.save();
    ctx.translate(x + 23, GROUND_Y);
    ctx.rotate(lean * 0.3);
    ctx.translate(-(x + 23), -GROUND_Y);

    // Legs.
    ctx.strokeStyle = '#2e3d52';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + 16, GROUND_Y - 34);
    ctx.lineTo(x + 16 + legSwing, GROUND_Y);
    ctx.moveTo(x + 30, GROUND_Y - 34);
    ctx.lineTo(x + 30 - legSwing, GROUND_Y);
    ctx.stroke();

    // Overalls.
    ctx.fillStyle = '#3d5a80';
    ctx.fillRect(x + 10, GROUND_Y - 62, 26, 30);
    // Shirt.
    ctx.fillStyle = '#4a6fa5';
    ctx.fillRect(x + 8, GROUND_Y - 82, 30, 24);
    // Arms: one pumping, one waving the rolling pin.
    ctx.strokeStyle = '#4a6fa5';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x + 12, GROUND_Y - 76);
    ctx.lineTo(x + 2, GROUND_Y - 58 - legSwing);
    ctx.stroke();
    const wave = Math.sin(this.runCycle * 1.4) * 6;
    ctx.beginPath();
    ctx.moveTo(x + 36, GROUND_Y - 76);
    ctx.lineTo(x + 48, GROUND_Y - 92 + wave);
    ctx.stroke();
    // Rolling pin in the raised hand.
    ctx.save();
    ctx.translate(x + 48, GROUND_Y - 94 + wave);
    ctx.rotate(-0.5);
    ctx.fillStyle = '#d9b36c';
    ctx.fillRect(-14, -4, 28, 8);
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(-18, -3, 4, 6);
    ctx.fillRect(14, -3, 4, 6);
    ctx.restore();

    // Head.
    ctx.fillStyle = '#e8b98a';
    ctx.beginPath();
    ctx.arc(x + 23, GROUND_Y - 92, 12, 0, Math.PI * 2);
    ctx.fill();
    // Angry brows and moustache.
    ctx.strokeStyle = '#3a2410';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 14, GROUND_Y - 98);
    ctx.lineTo(x + 21, GROUND_Y - 95);
    ctx.moveTo(x + 32, GROUND_Y - 98);
    ctx.lineTo(x + 25, GROUND_Y - 95);
    ctx.stroke();
    ctx.fillStyle = '#6b3f1d';
    ctx.fillRect(x + 16, GROUND_Y - 86, 14, 4);
    // Straw hat.
    ctx.fillStyle = '#d9b36c';
    ctx.beginPath();
    ctx.ellipse(x + 23, GROUND_Y - 100, 20, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x + 23, GROUND_Y - 104, 11, 7, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(x + 12, GROUND_Y - 105, 22, 3);

    // Shout bubble when he is close enough to be scary.
    if (this.gap < 130 && this.shout) {
      ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
      const w = ctx.measureText(this.shout).width + 16;
      const bx = x + 30;
      const by = GROUND_Y - 150;
      ctx.fillStyle = '#fff3d6';
      ctx.strokeStyle = '#3a2410';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bx, by, w, 24, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#3a2410';
      ctx.fillText(this.shout, bx + 8, by + 17);
    }

    ctx.restore();
  }
}
