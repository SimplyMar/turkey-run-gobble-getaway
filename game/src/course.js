// Lays the run out ahead of Pip: obstacles from the current stage's list, arcs of golden corn and
// the occasional power-up, all from the world's seeded generator so a seed is always the same farm.
import { ESCAPE_METRES, GROUND_Y, PX_PER_METRE, STAGES, VIEW } from './config.js';
import { HAZARDS, makeHazard } from './hazards.js';
import { POWER_KINDS, makePickup } from './powerups.js';

export function stageIndexAt(metres) {
  let index = 0;
  for (let i = 0; i < STAGES.length; i += 1) if (metres >= STAGES[i].start) index = i;
  return index;
}

export function createCourse() {
  return { nextX: 900, nextPowerX: 3600, lastKind: '', id: 1 };
}

/** Corn along a jump's arc over an obstacle, or a short trail along the ground before it. */
function layCorn(state, rng, hazard) {
  const rule = HAZARDS[hazard.kind];
  const course = state.course;
  if (rule.type === 'block' || rule.type === 'oven' || rule.type === 'pot') {
    if (!rng.chance(0.3)) return;
    const mid = hazard.x + rule.w / 2;
    for (let i = -1; i <= 1; i += 1) {
      const lift = 150 - i * i * 22;
      state.pickups.push(makePickup(course.id++, 'corn', mid + i * 38, GROUND_Y - lift));
    }
  } else if (rng.chance(0.22)) {
    const start = hazard.x - 200;
    for (let i = 0; i < 3; i += 1) state.pickups.push(makePickup(course.id++, 'corn', start + i * 42, GROUND_Y - 30));
  }
}

/** Adds obstacles until the course reaches a screen beyond the right edge. */
export function extendCourse(state, rng) {
  const course = state.course;
  const finish = ESCAPE_METRES * PX_PER_METRE;
  while (course.nextX < state.scroll + VIEW.width + 320) {
    if (course.nextX > finish - 500) {
      course.nextX = Infinity;
      break;
    }
    const metres = course.nextX / PX_PER_METRE;
    const stage = STAGES[stageIndexAt(metres)];
    let kind = rng.pick(stage.kinds);
    // Never two hiding places or two thrower counters in a row: the run should keep asking for moves.
    const quiet = (k) => k !== '' && (HAZARDS[k].type === 'cover' || k === 'marge' || k === 'mud');
    if (quiet(kind) && quiet(course.lastKind)) kind = stage.kinds[0];
    const lead = HAZARDS[kind].vx ? Math.abs(HAZARDS[kind].vx) * 1.1 : 0; // movers start further out
    const hazard = makeHazard(course.id++, kind, course.nextX + lead, rng);
    state.hazards.push(hazard);
    layCorn(state, rng, hazard);
    course.lastKind = kind;

    const gapPx = stage.speed * rng.range(stage.gapEvery[0], stage.gapEvery[1]);
    if (course.nextX > course.nextPowerX) {
      const kindOfPower = rng.pick(POWER_KINDS);
      state.pickups.push(makePickup(course.id++, kindOfPower, course.nextX + HAZARDS[kind].w + gapPx / 2, GROUND_Y - 118));
      course.nextPowerX = course.nextX + rng.range(3400, 5200);
    }
    course.nextX += HAZARDS[kind].w + lead + gapPx;
  }
}

/** Drops what has scrolled well off the left edge. */
export function pruneCourse(state) {
  const left = state.scroll - 400;
  state.hazards = state.hazards.filter((h) => h.x + h.w > left);
  state.pickups = state.pickups.filter((p) => !p.taken && p.x > left);
}
