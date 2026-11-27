// One escape in progress: scrolls the course, moves the turkey, the farmer and the flying knives,
// settles every touch, keeps score, and decides when the turkey is caught or gets away.
import { ESCAPE_METRES, FARMER, GROUND_Y, PX_PER_METRE, SCORE, STAGES, TURKEY, VIEW } from './config.js';
import { createTurkey, hurtTurkey, paceShare, stepTurkey, tryDash, tryJump, turkeyBox } from './turkey.js';
import { createFarmer, endSearch, farmerScreenX, startSearch, stepFarmer, CHASE, GRAB, LOST, SEARCH } from './farmer.js';
import { EFFECT_HIDE, EFFECT_HURT, EFFECT_PICKUP, EFFECT_SLOW, EFFECT_TRIP, KINDS, RACK_RANGE, hazardBox, ovenFlameBox, overlaps } from './hazards.js';
import { createSpawner, stageAt } from './spawner.js';
import { burst, createEffects, popText, stepEffects } from './effects.js';

export const EV_JUMP = 1 << 0;
export const EV_FLAP = 1 << 1;
export const EV_TRIP = 1 << 2;
export const EV_HURT = 1 << 3;
export const EV_CORN = 1 << 4;
export const EV_THROW = 1 << 5;
export const EV_LUNGE = 1 << 6;
export const EV_HIDE = 1 << 7;
export const EV_SPOTTED = 1 << 8;
export const EV_SHAKEOFF = 1 << 9;
export const EV_STAGE = 1 << 10;
export const EV_NEARMISS = 1 << 11;
export const EV_DASH = 1 << 12;
export const EV_OVER = 1 << 13;
export const EV_FEATHER = 1 << 14;

export const OUTCOME_CAUGHT = 'caught';
export const OUTCOME_ROASTED = 'roasted';
export const OUTCOME_ESCAPED = 'escaped';

/** Points so far: corn, close shaves, shake-offs and the escape bonus, plus a point a metre. */
export function totalScore(state) {
  return state.score + Math.floor(state.metres) * SCORE.perMetre;
}

