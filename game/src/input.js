import { FIELD } from './config.js';

const JUMP = new Set(['Space', 'KeyW', 'ArrowUp']);
const DOWN = new Set(['KeyS', 'ArrowDown']);
const DASH = new Set(['ShiftLeft', 'ShiftRight', 'KeyD', 'ArrowRight']);

export function createInput(canvas) {
  const held = { jump: false, down: false };
  const pressed = { jump: false, down: false, dash: false, confirm: false, pause: false, mute: false };
  let pointer = null;
  let tap = null;

  function position(event) {
    const bounds = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - bounds.left) * FIELD.width / bounds.width,
      y: (event.clientY - bounds.top) * FIELD.height / bounds.height,
    };
  }

  window.addEventListener('keydown', (event) => {
    if (JUMP.has(event.code)) {
      if (!held.jump && !event.repeat) pressed.jump = true;
      if (!event.repeat) pressed.confirm = true;
      held.jump = true;
    } else if (DOWN.has(event.code)) {
      if (!held.down && !event.repeat) pressed.down = true;
      held.down = true;
    } else if (DASH.has(event.code)) {
      if (!event.repeat) pressed.dash = true;
    } else if (event.code === 'Enter') {
      if (!event.repeat) pressed.confirm = true;
    } else if (event.code === 'Escape' || event.code === 'KeyP') {
      if (!event.repeat) pressed.pause = true;
    } else if (event.code === 'KeyM') {
      if (!event.repeat) pressed.mute = true;
    } else return;
    event.preventDefault();
  });

  window.addEventListener('keyup', (event) => {
    if (JUMP.has(event.code)) held.jump = false;
    if (DOWN.has(event.code)) held.down = false;
  });

  window.addEventListener('blur', () => {
    held.jump = false;
    held.down = false;
  });

  canvas.addEventListener('pointerdown', (event) => {
    const point = position(event);
    pointer = { ...point, startY: point.y, swiped: false };
    tap = point;
    pressed.confirm = true;
    if (point.x > 1190 && point.y < 85) {
    } else if (point.x > 1080 && point.y > 600) pressed.dash = true;
    else {
      pressed.jump = true;
      held.jump = true;
    }
    canvas.setPointerCapture?.(event.pointerId);
    event.preventDefault();
  });

  canvas.addEventListener('pointermove', (event) => {
    if (!pointer || pointer.swiped) return;
    const point = position(event);
    if (point.y - pointer.startY > 48) {
      pointer.swiped = true;
      held.jump = false;
      held.down = true;
      pressed.down = true;
    }
  });

  function releasePointer() {
    pointer = null;
    held.jump = false;
    held.down = false;
  }
  canvas.addEventListener('pointerup', releasePointer);
  canvas.addEventListener('pointercancel', releasePointer);
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  return {
    readFrame() {
      return {
        jumpPressed: pressed.jump,
        jumpHeld: held.jump,
        downPressed: pressed.down,
        downHeld: held.down,
        dashPressed: pressed.dash,
        confirmPressed: pressed.confirm,
        pausePressed: pressed.pause,
        mutePressed: pressed.mute,
        pointer: tap,
      };
    },
    consumeGameplayPresses() {
      pressed.jump = false;
      pressed.down = false;
      pressed.dash = false;
    },
    consumeControlPresses(consumed) {
      if (consumed.confirm) {
        pressed.confirm = false;
        tap = null;
      }
      if (consumed.pause) pressed.pause = false;
      if (consumed.mute) pressed.mute = false;
    },
  };
}

export const IDLE_INPUT = Object.freeze({
  jumpPressed: false,
  jumpHeld: false,
  downPressed: false,
  downHeld: false,
  dashPressed: false,
});
