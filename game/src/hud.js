// The HUD: score, distance to freedom, hearts, speed and the
// farmer-gap warning, plus stage-change banners. Everything is drawn
// on the canvas so it shows up in screenshots exactly as played.

import { RUN, VIEW } from './config.js';

export class Hud {
  constructor() {
    this.banner = ''; // stage name shown big for a moment
    this.bannerTime = 0;
    this.toast = ''; // small pickup / event messages
    this.toastTime = 0;
  }

  showBanner(text) {
    this.banner = text;
    this.bannerTime = 2.2;
  }

  showToast(text) {
    this.toast = text;
    this.toastTime = 1.2;
  }

  update(dt) {
    if (this.bannerTime > 0) this.bannerTime -= dt;
    if (this.toastTime > 0) this.toastTime -= dt;
  }

  draw(ctx, state) {
    const { score, distance, hearts, maxHearts, speed, farmerGap } = state;
    // Top bar.
    ctx.fillStyle = 'rgba(58, 36, 16, 0.55)';
    ctx.fillRect(0, 0, VIEW.width, 52);

    // Score (left).
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 24px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`SCORE ${score}`, 16, 34);

    // Distance to freedom (centre): a little progress bar.
    const remaining = Math.max(0, RUN.escapeDistance - distance);
    const progress = Math.min(1, distance / RUN.escapeDistance);
    ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      remaining > 0 ? `${Math.ceil(remaining)}m to the woods` : 'FREEDOM!',
      VIEW.width / 2,
      20,
    );
    ctx.fillStyle = 'rgba(255, 243, 214, 0.35)';
    ctx.fillRect(VIEW.width / 2 - 110, 28, 220, 10);
    ctx.fillStyle = '#7fae4c';
    ctx.fillRect(VIEW.width / 2 - 110, 28, 220 * progress, 10);
    // A tiny turkey on the progress bar.
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath();
    ctx.arc(VIEW.width / 2 - 110 + 220 * progress, 33, 7, 0, Math.PI * 2);
    ctx.fill();

    // Hearts (right).
    for (let i = 0; i < maxHearts; i++) {
      const hx = VIEW.width - 30 - i * 34;
      const hy = 26;
      ctx.fillStyle = i < hearts ? '#d9382b' : 'rgba(255, 243, 214, 0.3)';
      ctx.beginPath();
      ctx.moveTo(hx, hy + 6);
      ctx.bezierCurveTo(hx - 10, hy - 4, hx - 5, hy - 12, hx, hy - 5);
      ctx.bezierCurveTo(hx + 5, hy - 12, hx + 10, hy - 4, hx, hy + 6);
      ctx.fill();
    }

    // Speed, small, under the score.
    ctx.textAlign = 'left';
    ctx.font = '13px "Trebuchet MS", sans-serif';
    ctx.fillStyle = 'rgba(255, 243, 214, 0.85)';
    ctx.fillText(`Speed ${Math.round(speed)} px/s`, 16, 72);

    // Farmer warning when he is closing in.
    if (farmerGap < 80) {
      const pulse = 0.6 + Math.sin(state.time * 8) * 0.4;
      ctx.fillStyle = `rgba(217, 56, 43, ${pulse})`;
      ctx.font = 'bold 18px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('⚠ THE FARMER IS RIGHT BEHIND YOU! ⚠', VIEW.width / 2, 96);
    }

    // Stage banner.
    if (this.bannerTime > 0) {
      const alpha = Math.min(1, this.bannerTime);
      ctx.fillStyle = `rgba(58, 36, 16, ${0.75 * alpha})`;
      ctx.fillRect(0, 200, VIEW.width, 64);
      ctx.fillStyle = `rgba(255, 243, 214, ${alpha})`;
      ctx.font = 'bold 40px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(this.banner, VIEW.width / 2, 244);
    }

    // Toast.
    if (this.toastTime > 0) {
      ctx.fillStyle = `rgba(255, 243, 214, ${Math.min(1, this.toastTime)})`;
      ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(this.toast, VIEW.width / 2, 150);
    }
    ctx.textAlign = 'left';
  }
}
