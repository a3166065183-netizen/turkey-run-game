import { FIELD } from './config.js';

const SHAPES = {
  mud: { width: 330, height: 34, dangerous: true },
  bale: { width: 94, height: 80, dangerous: true, breakable: true },
  haystack: { width: 112, height: 92, dangerous: true, breakable: true },
  fence: { width: 108, height: 76, dangerous: true, breakable: true },
  beam: { width: 156, height: 30, bottom: 42, dangerous: true },
  pumpkin: { width: 96, height: 96, dangerous: true, breakable: true, extraSpeed: 70 },
  straw: { width: 150, height: 24, bottom: 72, dangerous: true, extraSpeed: 190 },
  oven: { width: 140, height: 116, dangerous: true },
  cleaver: { width: 46, height: 96, bottom: 32, dangerous: true },
  trap: { width: 92, height: 26, dangerous: true, trap: true },
  pie: { width: 46, height: 40, pie: true },
};

export function createObstacle(type, x, options = {}) {
  const shape = SHAPES[type];
  if (!shape) throw new Error(`Unknown obstacle: ${type}`);
  const y = options.y ?? FIELD.groundY - (shape.bottom ?? shape.height);
  return {
    type,
    x,
    y,
    width: options.width ?? shape.width,
    height: shape.height,
    dangerous: Boolean(shape.dangerous),
    breakable: Boolean(shape.breakable),
    trap: Boolean(shape.trap),
    pie: Boolean(shape.pie),
    extraSpeed: shape.extraSpeed ?? 0,
    active: true,
    grazed: false,
    hit: false,
    hint: Boolean(options.hint),
    spin: 0,
    seed: options.seed ?? 0,
  };
}

export function updateObstacle(obstacle, dt, worldSpeed) {
  obstacle.x -= (worldSpeed + obstacle.extraSpeed) * dt;
  obstacle.spin += dt * (obstacle.type === 'pumpkin' ? 4.5 : 1);
}

export function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

export function expanded(box, amount) {
  return { x: box.x - amount, y: box.y - amount, width: box.width + amount * 2, height: box.height + amount * 2 };
}
