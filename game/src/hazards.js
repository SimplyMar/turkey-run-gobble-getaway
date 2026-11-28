// Every obstacle on the run: its size, how it hurts (jump it, duck it, hide in it, wade through it)
// and, for the live ones, how it moves or times its danger. Positions are world pixels along the run.
import { GROUND_Y } from './config.js';

/**
 * kind -> rule. `type`:
 *  block  - a solid thing on the ground: jump over it
 *  duck   - something at head height: duck under it (it reaches up too high to jump)
 *  air    - a flyer at a set height: duck or time a jump past it
 *  cover  - a hiding place: harmless, and holding duck inside it hides Pip
 *  slow   - mud: wading through it on foot slows Pip down
 *  oven   - timed: a low iron box to hop, then a column of flame you must not be over
 *  pot    - timed: a low pot to hop, then a scalding steam jet
 *  thrower- Aunt Marge behind her counter, lobbing rolling pins
 */
export const HAZARDS = {
  bale: { type: 'block', w: 66, h: 46, label: 'Hay bale' },
  fence: { type: 'block', w: 34, h: 60, label: 'Fence' },
  chickens: { type: 'block', w: 74, h: 30, vx: -55, label: 'Chickens' },
  mud: { type: 'slow', w: 130, h: 10, label: 'Mud' },
  laundry: { type: 'duck', w: 116, bottom: 40, label: 'Laundry line' },
  haystack: { type: 'cover', w: 124, h: 98, cover: 0.55, label: 'Haystack' },
  pumpkin: { type: 'block', w: 58, h: 46, label: 'Pumpkin' },
  roller: { type: 'block', w: 50, h: 50, vx: -210, label: 'Rolling pumpkin' },
  crow: { type: 'air', w: 46, h: 26, fly: 50, vx: -150, label: 'Crow' },
  pile: { type: 'cover', w: 132, h: 80, cover: 0.62, label: 'Pumpkin pile' },
  scarecrow: { type: 'duck', w: 92, bottom: 42, label: 'Scarecrow' },
  crate: { type: 'block', w: 60, h: 56, label: 'Crate' },
  pitchforks: { type: 'block', w: 48, h: 44, label: 'Pitchforks' },
  beam: { type: 'duck', w: 130, bottom: 40, label: 'Low beam' },
  barrel: { type: 'cover', w: 74, h: 84, cover: 0.7, label: 'Barrel' },
  // Flames and steam reach just below a jump plus a wing-flap: time it, or flap over the top.
  oven: { type: 'oven', w: 92, h: 66, flameH: 152, cycle: 3, burn: 0.9, label: 'Oven' },
  pot: { type: 'pot', w: 70, h: 40, steamH: 146, cycle: 2.4, burn: 0.8, label: 'Stock pot' },
  rack: { type: 'duck', w: 104, bottom: 40, label: 'Cleaver rack' },
  pantry: { type: 'cover', w: 104, h: 128, cover: 0.5, label: 'Pantry' },
  marge: { type: 'thrower', w: 120, h: 70, label: 'Aunt Marge' },
};

/** Makes the obstacle record the world keeps. */
export function makeHazard(id, kind, x, rng) {
  const rule = HAZARDS[kind];
  return {
    id,
    kind,
    x,
    w: rule.w,
    phase: rng.range(0, rule.cycle ?? 1), // timed hazards start at a random point of their cycle
    passed: false,
    near: false,
    thrown: false,
    hit: false,
  };
}

/** Where a timed hazard is in its cycle: 'idle', 'warn' (the half second before) or 'burn'. */
export function heatState(hazard, time) {
  const rule = HAZARDS[hazard.kind];
  if (!rule.cycle) return 'idle';
  const t = (time + hazard.phase) % rule.cycle;
  if (t < rule.burn) return 'burn';
  if (t > rule.cycle - 0.5) return 'warn';
  return 'idle';
}

/** Moves the hazards that move on their own (chickens, rolling pumpkins, crows). */
export function moveHazard(hazard, dt) {
  const rule = HAZARDS[hazard.kind];
  if (rule.vx) hazard.x += rule.vx * dt;
}

/**
 * The boxes that hurt Pip right now, in world pixels, as {x, y, w, h} (y is the top edge).
 * Cover, mud and Marge herself never hurt; their effects are handled by the world.
 */
export function dangerBoxes(hazard, time) {
  const rule = HAZARDS[hazard.kind];
  const x = hazard.x;
  switch (rule.type) {
    case 'block':
      return [{ x: x + 6, y: GROUND_Y - rule.h + 4, w: rule.w - 12, h: rule.h - 4 }];
    case 'duck':
      return [{ x: x + 4, y: GROUND_Y - 170, w: rule.w - 8, h: 170 - rule.bottom }];
    case 'air':
      return [{ x: x + 4, y: GROUND_Y - rule.fly - rule.h / 2, w: rule.w - 8, h: rule.h }];
    case 'oven':
    case 'pot': {
      const body = { x: x + 8, y: GROUND_Y - rule.h + 6, w: rule.w - 16, h: rule.h - 6 };
      if (heatState(hazard, time) !== 'burn') return [body];
      const plume = rule.flameH ?? rule.steamH;
      return [body, { x: x + 14, y: GROUND_Y - plume, w: rule.w - 28, h: plume - rule.h }];
    }
    default:
      return [];
  }
}

/** The horizontal span of a cover hazard Pip can hide in, or null. */
export function coverSpan(hazard) {
  const rule = HAZARDS[hazard.kind];
  if (rule.cover === undefined) return null;
  return { from: hazard.x + 10, to: hazard.x + rule.w - 10, quality: rule.cover };
}

export function isSlow(hazard) {
  return HAZARDS[hazard.kind].type === 'slow';
}

export function hazardRule(kind) {
  return HAZARDS[kind];
}
