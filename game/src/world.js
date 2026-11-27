// The world: a scrolling autumn landscape that changes with the
// stage — farmyard, cornfield, kitchen and woods. Parallax hills,
// a barn, corn rows, a kitchen window, and pine trees, all drawn
// with plain canvas shapes. The ground scrolls with the run.

import { GROUND_Y, VIEW } from './config.js';

export class World {
  constructor() {
    this.clouds = [];
    for (let i = 0; i < 6; i++) {
      this.clouds.push({
        x: Math.random() * VIEW.width,
        y: 40 + Math.random() * 110,
        s: 0.6 + Math.random() * 0.9,
        v: 6 + Math.random() * 10,
      });
    }
    this.grassTufts = [];
    for (let i = 0; i < 40; i++) {
      this.grassTufts.push({ x: Math.random() * VIEW.width, h: 6 + Math.random() * 10 });
    }
  }

  update(dt, speed) {
    for (const c of this.clouds) {
      c.x -= (c.v + speed * 0.02) * dt;
      if (c.x < -90) {
        c.x = VIEW.width + 90;
        c.y = 40 + Math.random() * 110;
      }
    }
    for (const t of this.grassTufts) {
      t.x -= speed * dt;
      if (t.x < -10) {
        t.x = VIEW.width + 10;
        t.h = 6 + Math.random() * 10;
      }
    }
  }

  draw(ctx, stage, distance, time) {
    const w = VIEW.width;
    const h = VIEW.height;
    // Sky.
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    sky.addColorStop(0, stage.sky[0]);
    sky.addColorStop(1, stage.sky[1]);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, GROUND_Y);

