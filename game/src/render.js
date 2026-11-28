import { FIELD } from './config.js';
import { drawChasers, drawTurkey } from './actors.js';
import { drawScenery } from './scenery.js';
import { drawObstacle } from './obstacle-art.js';
import { drawEnd, drawHud, drawPause, drawTitle, drawWorldPrompts } from './hud.js';
import { ellipse, label, roundedRect, star } from './drawing.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

function drawEffects(ctx, state) {
  for (const particle of state.particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, particle.life / Math.min(0.3, particle.maximumLife)));
    ctx.translate(particle.x, particle.y);
    ctx.rotate(particle.rotation);
    ctx.fillStyle = particle.color;
    if (particle.kind === 'feather') {
      ctx.beginPath();
      ctx.ellipse(0, 0, particle.size * 0.45, particle.size, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fff0b0';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, -particle.size);
      ctx.lineTo(0, particle.size + 4);
      ctx.stroke();
    } else if (particle.kind === 'star') {
      star(ctx, 0, 0, particle.size, particle.size * 0.45);
      ctx.fill();
    } else if (particle.kind === 'dust') {
      ellipse(ctx, 0, 0, particle.size, particle.size * 0.65, particle.color);
    } else {
      ctx.fillRect(-particle.size / 2, -particle.size / 3, particle.size, particle.size * 0.66);
    }
    ctx.restore();
  }
  for (const floater of state.floaters) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, floater.life * 2.5);
    ctx.font = `900 ${floater.size}px system-ui, -apple-system, "Segoe UI", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 6;
    ctx.strokeStyle = 'rgba(54,34,34,0.8)';
    ctx.strokeText(floater.text, floater.x, floater.y);
    ctx.fillStyle = floater.color;
    ctx.fillText(floater.text, floater.x, floater.y);
    ctx.restore();
  }
}

function drawEscapeBanner(ctx, state) {
  if (state.phase !== 'escaping') return;
  ctx.fillStyle = 'rgba(39,49,36,0.82)';
  roundedRect(ctx, 385, 120, 510, 82, 22);
  ctx.fill();
  label(ctx, 'THE FOREST! YOU MADE IT!', 640, 149, 28, '#fff0b7', 'center');
  label(ctx, 'One last look back...', 640, 180, 16, '#d9dcae', 'center', 600);
}

export function createRenderer(canvas) {
  canvas.width = FIELD.width;
  canvas.height = FIELD.height;
  const ctx = canvas.getContext('2d', { alpha: false });
  ctx.imageSmoothingEnabled = true;

  function draw(state, screen, best = 0, unlocked = false, muted = false) {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#251d28';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    const shakeX = Math.sin(state.visualTime * 97) * state.shake;
    const shakeY = Math.cos(state.visualTime * 83) * state.shake * 0.55;
    ctx.translate(shakeX, shakeY);
    drawScenery(ctx, state, screen === SCREEN_TITLE);

    if (screen === SCREEN_TITLE) {
      const titlePlayer = {
        x: 1000, y: FIELD.groundY + 3, vy: 0, onGround: true,
        flapping: false, sliding: false, squash: Math.sin(state.visualTime * 3) * 0.025,
      };
      drawTurkey(ctx, state, { title: true, player: titlePlayer, feathers: 3 });
      drawTitle(ctx, state, best, unlocked, muted);
    } else {
      for (const obstacle of state.obstacles) if (obstacle.type === 'mud') drawObstacle(ctx, obstacle, state.visualTime);
      drawChasers(ctx, state);
      for (const obstacle of state.obstacles) if (obstacle.type !== 'mud') drawObstacle(ctx, obstacle, state.visualTime);
      drawTurkey(ctx, state);
      drawEffects(ctx, state);
      drawWorldPrompts(ctx, state);
      if (screen !== SCREEN_OVER) drawHud(ctx, state, best, muted);
      drawEscapeBanner(ctx, state);
      if (screen === SCREEN_PAUSED) drawPause(ctx);
      if (screen === SCREEN_OVER) drawEnd(ctx, state, best, unlocked, muted);
    }
    ctx.restore();
  }
  return { draw };
}
