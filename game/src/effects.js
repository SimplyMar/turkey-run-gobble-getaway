// Little bursts of feedback: loose feathers when the turkey is hit or flaps, corn sparkles,
// and the words that pop up over its head ("Close shave!", "SPOTTED!").

export function createEffects() {
  return { bits: [], texts: [], seed: 7 };
}

function wobble(effects) {
  effects.seed = (effects.seed * 16807) % 2147483647;
  return effects.seed / 2147483647;
}

export function burst(effects, x, y, count, kind) {
  for (let i = 0; i < count; i += 1) {
    const angle = wobble(effects) * Math.PI * 2;
    const speed = 60 + wobble(effects) * 200;
    effects.bits.push({
      kind,
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 120,
      life: 0.9 + wobble(effects) * 0.6,
      age: 0,
      spin: wobble(effects) * 6,
      hue: Math.floor(wobble(effects) * 3),
    });
  }
}

export function popText(effects, x, y, text, colour) {
  effects.texts.push({ x, y, text, colour, age: 0, life: 1.1 });
}

export function stepEffects(effects, dt) {
  for (const bit of effects.bits) {
    bit.age += dt;
    bit.vy += 260 * dt;
    bit.vx *= 1 - dt * 1.5;
    bit.x += bit.vx * dt;
    bit.y += bit.vy * dt;
    bit.spin += dt * 4;
  }
  for (const text of effects.texts) {
    text.age += dt;
    text.y -= 40 * dt;
  }
  effects.bits = effects.bits.filter((bit) => bit.age < bit.life);
  effects.texts = effects.texts.filter((text) => text.age < text.life);
}
