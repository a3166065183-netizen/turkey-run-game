import { ellipse, label, roundedRect } from './drawing.js';

function shadow(ctx, obstacle, width = obstacle.width * 0.8) {
  ctx.save();
  ctx.globalAlpha = 0.18;
  ellipse(ctx, obstacle.x + obstacle.width / 2, 574, width / 2, 10, '#2d2527');
  ctx.restore();
}

function drawMud(ctx, obstacle, time) {
  ctx.fillStyle = '#5b3d36';
  ctx.beginPath();
  ctx.ellipse(obstacle.x + obstacle.width / 2, 566, obstacle.width / 2, 25, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#765044';
  ctx.beginPath();
  ctx.ellipse(obstacle.x + obstacle.width / 2, 560, obstacle.width / 2 - 8, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b4775a';
  ctx.lineWidth = 3;
  for (let index = 0; index < 5; index += 1) {
    const x = obstacle.x + 45 + index * 59;
    ctx.beginPath();
    ctx.arc(x, 557 + Math.sin(time * 3 + index) * 3, 12, Math.PI, Math.PI * 2);
    ctx.stroke();
  }
}

function drawBale(ctx, obstacle) {
  shadow(ctx, obstacle);
  const gradient = ctx.createLinearGradient(obstacle.x, obstacle.y, obstacle.x, obstacle.y + obstacle.height);
  gradient.addColorStop(0, '#edc354');
  gradient.addColorStop(1, '#b77a32');
  ctx.fillStyle = gradient;
  roundedRect(ctx, obstacle.x, obstacle.y, obstacle.width, obstacle.height, 19);
  ctx.fill();
  ctx.strokeStyle = '#8d5a2e';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.strokeStyle = '#f6dc82';
  ctx.lineWidth = 3;
  for (let index = 0; index < 5; index += 1) {
    ctx.beginPath();
    ctx.moveTo(obstacle.x + 12, obstacle.y + 15 + index * 12);
    ctx.lineTo(obstacle.x + obstacle.width - 12, obstacle.y + 10 + index * 13);
    ctx.stroke();
  }
  ctx.fillStyle = '#8f6032';
  ctx.fillRect(obstacle.x + 25, obstacle.y, 7, obstacle.height);
  ctx.fillRect(obstacle.x + 65, obstacle.y, 7, obstacle.height);
}

function drawHaystack(ctx, obstacle) {
  shadow(ctx, obstacle);
  const x = obstacle.x;
  const y = obstacle.y + obstacle.height;
  ctx.fillStyle = '#d39a3c';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + 6, y - 60, x + obstacle.width / 2, y - obstacle.height);
  ctx.quadraticCurveTo(x + obstacle.width - 5, y - 58, x + obstacle.width, y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#f3ce6a';
  ctx.lineWidth = 4;
  for (let index = 0; index < 7; index += 1) {
    ctx.beginPath();
    ctx.moveTo(x + obstacle.width / 2, y - obstacle.height + 10);
    ctx.lineTo(x + 10 + index * 15, y - 5);
    ctx.stroke();
  }
  ctx.fillStyle = '#9d6230';
  ctx.fillRect(x + 6, y - 25, obstacle.width - 12, 8);
}

function drawFence(ctx, obstacle) {
  shadow(ctx, obstacle);
  ctx.fillStyle = '#815137';
  ctx.fillRect(obstacle.x + 12, obstacle.y - 12, 17, obstacle.height + 12);
  ctx.fillRect(obstacle.x + obstacle.width - 29, obstacle.y - 12, 17, obstacle.height + 12);
  ctx.fillStyle = '#b57946';
  for (let row = 0; row < 2; row += 1) {
    ctx.save();
    ctx.translate(obstacle.x, obstacle.y + 15 + row * 34);
    ctx.rotate(row ? 0.05 : -0.04);
    roundedRect(ctx, 0, 0, obstacle.width, 17, 4);
    ctx.fill();
    ctx.restore();
  }
  ellipse(ctx, obstacle.x + 21, obstacle.y + 20, 3, 3, '#50352d');
  ellipse(ctx, obstacle.x + obstacle.width - 20, obstacle.y + 50, 3, 3, '#50352d');
}

function drawBeam(ctx, obstacle) {
  ctx.strokeStyle = '#6a4535';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(obstacle.x + 18, obstacle.y - 150);
  ctx.lineTo(obstacle.x + 18, obstacle.y);
  ctx.moveTo(obstacle.x + obstacle.width - 18, obstacle.y - 150);
  ctx.lineTo(obstacle.x + obstacle.width - 18, obstacle.y);
  ctx.stroke();
  ctx.fillStyle = '#855336';
  roundedRect(ctx, obstacle.x, obstacle.y, obstacle.width, obstacle.height, 5);
  ctx.fill();
  ctx.fillStyle = '#c58a4d';
  ctx.fillRect(obstacle.x + 6, obstacle.y + 5, obstacle.width - 12, 6);
  label(ctx, 'DUCK!', obstacle.x + obstacle.width / 2, obstacle.y + 20, 14, '#fff0b7', 'center');
}

function drawPumpkin(ctx, obstacle) {
  shadow(ctx, obstacle);
  const centerX = obstacle.x + obstacle.width / 2;
  const centerY = obstacle.y + obstacle.height / 2;
  ctx.save();
  ctx.translate(centerX, centerY);
  ctx.rotate(obstacle.spin * 0.14);
  ellipse(ctx, 0, 2, 47, 45, '#b95027');
  ellipse(ctx, -16, 0, 25, 43, '#df792e');
  ellipse(ctx, 16, 0, 25, 43, '#d36929');
  ellipse(ctx, 0, 0, 22, 44, '#ed8c34');
  ctx.strokeStyle = '#f5b456';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-8, -5, 23, 2.4, 4.1);
  ctx.stroke();
  ctx.fillStyle = '#52643b';
  ctx.fillRect(-5, -55, 11, 18);
  ctx.restore();
}

function drawStraw(ctx, obstacle, time) {
  shadow(ctx, obstacle, 100);
  ctx.save();
  ctx.translate(obstacle.x + obstacle.width / 2, obstacle.y + 12);
  ctx.rotate(Math.sin(time * 13) * 0.08);
  ctx.fillStyle = '#d8a340';
  roundedRect(ctx, -75, -12, 150, 24, 12);
  ctx.fill();
  ctx.strokeStyle = '#f3d071';
  ctx.lineWidth = 3;
  for (let index = 0; index < 12; index += 1) {
    ctx.beginPath();
    ctx.moveTo(-70 + index * 12, -8);
    ctx.lineTo(-64 + index * 12, 8);
    ctx.stroke();
  }
  ctx.fillStyle = '#965a32';
  ctx.fillRect(-48, -14, 8, 28);
  ctx.fillRect(40, -14, 8, 28);
  ctx.restore();
  if (obstacle.x > 870) {
    const pulse = 1 + Math.sin(time * 12) * 0.08;
    ctx.save();
    ctx.translate(Math.min(1190, obstacle.x + 65), obstacle.y - 52);
    ctx.scale(pulse, pulse);
    ellipse(ctx, 0, 0, 24, 24, '#a94132');
    label(ctx, '!', 0, 1, 29, '#fff2c4', 'center');
    ctx.restore();
  }
}

function drawOven(ctx, obstacle, time) {
  shadow(ctx, obstacle);
  ctx.fillStyle = '#4e5050';
  roundedRect(ctx, obstacle.x, obstacle.y, obstacle.width, obstacle.height, 10);
  ctx.fill();
  ctx.fillStyle = '#8b918b';
  roundedRect(ctx, obstacle.x + 7, obstacle.y + 8, obstacle.width - 14, 32, 6);
  ctx.fill();
  for (let index = 0; index < 4; index += 1) ellipse(ctx, obstacle.x + 24 + index * 30, obstacle.y + 23, 7, 7, '#34393a');
  const glow = 0.65 + Math.sin(time * 7) * 0.2;
  ctx.save();
  ctx.globalAlpha = glow;
  ctx.fillStyle = '#ff9b45';
  roundedRect(ctx, obstacle.x + 15, obstacle.y + 50, obstacle.width - 30, 49, 5);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#272c2c';
  ctx.lineWidth = 8;
  ctx.strokeRect(obstacle.x + 14, obstacle.y + 48, obstacle.width - 28, 53);
  ctx.strokeStyle = '#c3c2ae';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(obstacle.x + 20, obstacle.y + 44);
  ctx.lineTo(obstacle.x + obstacle.width - 20, obstacle.y + 44);
  ctx.stroke();
}

function drawCleaver(ctx, obstacle, time) {
  const sway = Math.sin(time * 5 + obstacle.seed) * 0.08;
  ctx.save();
  ctx.translate(obstacle.x + obstacle.width / 2, obstacle.y);
  ctx.rotate(sway);
  ctx.strokeStyle = '#4d3b34';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(0, -obstacle.y - 80);
  ctx.lineTo(0, 0);
  ctx.stroke();
  ctx.fillStyle = '#70452f';
  roundedRect(ctx, -10, -45, 20, 48, 6);
  ctx.fill();
  const blade = ctx.createLinearGradient(-23, 45, 23, 110);
  blade.addColorStop(0, '#e6e4d6');
  blade.addColorStop(1, '#899394');
  ctx.fillStyle = blade;
  ctx.beginPath();
  ctx.moveTo(-23, 0);
  ctx.lineTo(23, 6);
  ctx.lineTo(19, 91);
  ctx.quadraticCurveTo(-5, 101, -23, 87);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#f9f2d9';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-19, 84);
  ctx.quadraticCurveTo(0, 96, 18, 88);
  ctx.stroke();
  ctx.restore();
}

function drawTrap(ctx, obstacle) {
  shadow(ctx, obstacle);
  const center = obstacle.x + obstacle.width / 2;
  ctx.fillStyle = '#4a5050';
  ctx.beginPath();
  ctx.ellipse(center, obstacle.y + 20, 46, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#bbc0ae';
  ctx.lineWidth = 7;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(center, obstacle.y + 18, 34, side < 0 ? Math.PI : 0, side < 0 ? Math.PI * 1.5 : Math.PI * 0.5);
    ctx.stroke();
  }
  ctx.fillStyle = '#d7d6b8';
  for (let index = 0; index < 7; index += 1) {
    const x = obstacle.x + 9 + index * 12;
    ctx.beginPath();
    ctx.moveTo(x, obstacle.y + 17);
    ctx.lineTo(x + 6, obstacle.y - 5);
    ctx.lineTo(x + 11, obstacle.y + 17);
    ctx.fill();
  }
}

function drawPie(ctx, obstacle, time) {
  shadow(ctx, obstacle, 60);
  const bob = Math.sin(time * 5 + obstacle.seed) * 5;
  ctx.save();
  ctx.translate(obstacle.x + 23, obstacle.y + 20 + bob);
  ctx.rotate(Math.sin(time * 3) * 0.08);
  ctx.save();
  ctx.globalAlpha = 0.22;
  ellipse(ctx, 0, 0, 38, 35, '#ffe492');
  ctx.restore();
  ellipse(ctx, 0, 12, 28, 9, '#d8d2b5');
  ctx.fillStyle = '#b96a35';
  ctx.beginPath();
  ctx.moveTo(-24, 5);
  ctx.lineTo(-17, -16);
  ctx.lineTo(18, -16);
  ctx.lineTo(25, 5);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, 0, -13, 20, 10, '#ed983d');
  ctx.strokeStyle = '#ffd37b';
  ctx.lineWidth = 4;
  for (let index = -1; index <= 1; index += 1) {
    ctx.beginPath();
    ctx.moveTo(-15, -17 + index * 5);
    ctx.lineTo(15, -10 + index * 5);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawObstacle(ctx, obstacle, time) {
  if (obstacle.type === 'mud') drawMud(ctx, obstacle, time);
  else if (obstacle.type === 'bale') drawBale(ctx, obstacle);
  else if (obstacle.type === 'haystack') drawHaystack(ctx, obstacle);
  else if (obstacle.type === 'fence') drawFence(ctx, obstacle);
  else if (obstacle.type === 'beam') drawBeam(ctx, obstacle);
  else if (obstacle.type === 'pumpkin') drawPumpkin(ctx, obstacle);
  else if (obstacle.type === 'straw') drawStraw(ctx, obstacle, time);
  else if (obstacle.type === 'oven') drawOven(ctx, obstacle, time);
  else if (obstacle.type === 'cleaver') drawCleaver(ctx, obstacle, time);
  else if (obstacle.type === 'trap') drawTrap(ctx, obstacle);
  else if (obstacle.type === 'pie') drawPie(ctx, obstacle, time);
}
