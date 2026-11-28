// The rules of one run, step by step: Pip's moves, hiding and the lantern search, the farm crew,
// obstacles, knives, rolling pins, corn bait, pickups, scoring, stages and the two endings.
// Pure state and numbers, no drawing, so tests and the screenshot scenes run the very same rules.
import { BAIT, ESCAPE_METRES, GROUND_Y, HOLLIS, MARGE, PX_PER_METRE, SCORE, STAGES, STEP } from './config.js';
import { seededRandom } from './random.js';
import { EV, createPip, hurtPip, pipBox, pipPace, stepPip } from './pip.js';
import {
  beginSearch, biscuitBox, createBiscuit, createHollis, endSearch, hollisScreenX, hollisTumbles,
  lureCrew, stepBiscuit, stepHollis,
} from './pursuers.js';
import { coverSpan, dangerBoxes, hazardRule, heatState, isSlow, moveHazard } from './hazards.js';
import { applyPickup } from './powerups.js';
import { createCourse, extendCourse, pruneCourse, stageIndexAt } from './course.js';
import { burst, callout, createFx, floatText, stepFx } from './fx.js';

export { EV };

function overlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function createState(seed) {
  const rng = seededRandom(seed);
  return {
    seed,
    rng,
    time: 0,
    scroll: 0,
    metres: 0,
    speed: 0,
    stageIndex: 0,
    pip: createPip(),
    hollis: createHollis(rng),
    biscuit: createBiscuit(rng),
    hazards: [],
    pickups: [],
    knives: [],
    pins: [],
    baits: [],
    bait: BAIT.start,
    detect: 0,
    coverQuality: 1,
    fidget: false,
    tooClose: -1,
    points: 0,
    stats: {
      corn: 0, nearMisses: 0, hides: 0, shakeOffs: 0, baitsUsed: 0, dogBaited: 0,
      powerups: 0, hits: 0, trips: 0, knivesDodged: 0, ovensPassed: 0,
    },
    outcome: null,
    overT: 0,
    banner: { index: 0, t: 2.6 },
    cam: { zoom: 1 },
    course: createCourse(),
    fx: createFx(seed),
  };
}

export function totalScore(state) {
  return Math.floor(state.metres) * SCORE.perMetre + state.points;
}

export function runResult(state) {
  return {
    escaped: state.outcome === 'escaped',
    metres: Math.floor(state.metres),
    hits: state.stats.hits,
    score: totalScore(state),
  };
}

/** Pip takes a knock from something: shield, stumble or, with no feathers left, a daze. */
function knock(state, what, sx, sy, severe = true) {
  const pip = state.pip;
  const result = hurtPip(pip, severe);
  if (!result) return 0;
  const fx = state.fx;
  if (result === 'shield') {
    burst(fx, 'shield', sx, sy, 14);
    floatText(fx, sx, sy - 30, 'SHIELD SAVED YOU!', '#bfe6f6');
    return EV.BLOCK;
  }
  if (result === 'trip') {
    state.stats.trips += 1;
    burst(fx, 'dust', pip.x, GROUND_Y - 6, 10);
    fx.shake = 0.4;
    floatText(fx, pip.x, pip.y - 84, `${what}! Tripped`, '#ffd2a0');
    return EV.HIT;
  }
  state.stats.hits += 1;
  burst(fx, 'feather', pip.x, pip.y - 34, 16);
  fx.shake = 1;
  fx.flash = 0.6;
  floatText(fx, pip.x, pip.y - 80, `${what}! -1 feather`, '#ffb4a2');
  if (pip.lives <= 0) callout(fx, 'DAZED!', 'Hollis is closing in...', '#ff6b4a');
  return EV.HIT;
}

function near(state, x, y, label) {
  state.stats.nearMisses += 1;
  state.points += SCORE.nearMiss;
  floatText(state.fx, x, y, `${label} +${SCORE.nearMiss}`, '#ffe08a');
  return EV.NEAR;
}

function caught(state) {
  state.outcome = 'caught';
  state.overT = 0;
  state.pip.lives = 0;
  state.pip.hidden = false;
  state.hollis.mode = 'grab';
  state.hollis.gap = 0.3;
  callout(state.fx, 'CAUGHT!', 'Farmer Hollis has you by the drumstick', '#ff5a3c');
  return EV.OVER;
}

