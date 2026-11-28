// Three farm challenges per run and the end-of-run grade, so every run has a reason to go again.
import { GRADES } from './config.js';

export const GOAL_POOL = [
  { id: 'hide2', text: 'Hide from Hollis twice', test: (s) => s.hides >= 2 },
  { id: 'shake1', text: 'Shake Hollis off your trail', test: (s) => s.shakeOffs >= 1 },
  { id: 'dog1', text: 'Bait Biscuit with corn', test: (s) => s.dogBaited >= 1 },
  { id: 'knife4', text: 'Dodge 4 carving knives', test: (s) => s.knivesDodged >= 4 },
  { id: 'corn15', text: 'Gobble 15 golden corn', test: (s) => s.corn >= 15 },
  { id: 'oven3', text: 'Leap 3 roaring ovens', test: (s) => s.ovensPassed >= 3 },
  { id: 'power2', text: 'Grab 2 power-ups', test: (s) => s.powerups >= 2 },
  { id: 'close5', text: 'Pull off 5 close shaves', test: (s) => s.nearMisses >= 5 },
  { id: 'kitchen', text: 'Reach the kitchen', test: (s, r) => r.metres >= 1350 },
  { id: 'clean', text: 'Escape without a scratch', test: (s, r) => r.escaped && s.hits === 0 },
];

/** The run's three challenges, rotating with the run count so they change from run to run. */
export function pickGoals(runNumber) {
  const picks = [];
  for (let i = 0; i < 3; i += 1) picks.push(GOAL_POOL[(runNumber * 3 + i * 4) % GOAL_POOL.length]);
  return picks;
}

export function goalsMet(goals, stats, result) {
  return goals.map((goal) => ({ text: goal.text, done: goal.test(stats, result) }));
}

/** The grade mark and title for a finished run. */
export function gradeRun(result) {
  return GRADES.find((grade) => grade.test(result));
}
