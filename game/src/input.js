// Keyboard and mouse, read as held controls (run faster/slower, duck) and one-shot actions
// (jump, dash, hide, confirm, pause, mute). Clicks hit menu buttons first, then count as a jump.

export const ACT_JUMP = 1;
export const ACT_DASH = 2;
export const ACT_HIDE = 4;
export const ACT_CONFIRM = 8;
export const ACT_PAUSE = 16;
export const ACT_MUTE = 32;

const KEY_ACTIONS = {
  Space: ACT_JUMP | ACT_CONFIRM,
  ArrowUp: ACT_JUMP,
  KeyW: ACT_JUMP,
  ShiftLeft: ACT_DASH,
  ShiftRight: ACT_DASH,
  KeyE: ACT_HIDE,
  Enter: ACT_CONFIRM,
  KeyR: ACT_CONFIRM,
  KeyP: ACT_PAUSE,
  Escape: ACT_PAUSE,
  KeyM: ACT_MUTE,
};

export function createInput(canvas, toLogical) {
  const held = new Set();
  let actions = 0;
  let clicks = [];

  window.addEventListener('keydown', (event) => {
    if (KEY_ACTIONS[event.code] !== undefined || event.code.startsWith('Arrow') || event.code === 'KeyS' || event.code === 'KeyA' || event.code === 'KeyD') {
      event.preventDefault();
    }
    if (event.repeat) return;
    held.add(event.code);
    actions |= KEY_ACTIONS[event.code] ?? 0;
    // Pressing down beside a hiding spot also hides.
    if (event.code === 'ArrowDown' || event.code === 'KeyS') actions |= ACT_HIDE;
  });
  window.addEventListener('keyup', (event) => held.delete(event.code));
  window.addEventListener('blur', () => held.clear());

  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    const point = toLogical(event.clientX, event.clientY);
    if (event.button === 2) actions |= ACT_DASH;
    else clicks.push(point);
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  return {
    /** -1 to hold back, +1 to push ahead, 0 to keep pace. */
    lean() {
      const back = held.has('ArrowLeft') || held.has('KeyA');
      const ahead = held.has('ArrowRight') || held.has('KeyD');
      return (ahead ? 1 : 0) - (back ? 1 : 0);
    },
    ducking() {
      return held.has('ArrowDown') || held.has('KeyS');
    },
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    takeClicks() {
      const taken = clicks;
      clicks = [];
      return taken;
    },
  };
}
