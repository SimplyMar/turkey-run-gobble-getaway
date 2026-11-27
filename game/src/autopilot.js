// A simple bot that plays the real rules: it looks a little way ahead and jumps, ducks or eases
// off the pace for what is coming. The screenshot scenes use it so each frame is a real moment of
// play from a fixed seed; `skill` below 1 makes it react late, as a hurried player does.
import { GROUND_Y } from './config.js';
import { KINDS, EFFECT_HIDE, EFFECT_HURT, EFFECT_PICKUP, EFFECT_TRIP, OVEN_JET_LENGTH, hazardBox, ovenMood } from './hazards.js';
import { CHASE, LOST, WINDUP } from './farmer.js';

export function createAutopilot(skill = 1, random = null) {
  let duckHold = 0;
  return function decide(state) {
    const { turkey, farmer } = state;
    const controls = { lean: 0, duck: false, jump: false, dash: false, hide: false };
    const reach = state.pace * 0.6 + 60;
    const front = state.scroll + turkey.x + 24;
    // Hiding: duck into hay or a pantry when the farmer is far enough back not to see, and sneak
    // out once he has given up and gone the wrong way.
    if (turkey.hidden) {
      if (farmer.mode === LOST) controls.jump = true;
      return controls;
    }
    if (skill >= 1 && turkey.onGround && farmer.gap > 7 && farmer.mode === CHASE) {
      const worldX = state.scroll + turkey.x;
      if (state.hazards.some((h) => KINDS[h.kind].effect === EFFECT_HIDE && !h.used && worldX > h.x + 30 && worldX < h.x + h.w - 30)) controls.hide = true;
    }
    for (const hazard of state.hazards) {
      const effect = KINDS[hazard.kind].effect;
      if (hazard.done || (effect !== EFFECT_TRIP && effect !== EFFECT_HURT)) continue;
      const distance = hazard.x - front;
      if (distance < -hazard.w || distance > reach) continue;
      const box = hazardBox(hazard);
      const overhead = box.bottom < GROUND_Y - 20;
      if (overhead) {
        if (distance < state.pace * 0.25) duckHold = 0.3;
        continue;
      }
      // Hazards standing close together are cleared as one wide one.
      let width = hazard.w;
      for (const other of state.hazards) {
        if (other !== hazard && !other.done && other.x > hazard.x && other.x - (hazard.x + width) < 30 && KINDS[other.kind].effect !== EFFECT_PICKUP) width = other.x + other.w - hazard.x;
      }
      // Jump so the top of the arc (about 0.35 s in) lands the turkey's middle over the hazard's middle.
      const ideal = state.pace * 0.353 - width / 2 - 24;
      if (width > 110 && !turkey.onGround && !turkey.flapped && turkey.vy > -100) controls.jump = true;
      if (hazard.kind === 'oven') {
        // A quiet oven is a plain hop; a blasting (or about to blast) one needs a long, early jump and a flap.
        const later = { ...hazard, phase: hazard.phase + 0.45 };
        const safe = ovenMood(hazard, state.time) === 'cool' && ovenMood(later, state.time) === 'cool';
        if (safe) controls.jump = turkey.onGround && distance <= ideal;
        else if (turkey.onGround && distance < OVEN_JET_LENGTH + ideal + 20 && distance > OVEN_JET_LENGTH * 0.5) controls.jump = true;
        else if (!turkey.onGround && !turkey.flapped && turkey.vy > -150) controls.jump = true;
      } else if (turkey.onGround && distance <= ideal) {
        controls.jump = true;
      }
    }
    for (const knife of state.knives) {
      const coming = knife.vx > 0 ? turkey.x - knife.x : knife.x - turkey.x;
      if (coming > 0 && coming < 170 * skill + 40) {
        if (knife.high) duckHold = 0.25;
        else if (turkey.onGround) controls.jump = true;
      }
    }
    if (farmer.mode === WINDUP && skill >= 1) controls.lean = 1;
    if (farmer.gap < 4 && turkey.stamina > 0.5) controls.dash = true;
    if (skill < 1) {
      controls.dash = false;
      if (random && random.next() > skill) controls.jump = false;
    }
    if (duckHold > 0) {
      duckHold -= 1 / 60;
      controls.duck = true;
    }
    return controls;
  };
}
