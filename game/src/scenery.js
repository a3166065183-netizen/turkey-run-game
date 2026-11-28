import { FIELD, RUN, clamp } from './config.js';
import { ellipse, mixColor, roundedRect } from './drawing.js';

function hillPath(ctx, travel, base, amplitude, spacing, color) {
  ctx.beginPath();
  ctx.moveTo(0, FIELD.height);
  ctx.lineTo(0, base);
  for (let x = -spacing; x <= FIELD.width + spacing; x += 24) {
    const world = x + travel;
    const y = base - Math.sin(world / spacing * Math.PI) * amplitude - Math.sin(world / 310) * amplitude * 0.25;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(FIELD.width, FIELD.height);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function drawCloud(ctx, x, y, scale, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ellipse(ctx, x, y, 62 * scale, 19 * scale, '#fff8df');
  ellipse(ctx, x - 30 * scale, y - 12 * scale, 32 * scale, 24 * scale, '#fff8df');
  ellipse(ctx, x + 18 * scale, y - 20 * scale, 40 * scale, 31 * scale, '#fff8df');
  ctx.restore();
}

function drawBarn(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#74372e';
  ctx.fillRect(-130, -180, 260, 180);
  ctx.fillStyle = '#a94b38';
  for (let index = 0; index < 9; index += 1) ctx.fillRect(-124 + index * 30, -174, 22, 174);
  ctx.fillStyle = '#55302c';
  ctx.beginPath();
  ctx.moveTo(-158, -176);
  ctx.lineTo(0, -275);
  ctx.lineTo(158, -176);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#f4d8a4';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(-145, -176);
  ctx.lineTo(0, -262);
  ctx.lineTo(145, -176);
  ctx.stroke();
  ctx.fillStyle = '#3a2929';
  ctx.fillRect(-66, -119, 132, 119);
  ctx.strokeStyle = '#d99059';
  ctx.lineWidth = 6;
  ctx.strokeRect(-66, -119, 132, 119);
  ctx.beginPath();
  ctx.moveTo(-62, -115);
  ctx.lineTo(62, -4);
  ctx.moveTo(62, -115);
  ctx.lineTo(-62, -4);
  ctx.stroke();
  ctx.fillStyle = '#f7cf66';
  ctx.fillRect(-24, -216, 48, 42);
  ctx.strokeStyle = '#fff0bf';
  ctx.lineWidth = 5;
  ctx.strokeRect(-24, -216, 48, 42);
  ctx.restore();
}

function drawCorn(ctx, travel) {
  for (let index = -2; index < 23; index += 1) {
    const x = ((index * 69 - travel * 1.8) % 1500 + 1500) % 1500 - 100;
    const height = 78 + (index % 3) * 14;
    ctx.strokeStyle = '#6e7133';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x, 536);
    ctx.lineTo(x, 536 - height);
    ctx.stroke();
    ctx.fillStyle = '#b69b3d';
    ctx.beginPath();
    ctx.ellipse(x - 12, 494 - height * 0.25, 20, 6, -0.55, 0, Math.PI * 2);
    ctx.ellipse(x + 13, 510 - height * 0.25, 21, 6, 0.55, 0, Math.PI * 2);
    ctx.fill();
    ellipse(ctx, x + 6, 493 - height * 0.4, 7, 15, '#e7bd48');
  }
}

function drawPumpkins(ctx, travel) {
  for (let index = -2; index < 15; index += 1) {
    const x = ((index * 113 - travel * 1.7) % 1600 + 1600) % 1600 - 120;
    const y = 515 + (index % 2) * 20;
    ctx.strokeStyle = '#56713d';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x, y - 15);
    ctx.quadraticCurveTo(x + 15, y - 38, x + 27, y - 25);
    ctx.stroke();
    ellipse(ctx, x, y, 29, 20, '#b85729');
    ellipse(ctx, x - 7, y - 3, 15, 17, '#d87932');
  }
}

function drawForest(ctx, travel) {
  for (let index = -2; index < 13; index += 1) {
    const x = ((index * 139 - travel * 2.1) % 1700 + 1700) % 1700 - 150;
    const height = 170 + (index % 4) * 32;
    ctx.fillStyle = '#493b35';
    ctx.fillRect(x - 11, 525 - height, 22, height + 50);
    ellipse(ctx, x, 505 - height, 70, 65, index % 2 ? '#4d663d' : '#6e733b');
    ellipse(ctx, x - 38, 532 - height, 52, 48, '#8a793b');
    ellipse(ctx, x + 35, 536 - height, 55, 48, '#465d3c');
  }
}

