import { FEATHERS, RUN } from './config.js';
import { ellipse, label, roundedRect, star } from './drawing.js';

export const BUTTONS = {
  start: { x: 72, y: 468, width: 350, height: 78 },
  endless: { x: 72, y: 560, width: 350, height: 58 },
  restart: { x: 350, y: 526, width: 280, height: 70 },
  endEndless: { x: 650, y: 526, width: 280, height: 70 },
  mute: { x: 1200, y: 22, width: 56, height: 50 },
};

function panel(ctx, x, y, width, height, alpha = 0.88) {
  ctx.fillStyle = `rgba(43,31,36,${alpha})`;
  roundedRect(ctx, x, y, width, height, 18);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,238,190,0.22)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function featherIcon(ctx, x, y, filled, flash) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(0.35);
  if (filled && flash > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(0.35, flash * 0.3);
    ellipse(ctx, 0, 0, 27, 32, '#ffe16e');
    ctx.restore();
  }
  ctx.beginPath();
  ctx.moveTo(0, 20);
  ctx.quadraticCurveTo(-19, -4, 0, -25);
  ctx.quadraticCurveTo(19, -4, 0, 20);
  ctx.fillStyle = filled ? '#f6b942' : '#5c4643';
  ctx.fill();
  ctx.strokeStyle = filled ? '#ffe294' : '#7b6054';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, 23);
  ctx.lineTo(0, -19);
  ctx.stroke();
  ctx.restore();
}

function button(ctx, bounds, text, primary = false, small = false) {
  ctx.save();
  ctx.shadowColor = primary ? 'rgba(91,44,24,0.4)' : 'transparent';
  ctx.shadowBlur = primary ? 16 : 0;
  ctx.shadowOffsetY = primary ? 6 : 0;
  ctx.fillStyle = primary ? '#f6b943' : '#49353a';
  roundedRect(ctx, bounds.x, bounds.y, bounds.width, bounds.height, primary ? 20 : 15);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = primary ? '#ffe59a' : '#9b765c';
  ctx.lineWidth = 2;
  ctx.stroke();
  label(ctx, text, bounds.x + bounds.width / 2, bounds.y + bounds.height / 2 + 1, small ? 18 : 24, primary ? '#39262a' : '#fff0ca', 'center', 900);
  ctx.restore();
}

export function drawMute(ctx, muted) {
  panel(ctx, BUTTONS.mute.x, BUTTONS.mute.y, BUTTONS.mute.width, BUTTONS.mute.height, 0.65);
  label(ctx, muted ? '×' : '♪', BUTTONS.mute.x + 28, BUTTONS.mute.y + 25, 27, muted ? '#c69b82' : '#ffe18a', 'center');
}

