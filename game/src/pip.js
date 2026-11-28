// Pip the turkey: running, jumping with a wing-flap, ducking, the gobble dash and the hit stumble.
import { GROUND_Y, PIP } from './config.js';

export const EV = {
  JUMP: 1, FLAP: 2, HIT: 4, CORN: 8, POWER: 16, SPOTTED: 32, SHAKE: 64, KNIFE: 128,
  STAGE: 256, OVER: 512, BAIT: 1024, HIDE: 2048, BARK: 4096, NEAR: 8192, DASH: 16384, BLOCK: 32768,
};

export function createPip() {
  return {
    x: PIP.homeX,
    y: GROUND_Y,
    vy: 0,
    onGround: true,
    ducking: false,
    hidden: false,
    coverId: -1,
    flapsLeft: PIP.flaps,
    dashT: 0,
    stamina: 1,
    lives: PIP.lives,
    stumble: 0,
    invuln: 0,
    shield: false,
    spice: 0,
    mud: false,
    coyote: 0,
    buffer: 0,
    stride: 0,
    flapT: 0,
    squash: 0,
  };
}

/** Pip's height now: shorter while ducking or hiding. */
export function pipHeight(pip) {
  return pip.ducking || pip.hidden ? PIP.duckHeight : PIP.height;
}

/** Pip's hit box in screen pixels ({x, y, w, h}, y the top edge), a little forgiving at the edges. */
export function pipBox(pip) {
  const h = pipHeight(pip);
  const w = PIP.width - 10;
  return { x: pip.x - w / 2, y: pip.y - h + 4, w, h: h - 6 };
}

/** The share of the stage's run speed Pip makes right now. */
export function pipPace(pip) {
  let pace = 1;
  if (pip.stumble > 0) pace *= PIP.stumbleSlow;
  if (pip.dashT > 0) pace *= 1 + PIP.dashBoost;
  if (pip.spice > 0) pace *= 1.35;
  if (pip.mud && pip.onGround) pace *= PIP.mudSlow;
  return pace;
}

/** One step of Pip's own movement from the controls. Returns event bits. */
export function stepPip(pip, controls, dt) {
  let events = 0;
  pip.invuln = Math.max(0, pip.invuln - dt);
  pip.stumble = Math.max(0, pip.stumble - dt);
  pip.spice = Math.max(0, pip.spice - dt);
  pip.dashT = Math.max(0, pip.dashT - dt);
  pip.flapT = Math.max(0, pip.flapT - dt);
  pip.squash = Math.max(0, pip.squash - dt * 4);
  if (pip.dashT === 0) pip.stamina = Math.min(1, pip.stamina + PIP.staminaRegen * dt);

  if (pip.hidden) return events;

  // Sliding along the screen: right to press ahead, left to drop back.
  const dir = (controls.right ? 1 : 0) - (controls.left ? 1 : 0);
  pip.x = Math.min(PIP.maxX, Math.max(PIP.minX, pip.x + dir * PIP.shiftSpeed * dt));

  pip.ducking = controls.duck && pip.onGround;
  if (controls.jump) pip.buffer = PIP.jumpBuffer;
  else pip.buffer = Math.max(0, pip.buffer - dt);
  pip.coyote = pip.onGround ? PIP.coyote : Math.max(0, pip.coyote - dt);

  if (pip.buffer > 0) {
    if (pip.onGround || pip.coyote > 0) {
      pip.vy = -PIP.jumpSpeed;
      pip.onGround = false;
      pip.coyote = 0;
      pip.buffer = 0;
      pip.flapsLeft = PIP.flaps;
      events |= EV.JUMP;
    } else if (controls.jump && pip.flapsLeft > 0) {
      pip.vy = -PIP.flapSpeed;
      pip.flapsLeft -= 1;
      pip.flapT = 0.3;
      pip.buffer = 0;
      events |= EV.FLAP;
    }
  }

  if (controls.dash && pip.dashT === 0 && pip.stamina >= PIP.dashCost) {
    pip.stamina -= PIP.dashCost;
    pip.dashT = PIP.dashTime;
    events |= EV.DASH;
  }

  if (!pip.onGround) {
    // Letting go of jump early cuts the hop short, so small hops are possible.
    const g = pip.vy < 0 && !controls.jumpHeld ? PIP.gravity * 1.8 : PIP.gravity;
    pip.vy += g * dt;
    pip.y += pip.vy * dt;
    if (pip.y >= GROUND_Y) {
      pip.y = GROUND_Y;
      pip.vy = 0;
      pip.onGround = true;
      pip.squash = 1;
    }
  }
  pip.stride += dt * (pip.onGround ? 14 * pipPace(pip) : 4);
  return events;
}

/**
 * Takes a knock unless invulnerable; a feather shield soaks it. A severe knock (knife, flame, steam,
 * rolling pin, the farmer's grab) costs a feather; anything else only trips Pip, which lets Hollis
 * gain ground. Returns 'shield', 'hit', 'trip' or null.
 */
export function hurtPip(pip, severe = true) {
  if (pip.invuln > 0) return null;
  if (pip.shield) {
    pip.shield = false;
    pip.invuln = 0.8;
    return 'shield';
  }
  if (!severe) {
    pip.stumble = PIP.stumbleTime;
    pip.invuln = 0.9;
    pip.dashT = 0;
    return 'trip';
  }
  pip.lives -= 1;
  pip.stumble = PIP.stumbleTime;
  pip.invuln = PIP.invulnTime;
  pip.dashT = 0;
  return 'hit';
}
