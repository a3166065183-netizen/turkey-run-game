import { FIELD } from './config.js';
import { ellipse, label, roundedRect, star } from './drawing.js';

function featherShape(ctx, length, width, color) {
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-width, -length * 0.5, 0, -length);
  ctx.quadraticCurveTo(width, -length * 0.5, 0, 0);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = '#663b2e';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, 2);
  ctx.lineTo(0, -length + 7);
  ctx.strokeStyle = '#f6d481';
  ctx.lineWidth = 2;
  ctx.stroke();
}

export function drawTurkey(ctx, state, options = {}) {
  const player = options.player ?? state.player;
  const feathers = options.feathers ?? state.feathers;
  const time = state.visualTime;
  const dashing = state.dashTimer > 0 && !options.title;
  const lookBack = (state.phase === 'escaping' || state.phase === 'escaped') && !options.title;
  const flapWobble = player.flapping ? Math.sin(time * 46) * 2.5 : 0;
  const run = Math.sin(time * (dashing ? 25 : 17));
  ctx.save();
  ctx.translate(player.x, player.y + flapWobble);
  if (state.stumbleTimer > 0 && !options.title) ctx.rotate(Math.sin(time * 36) * 0.13);
  const squash = player.squash ?? 0;
  ctx.scale(1 + squash, 1 - squash * 0.72);
  if (player.sliding) {
    ctx.translate(0, -2);
    ctx.scale(1.12, 0.72);
    ctx.rotate(-0.12);
  }
  if (state.invulnerable > 0 && !dashing && !options.title && Math.floor(time * 18) % 2 === 0) ctx.globalAlpha = 0.55;

  if (dashing || state.fullFlash > 0) {
    ctx.save();
    ctx.globalAlpha = dashing ? 0.3 : state.fullFlash * 0.18;
    ellipse(ctx, -8, -48, 88 + Math.sin(time * 20) * 6, 76, '#ffe677');
    ctx.restore();
  }

  if (dashing) {
    ctx.strokeStyle = 'rgba(255,239,152,0.65)';
    ctx.lineWidth = 5;
    for (let index = 0; index < 5; index += 1) {
      ctx.beginPath();
      ctx.moveTo(-90 - index * 22, -95 + index * 25);
      ctx.lineTo(-150 - index * 27, -95 + index * 25);
      ctx.stroke();
    }
  }

  ctx.save();
  ctx.translate(-32, -48);
  if (feathers === 0) {
    ellipse(ctx, -5, 0, 23, 25, '#d88b72');
    for (let index = 0; index < 3; index += 1) {
      ctx.save();
      ctx.rotate(-0.6 + index * 0.6);
      featherShape(ctx, 14, 5, '#82503b');
      ctx.restore();
    }
  } else {
    const fan = feathers === 1 ? [0] : feathers === 2 ? [-0.38, 0.38] : [-0.62, 0, 0.62];
    for (let index = 0; index < fan.length; index += 1) {
      ctx.save();
      ctx.rotate(fan[index] - Math.PI / 2);
      featherShape(ctx, 88, 24, ['#7c3d30', '#d66c34', '#f2b743'][index]);
      ctx.save();
      ctx.translate(0, -65);
      ellipse(ctx, 0, 0, 13, 17, '#f6d073');
      ellipse(ctx, 0, 1, 7, 10, '#4f5d4a');
      ctx.restore();
      ctx.restore();
    }
  }
  ctx.restore();

  const bodyGradient = ctx.createLinearGradient(-30, -90, 35, -15);
  bodyGradient.addColorStop(0, '#a95e37');
  bodyGradient.addColorStop(1, '#653a2e');
  ellipse(ctx, 0, -45, 48, 37, bodyGradient);
  ellipse(ctx, -10, -52, 30, 22, '#b76a3b');

  ctx.strokeStyle = '#d49a52';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  const legSwing = player.onGround ? run * 13 : 8;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * 15, -18);
    ctx.lineTo(side * 14 + legSwing * side, -2);
    ctx.lineTo(side * 14 + legSwing * side + 10, 0);
    ctx.stroke();
  }

  const wingAngle = player.flapping ? Math.sin(time * 42) * 1.15 : run * 0.28 - 0.3;
  ctx.save();
  ctx.translate(-2, -54);
  ctx.rotate(wingAngle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-45, 10, -40, 43);
  ctx.quadraticCurveTo(-10, 35, 16, 10);
  ctx.closePath();
  ctx.fillStyle = '#d28443';
  ctx.fill();
  ctx.strokeStyle = '#713e30';
  ctx.lineWidth = 3;
  ctx.stroke();
  for (let index = 0; index < 3; index += 1) {
    ctx.beginPath();
    ctx.moveTo(-32 + index * 10, 27);
    ctx.lineTo(-28 + index * 9, 37);
    ctx.stroke();
  }
  ctx.restore();

  const headDirection = lookBack ? -1 : 1;
  const neckX = lookBack ? -23 : 25;
  const headX = lookBack ? -48 : 45;
  ctx.strokeStyle = '#9b4d36';
  ctx.lineWidth = 21;
  ctx.beginPath();
  ctx.moveTo(neckX, -63);
  ctx.quadraticCurveTo(neckX + headDirection * 5, -88, headX, -97 + run * 2);
  ctx.stroke();
  ellipse(ctx, headX, -101 + run * 2, 22, 23, '#b86140');
  ctx.fillStyle = '#e74f3e';
  ctx.beginPath();
  ctx.moveTo(headX + headDirection * 6, -91 + run * 2);
  ctx.quadraticCurveTo(headX + headDirection * 22, -66, headX + headDirection * 2, -69);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f3b843';
  ctx.beginPath();
  ctx.moveTo(headX + headDirection * 16, -103 + run * 2);
  ctx.lineTo(headX + headDirection * 38, -96 + run * 2);
  ctx.lineTo(headX + headDirection * 16, -91 + run * 2);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, headX + headDirection * 8, -108 + run * 2, 5, 6, '#fff8dc');
  ellipse(ctx, headX + headDirection * 9, -108 + run * 2, 2.4, 3, '#241e24');
  ctx.strokeStyle = '#66372f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(headX - 9, -120 + run * 2);
  ctx.quadraticCurveTo(headX, -127 + run * 2, headX + 7, -119 + run * 2);
  ctx.stroke();

  if (player.flapping) {
    ctx.strokeStyle = 'rgba(255,248,214,0.65)';
    ctx.lineWidth = 3;
    for (let index = 0; index < 3; index += 1) {
      ctx.beginPath();
      ctx.moveTo(70 + index * 13, -80 + index * 22);
      ctx.quadraticCurveTo(95 + index * 13, -86 + index * 22, 115 + index * 13, -78 + index * 22);
      ctx.stroke();
    }
    ctx.fillStyle = '#8ed5dd';
    ctx.beginPath();
    ctx.moveTo(25, -135);
    ctx.quadraticCurveTo(37, -118, 25, -115);
    ctx.quadraticCurveTo(14, -118, 25, -135);
    ctx.fill();
  }

  if (lookBack) {
    ctx.save();
    ctx.rotate(Math.sin(time * 14) * 0.25);
    label(ctx, 'GOBBLE!', 0, -165, 22, '#fff2bd', 'center', 900);
    ctx.restore();
  }
  ctx.restore();
}

