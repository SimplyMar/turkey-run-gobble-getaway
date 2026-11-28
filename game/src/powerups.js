// Golden corn and the four farmyard power-ups Pip can snatch mid-run.
import { BAIT, PIP, SCORE } from './config.js';

export const POWERUPS = {
  shield: { name: 'Feather Shield', short: 'SHIELD', color: '#7cc6e8', note: 'Blocks the next hit' },
  spice: { name: 'Pumpkin Spice', short: 'SPICE', color: '#ec7a2c', note: 'Burst of speed', time: 4.5 },
  smoke: { name: 'Cranberry Smoke', short: 'SMOKE', color: '#c2305a', note: 'Hollis loses your trail' },
  wishbone: { name: 'Golden Wishbone', short: '+1 LIFE', color: '#f4d35e', note: 'An extra feather' },
};

export const POWER_KINDS = Object.keys(POWERUPS);

export function makePickup(id, kind, x, y) {
  return { id, kind, x, y, taken: false, bob: (id * 0.37) % 1 };
}

/**
 * Applies a pickup to the state. Returns the floating text to show.
 * Corn is score and bait ammo; the power-ups change Pip or the chase.
 */
export function applyPickup(state, pickup) {
  const pip = state.pip;
  if (pickup.kind === 'corn') {
    state.stats.corn += 1;
    state.points += SCORE.corn;
    if (state.stats.corn % 3 === 0 && state.bait < BAIT.max) {
      state.bait += 1;
      return '+1 CORN BAIT';
    }
    return `+${SCORE.corn}`;
  }
  state.stats.powerups += 1;
  state.points += SCORE.power;
  if (pickup.kind === 'shield') pip.shield = true;
  if (pickup.kind === 'spice') pip.spice = POWERUPS.spice.time;
  if (pickup.kind === 'wishbone') pip.lives = Math.min(PIP.maxLives, pip.lives + 1);
  if (pickup.kind === 'smoke') {
    const hollis = state.hollis;
    hollis.gap = Math.max(hollis.gap, 17);
    if (hollis.mode !== 'lost') {
      hollis.mode = 'lost';
      hollis.timer = 2.4;
    }
  }
  return POWERUPS[pickup.kind].name.toUpperCase() + '!';
}