export function drawHud(ctx, state, best, muted) {
  panel(ctx, 24, 22, 322, 94);
  label(ctx, 'TAIL FEATHERS', 44, 43, 13, '#d6bfa1', 'left', 800);
  for (let index = 0; index < FEATHERS.maximum; index += 1) {
    featherIcon(ctx, 67 + index * 57, 80, index < state.feathers, state.fullFlash);
  }
  label(ctx, state.dashTimer > 0 ? 'DASHING!' : state.feathers === 3 ? 'SHIFT · DASH' : 'GRAZE TO REGROW', 218, 80, 14, state.feathers === 3 || state.dashTimer > 0 ? '#ffe078' : '#bfa98f', 'left', 800);

  panel(ctx, 451, 22, 378, 70, 0.78);
  label(ctx, RUN.stageNames[state.stage], 640, 44, 17, '#fff0c6', 'center', 900);
  const progress = state.mode === 'endless' ? (state.elapsed % 75) / 75 : Math.min(1, state.elapsed / RUN.seconds);
  ctx.fillStyle = '#684943';
  roundedRect(ctx, 476, 66, 328, 10, 5);
  ctx.fill();
  ctx.fillStyle = '#f0b94c';
  roundedRect(ctx, 476, 66, Math.max(5, 328 * progress), 10, 5);
  ctx.fill();
  for (let index = 1; index < 4; index += 1) {
    ctx.fillStyle = '#fff0c0';
    ctx.fillRect(476 + 328 * RUN.stageTimes[index] / RUN.seconds, 65, 2, 12);
  }

  panel(ctx, 934, 22, 242, 94, 0.85);
  label(ctx, 'SCORE', 954, 43, 13, '#d6bfa1');
  label(ctx, String(state.score).padStart(6, '0'), 954, 75, 31, '#fff1c7');
  label(ctx, `${Math.floor(state.distance)} m`, 1154, 75, 20, '#f3bc63', 'right');
  label(ctx, `BEST ${Math.max(best, state.score)}`, 1154, 43, 11, '#bda58d', 'right');
  drawMute(ctx, muted);

  if (state.combo > 1) {
    const width = 128 + state.combo * 6;
    panel(ctx, 30, 128, width, 45, 0.8);
    label(ctx, `GRAZE COMBO  x${state.combo}`, 43, 150, 17, '#ffe076');
    ctx.fillStyle = '#7e5742';
    ctx.fillRect(42, 169, width - 24, 3);
    ctx.fillStyle = '#ffd363';
    ctx.fillRect(42, 169, (width - 24) * state.comboTimer / FEATHERS.comboSeconds, 3);
  }

  if (state.pieTimer > 0) {
    panel(ctx, 418, 110, 444, 46, 0.75);
    label(ctx, 'FARMER DOWN · PIE BREAK!', 640, 134, 20, '#ffe8a2', 'center');
  }

  if (state.elapsed < 15 && state.phase === 'running') {
    ctx.save();
    ctx.globalAlpha = Math.min(1, (15 - state.elapsed) / 2);
    const keys = [
      ['SPACE', 'JUMP / HOLD TO FLAP'],
      ['S  ↓', 'FAST FALL / SLIDE'],
    ];
    for (let index = 0; index < keys.length; index += 1) {
      const x = 28 + index * 260;
      panel(ctx, x, 650, 248, 44, 0.68);
      label(ctx, keys[index][0], x + 14, 672, 14, '#ffd36c');
      label(ctx, keys[index][1], x + 83, 672, 12, '#fff0cf');
    }
    ctx.restore();
  }
  const dashReady = state.feathers === 3 || state.dashTimer > 0;
  panel(ctx, 1090, 624, 162, 68, dashReady ? 0.9 : 0.55);
  label(ctx, 'SHIFT / D / →', 1171, 646, 14, dashReady ? '#ffe176' : '#a9927e', 'center');
  label(ctx, state.dashTimer > 0 ? `${state.dashTimer.toFixed(1)}s` : 'FEATHER DASH', 1171, 671, 15, dashReady ? '#fff1bd' : '#a9927e', 'center');
}

export function drawWorldPrompts(ctx, state) {
  for (const obstacle of state.obstacles) {
    if (!obstacle.hint || !obstacle.active || obstacle.x > 1170 || obstacle.x + obstacle.width < 0) continue;
    const x = obstacle.x + obstacle.width / 2;
    const bounce = Math.sin(state.visualTime * 5) * 6;
    panel(ctx, x - 176, 293 + bounce, 352, 70, 0.9);
    label(ctx, 'WIDE MUD PIT!', x, 315 + bounce, 15, '#f0b967', 'center');
    label(ctx, 'HOLD SPACE · FLAP & GLIDE', x, 342 + bounce, 19, '#fff2c4', 'center');
    ctx.fillStyle = '#fff2c4';
    ctx.beginPath();
    ctx.moveTo(x - 8, 372 + bounce);
    ctx.lineTo(x + 8, 372 + bounce);
    ctx.lineTo(x, 386 + bounce);
    ctx.fill();
  }
}

