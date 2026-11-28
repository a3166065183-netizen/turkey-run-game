import { BEST_KEY, ENDLESS_KEY, MAX_FRAME, RUN, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld } from './world.js';
import { createInput, IDLE_INPUT } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { createAudio } from './audio.js';
import { BUTTONS } from './hud.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);
const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);

function storageGet(key) {
  try { return window.localStorage.getItem(key); } catch { return null; }
}

function storageSet(key, value) {
  try { window.localStorage.setItem(key, value); } catch {}
}

function inside(point, bounds) {
  return point && point.x >= bounds.x && point.x <= bounds.x + bounds.width && point.y >= bounds.y && point.y <= bounds.y + bounds.height;
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best, scene.unlocked, false);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  const audio = createAudio();
  let screen = SCREEN_TITLE;
  let best = Number.parseInt(storageGet(BEST_KEY) ?? '0', 10) || 0;
  let unlocked = storageGet(ENDLESS_KEY) === 'yes';
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function startGame(mode = 'story') {
    audio.unlock();
    audio.reset();
    world.reset(mode);
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce(mode === 'endless' ? 'Endless run started.' : 'Escape started. Reach the forest in 75 seconds.');
  }

  function finishGame() {
    screen = SCREEN_OVER;
    if (world.state.score > best) {
      best = world.state.score;
      storageSet(BEST_KEY, String(best));
    }
    if (world.state.phase === 'escaped') {
      unlocked = true;
      storageSet(ENDLESS_KEY, 'yes');
    }
    announce(world.state.phase === 'escaped' ? `Escaped! Score ${world.state.score}. Endless mode unlocked.` : `Caught. Score ${world.state.score}. Press Space to retry.`);
  }

  function handleControls(controls) {
    const clicked = controls.confirmPressed ? controls.pointer : null;
    const consumed = { confirm: false, pause: false, mute: false };
    if (controls.mutePressed || inside(clicked, BUTTONS.mute)) {
      const muted = audio.toggleMute();
      consumed.mute = controls.mutePressed;
      consumed.confirm = inside(clicked, BUTTONS.mute);
      controls.jumpPressed = false;
      controls.confirmPressed = false;
      announce(muted ? 'Sound off.' : 'Sound on.');
      return consumed;
    }
    if (screen === SCREEN_TITLE) {
      if (unlocked && inside(clicked, BUTTONS.endless)) {
        startGame('endless');
        consumed.confirm = true;
      } else if (controls.confirmPressed) {
        startGame('story');
        consumed.confirm = true;
      }
      consumed.pause = controls.pausePressed;
    } else if (screen === SCREEN_OVER) {
      if (unlocked && inside(clicked, BUTTONS.endEndless)) {
        startGame('endless');
        consumed.confirm = true;
      } else if (controls.confirmPressed) {
        startGame('story');
        consumed.confirm = true;
      }
      consumed.pause = controls.pausePressed;
    } else if (screen === SCREEN_PAUSED) {
      if (controls.pausePressed || controls.confirmPressed) {
        screen = SCREEN_PLAY;
        announce('Run resumed.');
        consumed.pause = controls.pausePressed;
        consumed.confirm = controls.confirmPressed;
      }
    } else {
      if (controls.pausePressed) {
        screen = SCREEN_PAUSED;
        announce('Paused.');
        consumed.pause = true;
      }
    }
    return consumed;
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    const controls = input.readFrame();
    input.consumeControlPresses(handleControls(controls));
    let ranGameplayStep = false;
    if (screen === SCREEN_TITLE || screen === SCREEN_PLAY) {
      let firstStep = true;
      const continuedInput = { ...IDLE_INPUT, jumpHeld: controls.jumpHeld, downHeld: controls.downHeld };
      while (accumulator >= STEP && (screen === SCREEN_TITLE || screen === SCREEN_PLAY)) {
        const stepInput = firstStep ? controls : continuedInput;
        firstStep = false;
        if (screen === SCREEN_TITLE) {
          world.step(STEP, IDLE_INPUT, true);
        } else {
          const events = world.step(STEP, stepInput);
          ranGameplayStep = true;
          audio.handle(events);
          if (events.caught || events.escaped) finishGame();
        }
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    if (ranGameplayStep) {
      input.consumeGameplayPresses();
      input.consumeControlPresses({ confirm: controls.confirmPressed });
    }
    audio.update(screen === SCREEN_PLAY, world.state.chaserStage, world.state.stage);
    renderer.draw(world.state, screen, best, unlocked, audio.muted);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused because the tab was hidden.');
    }
  });

  announce(`Turkey on the Run. ${RUN.seconds} seconds to freedom. Press Space or click to start.`);
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
