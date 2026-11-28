// The screenshot scenes behind ?shot=chase|title|stealth|end. Each plays the real rules forward from
// seeded runs with the autopilot at the controls, rates every frame for how much of the game it shows
// (the farmer in view, a carving knife in the air, an oven roaring, a lantern search) and keeps the best,
// so the same seed always gives the same picture. Nothing is posed by hand: every frame is a real state.
import { HOLLIS, STEP } from './config.js';
import { createAutopilot } from './autopilot.js';
import { HAZARDS, heatState } from './hazards.js';
import { hollisScreenX } from './pursuers.js';
import { createState, runResult, stepState, totalScore, warpState } from './world.js';
import { goalsMet, gradeRun, pickGoals } from './goals.js';

function onScreen(state, test) {
  return state.hazards.some((h) => {
    const sx = h.x - state.scroll;
    return sx > state.pip.x + 40 && sx < 850 && test(h); // inside what the chase cam shows
  });
}

function messy(state) {
  return state.fx.bits.some((b) => b.kind === 'feather') || state.fx.callout !== null || state.banner.t > 0 || state.pip.invuln > 0;
}

function rateChase(s) {
  if (messy(s) || s.pip.lives < 2) return -1;
  // Floating score text over Pip muddles the picture.
  if (s.fx.texts.some((t) => Math.abs(t.x - s.pip.x) < 160)) return -1;
  let score = 0;
  const hx = hollisScreenX(s);
  // Hollis whole in the chase cam's view (it trims the left edge when zoomed in).
  const inView = hx > 70 + (s.cam.zoom - 1) * 500;
  if (inView && hx < s.pip.x - 80) score += 4;
  else if (!inView) score -= 3;
  if (s.hollis.mode === 'windup' && inView) score += 2;
  // A carving knife clearly in flight: between Hollis and Pip without covering Pip's tail.
  const flying = s.knives.filter((k) => k.x > hx + 90 && k.x < s.pip.x - 52);
  if (flying.length) score += 12;
  if (flying.some((k) => k.high)) score += 1;
  if (s.cam.zoom > 1.12) score += 2;
  const fullyIn = (h) => h.x - s.scroll + HAZARDS[h.kind].w < 880;
  if (onScreen(s, (h) => h.kind === 'oven' && heatState(h, s.time) === 'burn' && fullyIn(h))) score += 12;
  else if (onScreen(s, (h) => h.kind === 'oven')) score += 1;
  // Avoid Aunt Marge overlapping Hollis's raised knife; reward her only ahead of Pip.
  if (s.hazards.some((h) => h.kind === 'marge' && Math.abs(h.x - s.scroll + 60 - hx) < 160)) score -= 8;
  if (onScreen(s, (h) => h.kind === 'marge' && h.x - s.scroll > s.pip.x + 120)) score += 2;
  if (!s.pip.onGround && s.pip.y < 410) score += 4;
  if (s.hollis.shout.t > 0 && hx > 40) score += 5;
  if (s.pickups.some((p) => !p.taken && p.x - s.scroll > s.pip.x + 20 && p.x - s.scroll < 880)) score += 2;
  return score;
}

function rateStealth(s) {
  if (!s.pip.hidden || s.hollis.mode !== 'search' || s.fx.callout) return -1;
  let score = 4;
  const reach = s.hollis.searchX + HOLLIS.lanternReach;
  if (s.hollis.searchX > 60 && s.hollis.searchX < s.pip.x - 110) score += 3;
  if (reach > s.pip.x - 20) score += 2;
  if (s.detect > 0.2 && s.detect < 0.7) score += 2;
  if (s.biscuit.mode === 'sniff') score += 2;
  if (s.hollis.shout.t > 0) score += 1;
  return score;
}

/** Plays seeded runs from `metres` for up to `seconds` each and keeps a copy of the best-rated frame. */
function bestFrame(seed, metres, seconds, rate, pilotOptions, attempts = 16) {
  let best = null;
  let bestScore = -Infinity;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    const state = createState(seed * 977 + attempt * 131);
    if (metres > 0) warpState(state, metres);
    const pilot = createAutopilot({ ...pilotOptions, seed: seed + attempt });
    for (let i = 0; i < seconds / STEP && !state.outcome; i += 1) {
      stepState(state, pilot(state));
      const score = rate(state);
      if (score > bestScore) {
        bestScore = score;
        // The generators hold closures, which cannot be cloned; drawing never needs them.
        best = structuredClone({ ...state, rng: null, fx: { ...state.fx, rng: null } });
      }
    }
  }
  return best;
}

/** A whole run from the farmyard gate, played until it ends: prefers a clean Grade S escape. */
function finishedRun(seed) {
  let bestEscaped = null;
  let fallback = null;
  for (let attempt = 0; attempt < 30; attempt += 1) {
    const state = createState(seed * 4243 + attempt * 17);
    const pilot = createAutopilot({ skill: 1, hide: 0.7, seed: seed + attempt });
    for (let i = 0; i < 420 / STEP && !state.outcome; i += 1) stepState(state, pilot(state));
    if (!state.outcome) continue;
    for (let i = 0; i < 70; i += 1) stepState(state, {});
    if (state.outcome === 'escaped') {
      if (state.stats.hits === 0) return state;
      if (!bestEscaped || state.stats.hits < bestEscaped.stats.hits) bestEscaped = state;
    }
    if (!fallback || state.metres > fallback.metres) fallback = state;
  }
  return bestEscaped ?? fallback;
}

export function tallyOf(state, goals, best) {
  const result = runResult(state);
  const score = totalScore(state);
  const s = state.stats;
  return {
    outcome: state.outcome,
    metres: result.metres,
    corn: s.corn,
    nearMisses: s.nearMisses,
    hides: s.hides,
    shakeOffs: s.shakeOffs,
    knives: s.knivesDodged,
    ovens: s.ovensPassed,
    dog: s.dogBaited,
    featherBonus: state.outcome === 'escaped' ? state.pip.lives * 200 : 0,
    score,
    best: Math.max(best, score),
    newBest: score > best,
    grade: gradeRun(result),
    goals: goalsMet(goals, s, result),
  };
}

/** Stages the named scene; returns what main.js needs to draw it. */
export function stageShot(name, seed = 1) {
  const view = { time: 1.15, best: 3420, bestGrade: 'A', runs: 12, medals: 17, hot: null, goals: pickGoals(4).map((g, i) => ({ text: g.text, done: i === 0 })) };
  if (name === 'chase') {
    const state = bestFrame(seed, 1045, 22, rateChase, { skill: 1, hide: 0 }, 56);
    return { screen: 'play', state, view };
  }
  if (name === 'stealth') {
    const state = bestFrame(seed, 695, 22, rateStealth, { skill: 1, hide: 1 });
    return { screen: 'play', state, view };
  }
  if (name === 'end') {
    const state = finishedRun(seed);
    const goals = pickGoals(5);
    view.tally = tallyOf(state, goals, 3420);
    view.time = 1;
    return { screen: 'over', state, view };
  }
  return { screen: 'title', state: null, view };
}

export function hazardCount() {
  return Object.keys(HAZARDS).length;
}
