import { FIELD } from './config.js';
import { createObstacle } from './obstacles.js';
import { createRandom } from './random.js';
import { addFloater, featherBurst, woodBurst } from './effects.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

function playScene(state) {
  state.elapsed = 26;
  state.visualTime = 22.4;
  state.stage = 1;
  state.distance = 312;
  state.bonusScore = 1550;
  state.score = 1862;
  state.feathers = 2;
  state.combo = 3;
  state.comboTimer = 2.9;
  state.chaserStage = 1;
  state.chaserX = 28;
  state.dashTimer = 0.58;
  state.invulnerable = 0.58;
  state.fullFlash = 0.5;
  state.obstacles = [
    createObstacle('haystack', 505, { seed: 2 }),
    createObstacle('straw', 825, { seed: 4 }),
    createObstacle('bale', 1110, { seed: 7 }),
  ];
  const random = createRandom(8128);
  woodBurst(state, random, 492, 500);
  featherBurst(state, random, state.player.x - 25, state.player.y - 65, 14, true);
  addFloater(state, 'SMASH! +150', 520, 405, '#ffe47e', 30);
  addFloater(state, 'GRAZE x3  +300', 365, 330, '#fff0a0', 24);
  return { screen: SCREEN_PLAY, best: 4200, unlocked: false };
}

function kitchenScene(state) {
  state.elapsed = 62;
  state.visualTime = 60.25;
  state.stage = 3;
  state.distance = 704;
  state.bonusScore = 2800;
  state.score = 3504;
  state.feathers = 2;
  state.combo = 2;
  state.comboTimer = 2.1;
  state.chaserStage = 2;
  state.chaserX = 165;
  state.player.y = FIELD.groundY - 122;
  state.player.vy = 20;
  state.player.onGround = false;
  state.player.flapping = true;
  state.player.flapRemaining = 0.42;
  state.obstacles = [
    createObstacle('pie', 540, { y: FIELD.groundY - 190, seed: 1 }),
    createObstacle('oven', 710, { seed: 2 }),
    createObstacle('cleaver', 985, { seed: 3 }),
    createObstacle('trap', 1170, { seed: 4 }),
  ];
  const random = createRandom(551);
  featherBurst(state, random, state.player.x - 40, state.player.y - 30, 6, false);
  addFloater(state, 'FINAL STRETCH!', 690, 235, '#fff0b0', 28);
  return { screen: SCREEN_PLAY, best: 4200, unlocked: true };
}

function endScene(state) {
  state.elapsed = 77;
  state.visualTime = 76.8;
  state.phase = 'escaped';
  state.stage = 3;
  state.distance = 824;
  state.bonusScore = 3950;
  state.score = 4774;
  state.chaserStage = 0;
  state.chaserX = -100;
  state.feathers = 3;
  return { screen: SCREEN_OVER, best: 4774, unlocked: true };
}

export function stageShot(name, world) {
  world.reset();
  const state = world.state;
  if (name === 'play') return playScene(state);
  if (name === 'kitchen') return kitchenScene(state);
  if (name === 'end') return endScene(state);
  state.visualTime = 4.2;
  return { screen: SCREEN_TITLE, best: 0, unlocked: false };
}
