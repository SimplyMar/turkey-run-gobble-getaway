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
  const hx = hollisScreenX(s);
  // Require Hollis whole in frame, a carving knife flying between Hollis & Pip, and a roaring oven ahead.
  if (hx <= 62 + (s.cam.zoom - 1) * 260 || hx >= s.pip.x - 80) return -1;
  const flying = s.knives.filter((k) => k.x > hx + 58 && k.x < s.pip.x - 38);
  if (!flying.length) return -1;
  const fullyIn = (h) => h.x - s.scroll + HAZARDS[h.kind].w < 870;
  const roaringOven = s.hazards.find((h) => h.kind === 'oven' && heatState(h, s.time) === 'burn' && h.x - s.scroll > s.pip.x + 30 && fullyIn(h));
  if (!roaringOven) return -1;
  let score = 30;
  if (flying.some((k) => !k.high)) score += 2;
  if (s.cam.zoom > 1.12) score += 2;
  if (s.hazards.some((h) => h.kind === 'marge' && Math.abs(h.x - s.scroll + 60 - hx) < 160)) score -= 8;
  if (onScreen(s, (h) => (h.kind === 'marge' || h.kind === 'pot' || h.kind === 'pantry') && h.x - s.scroll > s.pip.x + 170)) score += 6;
  if (!s.pip.onGround && s.pip.y < 418) score += 12;
  else if (s.pip.ducking) score -= 4;
  if (s.hollis.shout.t > 0) score += 7;
  if (s.pickups.some((p) => !p.taken && p.x - s.scroll > s.pip.x + 30 && p.x - s.scroll < 880)) score += 5;
  if (s.stats.corn >= 2) score += 4;
  if (s.streak >= 2 && s.streakT > 0) score += 5;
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

/** A whole run from the farmyard gate, played until it ends: prefers a clean Grade S escape showing hiding too. */
function finishedRun(seed) {
  let bestComplete = null;
  let bestClean = null;
  let bestEscaped = null;
  let fallback = null;
  for (let attempt = 0; attempt < 48; attempt += 1) {
    const state = createState(seed * 4243 + attempt * 17);
    const pilot = createAutopilot({ skill: 1, hide: 0.75, seed: seed + attempt });
    for (let i = 0; i < 420 / STEP && !state.outcome; i += 1) stepState(state, pilot(state));
    if (!state.outcome) continue;
    for (let i = 0; i < 70; i += 1) stepState(state, {});
    if (state.outcome === 'escaped') {
      if (state.stats.hits === 0) {
        if (state.stats.hides >= 1 && state.stats.shakeOffs >= 1 && state.stats.dogBaited >= 1) {
          if (!bestComplete || totalScore(state) > totalScore(bestComplete)) bestComplete = state;
        }
        if (!bestClean || state.stats.hides > bestClean.stats.hides) bestClean = state;
      }
      if (!bestEscaped || state.stats.hits < bestEscaped.stats.hits) bestEscaped = state;
    }
    if (!fallback || state.metres > fallback.metres) fallback = state;
  }
  return bestComplete ?? bestClean ?? bestEscaped ?? fallback;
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
  const view = { time: 1.15, best: 3420, bestGrade: 'S', runs: 12, medals: 17, hot: null, goals: pickGoals(4).map((g, i) => ({ text: g.text, done: i === 0 })) };
  if (name === 'chase') {
    const state = bestFrame(seed, 1045, 24, rateChase, { skill: 1, hide: 0 }, 84);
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