    // Sun.
    ctx.fillStyle = '#fff3d6';
    ctx.beginPath();
    ctx.arc(820, 74, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd23d';
    ctx.beginPath();
    ctx.arc(820, 74, 26, 0, Math.PI * 2);
    ctx.fill();

    // Clouds.
    ctx.fillStyle = 'rgba(255, 243, 214, 0.9)';
    for (const c of this.clouds) {
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, 34 * c.s, 13 * c.s, 0, 0, Math.PI * 2);
      ctx.ellipse(c.x + 22 * c.s, c.y + 4, 24 * c.s, 10 * c.s, 0, 0, Math.PI * 2);
      ctx.ellipse(c.x - 24 * c.s, c.y + 5, 22 * c.s, 9 * c.s, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Far hills.
    ctx.fillStyle = stage.hillFar;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    for (let x = 0; x <= w; x += 60) {
      ctx.lineTo(x, GROUND_Y - 70 - Math.sin(x * 0.006 + distance * 0.001) * 26);
    }
    ctx.lineTo(w, GROUND_Y);
    ctx.closePath();
    ctx.fill();

    // Near hill.
    ctx.fillStyle = stage.hill;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    for (let x = 0; x <= w; x += 60) {
      ctx.lineTo(x, GROUND_Y - 34 - Math.sin(x * 0.008 + 2 + distance * 0.002) * 14);
    }
    ctx.lineTo(w, GROUND_Y);
    ctx.closePath();
    ctx.fill();

    // Stage scenery.
    if (stage.id === 'farmyard') this.drawBarn(ctx, distance);
    if (stage.id === 'cornfield') this.drawCornRows(ctx, distance);
    if (stage.id === 'kitchen') this.drawKitchen(ctx, time);
    if (stage.id === 'woods') this.drawPines(ctx, distance);

    // Ground.
    ctx.fillStyle = stage.ground;
    ctx.fillRect(0, GROUND_Y, w, h - GROUND_Y);
    ctx.fillStyle = stage.grass;
    ctx.fillRect(0, GROUND_Y, w, 10);
    // Grass tufts scrolling with the ground.
    ctx.strokeStyle = stage.grass;
    ctx.lineWidth = 2;
    for (const t of this.grassTufts) {
      ctx.beginPath();
      ctx.moveTo(t.x, GROUND_Y + 4);
      ctx.lineTo(t.x - 3, GROUND_Y + 4 - t.h);
      ctx.moveTo(t.x + 3, GROUND_Y + 4);
      ctx.lineTo(t.x + 6, GROUND_Y + 4 - t.h * 0.8);
      ctx.stroke();
    }
  }

  drawBarn(ctx, distance) {
    // A red barn sliding past in the background, far behind the run.
    const bx = 700 - ((distance * 8) % 1400);
    const by = GROUND_Y - 118;
    ctx.fillStyle = '#a83c2a';
    ctx.fillRect(bx, by, 120, 118);
    ctx.fillStyle = '#7d2b1d';
    ctx.beginPath();
    ctx.moveTo(bx - 8, by);
    ctx.lineTo(bx + 60, by - 44);
    ctx.lineTo(bx + 128, by);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff3d6';
    ctx.fillRect(bx + 44, by + 58, 32, 60);
    ctx.strokeStyle = '#7d2b1d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(bx + 44, by + 58);
    ctx.lineTo(bx + 76, by + 118);
    ctx.moveTo(bx + 76, by + 58);
    ctx.lineTo(bx + 44, by + 118);
    ctx.stroke();
  }

  drawCornRows(ctx, distance) {
    // Corn stalks at the back of the field.
    for (let i = 0; i < 14; i++) {
      const cx = ((i * 97 - distance * 12) % 1100 + 1100) % 1100 - 60;
      const sway = Math.sin(distance * 0.02 + i) * 3;
      ctx.strokeStyle = '#4e7d33';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx, GROUND_Y);
      ctx.lineTo(cx + sway, GROUND_Y - 66);
      ctx.stroke();
      ctx.fillStyle = '#f2c230';
      ctx.beginPath();
      ctx.ellipse(cx + sway + 4, GROUND_Y - 44, 5, 13, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawKitchen(ctx, time) {
    // A big kitchen window with a pie cooling on the sill, and a
    // checked curtain — the danger is inside now.
    const wx = 620;
    const wy = 90;
    ctx.fillStyle = '#fff3d6';
    ctx.fillRect(wx, wy, 220, 150);
    ctx.fillStyle = '#8ecae6';
    ctx.fillRect(wx + 10, wy + 10, 200, 130);
    ctx.fillStyle = '#e8f4f8';
    ctx.beginPath();
    ctx.ellipse(wx + 60, wy + 60, 26, 12, 0, 0, Math.PI * 2);
    ctx.ellipse(wx + 150, wy + 100, 30, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(wx + 110, wy + 10);
    ctx.lineTo(wx + 110, wy + 140);
    ctx.moveTo(wx + 10, wy + 75);
    ctx.lineTo(wx + 210, wy + 75);
    ctx.stroke();
    // Curtain.
    ctx.fillStyle = '#c65a3c';
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(wx - 14 + i * 40, wy - 8, 20, 34 + Math.sin(time * 2 + i) * 2);
    }
    // A pie on the sill, just out of reach.
    ctx.fillStyle = '#c98d4e';
    ctx.beginPath();
    ctx.ellipse(wx + 110, wy + 152, 26, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  drawPines(ctx, distance) {
    for (let i = 0; i < 10; i++) {
      const px = ((i * 137 - distance * 14) % 1150 + 1150) % 1150 - 80;
      const ph = 90 + (i % 3) * 22;
      ctx.fillStyle = '#2e5233';
      ctx.beginPath();
      ctx.moveTo(px, GROUND_Y - ph);
      ctx.lineTo(px - 26, GROUND_Y);
      ctx.lineTo(px + 26, GROUND_Y);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#3a6b3f';
      ctx.beginPath();
      ctx.moveTo(px, GROUND_Y - ph - 18);
      ctx.lineTo(px - 18, GROUND_Y - ph + 22);
      ctx.lineTo(px + 18, GROUND_Y - ph + 22);
      ctx.closePath();
      ctx.fill();
    }
  }
}