/** Hiding: duck inside cover to vanish; let go to come out. */
function updateHiding(state, controls) {
  const pip = state.pip;
  let events = 0;
  const worldX = state.scroll + pip.x;
  if (!pip.hidden && controls.duck && pip.onGround) {
    const cover = state.hazards.find((h) => {
      const span = coverSpan(h);
      return span && worldX > span.from && worldX < span.to;
    });
    if (cover) {
      const h = state.hollis;
      const tooClose = h.mode !== 'lost' && h.mode !== 'distracted' && h.gap < HOLLIS.noHideGap;
      if (tooClose) {
        if (state.tooClose !== cover.id) {
          state.tooClose = cover.id;
          floatText(state.fx, pip.x, pip.y - 90, 'He saw you dive in!', '#ffb4a2');
        }
      } else {
        pip.hidden = true;
        pip.coverId = cover.id;
        pip.dashT = 0;
        state.coverQuality = coverSpan(cover).quality;
        beginSearch(state);
        if (state.hollis.mode === 'search') {
          // Only a hide that sends him hunting with the lantern earns the points.
          state.stats.hides += 1;
          state.points += SCORE.hide;
          floatText(state.fx, pip.x, pip.y - 90, `HIDDEN +${SCORE.hide}`, '#d6f5a8');
        }
        events |= EV.HIDE;
      }
    }
  } else if (pip.hidden && !controls.duck) {
    pip.hidden = false;
    pip.coverId = -1;
    if (endSearch(state, state.rng)) events |= shakeOff(state);
  }
  state.fidget = pip.hidden && (controls.left || controls.right || controls.jump);
  return events;
}

function shakeOff(state) {
  state.stats.shakeOffs += 1;
  state.points += SCORE.shakeOff;
  callout(state.fx, 'SHOOK HIM OFF!', `+${SCORE.shakeOff}  Hollis lost your trail`, '#f4d35e');
  return EV.SHAKE;
}

function tossBait(state) {
  const pip = state.pip;
  state.bait -= 1;
  state.stats.baitsUsed += 1;
  state.baits.push({ x: pip.x - 6, y: pip.y - 44, vx: -BAIT.tossSpeed, vy: -BAIT.tossLift, landed: false, t: 0 });
  return EV.BAIT;
}

function stepBaits(state, dt) {
  let events = 0;
  for (const b of state.baits) {
    if (!b.landed) {
      b.x += b.vx * dt;
      b.vy += 1500 * dt;
      b.y += b.vy * dt;
      if (b.y >= GROUND_Y - 6) {
        b.y = GROUND_Y - 6;
        b.landed = true;
        burst(state.fx, 'corn', b.x, b.y, 8);
        const wasSearching = state.hollis.mode === 'search';
        const lured = lureCrew(state, b.x, state.rng);
        if (lured) {
          state.points += SCORE.bait * lured;
          floatText(state.fx, Math.max(60, b.x), b.y - 50, `CORN BAIT! +${SCORE.bait * lured}`, '#f9d55a');
          if (wasSearching) events |= shakeOff(state);
        }
      }
    } else {
      b.x -= state.speed * dt;
      b.t += dt;
    }
  }
  state.baits = state.baits.filter((b) => b.x > -60 && b.t < 5);
  return events;
}

function stepKnives(state, dt) {
  const pip = state.pip;
  let events = 0;
  const box = pipBox(pip);
  for (const k of state.knives) {
    k.x += k.vx * dt;
    k.spin += dt;
    const kb = { x: k.x - 22, y: k.y - 5, w: 44, h: 10 };
    if (!k.done && !pip.hidden && overlap(kb, box)) {
      k.done = true;
      events |= knock(state, 'Carving knife', pip.x, pip.y - 40);
    } else if (!k.passed && k.x - 22 > pip.x + 20) {
      k.passed = true;
      if (!k.done) {
        state.stats.knivesDodged += 1;
        const clearance = k.high ? box.y - (k.y + 5) : k.y - 5 - (box.y + box.h);
        if (Math.abs(clearance) < 22) events |= near(state, pip.x, pip.y - 90, 'Close shave!');
      }
    }
  }
  state.knives = state.knives.filter((k) => !k.done && k.x < 1100);
  return events;
}

function stepPins(state, dt) {
  const pip = state.pip;
  let events = 0;
  const box = pipBox(pip);
  for (const p of state.pins) {
    p.x += p.vx * dt;
    p.vy += MARGE.pinGravity * dt;
    p.y += p.vy * dt;
    p.spin += dt * 9;
    if (!pip.hidden && overlap({ x: p.x - 18, y: p.y - 6, w: 36, h: 12 }, box)) {
      p.done = true;
      events |= knock(state, 'Rolling pin', pip.x, pip.y - 40);
    }
    if (p.y > GROUND_Y - 4) {
      p.done = true;
      burst(state.fx, 'dust', p.x, GROUND_Y - 4, 6);
    }
  }
  state.pins = state.pins.filter((p) => !p.done && p.x > -60);
  return events;
}