export function createWorld(seededRandom) {
  let random = seededRandom;
  let spawner = createSpawner(random);
  const state = {};

  function reset() {
    spawner.reset();
    Object.assign(state, {
      time: 0,
      scroll: 0,
      metres: 0,
      stageIndex: 0,
      turkey: createTurkey(),
      farmer: createFarmer(),
      hazards: [],
      knives: [],
      effects: createEffects(),
      score: 0,
      corn: 0,
      nearMisses: 0,
      shakeOffs: 0,
      outcome: '',
      shake: 0,
      banner: { text: STAGES[0].name, time: 2.2 },
      spottedFlash: 0,
      pace: 0,
    });
    spawner.fill(state.hazards, 0, state.turkey.lives);
  }

  function stage() {
    return STAGES[state.stageIndex];
  }

  /** A knife at head height (duck under it) or at the feet (jump it); rack knives fly from the right. */
  function throwKnife(fromX, high, fromRack) {
    const y = high ? GROUND_Y - 50 : GROUND_Y - 16;
    if (fromRack) state.knives.push({ x: fromX, y, vx: -FARMER.knifeSpeed * 0.8, targetY: y, spin: 0, fromRack: true, judged: false, high });
    else state.knives.push({ x: fromX + 30, y: GROUND_Y - 70, vx: FARMER.knifeSpeed, targetY: y, spin: 0, fromRack: false, judged: false, high });
  }

  function finish(outcome) {
    state.outcome = outcome;
    if (outcome === OUTCOME_ESCAPED) state.score += SCORE.escape + state.turkey.lives * 200;
  }

  function hideSpotUnder(turkey) {
    const worldX = state.scroll + turkey.x;
    for (const hazard of state.hazards) {
      // Each hiding spot works once: the farmer checks it on his way back.
      if (KINDS[hazard.kind].effect !== EFFECT_HIDE || hazard.used) continue;
      if (worldX > hazard.x + 10 && worldX < hazard.x + hazard.w - 10) return hazard;
    }
    return null;
  }

  function settleHazards(events) {
    const turkey = state.turkey;
    const box = turkeyBox(turkey);
    const worldBox = { left: box.left + state.scroll, right: box.right + state.scroll, top: box.top, bottom: box.bottom };
    let inMud = false;
    for (const hazard of state.hazards) {
      if (hazard.done) continue;
      const effect = KINDS[hazard.kind].effect;
      const hit = overlaps(worldBox, hazardBox(hazard));
      if (hazard.kind === 'oven') {
        const flame = ovenFlameBox(hazard, state.time);
        if (flame && overlaps(worldBox, flame) && hurtTurkey(turkey, true)) {
          events |= EV_HURT;
          hurtFx('Singed!', '#ff8a2a');
        }
      }
      if (hazard.kind === 'rack' && !hazard.fired && hazard.x - state.scroll - turkey.x < RACK_RANGE && hazard.x - state.scroll > turkey.x) {
        hazard.fired = true;
        throwKnife(hazard.x - state.scroll, random.chance(0.5), true);
        events |= EV_THROW;
      }
      if (!hit) {
        if (!hazard.passed && hazard.x + hazard.w < worldBox.left && (effect === EFFECT_TRIP || effect === EFFECT_HURT)) {
          hazard.passed = true;
        }
        continue;
      }
      if (effect === EFFECT_SLOW) inMud = true;
      else if (effect === EFFECT_PICKUP) {
        hazard.done = true;
        if (hazard.kind === 'feather') {
          turkey.lives = Math.min(TURKEY.lives, turkey.lives + 1);
          popText(state.effects, turkey.x, turkey.y - 90, '+1 feather', '#fff4dc');
          events |= EV_FEATHER;
        } else {
          state.corn += 1;
          state.score += SCORE.corn;
          popText(state.effects, turkey.x, turkey.y - 80, `+${SCORE.corn}`, '#f2b33d');
          events |= EV_CORN;
        }
      } else if (effect === EFFECT_TRIP) {
        if (hurtTurkey(turkey, false)) {
          events |= EV_TRIP;
          hazard.done = hazard.kind !== 'laundry' && hazard.kind !== 'shelf';
          hurtFx('Oof!', '#fff4dc');
        }
      } else if (effect === EFFECT_HURT) {
        if (hurtTurkey(turkey, true)) {
          events |= EV_HURT;
          hurtFx(hazard.kind === 'oven' ? 'Too hot!' : 'Scalded!', '#ff8a2a');
        }
      }
    }
    state.inMud = inMud;
    return events;
  }

  function hurtFx(text, colour) {
    const turkey = state.turkey;
    state.shake = 0.3;
    burst(state.effects, turkey.x, turkey.y - 30, 12, 'feather');
    popText(state.effects, turkey.x, turkey.y - 96, text, colour);
  }

  function stepKnives(dt, events) {
    const turkey = state.turkey;
    const box = turkeyBox(turkey);
    for (const knife of state.knives) {
      knife.x += knife.vx * dt;
      // A thrown knife drops quickly to its aimed height (head or feet), then flies flat.
      if (!knife.fromRack) knife.y += (knife.targetY - knife.y) * Math.min(1, dt * 7);
      knife.spin += dt * 18;
      const kb = { left: knife.x - 18, right: knife.x + 18, top: knife.y - 6, bottom: knife.y + 6 };
      if (!turkey.hidden && overlaps(kb, box)) {
        if (hurtTurkey(turkey, true)) {
          events |= EV_HURT;
          hurtFx('Nicked!', '#cfd6dd');
        }
        knife.dead = true;
      } else if (!knife.judged && ((knife.vx > 0 && knife.x > box.right) || (knife.vx < 0 && knife.x < box.left))) {
        knife.judged = true;
        if (!turkey.hidden && Math.abs(knife.y - (box.top + box.bottom) / 2) < 60) {
          state.nearMisses += 1;
          state.score += SCORE.nearMiss;
          popText(state.effects, turkey.x, turkey.y - 100, 'Close shave! +15', '#f2b33d');
          events |= EV_NEARMISS;
        }
      }
      if (knife.x < -60 || knife.x > VIEW.width + 60) knife.dead = true;
    }
    state.knives = state.knives.filter((knife) => !knife.dead);
    return events;
  }

  /** One fixed step. controls: { lean, duck, actions: { jump, dash, hide } }. Returns EV_* bits. */
  function step(dt, controls) {
    if (state.outcome) {
      stepEffects(state.effects, dt);
      return 0;
    }
    let events = 0;
    const turkey = state.turkey;
    const farmer = state.farmer;
    state.time += dt;
    state.shake = Math.max(0, state.shake - dt);
    state.spottedFlash = Math.max(0, state.spottedFlash - dt);
    if (state.banner.time > 0) state.banner.time -= dt;

    if (controls.jump) {
      if (turkey.hidden) {
        turkey.hidden = false;
        const result = endSearch(farmer, turkey.x);
        if (result === 'shaken') {
          state.shakeOffs += 1;
          state.score += SCORE.shakeOff;
          popText(state.effects, turkey.x, turkey.y - 110, 'Shook him off! +150', '#f2b33d');
          events |= EV_SHAKEOFF;
        } else {
          state.spottedFlash = 1.2;
          popText(state.effects, turkey.x, turkey.y - 110, 'SPOTTED!', '#ff5a4a');
          events |= EV_SPOTTED;
        }
      } else {
        const did = tryJump(turkey);
        if (did === 'jump') events |= EV_JUMP;
        if (did === 'flap') {
          events |= EV_FLAP;
          burst(state.effects, turkey.x - 20, turkey.y - 30, 5, 'feather');
        }
      }
    }
    if (controls.dash && tryDash(turkey)) {
      events |= EV_DASH;
      popText(state.effects, turkey.x, turkey.y - 90, 'GOBBLE DASH!', '#fff4dc');
    }
    if (controls.hide && !turkey.hidden && turkey.onGround && farmer.mode !== GRAB) {
      const spot = hideSpotUnder(turkey);
      if (spot) {
        turkey.hidden = true;
        turkey.hideSpot = spot;
        spot.used = true;
        turkey.x = spot.x - state.scroll + spot.w / 2;
        state.knives = [];
        startSearch(farmer, turkey.x);
        events |= EV_HIDE;
      }
    }

    stepTurkey(turkey, dt, turkey.hidden ? 0 : controls.lean, controls.duck);
    const current = stage();
    state.pace = current.speed * paceShare(turkey, controls.lean, state.inMud);
    state.scroll += state.pace * dt;
    state.metres = state.scroll / PX_PER_METRE;
    if (turkey.hidden && turkey.hideSpot) turkey.x = turkey.hideSpot.x - state.scroll + turkey.hideSpot.w / 2;

    const nextStage = stageAt(state.metres);
    if (nextStage !== state.stageIndex) {
      state.stageIndex = nextStage;
      state.banner = { text: STAGES[nextStage].name, time: 2.4 };
      events |= EV_STAGE;
    }

    const did = stepFarmer(farmer, dt, current, turkey, state.pace, random);
    if (did === 'throw') {
      throwKnife(farmerScreenX(farmer, turkey.x), farmer.throwHigh, false);
      events |= EV_THROW;
    } else if (did === 'lunge') events |= EV_LUNGE;
    else if (did === 'found') {
      // He saw where the turkey went: he drags it out by the tail feathers.
      turkey.hidden = false;
      farmer.mode = CHASE;
      farmer.gap = 2.4;
      farmer.anger = 2.5;
      state.spottedFlash = 1.2;
      popText(state.effects, turkey.x, turkey.y - 110, 'FOUND YOU!', '#ff5a4a');
      if (hurtTurkey(turkey, true)) events |= EV_HURT;
      events |= EV_SPOTTED;
    } else if (did === 'grab') {
      finish(OUTCOME_CAUGHT);
      return events | EV_OVER;
    }

    if (!turkey.hidden) events = settleHazards(events);
    events = stepKnives(dt, events);
    if (turkey.lives <= 0) {
      finish(OUTCOME_ROASTED);
      return events | EV_OVER;
    }

    if (state.metres >= ESCAPE_METRES) {
      finish(OUTCOME_ESCAPED);
      return events | EV_OVER;
    }

    state.hazards = state.hazards.filter((hazard) => hazard.x + hazard.w > state.scroll - 200 && !(hazard.done && KINDS[hazard.kind].effect === EFFECT_PICKUP));
    spawner.fill(state.hazards, state.scroll, turkey.lives);
    stepEffects(state.effects, dt);
    return events;
  }

  /** Starts the run further along the route (the practice menu and the screenshot scenes use it). */
  function warp(metres) {
    reset();
    state.scroll = metres * PX_PER_METRE;
    state.metres = metres;
    state.stageIndex = stageAt(metres);
    state.banner = { text: STAGES[state.stageIndex].name, time: 2.2 };
    state.hazards = [];
    spawner.reset(state.scroll);
    spawner.fill(state.hazards, state.scroll, state.turkey.lives);
  }

  /** Swaps in a new random source (a new course) and starts over. */
  function replace(nextRandom) {
    random = nextRandom;
    spawner = createSpawner(random);
    reset();
  }

  reset();
  return {
    state,
    reset,
    warp,
    replace,
    step,
    total() {
      return totalScore(state);
    },
    isSearching() {
      return state.farmer.mode === SEARCH || state.farmer.mode === LOST;
    },
  };
}
