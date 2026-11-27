// Plays many seeded runs with the autopilot at several skill levels and prints how far they got,
// how they ended and how often the farmer threw, to tune difficulty without a browser:
//   node tools/simulate.mjs [runs]
import { STEP } from '../game/src/config.js';
import { createRandom } from '../game/src/random.js';
import { createWorld, EV_OVER, EV_HURT, EV_TRIP, EV_THROW, EV_SPOTTED } from '../game/src/world.js';
import { createAutopilot } from '../game/src/autopilot.js';

const runs = Number(process.argv[2] ?? 30);
for (const skill of [1, 0.8, 0.5]) {
  const outcomes = {};
  let metres = 0;
  let hurts = 0;
  let trips = 0;
  let throws = 0;
  let spotted = 0;
  let seconds = 0;
  for (let seed = 1; seed <= runs; seed += 1) {
    const world = createWorld(createRandom(seed));
    const pilot = createAutopilot(skill, createRandom(seed * 7));
    let t = 0;
    for (; t < 600; t += STEP) {
      const events = world.step(STEP, pilot(world.state));
      if (events & EV_HURT) hurts += 1;
      if (events & EV_TRIP) trips += 1;
      if (events & EV_THROW) throws += 1;
      if (events & EV_SPOTTED) spotted += 1;
      if (events & EV_OVER) break;
    }
    seconds += t;
    outcomes[world.state.outcome || 'timeout'] = (outcomes[world.state.outcome || 'timeout'] ?? 0) + 1;
    metres += world.state.metres;
  }
  console.log(`skill ${skill}: ${JSON.stringify(outcomes)} avg ${(metres / runs).toFixed(0)} m, ${(seconds / runs).toFixed(1)} s, hurts ${(hurts / runs).toFixed(1)}, trips ${(trips / runs).toFixed(1)}, throws ${(throws / runs).toFixed(1)}, spotted ${spotted}`);
}
