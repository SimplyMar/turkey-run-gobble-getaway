// The screenshot scenes behind ?shot=title|farm|kitchen|end. Each plays the real rules forward from
// a seeded world with the autopilot at the controls, rates every frame for how much of the chase it
// shows (the farmer in view, a knife in the air, an oven blasting, a hiding spot) and keeps the best
// one, so the same seed always gives the same frame.
import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createAutopilot } from './autopilot.js';
import { EV_OVER, OUTCOME_CAUGHT, totalScore } from './world.js';
import { ovenMood } from './hazards.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render/renderer.js';

const TITLE_TIME = 1.18;
const SHOWN_BEST = 2140;

function visible(state, kind, test = () => true) {
  return state.hazards.some((h) => h.kind === kind && !h.done && h.x - state.scroll > 380 && h.x - state.scroll < 900 && test(h));
}

function rateFarm(s) {
  if (s.turkey.invuln > 0 || s.turkey.lives < 3) return -1;
  // Best of all: hidden in the hay while the farmer hunts past with his lantern.
  if (s.turkey.hidden) {
    if (s.farmer.mode !== 'search') return 0;
    const lead = s.turkey.x - s.farmer.searchX;
    return lead > 90 && lead < 260 ? 12 : 6;
  }
  let score = 0;
  if (s.knives.length) score += 3;
  if (s.farmer.mode === 'windup') score += 2;
  if (s.farmer.gap > 5 && s.farmer.gap < 12) score += 2;
  if (visible(s, 'haystack')) score += 2;
  if (visible(s, 'bale') || visible(s, 'laundry') || visible(s, 'fence')) score += 1;
  if (visible(s, 'corn')) score += 1;
  if (!s.turkey.onGround) score += 1;
  return score;
}

function rateKitchen(s) {
  if (s.turkey.invuln > 0 || s.turkey.lives < 2) return -1;
  let score = 0;
  if (visible(s, 'oven', (h) => ovenMood(h, s.time) === 'flame')) score += 4;
  else if (visible(s, 'oven')) score += 1;
  if (s.knives.length) score += 3;
  if (s.farmer.gap < 11) score += 2;
  if (s.farmer.mode === 'windup') score += 1;
  if (visible(s, 'rack') || visible(s, 'pot') || visible(s, 'shelf')) score += 1;
  if (!s.turkey.onGround) score += 1;
  return score;
}

/** Leftover hit feedback (loose feathers, "Oof!") makes a muddled picture. */
function aftermath(s) {
  return s.effects.bits.length > 0 || s.effects.texts.some((t) => !t.text.startsWith('Close') && !t.text.startsWith('+'));
}

/**
 * Plays up to `seconds` on each of a few seeded courses (from `start` metres) and returns a copy
 * of the best-rated frame of them all.
 */
function bestFrame(world, seed, start, seconds, rate) {
  let best = null;
  let bestScore = -Infinity;
  for (let attempt = 0; attempt < 12; attempt += 1) {
    world.replace(createRandom(seed * 1000 + attempt));
    if (start > 0) world.warp(start);
    const pilot = createAutopilot(1);
    for (let i = 0; i < seconds / STEP; i += 1) {
      const events = world.step(STEP, pilot(world.state));
      if (events & EV_OVER) break;
      const score = aftermath(world.state) ? -1 : rate(world.state);
      if (score > bestScore) {
        bestScore = score;
        best = structuredClone(world.state);
      }
    }
  }
  return best ?? structuredClone(world.state);
}

function frozen(state) {
  return { state, total: () => totalScore(state) };
}

/** Stages the named scene; returns the world to draw, its screen and the view it needs. */
export function stageShot(name, world, seed = 1) {
  const view = { time: TITLE_TIME, best: SHOWN_BEST, sound: true, tally: null };
  if (name === 'farm') {
    const state = bestFrame(world, seed, 0, 30, rateFarm);
    return { world: frozen(state), screen: SCREEN_PLAY, view };
  }
  if (name === 'kitchen') {
    const state = bestFrame(world, seed, 1180, 25, rateKitchen);
    return { world: frozen(state), screen: SCREEN_PLAY, view };
  }
  if (name === 'end') {
    // A hurried player, replayed seed by seed until the farmer grabs one.
    for (let attempt = 1; attempt <= 40; attempt += 1) {
      world.replace(createRandom(attempt * 101));
      world.warp(760);
      const pilot = createAutopilot(0.45, createRandom(attempt));
      for (let i = 0; i < 240 / STEP; i += 1) if (world.step(STEP, pilot(world.state)) & EV_OVER) break;
      if (world.state.outcome === OUTCOME_CAUGHT) break;
    }
    for (let i = 0; i < 40; i += 1) world.step(STEP, {});
    const state = world.state;
    const score = world.total();
    view.tally = { metres: Math.floor(state.metres), corn: state.corn, nearMisses: state.nearMisses, shakeOffs: state.shakeOffs, score, best: SHOWN_BEST, newBest: false };
    view.time = 0.4;
    return { world, screen: state.outcome ? SCREEN_OVER : SCREEN_PLAY, view };
  }
  world.reset();
  return { world, screen: SCREEN_TITLE, view };
}