function drawKitchen(ctx, state, dusk) {
  const wall = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  wall.addColorStop(0, mixColor('#f6d9a5', '#a86e71', dusk * 0.6));
  wall.addColorStop(1, '#c78454');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = 'rgba(255,245,211,0.25)';
  for (let x = 0; x < FIELD.width; x += 82) {
    for (let y = 230; y < 470; y += 62) {
      roundedRect(ctx, x + (y % 124 ? 40 : 0), y, 76, 56, 5);
      ctx.fill();
    }
  }
  ctx.fillStyle = '#684536';
  ctx.fillRect(70, 112, 350, 250);
  ctx.fillStyle = '#f6b26a';
  ctx.fillRect(84, 126, 322, 220);
  const sunset = ctx.createLinearGradient(0, 126, 0, 346);
  sunset.addColorStop(0, '#75527a');
  sunset.addColorStop(1, '#ffc271');
  ctx.fillStyle = sunset;
  ctx.fillRect(90, 132, 310, 208);
  ellipse(ctx, 305, 244, 42, 42, '#ffe280');
  ctx.fillStyle = '#657042';
  ctx.beginPath();
  ctx.moveTo(90, 340);
  ctx.quadraticCurveTo(210, 235, 400, 330);
  ctx.lineTo(400, 340);
  ctx.fill();
  ctx.fillStyle = '#72503c';
  ctx.fillRect(238, 126, 12, 220);
  ctx.fillRect(84, 228, 322, 12);
  ctx.fillStyle = '#7a4b32';
  ctx.fillRect(830, 128, 340, 18);
  const jars = ['#b45b38', '#e7b952', '#76906a', '#d68148'];
  for (let index = 0; index < 5; index += 1) {
    ctx.fillStyle = jars[index % jars.length];
    roundedRect(ctx, 850 + index * 62, 78 + (index % 2) * 9, 42, 50 - (index % 2) * 9, 7);
    ctx.fill();
    ctx.fillStyle = '#f4dfb3';
    ctx.fillRect(847 + index * 62, 73 + (index % 2) * 9, 48, 8);
  }
  ctx.strokeStyle = '#4e4039';
  ctx.lineWidth = 6;
  for (let index = 0; index < 3; index += 1) {
    const x = 560 + index * 88;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 95);
    ctx.stroke();
    ellipse(ctx, x, 128, 31, 37, '#665b50');
    ellipse(ctx, x - 7, 118, 18, 23, '#928274');
  }
  ctx.fillStyle = '#6f3f31';
  ctx.fillRect(0, 506, FIELD.width, 66);
  ctx.fillStyle = '#e4b477';
  ctx.fillRect(0, 500, FIELD.width, 20);
  ctx.fillStyle = '#a96c44';
  ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
  ctx.strokeStyle = 'rgba(87,46,36,0.35)';
  ctx.lineWidth = 3;
  for (let y = FIELD.groundY; y < FIELD.height; y += 35) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(FIELD.width, y);
    ctx.stroke();
  }
  for (let x = -((state.distance * 19) % 160); x < FIELD.width; x += 160) {
    ctx.beginPath();
    ctx.moveTo(x, FIELD.groundY);
    ctx.lineTo(x + 40, FIELD.height);
    ctx.stroke();
  }
}

function drawLeaves(ctx, time, count) {
  const colors = ['#d76632', '#efaa3c', '#a84a32', '#f4cb58'];
  for (let index = 0; index < count; index += 1) {
    const speed = 18 + index % 5 * 7;
    const x = ((index * 173 + time * speed) % 1420) - 70;
    const y = ((index * 97 + time * (30 + index % 4 * 9)) % 760) - 30;
    ctx.save();
    ctx.translate(x + Math.sin(time * 1.8 + index) * 24, y);
    ctx.rotate(time + index);
    ellipse(ctx, 0, 0, 9, 4, colors[index % colors.length]);
    ctx.restore();
  }
}

export function drawScenery(ctx, state, title = false) {
  const ending = state.phase === 'escaping' || state.phase === 'escaped';
  const dusk = title ? 0.08 : clamp(state.elapsed / RUN.seconds, 0, 1);
  if (state.stage === 3 && !ending && !title) {
    drawKitchen(ctx, state, dusk);
    return;
  }
  const sky = ctx.createLinearGradient(0, 0, 0, FIELD.groundY);
  sky.addColorStop(0, mixColor('#69bfc2', '#454267', dusk));
  sky.addColorStop(0.64, mixColor('#f4cb89', '#dd775f', dusk));
  sky.addColorStop(1, mixColor('#ffe4a6', '#f1a05f', dusk));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ellipse(ctx, 1050 - dusk * 140, 128 + dusk * 140, 57, 57, mixColor('#ffe68a', '#ffba66', dusk));
  drawCloud(ctx, 210 - (state.visualTime * 4 % 1450), 130, 1, 0.45);
  drawCloud(ctx, 780 - (state.visualTime * 2.5 % 1500), 210, 0.7, 0.32);
  const travel = title ? state.visualTime * 12 : state.distance * 11;
  hillPath(ctx, travel * 0.12, 390, 115, 330, mixColor('#8a8b65', '#65516a', dusk));
  hillPath(ctx, travel * 0.3, 455, 90, 245, mixColor('#778052', '#57495a', dusk));
  hillPath(ctx, travel * 0.58, 505, 58, 170, mixColor('#5f6d42', '#3e4445', dusk));
  if (ending) drawForest(ctx, travel);
  else if (title || state.stage === 0) drawBarn(ctx, title ? 1000 : 1040 - (travel % 1800), 524, title ? 1.15 : 0.8);
  else if (state.stage === 1) drawCorn(ctx, travel);
  else if (state.stage === 2) drawPumpkins(ctx, travel);
  ctx.fillStyle = mixColor('#ba7c48', '#805047', dusk * 0.7);
  ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
  ctx.fillStyle = mixColor('#d9a45e', '#9c6854', dusk * 0.7);
  ctx.fillRect(0, FIELD.groundY, FIELD.width, 22);
  ctx.fillStyle = '#6e5436';
  ctx.fillRect(0, FIELD.groundY - 7, FIELD.width, 8);
  for (let index = -1; index < 18; index += 1) {
    const x = ((index * 97 - travel * 5) % 1500 + 1500) % 1500 - 80;
    ctx.strokeStyle = index % 2 ? '#95643e' : '#efbd71';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x, 624 + (index % 3) * 24);
    ctx.lineTo(x + 30, 620 + (index % 3) * 24);
    ctx.stroke();
  }
  drawLeaves(ctx, state.visualTime, title ? 28 : 12);
}
