// Title, pause and end screens. They are drawn on the same canvas
// as the game, so a screenshot of the title screen is a screenshot
// of the game itself, not a web page around it.

import { VIEW } from './config.js';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(58, 36, 16, 0.78)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 3;
  ctx.stroke();
}

function titleTurkey(ctx, x, y, s) {
  // A big friendly Tom for the title screen.
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const featherColors = ['#6b3f1d', '#8a5a2b', '#a9713a', '#8a5a2b', '#6b3f1d'];
  for (let i = 0; i < 5; i++) {
    const angle = -0.9 + i * 0.45;
    ctx.save();
    ctx.translate(-6, 8);
    ctx.rotate(angle);
    ctx.fillStyle = featherColors[i];
    ctx.beginPath();
    ctx.ellipse(-22, -18, 11, 28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.ellipse(-22, -40, 5, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.ellipse(10, 14, 34, 29, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c98d4e';
  ctx.beginPath();
  ctx.ellipse(16, 22, 19, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c65a3c';
  ctx.beginPath();
  ctx.arc(36, -16, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8a33d';
  ctx.beginPath();
  ctx.moveTo(47, -19);
  ctx.lineTo(64, -14);
  ctx.lineTo(47, -9);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d9382b';
  ctx.beginPath();
  ctx.ellipse(50, -5, 5, 8, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(40, -21, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d1d1d';
  ctx.beginPath();
  ctx.arc(41, -21, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawTitle(ctx, best, now) {
  ctx.fillStyle = 'rgba(58, 36, 16, 0.35)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  titleTurkey(ctx, 250, 210, 1.6);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 64px "Trebuchet MS", sans-serif';
  ctx.fillText('TURKEY RUN', VIEW.width / 2 + 60, 130);
  ctx.fillStyle = '#ffd23d';
  ctx.font = 'bold 26px "Trebuchet MS", sans-serif';
  ctx.fillText('— Thanksgiving Escape —', VIEW.width / 2 + 60, 168);

  panel(ctx, VIEW.width / 2 - 230, 250, 460, 150);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '18px "Trebuchet MS", sans-serif';
  ctx.fillText('Tom the turkey is on the menu tonight.', VIEW.width / 2, 282);
  ctx.fillText('Run 1500m to the woods. Jump the fences,', VIEW.width / 2, 308);
  ctx.fillText('slide under the lines, dodge the oven', VIEW.width / 2, 334);
  ctx.fillText('and the carving knife — and don’t let', VIEW.width / 2, 360);
  ctx.fillText('the farmer catch you! (Jump twice to flap again.)', VIEW.width / 2, 386);

  ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#ffd23d';
  ctx.fillText('SPACE / CLICK — jump      ↓ — slide      P — pause      M — mute', VIEW.width / 2, 440);
  const blink = Math.sin(now * 3.2) > 0;
  if (blink) {
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 24px "Trebuchet MS", sans-serif';
    ctx.fillText('Press SPACE or click to run!', VIEW.width / 2, 486);
  }
  if (best > 0) {
    ctx.fillStyle = '#fff3d6';
    ctx.font = '18px "Trebuchet MS", sans-serif';
    ctx.fillText(`Best score: ${best}`, VIEW.width / 2, 516);
  }
  ctx.textAlign = 'left';
}

export function drawPaused(ctx, now) {
  ctx.fillStyle = 'rgba(58, 36, 16, 0.6)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 52px "Trebuchet MS", sans-serif';
  ctx.fillText('PAUSED', VIEW.width / 2, 250);
  ctx.font = '20px "Trebuchet MS", sans-serif';
  ctx.fillText('Press P or click to keep running', VIEW.width / 2, 300);
  ctx.textAlign = 'left';
}

export function drawEnd(ctx, result, now) {
  // result: { escaped, score, distance, best, corn, newBest }
  ctx.fillStyle = 'rgba(58, 36, 16, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, VIEW.width / 2 - 300, 110, 600, 300);
  ctx.textAlign = 'center';
  if (result.escaped) {
    ctx.fillStyle = '#7fae4c';
    ctx.font = 'bold 56px "Trebuchet MS", sans-serif';
    ctx.fillText('ESCAPED!', VIEW.width / 2, 180);
    ctx.fillStyle = '#fff3d6';
    ctx.font = '20px "Trebuchet MS", sans-serif';
    ctx.fillText('Tom made it to the woods — no Thanksgiving', VIEW.width / 2, 222);
    ctx.fillText('dinner for the farmer this year!', VIEW.width / 2, 250);
  } else {
    ctx.fillStyle = '#d9382b';
    ctx.font = 'bold 56px "Trebuchet MS", sans-serif';
    ctx.fillText('CAUGHT!', VIEW.width / 2, 180);
    ctx.fillStyle = '#fff3d6';
    ctx.font = '20px "Trebuchet MS", sans-serif';
    ctx.fillText('The farmer got Tom... this time.', VIEW.width / 2, 222);
    ctx.fillText('The oven was already warming up.', VIEW.width / 2, 250);
  }
  ctx.fillStyle = '#ffd23d';
  ctx.font = 'bold 26px "Trebuchet MS", sans-serif';
  ctx.fillText(`Score: ${result.score}`, VIEW.width / 2, 300);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '20px "Trebuchet MS", sans-serif';
  ctx.fillText(
    `Distance: ${Math.floor(result.distance)}m   •   Corn: ${result.corn}`,
    VIEW.width / 2,
    334,
  );
  if (result.newBest) {
    ctx.fillStyle = '#ffd23d';
    ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
    ctx.fillText('★ NEW BEST SCORE! ★', VIEW.width / 2, 368);
  } else {
    ctx.fillText(`Best: ${result.best}`, VIEW.width / 2, 368);
  }
  const blink = Math.sin(now * 3.2) > 0;
  if (blink) {
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
    ctx.fillText('Press SPACE or click to run again', VIEW.width / 2, 448);
  }
  ctx.textAlign = 'left';
}
