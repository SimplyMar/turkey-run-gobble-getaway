// The turkey: running pace, jumping and one mid-air flap, ducking, the gobble dash, hiding,
// stumbling after a trip, and the feathers (lives) it has left.
import { GROUND_Y, TURKEY } from './config.js';

export function createTurkey() {
  return {
    x: TURKEY.homeX,
    y: GROUND_Y, // feet
    vy: 0,
    onGround: true,
    flapped: false,
    ducking: false,
    dash: 0,
    stamina: 1,
    stumble: 0,
    invuln: 0,
    hidden: false,
    hideSpot: null,
    lives: TURKEY.lives,
    runAnim: 0,
  };
}

/** The turkey's hit box in screen pixels, a little inside its drawing so close calls feel fair. */
export function turkeyBox(turkey) {
  const height = turkey.ducking && turkey.onGround ? TURKEY.duckHeight : TURKEY.height;
  const width = turkey.ducking && turkey.onGround ? TURKEY.width + 14 : TURKEY.width;
  return { left: turkey.x - width / 2 + 6, top: turkey.y - height + 4, right: turkey.x + width / 2 - 6, bottom: turkey.y };
}

/** Returns 'jump', 'flap' or '' for what a jump press did. */
export function tryJump(turkey) {
  if (turkey.hidden) return '';
  if (turkey.onGround) {
    turkey.vy = -TURKEY.jumpSpeed;
    turkey.onGround = false;
    turkey.flapped = false;
    return 'jump';
  }
  if (!turkey.flapped) {
    turkey.vy = -TURKEY.flapSpeed;
    turkey.flapped = true;
    return 'flap';
  }
  return '';
}

export function tryDash(turkey) {
  if (turkey.hidden || turkey.dash > 0 || turkey.stamina < TURKEY.dashCost) return false;
  turkey.stamina -= TURKEY.dashCost;
  turkey.dash = TURKEY.dashTime;
  turkey.stumble = 0;
  return true;
}

/** Share of the stage's run speed the turkey makes this step. */
export function paceShare(turkey, lean, inMud) {
  if (turkey.hidden) return 0;
  let share = 1 + 0.16 * lean;
  if (turkey.dash > 0) share += TURKEY.dashBoost;
  if (turkey.stumble > 0) share *= TURKEY.stumbleSlow;
  if (inMud && turkey.onGround) share *= 0.62;
  return share;
}

export function stepTurkey(turkey, dt, lean, wantsDuck) {
  turkey.dash = Math.max(0, turkey.dash - dt);
  turkey.stumble = Math.max(0, turkey.stumble - dt);
  turkey.invuln = Math.max(0, turkey.invuln - dt);
  turkey.stamina = Math.min(1, turkey.stamina + TURKEY.staminaRegen * dt);
  if (turkey.hidden) return;
  turkey.ducking = wantsDuck;
  // Fast-fall: ducking in the air pulls the turkey down sooner.
  const gravity = wantsDuck && !turkey.onGround ? TURKEY.gravity * 1.9 : TURKEY.gravity;
  if (!turkey.onGround) {
    turkey.vy += gravity * dt;
    turkey.y += turkey.vy * dt;
    if (turkey.y >= GROUND_Y) {
      turkey.y = GROUND_Y;
      turkey.vy = 0;
      turkey.onGround = true;
    }
  }
  const targetX = TURKEY.homeX + lean * 150;
  const dx = targetX - turkey.x;
  const move = Math.sign(dx) * Math.min(Math.abs(dx), TURKEY.shiftSpeed * dt);
  turkey.x = Math.min(TURKEY.maxX, Math.max(TURKEY.minX, turkey.x + move));
  turkey.runAnim += dt * (turkey.stumble > 0 ? 6 : 14) * (turkey.dash > 0 ? 1.6 : 1);
}

export function hurtTurkey(turkey, loseLife) {
  if (turkey.invuln > 0 || turkey.dash > 0) return false;
  if (loseLife) turkey.lives -= 1;
  turkey.stumble = 0.7;
  turkey.invuln = loseLife ? 1.4 : 0.8;
  return true;
}
