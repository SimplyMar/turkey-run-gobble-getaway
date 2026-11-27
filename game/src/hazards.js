// What stands in the turkey's path: each kind's size, where its hit box sits, and what touching it
// does (trip, hurt, slow, hide or pick up). Ovens breathe fire on a cycle; knife racks fire knives.
import { GROUND_Y } from './config.js';

export const EFFECT_TRIP = 'trip';
export const EFFECT_HURT = 'hurt';
export const EFFECT_SLOW = 'slow';
export const EFFECT_HIDE = 'hide';
export const EFFECT_PICKUP = 'pickup';
export const EFFECT_NONE = 'none';

/** lift: how far the hit box's bottom sits above the ground (overhead things hang high). */
export const KINDS = {
  bale: { w: 66, h: 46, lift: 0, effect: EFFECT_TRIP, label: 'hay bale' },
  fence: { w: 26, h: 68, lift: 0, effect: EFFECT_TRIP, label: 'fence' },
  mud: { w: 130, h: 10, lift: 0, effect: EFFECT_SLOW, label: 'mud' },
  laundry: { w: 92, h: 76, lift: 40, effect: EFFECT_TRIP, label: 'washing line' },
  haystack: { w: 118, h: 92, lift: 0, effect: EFFECT_HIDE, label: 'haystack' },
  pumpkin: { w: 52, h: 42, lift: 0, effect: EFFECT_TRIP, label: 'pumpkin' },
  scarecrow: { w: 40, h: 92, lift: 0, effect: EFFECT_TRIP, label: 'scarecrow' },
  barrel: { w: 70, h: 84, lift: 0, effect: EFFECT_HIDE, label: 'apple barrel' },
  oven: { w: 92, h: 84, lift: 0, effect: EFFECT_HURT, label: 'oven' },
  pot: { w: 58, h: 44, lift: 0, effect: EFFECT_HURT, label: 'gravy pot' },
  rack: { w: 70, h: 30, lift: 150, effect: EFFECT_NONE, label: 'knife rack' },
  shelf: { w: 100, h: 66, lift: 42, effect: EFFECT_TRIP, label: 'hanging pans' },
  pantry: { w: 96, h: 120, lift: 0, effect: EFFECT_HIDE, label: 'pantry' },
  corn: { w: 26, h: 34, lift: 18, effect: EFFECT_PICKUP, label: 'corn' },
  feather: { w: 30, h: 34, lift: 120, effect: EFFECT_PICKUP, label: 'lucky feather' },
};

export const OVEN_CYCLE = 2.6;
export const OVEN_GLOW = 0.7;
export const OVEN_FLAME = 0.85;
export const OVEN_JET_LENGTH = 120;
export const OVEN_JET_HEIGHT = 48;
export const RACK_RANGE = 560;

export function makeHazard(kind, x, extra = {}) {
  const def = KINDS[kind];
  return { kind, x, w: def.w, h: def.h, lift: extra.lift ?? def.lift, phase: extra.phase ?? 0, fired: false, done: false, passed: false };
}

/** The hit box in world pixels: left, top, right, bottom. */
export function hazardBox(hazard) {
  const bottom = GROUND_Y - hazard.lift;
  return { left: hazard.x, top: bottom - hazard.h, right: hazard.x + hazard.w, bottom };
}

/** Where an oven is in its cycle: 'cool', 'glow' (about to blast) or 'flame'. */
export function ovenMood(hazard, time) {
  const t = (time + hazard.phase) % OVEN_CYCLE;
  if (t < OVEN_CYCLE - OVEN_GLOW - OVEN_FLAME) return 'cool';
  if (t < OVEN_CYCLE - OVEN_FLAME) return 'glow';
  return 'flame';
}

/**
 * While an oven blasts, its door drops open and a jet of fire rolls across the floor in front of it
 * (toward the oncoming turkey): clearing oven and jet together takes an early jump and a flap.
 * Returns the jet as a box, or null while the oven is quiet.
 */
export function ovenFlameBox(hazard, time) {
  if (ovenMood(hazard, time) !== 'flame') return null;
  const box = hazardBox(hazard);
  return { left: box.left - OVEN_JET_LENGTH, top: GROUND_Y - OVEN_JET_HEIGHT, right: box.left + 6, bottom: GROUND_Y };
}

export function overlaps(a, b) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}
