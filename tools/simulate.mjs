// Balance check in Node: plays many seeded runs with the autopilot at a few skill levels and prints
// how far they get, how often they escape and what the farm crew did, so tuning stays fair.
//   node tools/simulate.mjs [runs]
import { STEP } from '../game/src/config.js';
import { createAutopilot } from '../game/src/autopilot.js';
import { createState, runResult, stepState } from '../game/src/world.js';
import { gradeRun } from '../game/src/goals.js';

const runs = Number(process.argv[2] ?? 30);
for (const skill of [1, 0.97, 0.9]) {
  const results = [];
  const totals = { hides: 0, shakeOffs: 0, hits: 0, knives: 0, near: 0, corn: 0, power: 0, dog: 0, ovens: 0 };
  const deaths = {};
  for (let seed = 1; seed <= runs; seed += 1) {
    const state = createState(seed * 7919);
    const pilot = createAutopilot({ skill, hide: 0.6, seed });
    let lastHit = '';
    for (let i = 0; i < 400 / STEP && !state.outcome; i += 1) {
      const before = state.stats.hits;
      stepState(state, pilot(state));
      if (state.stats.hits > before) {
        const t = state.fx.texts[state.fx.texts.length - 1];
        lastHit = t ? t.text.split('!')[0] : '?';
        deaths[lastHit] = (deaths[lastHit] ?? 0) + 1;
      }
    }
    const r = runResult(state);
    results.push({ ...r, grade: gradeRun(r).mark, time: state.time });
    const s = state.stats;
    totals.hides += s.hides; totals.shakeOffs += s.shakeOffs; totals.hits += s.hits; totals.knives += s.knivesDodged;
    totals.near += s.nearMisses; totals.corn += s.corn; totals.power += s.powerups; totals.dog += s.dogBaited; totals.ovens += s.ovensPassed;
  }
  const escaped = results.filter((r) => r.escaped).length;
  const mean = (k) => (results.reduce((a, r) => a + r[k], 0) / results.length).toFixed(0);
  console.log(`skill ${skill}: escaped ${escaped}/${runs}, mean ${mean('metres')} m, score ${mean('score')}, run ${mean('time')} s`);
  console.log('  per run:', Object.fromEntries(Object.entries(totals).map(([k, v]) => [k, (v / runs).toFixed(1)])));
  console.log('  hits by:', deaths);
  console.log('  grades:', results.map((r) => r.grade).join(''), ' metres:', results.map((r) => r.metres).join(' '));
}