function drawFarmer(ctx, state) {
  const time = state.visualTime;
  const slipping = state.pieTimer > 0;
  const run = Math.sin(time * 16);
  ctx.save();
  ctx.translate(state.chaserX, FIELD.groundY);
  if (slipping) {
    ctx.translate(-25, -8);
    ctx.rotate(-1.05);
  } else {
    ctx.translate(0, Math.abs(run) * -5);
  }
  ctx.strokeStyle = '#59362d';
  ctx.lineWidth = 16;
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * 18, -62);
    ctx.lineTo(side * 22 + run * 20 * side, -12);
    ctx.lineTo(side * 29 + run * 25 * side, 0);
    ctx.stroke();
  }
  ctx.fillStyle = '#a94436';
  roundedRect(ctx, -40, -142, 80, 88, 25);
  ctx.fill();
  ctx.fillStyle = '#3f6470';
  roundedRect(ctx, -34, -112, 68, 65, 13);
  ctx.fill();
  ctx.strokeStyle = '#e4b04e';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-25, -129);
  ctx.lineTo(-18, -83);
  ctx.moveTo(25, -129);
  ctx.lineTo(18, -83);
  ctx.stroke();
  ellipse(ctx, 0, -158, 29, 33, '#d99769');
  ellipse(ctx, -24, -154, 7, 11, '#d99769');
  ctx.fillStyle = '#68402e';
  ctx.beginPath();
  ctx.moveTo(-28, -150);
  ctx.quadraticCurveTo(0, -117, 28, -150);
  ctx.lineTo(22, -130);
  ctx.quadraticCurveTo(0, -105, -22, -130);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, 9, -163, 4, 5, '#29232a');
  ctx.strokeStyle = '#553329';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -174);
  ctx.lineTo(18, -170);
  ctx.stroke();
  ctx.fillStyle = '#d7a146';
  ctx.beginPath();
  ctx.ellipse(0, -183, 54, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  roundedRect(ctx, -31, -214, 62, 34, 10);
  ctx.fill();
  ctx.fillStyle = '#8c5a32';
  ctx.fillRect(-32, -190, 64, 8);

  if (slipping) {
    ellipse(ctx, 6, -157, 25, 23, '#e58a3c');
    ctx.fillStyle = '#fff0b3';
    for (let index = 0; index < 3; index += 1) {
      ctx.save();
      ctx.translate(-35 + index * 34, -220 - (index % 2) * 18);
      star(ctx, 0, 0, 10, 4);
      ctx.fill();
      ctx.restore();
    }
  }

  ctx.save();
  ctx.translate(22, -120);
  ctx.rotate(slipping ? 0.8 : -0.35 + run * 0.1);
  ctx.strokeStyle = '#754b30';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(124, -55);
  ctx.stroke();
  ctx.strokeStyle = '#a8afb0';
  ctx.lineWidth = 5;
  for (const offset of [-13, 0, 13]) {
    ctx.beginPath();
    ctx.moveTo(119, -55 + offset);
    ctx.lineTo(148, -65 + offset);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(118, -70);
  ctx.lineTo(118, -40);
  ctx.stroke();
  ctx.restore();
  ctx.restore();
}

function drawDog(ctx, state) {
  const time = state.visualTime;
  const run = Math.sin(time * 21);
  ctx.save();
  ctx.translate(state.chaserX + 135, FIELD.groundY - 4);
  if (state.pieTimer > 0) ctx.rotate(0.1);
  ctx.strokeStyle = '#6e3f2d';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * 20, -30);
    ctx.lineTo(side * 23 + run * side * 13, -2);
    ctx.stroke();
  }
  ellipse(ctx, 0, -42, 39, 25, '#9a5938');
  ellipse(ctx, 25, -59, 25, 25, '#b87245');
  ctx.fillStyle = '#59372d';
  ctx.beginPath();
  ctx.ellipse(18, -66, 11, 25, 0.45, 0, Math.PI * 2);
  ctx.fill();
  ellipse(ctx, 41, -53, 19, 13, '#f0d3a0');
  ellipse(ctx, 55, -58, 7, 6, '#29232a');
  ellipse(ctx, 35, -68, 4, 5, '#211e23');
  ctx.fillStyle = '#d85844';
  ctx.beginPath();
  ctx.ellipse(48, -40, 6, 13, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#6e3f2d';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-32, -50);
  ctx.quadraticCurveTo(-59, -76 + run * 5, -52, -88);
  ctx.stroke();
  ctx.restore();
}

export function drawChasers(ctx, state) {
  drawFarmer(ctx, state);
  drawDog(ctx, state);
}