function stepHazards(state, dt) {
  const pip = state.pip;
  let events = 0;
  const box = pipBox(pip);
  const wbox = { ...box, x: box.x + state.scroll };
  pip.mud = false;
  for (const h of state.hazards) {
    moveHazard(h, dt);
    const rule = hazardRule(h.kind);
    const inX = wbox.x < h.x + h.w && wbox.x + wbox.w > h.x;
    if (isSlow(h) && inX && pip.onGround && !pip.hidden) pip.mud = true;
    if (rule.type === 'thrower' && !h.thrown && !pip.hidden) {
      const sx = h.x - state.scroll + 40;
      const dx = sx - pip.x;
      if (dx < MARGE.throwRange && dx > 120) {
        h.thrown = true;
        const t = dx / MARGE.pinSpeed;
        const targetY = pip.y - 70; // over Pip's head, dropping through it: ducking slips under
        const fromY = GROUND_Y - 120;
        state.pins.push({ x: sx, y: fromY, vx: -MARGE.pinSpeed, vy: (targetY - fromY) / t - (MARGE.pinGravity / 2) * t, spin: 0 });
      }
    }
    if (!pip.hidden && inX) {
      const boxes = dangerBoxes(h, state.time);
      if (boxes.some((b) => overlap(b, wbox))) {
        if (!h.hit) {
          h.hit = true;
          // Flames and steam cost a feather; bumping into the farm's clutter only trips Pip up.
          const burning = (rule.type === 'oven' || rule.type === 'pot') && heatState(h, state.time) === 'burn';
          const label = burning && rule.type === 'oven' ? 'Oven blast' : burning ? 'Scalded' : rule.label;
          events |= knock(state, label, pip.x, pip.y - 40, burning);
        }
      } else if (boxes.length) {
        // How close Pip came, for close-shave points as the obstacle goes by.
        const top = Math.min(...boxes.map((b) => b.y));
        const clear = rule.type === 'duck' ? boxes[0].y + boxes[0].h - wbox.y : top - (wbox.y + wbox.h);
        h.minClear = Math.min(h.minClear ?? Infinity, clear);
        if (rule.type === 'oven' && heatState(h, state.time) === 'burn') h.roared = true;
      }
    }
    if (!h.passed && h.x + h.w < wbox.x) {
      h.passed = true;
      if (rule.type === 'oven') state.stats.ovensPassed += 1;
      if (!h.hit && h.minClear !== undefined && h.minClear < 14) events |= near(state, pip.x, pip.y - 96, 'Close shave!');
      else if (!h.hit && h.roared) events |= near(state, pip.x, pip.y - 96, 'Through the fire!');
    }
  }
  return events;
}

function stepPickups(state) {
  const pip = state.pip;
  if (pip.hidden) return 0;
  let events = 0;
  const px = state.scroll + pip.x;
  const py = pip.y - 30;
  for (const p of state.pickups) {
    if (p.taken) continue;
    const reach = p.kind === 'corn' ? 34 : 40;
    if (Math.abs(p.x - px) < reach && Math.abs(p.y - py) < reach + 10) {
      p.taken = true;
      const text = applyPickup(state, p);
      const sx = p.x - state.scroll;
      burst(state.fx, p.kind === 'corn' ? 'corn' : p.kind === 'smoke' ? 'smoke' : 'spark', sx, p.y, p.kind === 'corn' ? 5 : 16);
      floatText(state.fx, sx, p.y - 24, text, p.kind === 'corn' ? '#f9d55a' : '#ffffff');
      events |= p.kind === 'corn' ? EV.CORN : EV.POWER;
      if (p.kind !== 'corn') callout(state.fx, text, '', '#fff3d6');
    }
  }
  return events;
}

