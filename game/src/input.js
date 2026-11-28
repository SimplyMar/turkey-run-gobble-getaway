// Keyboard and mouse: turns key states and clicks into one "controls" object the rules read each step.

const KEYMAP = {
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'jump', KeyW: 'jump', Space: 'jump',
  ArrowDown: 'duck', KeyS: 'duck',
  ShiftLeft: 'dash', ShiftRight: 'dash',
  KeyE: 'bait', KeyF: 'bait',
};

/**
 * Listens on the window and canvas. `pressed` holds edge-triggered actions (jump, bait, dash and the
 * menu keys) until consumed; `held` holds what is down right now.
 */
export function createInput(canvas, toLogical) {
  const held = new Set();
  const pressed = new Set();
  const clicks = [];
  let pointer = { x: -1, y: -1 };

  window.addEventListener('keydown', (event) => {
    const action = KEYMAP[event.code];
    if (action) {
      if (!held.has(action)) pressed.add(action);
      held.add(action);
      event.preventDefault();
    }
    if (event.repeat) return;
    if (event.code === 'Enter') pressed.add('confirm');
    if (event.code === 'KeyP' || event.code === 'Escape') pressed.add('pause');
    if (event.code === 'KeyM') pressed.add('mute');
    if (event.code === 'KeyR') pressed.add('restart');
  });
  window.addEventListener('keyup', (event) => {
    const action = KEYMAP[event.code];
    if (action) held.delete(action);
  });
  window.addEventListener('blur', () => held.clear());

  canvas.addEventListener('pointermove', (event) => {
    pointer = toLogical(event.clientX, event.clientY);
  });
  canvas.addEventListener('pointerdown', (event) => {
    pointer = toLogical(event.clientX, event.clientY);
    if (event.button === 2) pressed.add('bait');
    else {
      clicks.push({ ...pointer });
      pressed.add('jump');
    }
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  return {
    get pointer() {
      return pointer;
    },
    /** Takes an edge-triggered action once. */
    take(action) {
      const had = pressed.has(action);
      pressed.delete(action);
      return had;
    },
    takeClick() {
      return clicks.shift() ?? null;
    },
    /** The controls one simulation step reads; edge actions are spent here. */
    controls() {
      return {
        left: held.has('left'),
        right: held.has('right'),
        duck: held.has('duck'),
        jumpHeld: held.has('jump'),
        jump: this.take('jump'),
        dash: this.take('dash'),
        bait: this.take('bait'),
      };
    },
    clear() {
      pressed.clear();
      clicks.length = 0;
    },
  };
}
