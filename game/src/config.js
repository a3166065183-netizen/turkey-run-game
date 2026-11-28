export const FIELD = { width: 1280, height: 720, groundY: 570 };
export const STEP = 1 / 60;
export const MAX_FRAME = 0.05;

export const PLAYER = {
  x: 350,
  speed: 360,
  gravity: 2400,
  jumpVelocity: -760,
  jumpCutVelocity: -250,
  jumpCutScale: 0.55,
  coyoteSeconds: 0.1,
  bufferSeconds: 0.1,
  flapGravity: 360,
  flapFallSpeed: 110,
  flapSeconds: 0.75,
  flapSpeedScale: 0.9,
  fastFallSpeed: 980,
};

export const RUN = {
  seconds: 75,
  escapeSeconds: 2,
  stageTimes: [0, 15, 34, 54],
  stageNames: ['BARNYARD', 'CORN MAZE', 'PUMPKIN PATCH', 'FARMHOUSE KITCHEN'],
};

export const FEATHERS = {
  maximum: 3,
  initial: 2,
  grazePadding: 26,
  comboSeconds: 3.5,
  comboMaximum: 5,
  grazePoints: 100,
  dashCost: 3,
  dashSeconds: 0.9,
  dashSpeedScale: 1.45,
  smashSeconds: 0.15,
  smashPoints: 150,
  piePoints: 200,
};

export const CHASER = {
  safeX: -115,
  closeX: 28,
  faceX: 165,
  stumbleSeconds: 0.4,
  pieSeconds: 2.5,
};

export const BEST_KEY = 'turkey-run.best';
export const ENDLESS_KEY = 'turkey-run.endless';

export const COLORS = {
  ink: '#2c2028',
  cream: '#fff2cf',
  gold: '#ffc64a',
  orange: '#e97632',
  red: '#a93d32',
  teal: '#236d6a',
  brown: '#70412d',
};

export const FONT = '900 24px system-ui, -apple-system, "Segoe UI", sans-serif';

export function clamp(value, minimum, maximum) {
  return Math.max(minimum, Math.min(maximum, value));
}