/** One fixed step of the whole run. Returns event bits for sound. */
export function stepState(state, controls, dt = STEP) {
  const fx = state.fx;
  const pip = state.pip;
  if (state.outcome) {
    state.overT += dt;
    state.time += dt;
    if (state.outcome === 'escaped') {
      pip.x += 300 * dt;
      pip.stride += dt * 14;
      state.speed = 120;
      state.scroll += state.speed * dt;
    }
    stepFx(fx, dt, 0);
    return 0;
  }
  state.time += dt;
  let events = stepPip(pip, controls, dt);
  events |= updateHiding(state, controls);
  if (controls.bait && state.bait > 0) events |= tossBait(state);

  const stage = STAGES[state.stageIndex];
  let speed = pip.hidden ? 0 : stage.speed * pipPace(pip);
  if (pip.lives <= 0) speed *= 0.35;
  state.speed = speed;
  state.scroll += speed * dt;
  state.metres = state.scroll / PX_PER_METRE;

  const index = stageIndexAt(state.metres);
  if (index !== state.stageIndex) {
    state.stageIndex = index;
    state.banner = { index, t: 2.6 };
    events |= EV.STAGE;
    // Reaching a new stage is a checkpoint: a lost feather grows back.
    if (pip.lives > 0 && pip.lives < 3) {
      pip.lives += 1;
      floatText(fx, pip.x, pip.y - 110, '+1 FEATHER: stage reached', '#d6f5a8');
    }
  }
  state.banner.t = Math.max(0, state.banner.t - dt);

  const before = state.hollis.mode;
  events |= stepHollis(state, STAGES[state.stageIndex], speed, dt, state.rng);
  if (events & EV.SPOTTED) {
    callout(fx, 'SPOTTED!', 'Run for it!', '#ff5a3c');
    fx.shake = 0.6;
  }
  if (events & EV.SHAKE && before === 'search') events |= shakeOff(state);
  if (state.hollis.mode === 'grab') {
    if (pip.lives <= 0) return events | caught(state);
    if (pip.invuln > 0) hollisTumbles(state, state.rng);
    else {
      events |= knock(state, 'Grabbed', pip.x, pip.y - 40);
      if (pip.lives <= 0) return events | caught(state);
      hollisTumbles(state, state.rng);
    }
  }

  events |= stepBiscuit(state, STAGES[state.stageIndex], speed, dt, state.rng);
  const dogBox = biscuitBox(state);
  if (dogBox && !pip.hidden) {
    if (overlap(dogBox, pipBox(pip))) {
      if (!state.biscuit.bit) {
        state.biscuit.bit = true;
        events |= knock(state, 'Biscuit nipped you', pip.x, pip.y - 30, false);
      }
    } else if (!state.biscuit.hopped && !pip.onGround && Math.abs(state.biscuit.x - pip.x) < 20) {
      state.biscuit.hopped = true;
      events |= near(state, pip.x, pip.y - 90, 'Hopped Biscuit!');
    }
  }
  if (state.biscuit.mode === 'warn') {
    state.biscuit.bit = false;
    state.biscuit.hopped = false;
  }

  extendCourse(state, state.rng);
  events |= stepHazards(state, dt);
  events |= stepPickups(state);
  events |= stepKnives(state, dt);
  events |= stepPins(state, dt);
  events |= stepBaits(state, dt);
  if (pip.dashT > 0 && pip.onGround && state.fx.rng.chance(0.4)) burst(fx, 'dust', pip.x - 22, GROUND_Y - 4, 1);

  if (state.metres >= ESCAPE_METRES) {
    state.outcome = 'escaped';
    state.overT = 0;
    state.points += SCORE.escape + pip.lives * SCORE.perFeather;
    callout(fx, 'ESCAPED!', 'Pip is free in the woods', '#f4d35e');
    events |= EV.OVER;
  }
  stepFx(fx, dt, speed * dt);
  pruneCourse(state);
  stepCamera(state, dt);
  return events;
}

/** The chase cam: punches in a little while the danger is close, and eases back out after. */
function stepCamera(state, dt) {
  const h = state.hollis;
  const tense = (h.gap < 10 && h.mode !== 'lost') || state.knives.length > 0 || state.pins.length > 0 || h.mode === 'search';
  const target = tense ? 1.16 : 1;
  state.cam.zoom += (target - state.cam.zoom) * Math.min(1, dt * 2.2);
}

/** Maps a point of the unzoomed scene to where the chase cam shows it. */
export const CAM_FOCUS = { x: 470, y: GROUND_Y + 54 };
export function camPoint(state, x, y) {
  const z = state.cam.zoom;
  return { x: CAM_FOCUS.x + (x - CAM_FOCUS.x) * z, y: CAM_FOCUS.y + (y - CAM_FOCUS.y) * z };
}

/** Jumps a fresh run forward to `metres` (for practice of the later stages and the screenshot scenes). */
export function warpState(state, metres) {
  state.scroll = metres * PX_PER_METRE;
  state.metres = metres;
  state.stageIndex = stageIndexAt(metres);
  state.banner = { index: state.stageIndex, t: 2.6 };
  state.hazards = [];
  state.pickups = [];
  state.course.nextX = state.scroll + 760;
  state.course.nextPowerX = state.scroll + 1400;
}

export function hollisX(state) {
  return hollisScreenX(state);
}
