// Autopilot bot reading live state for balance testing and seeded screenshot scenes.
import { HOLLIS, PIP } from './config.js';
import { HAZARDS, heatState } from './hazards.js';
import { seededRandom } from './random.js';

export function createAutopilot({ skill = 1, hide = 0.5, seed = 7 } = {}) {
  const rng = seededRandom(seed);
  let wantsHide = rng.chance(hide);
  let lastCover = -1;
  return (state) => {
    const c = { left: false, right: false, duck: false, jump: false, jumpHeld: true, dash: false, bait: false };
    const pip = state.pip; const hollis = state.hollis; const worldX = state.scroll + pip.x;
    const sloppy = skill < 1 && rng.next() > skill;
    if (pip.hidden) {
      c.duck = hollis.mode === 'search' || state.biscuit.mode === 'sniff';
      if (hollis.mode === 'search' && state.detect > 0.55 && state.bait > 0) c.bait = true;
      return c;
    }
    if (pip.x < PIP.homeX - 6) c.right = true;
    if (pip.x > PIP.homeX + 40) c.left = true;
    let timed = false; let ovenSafe = false; let flapOver = false;
    for (const h of state.hazards) {
      const rule = HAZARDS[h.kind]; const d = h.x - (worldX + 22);
      if (h.x + h.w < worldX - 26 || d > 320) continue;
      if (rule.type === 'cover') {
        if (wantsHide && h.id !== lastCover && hollis.mode === 'chase' && hollis.gap > HOLLIS.noHideGap + 1 && worldX > h.x + 24 && h.x + h.w - worldX > 30) {
          c.duck = true; lastCover = h.id; wantsHide = rng.chance(hide); return c;
        }
        continue;
      }
      if (rule.type === 'thrower') continue;
      const heated = rule.type === 'oven' || rule.type === 'pot';
      if (heated && d > -rule.w - 40 && d < 280 && !timed) {
        timed = true;
        const safeAt = (v) => {
          const from = Math.max(0, d - 40) / v; const to = (d + rule.w + 60) / v;
          for (let t = from; t <= to; t += 0.04) if (heatState(h, state.time + t) === 'burn') return false;
          return true;
        };
        const v = Math.max(60, state.speed);
        c.left = false; c.right = false;
        if (safeAt(v)) ovenSafe = true;
        else if (pip.x < PIP.maxX - 20 && safeAt(v + PIP.shiftSpeed)) { c.right = true; ovenSafe = true; }
        else if (pip.x > PIP.minX + 10 && safeAt(v - PIP.shiftSpeed)) c.left = true;
        else if (pip.onGround && d < 215 && d > 150 && !sloppy) { c.jump = true; flapOver = true; }
      }
      const lead = state.speed * 0.17;
      if (heated && !pip.onGround && pip.flapsLeft > 0 && pip.vy > -60 && d < 140 && d > -rule.w) {
        let burnsSoon = false;
        for (let t = 0; t < 0.6; t += 0.05) if (heatState(h, state.time + t) === 'burn') burnsSoon = true;
        if (burnsSoon) c.jump = true;
      }
      if ((rule.type === 'block' || rule.type === 'slow' || (heated && (ovenSafe || flapOver || d < 50))) && d < lead && d > -12 && pip.onGround && !sloppy) c.jump = true;
      if ((rule.type === 'duck' || rule.type === 'air') && d < 76 && h.x + h.w > worldX - 30 && !sloppy) c.duck = true;
    }
    for (const k of state.knives) {
      const dx = pip.x - k.x; if (dx < -46 || dx > 240) continue;
      if (k.high) c.duck = true; else if (dx < 120 && pip.onGround && !sloppy) c.jump = true;
    }
    for (const p of state.pins) if (Math.abs(p.x - pip.x) < 160) c.duck = true;
    const dog = state.biscuit;
    if (dog.mode === 'run' && dog.x < pip.x - 30 && dog.x > pip.x - 120 && pip.onGround && !sloppy) { c.jump = true; c.duck = false; }
    if (dog.mode === 'run' && state.bait > 1 && dog.x > pip.x - 300 && dog.x < pip.x - 200 && rng.chance(0.03)) c.bait = true;
    if (hollis.gap < 4.5 && pip.stamina > 0.5) c.dash = true;
    if (c.jump) c.duck = false;
    return c;
  };
}
