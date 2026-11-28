// Feedback that is not a rule: loose feathers, dust, sparks, steam puffs, floating score text,
// big callouts ("SPOTTED!") and screen shake. It has its own generator so it never moves the course.
import { seededRandom } from './random.js';

const COLORS = {
  feather: ['#7a4524', '#b0612f', '#e8a24a', '#f4d79a'],
  dust: ['#c89a62', '#ad8352', '#e1c08c'],
  corn: ['#f9d55a', '#f4b63b', '#fff0a8'],
  spark: ['#fff3c4', '#ffb347', '#ff6b2c'],
  smoke: ['#c2305a', '#e06a8a', '#7d1d3a'],
  shield: ['#bfe6f6', '#7cc6e8', '#ffffff'],
};

export function createFx(seed) {
  return { bits: [], texts: [], callout: null, shake: 0, flash: 0, rng: seededRandom(seed ^ 0x5eed) };
}

/** Throws out `count` particles of a kind from (x, y) in screen pixels. */
export function burst(fx, kind, x, y, count = 10) {
  const palette = COLORS[kind] ?? COLORS.dust;
  for (let i = 0; i < count; i += 1) {
    const angle = fx.rng.range(-Math.PI, 0);
    const speed = fx.rng.range(60, kind === 'spark' ? 320 : 200);
    fx.bits.push({
      kind,
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      spin: fx.rng.range(-8, 8),
      a: fx.rng.range(0, 6.28),
      life: fx.rng.range(0.5, 1.1),
      color: fx.rng.pick(palette),
      size: fx.rng.range(3, kind === 'feather' ? 9 : 6),
    });
  }
}

export function floatText(fx, x, y, text, color = '#fff3d6') {
  fx.texts.push({ x, y, text, color, life: 1.1 });
}

/** A big centre-screen word with a smaller line under it. */
export function callout(fx, word, sub, color) {
  fx.callout = { word, sub, color, t: 1.6 };
}

export function stepFx(fx, dt, scrollDelta) {
  for (const b of fx.bits) {
    b.life -= dt;
    b.x += (b.vx - scrollDelta / dt * 0.6) * dt;
    b.y += b.vy * dt;
    b.vy += (b.kind === 'feather' ? 160 : 520) * dt;
    if (b.kind === 'feather') b.vx *= 0.97;
    b.a += b.spin * dt;
  }
  fx.bits = fx.bits.filter((b) => b.life > 0);
  for (const t of fx.texts) {
    t.life -= dt;
    t.y -= 46 * dt;
  }
  fx.texts = fx.texts.filter((t) => t.life > 0);
  if (fx.callout) {
    fx.callout.t -= dt;
    if (fx.callout.t <= 0) fx.callout = null;
  }
  fx.shake = Math.max(0, fx.shake - dt * 2.5);
  fx.flash = Math.max(0, fx.flash - dt * 3);
}