export function drawTitle(ctx, state, best, unlocked, muted) {
  const shade = ctx.createLinearGradient(0, 0, 780, 0);
  shade.addColorStop(0, 'rgba(39,28,35,0.86)');
  shade.addColorStop(0.72, 'rgba(39,28,35,0.28)');
  shade.addColorStop(1, 'rgba(39,28,35,0)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, 850, 720);
  ctx.fillStyle = '#f2b847';
  roundedRect(ctx, 72, 72, 260, 32, 16);
  ctx.fill();
  label(ctx, 'A THANKSGIVING ESCAPE', 202, 89, 13, '#442b2b', 'center', 900);
  label(ctx, 'TURKEY', 66, 188, 102, '#fff0c2', 'left', 950);
  label(ctx, 'ON THE RUN', 72, 278, 64, '#ffc452', 'left', 950);
  ctx.fillStyle = '#d85f35';
  ctx.fillRect(76, 328, 96, 7);
  label(ctx, 'NOT TODAY, FARMER.', 74, 368, 25, '#fff0cd', 'left', 800);
  label(ctx, 'Outrun the farm. Keep your feathers. Save room for pie.', 74, 408, 16, '#e6cda9', 'left', 600);
  button(ctx, BUTTONS.start, 'START RUN  ·  SPACE', true);
  if (unlocked) button(ctx, BUTTONS.endless, '∞  ENDLESS MODE', false, true);
  else {
    label(ctx, 'Escape the 75-second run to unlock ENDLESS', 74, 589, 14, '#d9bfa1', 'left', 600);
  }
  if (best > 0) label(ctx, `BEST  ${best}`, 75, 643, 15, '#ffd681');
  label(ctx, 'SPACE / CLICK  Jump & flap     S / ↓  Slide     SHIFT / D  Dash', 1250, 685, 14, '#fff0cd', 'right', 700);
  label(ctx, 'M  sound', 1198, 91, 12, '#f0d2a8', 'center');
  drawMute(ctx, muted);
}

export function drawPause(ctx) {
  ctx.fillStyle = 'rgba(33,25,32,0.65)';
  ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 420, 245, 440, 220, 0.96);
  label(ctx, 'CATCH YOUR BREATH', 640, 305, 32, '#ffd36b', 'center');
  label(ctx, 'The farmer can wait.', 640, 353, 19, '#f4dfbd', 'center', 600);
  label(ctx, 'P / ESC / SPACE  ·  RESUME', 640, 412, 17, '#fff0c8', 'center');
}

export function drawEnd(ctx, state, best, unlocked, muted) {
  const escaped = state.phase === 'escaped';
  ctx.fillStyle = 'rgba(34,25,31,0.66)';
  ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 278, 104, 724, 532, 0.96);
  ctx.fillStyle = escaped ? '#eeb94d' : '#c8573d';
  roundedRect(ctx, 526, 126, 228, 32, 16);
  ctx.fill();
  label(ctx, escaped ? 'FOREST FREEDOM!' : 'SO CLOSE...', 640, 143, 14, '#3d292c', 'center');
  label(ctx, escaped ? 'DINNER? NOT TODAY.' : 'CAUGHT RED-WATTLED.', 640, 211, escaped ? 42 : 39, '#fff0c5', 'center', 950);
  label(ctx, escaped ? 'You outran the farmer and his very disappointed dog.' : 'The farmer got lucky. Your tail feathers deserve a rematch.', 640, 259, 17, '#d9bfa4', 'center', 600);
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(640 + side * 277, 205);
    ctx.rotate(side * 0.3);
    ctx.fillStyle = escaped ? '#f4c655' : '#a8583c';
    star(ctx, 0, 0, 19, 8);
    ctx.fill();
    ctx.restore();
  }
  panel(ctx, 332, 304, 190, 124, 0.62);
  panel(ctx, 545, 304, 190, 124, 0.62);
  panel(ctx, 758, 304, 190, 124, 0.62);
  label(ctx, 'SCORE', 427, 330, 13, '#bda68f', 'center');
  label(ctx, String(state.score), 427, 376, 38, '#ffd36c', 'center');
  label(ctx, 'DISTANCE', 640, 330, 13, '#bda68f', 'center');
  label(ctx, `${Math.floor(state.distance)} m`, 640, 376, 34, '#fff0c7', 'center');
  label(ctx, 'BEST', 853, 330, 13, '#bda68f', 'center');
  label(ctx, String(best), 853, 376, 38, '#ffd36c', 'center');
  if (escaped) label(ctx, '∞  ENDLESS MODE UNLOCKED', 640, 466, 19, '#f5c655', 'center');
  else label(ctx, 'Tip: a graze grows a feather. Three feathers buy a dash.', 640, 466, 16, '#d7bfa4', 'center', 600);
  button(ctx, BUTTONS.restart, 'RUN AGAIN  ·  SPACE', true, true);
  button(ctx, BUTTONS.endEndless, unlocked ? '∞  ENDLESS' : 'ESCAPE TO UNLOCK', false, true);
  drawMute(ctx, muted);
}
