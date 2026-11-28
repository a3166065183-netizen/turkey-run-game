import { FIELD } from './config.js';
import { createObstacle } from './obstacles.js';

function chunk(length, entries) {
  return { length, entries };
}

const CHUNKS = {
  barnSteps: chunk(930, [['bale', 0], ['fence', 420]]),
  barnLanes: chunk(1050, [['fence', 0], ['beam', 400], ['bale', 740]]),
  cornFlight: chunk(1100, [['straw', 0], ['bale', 470], ['straw', 800]]),
  cornDuck: chunk(1080, [['bale', 0], ['beam', 420], ['straw', 760]]),
  cornRows: chunk(1180, [['straw', 0], ['beam', 390], ['bale', 760]]),
  pumpkinRoll: chunk(1280, [['pumpkin', 0], ['pumpkin', 470], ['fence', 900]]),
  pumpkinSmash: chunk(960, [['haystack', 0], ['haystack', 190], ['haystack', 380]]),
  pumpkinChoice: chunk(900, [['trap', 0], ['pie', 24, { y: FIELD.groundY - 188 }], ['pumpkin', 470]]),
  kitchenRush: chunk(1360, [['oven', 0], ['beam', 480], ['oven', 920]]),
  kitchenChoice: chunk(1130, [['cleaver', 0], ['trap', 450], ['pie', 475, { y: FIELD.groundY - 190 }], ['cleaver', 790]]),
  rescuePie: chunk(760, [['pie', 0, { y: FIELD.groundY - 168 }], ['bale', 430]]),
  rescueGraze: chunk(1050, [['bale', 0], ['bale', 290], ['bale', 580]]),
};

const POOLS = [
  ['barnSteps', 'barnLanes', 'pumpkinSmash'],
  ['cornFlight', 'cornDuck', 'cornRows', 'barnLanes'],
  ['pumpkinRoll', 'pumpkinSmash', 'pumpkinChoice', 'cornDuck'],
  ['kitchenRush', 'kitchenChoice', 'pumpkinRoll', 'cornFlight'],
];

export function spawnOpening(state) {
  state.obstacles.push(
    createObstacle('mud', 1400, { hint: true }),
    createObstacle('bale', 2250),
    createObstacle('fence', 2720),
    createObstacle('haystack', 2910),
    createObstacle('haystack', 3100),
    createObstacle('pie', 3570, { y: FIELD.groundY - 188 }),
  );
  state.nextChunkX = 4300;
  state.lastChunk = '';
}

export function spawnNextChunk(state, random) {
  let name;
  if (state.rescueQueued) {
    name = state.rescueAlternate ? 'rescueGraze' : 'rescuePie';
    state.rescueAlternate = !state.rescueAlternate;
    state.rescueQueued = false;
  } else {
    const pool = POOLS[state.stage];
    do name = pool[Math.floor(random() * pool.length)];
    while (name === state.lastChunk && pool.length > 1);
  }
  const selected = CHUNKS[name];
  for (const [type, offset, options] of selected.entries) {
    state.obstacles.push(createObstacle(type, state.nextChunkX + offset, { ...(options ?? {}), seed: random() * 100 }));
  }
  state.lastChunk = name;
  state.nextChunkX += selected.length + 430;
}

export function forceRescueChunk(state) {
  for (const obstacle of state.obstacles) {
    if (obstacle.x > state.player.x + 500) obstacle.active = false;
  }
  state.nextChunkX = state.player.x + 780;
  state.rescueQueued = true;
}
