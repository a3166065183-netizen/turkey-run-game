import { CHASER, FEATHERS, PLAYER, RUN } from './config.js';
import { createPlayer, grazeBox, playerHitBox, playerSpeedScale, resetPlayer, updatePlayer } from './player.js';
import { expanded, overlaps, updateObstacle } from './obstacles.js';
import { forceRescueChunk, spawnNextChunk, spawnOpening } from './chunks.js';
import { addFloater, clearEffects, dustBurst, featherBurst, pieBurst, updateEffects, woodBurst } from './effects.js';

function freshEvents() {
  return {
    jumped: false, landed: false, flapped: false, fastFell: false,
    graze: false, full: false, dash: false, smash: false, hit: false,
    pie: false, caught: false, escaped: false, stageChanged: false,
  };
}

function stageForSeconds(seconds) {
  if (seconds >= RUN.stageTimes[3]) return 3;
  if (seconds >= RUN.stageTimes[2]) return 2;
  if (seconds >= RUN.stageTimes[1]) return 1;
  return 0;
}

export function createWorld(random) {
  const state = {
    player: createPlayer(),
    obstacles: [],
    particles: [],
    floaters: [],
    elapsed: 0,
    visualTime: 0,
    distance: 0,
    bonusScore: 0,
    score: 0,
    feathers: FEATHERS.initial,
    combo: 0,
    comboTimer: 0,
    chaserStage: 0,
    chaserX: CHASER.safeX,
    dashTimer: 0,
    stumbleTimer: 0,
    invulnerable: 0,
    fullFlash: 0,
    pieTimer: 0,
    freeze: 0,
    shake: 0,
    speed: PLAYER.speed,
    stage: 0,
    mode: 'story',
    phase: 'running',
    endingTimer: 0,
    nextChunkX: 4300,
    rescueQueued: false,
    rescueAlternate: false,
    lastChunk: '',
  };

  function reset(mode = 'story') {
    resetPlayer(state.player);
    state.obstacles = [];
    clearEffects(state);
    state.elapsed = 0;
    state.visualTime = 0;
    state.distance = 0;
    state.bonusScore = 0;
    state.score = 0;
    state.feathers = FEATHERS.initial;
    state.combo = 0;
    state.comboTimer = 0;
    state.chaserStage = 0;
    state.chaserX = CHASER.safeX;
    state.dashTimer = 0;
    state.stumbleTimer = 0;
    state.invulnerable = 0;
    state.fullFlash = 0;
    state.pieTimer = 0;
    state.freeze = 0;
    state.shake = 0;
    state.speed = PLAYER.speed;
    state.stage = 0;
    state.mode = mode;
    state.phase = 'running';
    state.endingTimer = 0;
    state.rescueQueued = false;
    state.rescueAlternate = false;
    spawnOpening(state);
  }

  function addScore(state, points) {
    state.bonusScore += points;
    state.score = Math.floor(state.distance) + state.bonusScore;
  }

  function collectPie(obstacle, events) {
    obstacle.active = false;
    state.pieTimer = CHASER.pieSeconds;
    state.chaserStage = 0;
    state.rescueQueued = false;
    addScore(state, FEATHERS.piePoints);
    addFloater(state, 'PIE SAVE! +200', state.player.x + 20, state.player.y - 140, '#ffd55c', 30);
    pieBurst(state, random, obstacle.x, obstacle.y);
    events.pie = true;
  }

  function smash(obstacle, events) {
    obstacle.active = false;
    state.feathers = Math.min(FEATHERS.maximum, state.feathers + 1);
    state.dashTimer += FEATHERS.smashSeconds;
    addScore(state, FEATHERS.smashPoints);
    state.freeze = Math.max(state.freeze, 0.055);
    state.shake = Math.max(state.shake, 9);
    addFloater(state, 'SMASH! +150', obstacle.x, obstacle.y - 25, '#ffe17a');
    woodBurst(state, random, obstacle.x + obstacle.width / 2, obstacle.y + obstacle.height / 2);
    featherBurst(state, random, state.player.x, state.player.y - 45, 5, true);
    events.smash = true;
  }

  function catchPlayer(events) {
    if (state.phase !== 'running') return;
    state.phase = 'caught';
    state.dashTimer = 0;
    state.freeze = 0.06;
    state.shake = 13;
    featherBurst(state, random, state.player.x, state.player.y - 45, 22);
    events.caught = true;
  }

  function takeHit(obstacle, events) {
    obstacle.hit = true;
    if (state.chaserStage >= 2) {
      catchPlayer(events);
      return;
    }
    state.feathers = Math.max(0, state.feathers - 2);
    state.chaserStage += 1;
    state.stumbleTimer = CHASER.stumbleSeconds;
    state.invulnerable = 0.95;
    state.combo = 0;
    state.comboTimer = 0;
    state.freeze = Math.max(state.freeze, 0.05);
    state.shake = Math.max(state.shake, 11);
    featherBurst(state, random, state.player.x - 15, state.player.y - 45, 18);
    dustBurst(state, random, state.player.x, state.player.y, 10);
    addFloater(state, state.feathers === 0 ? 'BARE BUTT!' : 'OUCH! -2 FEATHERS', state.player.x, state.player.y - 125, '#ffb18b');
    if (state.chaserStage === 2) forceRescueChunk(state);
    events.hit = true;
  }

  function graze(obstacle, events) {
    obstacle.grazed = true;
    const wasFull = state.feathers === FEATHERS.maximum;
    state.feathers = Math.min(FEATHERS.maximum, state.feathers + 1);
    state.combo = Math.min(FEATHERS.comboMaximum, state.combo + 1);
    state.comboTimer = FEATHERS.comboSeconds;
    const points = FEATHERS.grazePoints * state.combo;
    addScore(state, points);
    state.freeze = Math.max(state.freeze, 0.04);
    state.shake = Math.max(state.shake, 3);
    featherBurst(state, random, state.player.x - 25, state.player.y - 65, 7, true);
    addFloater(state, `GRAZE x${state.combo}  +${points}`, state.player.x + 15, state.player.y - 135, '#ffe47e');
    if (!wasFull && state.feathers === FEATHERS.maximum) {
      state.fullFlash = 1.2;
      addFloater(state, 'FULL PLUMAGE · SHIFT TO DASH!', state.player.x + 80, state.player.y - 180, '#fff3a8', 24);
      events.full = true;
    }
    events.graze = true;
  }

  function checkObstacles(events) {
    const hitBox = playerHitBox(state.player);
    const nearBox = grazeBox(state.player);
    for (const obstacle of state.obstacles) {
      if (!obstacle.active || !overlaps(expanded(hitBox, 90), obstacle)) continue;
      if (obstacle.pie) {
        if (overlaps(expanded(hitBox, 12), obstacle)) collectPie(obstacle, events);
        continue;
      }
      if (!obstacle.dangerous || obstacle.hit) continue;
      const touching = overlaps(hitBox, obstacle);
      if (!touching && !obstacle.grazed && state.dashTimer <= 0 && state.invulnerable <= 0 && overlaps(nearBox, obstacle)) {
        graze(obstacle, events);
      }
      if (!touching) continue;
      if (obstacle.trap) {
        catchPlayer(events);
        return;
      }
      if (state.dashTimer > 0) {
        if (obstacle.breakable) smash(obstacle, events);
        continue;
      }
      if (state.invulnerable <= 0) {
        takeHit(obstacle, events);
        if (state.phase !== 'running') return;
      }
    }
  }

  function step(dt, input, title = false) {
    const events = freshEvents();
    if (title) {
      state.visualTime += dt;
      return events;
    }
    if (state.phase === 'caught' || state.phase === 'escaped') return events;
    if (state.freeze > 0) {
      state.freeze = Math.max(0, state.freeze - dt);
      state.visualTime += dt * 0.15;
      updateEffects(state, dt * 0.25, 0);
      return events;
    }

    state.visualTime += dt;
    state.shake = Math.max(0, state.shake - dt * 35);
    state.fullFlash = Math.max(0, state.fullFlash - dt);
    updateEffects(state, dt, state.speed);

    if (state.pieTimer <= 0) {
      let visibleStage = state.chaserStage;
      if (state.elapsed > 3.2 && state.elapsed < 9) visibleStage = Math.max(1, visibleStage);
      if (state.phase === 'escaping') visibleStage = 0;
      const targetX = [CHASER.safeX, CHASER.closeX, CHASER.faceX][visibleStage];
      state.chaserX += (targetX - state.chaserX) * Math.min(1, dt * 5);
    }

    if (state.phase === 'escaping') {
      state.endingTimer += dt;
      if (state.endingTimer >= RUN.escapeSeconds) {
        state.phase = 'escaped';
        events.escaped = true;
      }
      return events;
    }

    state.elapsed += dt;
    state.invulnerable = Math.max(0, state.invulnerable - dt);
    state.stumbleTimer = Math.max(0, state.stumbleTimer - dt);
    state.pieTimer = Math.max(0, state.pieTimer - dt);
    state.dashTimer = Math.max(0, state.dashTimer - dt);
    if (state.comboTimer > 0) {
      state.comboTimer = Math.max(0, state.comboTimer - dt);
      if (state.comboTimer === 0) state.combo = 0;
    }

    if (input.dashPressed && state.feathers >= FEATHERS.dashCost && state.dashTimer <= 0) {
      state.feathers = 0;
      state.dashTimer = FEATHERS.dashSeconds;
      state.invulnerable = Math.max(state.invulnerable, state.dashTimer);
      state.shake = 5;
      events.dash = true;
      addFloater(state, 'FEATHER BURST!', state.player.x, state.player.y - 140, '#fff0a0', 30);
      featherBurst(state, random, state.player.x - 25, state.player.y - 55, 12, true);
    }

    const playerEvents = updatePlayer(state.player, input, dt);
    Object.assign(events, {
      jumped: playerEvents.jumped,
      landed: playerEvents.landed,
      flapped: playerEvents.flapped,
      fastFell: playerEvents.fastFell,
    });
    if (playerEvents.landed) dustBurst(state, random, state.player.x, state.player.y, 7);

    const nextStage = stageForSeconds(state.elapsed);
    if (nextStage !== state.stage) {
      state.stage = nextStage;
      events.stageChanged = true;
      addFloater(state, RUN.stageNames[nextStage], 700, 190, '#fff1c2', 34);
    }

    let speed = PLAYER.speed + Math.min(115, state.elapsed * 1.35);
    if (state.stumbleTimer > 0) speed *= 0.52;
    if (state.dashTimer > 0) speed *= FEATHERS.dashSpeedScale;
    speed *= playerSpeedScale(state.player);
    state.speed = speed;
    state.distance += speed * dt / 42;
    state.score = Math.floor(state.distance) + state.bonusScore;

    for (const obstacle of state.obstacles) updateObstacle(obstacle, dt, speed);
    state.nextChunkX -= speed * dt;
    while (state.nextChunkX < 1500) spawnNextChunk(state, random);
    checkObstacles(events);
    state.obstacles = state.obstacles.filter((obstacle) => obstacle.active && obstacle.x + obstacle.width > -260);

    if (state.mode === 'story' && state.elapsed >= RUN.seconds && state.phase === 'running') {
      state.phase = 'escaping';
      state.endingTimer = 0;
      state.obstacles = [];
      state.player.y = 570;
      state.player.vy = 0;
      state.player.onGround = true;
      state.player.flapping = false;
    }
    return events;
  }

  reset();
  return { state, reset, step };
}
