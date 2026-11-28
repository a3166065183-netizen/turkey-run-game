import { FEATHERS, FIELD, PLAYER, clamp } from './config.js';

export function createPlayer() {
  return {
    x: PLAYER.x,
    y: FIELD.groundY,
    vy: 0,
    onGround: true,
    coyote: PLAYER.coyoteSeconds,
    jumpBuffer: 0,
    jumpCut: false,
    flapping: false,
    flapRemaining: PLAYER.flapSeconds,
    fastFalling: false,
    sliding: false,
    squash: 0,
  };
}

export function resetPlayer(player) {
  Object.assign(player, createPlayer());
}

export function updatePlayer(player, input, dt) {
  const events = { jumped: false, landed: false, flapped: false, fastFell: false };
  player.squash += (0 - player.squash) * Math.min(1, dt * 13);

  if (input.jumpPressed) player.jumpBuffer = PLAYER.bufferSeconds;
  else player.jumpBuffer = Math.max(0, player.jumpBuffer - dt);
  player.coyote = player.onGround ? PLAYER.coyoteSeconds : Math.max(0, player.coyote - dt);

  if (player.onGround) player.sliding = input.downHeld;
  if (player.jumpBuffer > 0 && player.coyote > 0) {
    player.vy = PLAYER.jumpVelocity;
    player.onGround = false;
    player.sliding = false;
    player.coyote = 0;
    player.jumpBuffer = 0;
    player.jumpCut = false;
    player.flapping = false;
    player.fastFalling = false;
    player.squash = -0.18;
    events.jumped = true;
  }

  if (!input.jumpHeld && !player.jumpCut && player.vy < PLAYER.jumpCutVelocity) {
    player.vy *= PLAYER.jumpCutScale;
    player.jumpCut = true;
  }

  if (input.downPressed && !player.onGround) {
    player.vy = Math.max(player.vy, PLAYER.fastFallSpeed);
    player.fastFalling = true;
    player.flapping = false;
    events.fastFell = true;
  }

  const canFlap = !player.onGround && input.jumpHeld && !input.downHeld && !player.fastFalling && player.flapRemaining > 0;
  if (canFlap && player.vy >= -60) {
    if (!player.flapping) events.flapped = true;
    player.flapping = true;
  }
  if (!canFlap) player.flapping = false;

  if (!player.onGround) {
    if (player.flapping) {
      player.flapRemaining = Math.max(0, player.flapRemaining - dt);
      player.vy = Math.min(PLAYER.flapFallSpeed, player.vy + PLAYER.flapGravity * dt);
    } else {
      player.vy += PLAYER.gravity * dt;
    }
    player.y += player.vy * dt;
  }

  if (player.y >= FIELD.groundY) {
    if (!player.onGround) {
      events.landed = true;
      player.squash = Math.min(0.25, 0.1 + Math.abs(player.vy) / 5000);
    }
    player.y = FIELD.groundY;
    player.vy = 0;
    player.onGround = true;
    player.flapping = false;
    player.fastFalling = false;
    player.flapRemaining = PLAYER.flapSeconds;
    player.sliding = input.downHeld;
  }
  return events;
}

export function playerHitBox(player) {
  if (player.sliding) return { x: player.x - 35, y: player.y - 29, width: 70, height: 27 };
  return { x: player.x - 32, y: player.y - 70, width: 64, height: 48 };
}

export function grazeBox(player) {
  const box = playerHitBox(player);
  const padding = FEATHERS.grazePadding;
  return { x: box.x - padding, y: box.y - padding, width: box.width + padding * 2, height: box.height + padding * 2 };
}

export function playerSpeedScale(player) {
  return player.flapping ? PLAYER.flapSpeedScale : 1;
}

export function playerAltitude(player) {
  return clamp(FIELD.groundY - player.y, 0, 400);
}
