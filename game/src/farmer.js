// Farmer Hollis, who wants a turkey for dinner: he chases, winds up and throws carving knives,
// lunges when he is close enough to grab, and hunts with his lantern when the turkey hides.
import { FARMER, PX_PER_METRE } from './config.js';

export const CHASE = 'chase';
export const WINDUP = 'windup';
export const LUNGE = 'lunge';
export const RECOVER = 'recover';
export const SEARCH = 'search';
export const LOST = 'lost';
export const GRAB = 'grab';

/** Pixels on screen per metre of gap: the chase is drawn squeezed so the farmer stays in view. */
export const GAP_DRAW_SCALE = 13;

export function createFarmer() {
  return {
    mode: CHASE,
    gap: FARMER.startGap,
    timer: 0,
    throwIn: 5,
    throwHigh: true,
    anger: 0, // seconds of extra speed after he spots the turkey
    searchX: 0, // screen x while he hunts a hidden turkey
    sawHide: false,
    runAnim: 0,
    lanternSweep: 0,
  };
}

/** The farmer's feet on screen, given where the turkey stands. */
export function farmerScreenX(farmer, turkeyX) {
  if (farmer.mode === SEARCH || farmer.mode === LOST) return farmer.searchX;
  return turkeyX - 64 - farmer.gap * GAP_DRAW_SCALE;
}

/** How fast he runs this step, in world pixels a second. */
export function farmerSpeed(farmer, stage) {
  let speed = stage.farmerSpeed;
  if (farmer.gap > 18) speed *= 1.07; // he never gives up
  if (farmer.anger > 0) speed *= 1.12;
  if (farmer.mode === WINDUP) speed *= 0.82;
  if (farmer.mode === LUNGE) speed *= 1.55;
  if (farmer.mode === RECOVER) speed *= 0.7;
  return speed;
}

/**
 * Advances the farmer one step. `turkeyPace` is the turkey's world speed in pixels a second.
 * Returns what he did: '' or one of 'throw', 'lunge', 'grab', 'found', 'lost', 'spotted'.
 */
export function stepFarmer(farmer, dt, stage, turkey, turkeyPace, random) {
  farmer.timer = Math.max(0, farmer.timer - dt);
  farmer.anger = Math.max(0, farmer.anger - dt);
  farmer.runAnim += dt * 11;
  farmer.lanternSweep += dt;

  if (farmer.mode === SEARCH) {
    farmer.searchX += FARMER.searchWalk * dt;
    if (farmer.sawHide && farmer.searchX >= turkey.x - 40) {
      farmer.mode = GRAB;
      return 'found';
    }
    if (farmer.searchX > turkey.x + 330) {
      farmer.mode = LOST;
      return 'lost';
    }
    return '';
  }
  if (farmer.mode === LOST || farmer.mode === GRAB) return '';

  const speed = farmerSpeed(farmer, stage);
  farmer.gap += ((turkeyPace - speed) / PX_PER_METRE) * dt;
  farmer.gap = Math.min(FARMER.maxGap, farmer.gap);

  if (farmer.gap <= FARMER.grabGap) {
    farmer.mode = GRAB;
    return 'grab';
  }

  switch (farmer.mode) {
    case CHASE:
      farmer.throwIn -= dt;
      if (farmer.gap < FARMER.lungeGap) {
        farmer.mode = LUNGE;
        farmer.timer = FARMER.lungeTime;
        return 'lunge';
      }
      if (farmer.throwIn <= 0 && farmer.gap >= FARMER.throwRange[0] && farmer.gap <= FARMER.throwRange[1]) {
        farmer.mode = WINDUP;
        farmer.timer = FARMER.throwWindup;
        farmer.throwHigh = random.chance(0.5);
      }
      return '';
    case WINDUP:
      if (farmer.timer <= 0) {
        farmer.mode = CHASE;
        farmer.throwIn = random.range(stage.throwEvery[0], stage.throwEvery[1]);
        return 'throw';
      }
      return '';
    case LUNGE:
      if (farmer.timer <= 0) {
        farmer.mode = RECOVER;
        farmer.timer = 0.8;
      }
      return '';
    case RECOVER:
      if (farmer.timer <= 0) farmer.mode = CHASE;
      return '';
    default:
      return '';
  }
}

/** The turkey ducked into a hiding spot: he walks up hunting for it with his lantern. */
export function startSearch(farmer, turkeyX) {
  farmer.sawHide = farmer.gap < FARMER.spotGap;
  farmer.searchX = farmerScreenX(farmer, turkeyX);
  farmer.mode = SEARCH;
  farmer.lanternSweep = 0;
}

/** The turkey came out of hiding: he picks the trail back up, far behind or right on top of it. */
export function endSearch(farmer, turkeyX) {
  if (farmer.mode === LOST) {
    farmer.gap = FARMER.shakeOffGap;
    farmer.mode = CHASE;
    farmer.throwIn = 4;
    return 'shaken';
  }
  // Popped out while he was still hunting nearby: spotted.
  const behind = (turkeyX - 64 - farmer.searchX) / GAP_DRAW_SCALE;
  farmer.gap = Math.max(1.6, Math.min(FARMER.startGap, behind < 0 ? 1.6 : behind));
  farmer.mode = CHASE;
  farmer.anger = 3;
  farmer.throwIn = 1.5;
  return 'spotted';
}
