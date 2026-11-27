// Hand-drawn (canvas path) cast: Pip the turkey and Farmer Hollis. Every drawing is placed by its
// feet, so the world code only ever thinks about where someone stands.
import { PALETTE } from '../config.js';

function ellipse(ctx, x, y, rx, ry, fill, rotation = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function outline(ctx, width = 2.5) {
  ctx.lineWidth = width;
  ctx.strokeStyle = PALETTE.ink;
  ctx.stroke();
}

const TAIL_BANDS = ['#7b3b1e', PALETTE.rust, PALETTE.pumpkin, PALETTE.gold, PALETTE.cream];

/**
 * Pip the turkey, facing right, feet at (x, y).
 * look: { anim, ducking, airborne, hurt, dash, scared, scale, peek }
 */
export function drawTurkey(ctx, x, y, look = {}) {
  const scale = look.scale ?? 1;
  const anim = look.anim ?? 0;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, look.ducking ? scale * 0.62 : scale);
  if (look.hurt) ctx.globalAlpha = Math.floor(anim * 2) % 2 === 0 ? 0.45 : 1;

  // Dash streaks behind.
  if (look.dash) {
    ctx.strokeStyle = 'rgba(255,244,220,0.8)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-50 - i * 10, -18 - i * 12);
      ctx.lineTo(-95 - i * 14, -18 - i * 12);
      ctx.stroke();
    }
  }

  // Legs: a quick scramble on the ground, tucked up in the air.
  const stride = look.airborne ? 0 : Math.sin(anim) * 11;
  ctx.strokeStyle = '#e39a2d';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    const swing = stride * side;
    ctx.beginPath();
    ctx.moveTo(-2 + side * 5, -18);
    ctx.lineTo(swing + side * 3, look.airborne ? -10 : -2);
    ctx.lineTo(swing + side * 3 + 9, look.airborne ? -8 : 0);
    ctx.stroke();
  }

  // The tail fan: banded feathers spread behind and above.
  const fanX = -20;
  const fanY = -40;
  const flutter = Math.sin(anim * 0.5) * 0.05;
  for (let i = 0; i < 9; i += 1) {
    const angle = -Math.PI * 0.98 + (i / 8) * Math.PI * 0.62 + flutter;
    ctx.save();
    ctx.translate(fanX, fanY);
    ctx.rotate(angle);
    for (let band = 0; band < TAIL_BANDS.length; band += 1) {
      const length = 46 - band * 7;
      ellipse(ctx, length / 2 + 4, 0, length / 2 + 2, 8 - band * 0.6, TAIL_BANDS[TAIL_BANDS.length - 1 - band]);
    }
    ctx.beginPath();
    ctx.ellipse(27, 0, 25, 8, 0, 0, Math.PI * 2);
    outline(ctx, 1.5);
    ctx.restore();
  }

  // Body and wing.
  ctx.beginPath();
  ctx.ellipse(-2, -34, 27, 22, -0.1, 0, Math.PI * 2);
  ctx.fillStyle = '#6e4127';
  ctx.fill();
  outline(ctx);
  ctx.beginPath();
  ctx.ellipse(-6, -32, 16, 11, 0.35 + (look.airborne ? -0.8 : 0), 0, Math.PI * 2);
  ctx.fillStyle = '#4f2d1a';
  ctx.fill();
  outline(ctx, 1.5);
  // Breast feather scallops.
  ctx.strokeStyle = '#8f5a36';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(12, -40 + i * 8, 6, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }

  // Neck and head.
  const headX = look.ducking ? 34 : 24;
  const headY = look.ducking ? -42 : -66;
  ctx.strokeStyle = '#c9a98f';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(14, -44);
  ctx.quadraticCurveTo(22, -52, headX, headY + 6);
  ctx.stroke();
  ellipse(ctx, headX, headY, 11, 10, '#cfe0ea');
  ctx.beginPath();
  ctx.ellipse(headX, headY, 11, 10, 0, 0, Math.PI * 2);
  outline(ctx, 2);
  // Beak.
  ctx.beginPath();
  ctx.moveTo(headX + 9, headY - 2);
  ctx.lineTo(headX + 21, headY + 1);
  ctx.lineTo(headX + 9, headY + 4);
  ctx.closePath();
  ctx.fillStyle = PALETTE.gold;
  ctx.fill();
  outline(ctx, 1.5);
  // Snood and wattle, bright red.
  ctx.fillStyle = '#d42a2a';
  ctx.beginPath();
  ctx.moveTo(headX + 8, headY - 4);
  ctx.quadraticCurveTo(headX + 18, headY + 2, headX + 13, headY + 13);
  ctx.quadraticCurveTo(headX + 9, headY + 6, headX + 6, headY - 2);
  ctx.fill();
  ellipse(ctx, headX + 3, headY + 12, 5, 7, '#c21f2a');
  // Eye: wide with worry when the farmer is close.
  const eyeSize = look.scared ? 5 : 4;
  ellipse(ctx, headX + 3, headY - 3, eyeSize, eyeSize, '#ffffff');
  ellipse(ctx, headX + 4, headY - 3, 2, 2.4, PALETTE.ink);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (look.scared) {
    ctx.moveTo(headX - 3, headY - 11);
    ctx.lineTo(headX + 8, headY - 9);
  } else {
    ctx.moveTo(headX - 2, headY - 9);
    ctx.lineTo(headX + 8, headY - 10);
  }
  ctx.stroke();
  // A sweat drop when things are tight.
  if (look.scared) ellipse(ctx, headX - 10, headY - 6, 2.5, 4, '#9fd4ff');
  ctx.restore();
}

/** Just the tail feathers poking out of a hiding spot, wiggling now and then. */
export function drawHiddenTail(ctx, x, y, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(time * 3) * 0.08);
  for (let i = 0; i < 5; i += 1) {
    ctx.save();
    ctx.rotate(-Math.PI / 2 + (i - 2) * 0.28);
    ellipse(ctx, 14, 0, 16, 5, i % 2 ? PALETTE.pumpkin : PALETTE.rust);
    ellipse(ctx, 26, 0, 5, 4, PALETTE.cream);
    ctx.restore();
  }
  ctx.restore();
}

function drawCarvingKnife(ctx, x, y, angle, size = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(size, size);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(-14, -3, 14, 6);
  ctx.beginPath();
  ctx.moveTo(0, -4);
  ctx.lineTo(30, -2);
  ctx.lineTo(36, 1);
  ctx.lineTo(0, 4);
  ctx.closePath();
  ctx.fillStyle = PALETTE.steel;
  ctx.fill();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = PALETTE.ink;
  ctx.stroke();
  ctx.restore();
}

const HOLD_ARM = -0.35;

/** Where the farmer's raised hand is in 'hold' mode, relative to his feet, before scaling. */
export const FARMER_HOLD_HAND = { x: 14 + 40 * Math.cos(HOLD_ARM), y: -108 + 40 * Math.sin(HOLD_ARM) };

/**
 * Farmer Hollis, feet at (x, y), facing right (or left with facing -1).
 * look: { anim, mode, facing, scale, lantern, time }
 */
export function drawFarmer(ctx, x, y, look = {}) {
  const scale = look.scale ?? 1;
  const anim = look.anim ?? 0;
  const mode = look.mode ?? 'chase';
  const running = mode !== 'search' && mode !== 'grab' && mode !== 'idle' && mode !== 'hold';
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * (look.facing ?? 1), scale);
  const lean = mode === 'lunge' ? 0.35 : running ? 0.12 : 0;
  ctx.rotate(lean);

  // Boots and legs.
  const stride = running ? Math.sin(anim) * 16 : Math.sin(anim * 0.5) * 5;
  for (const side of [-1, 1]) {
    const swing = stride * side;
    ctx.strokeStyle = '#2f4f7a';
    ctx.lineWidth = 13;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(side * 6, -58);
    ctx.lineTo(swing, -12);
    ctx.stroke();
    ellipse(ctx, swing + 5, -6, 11, 7, '#4a2c19');
  }

  // Overalls and plaid shirt.
  ctx.fillStyle = '#b8322c';
  ctx.beginPath();
  ctx.roundRect(-22, -118, 44, 52, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(40,10,10,0.45)';
  ctx.lineWidth = 2;
  for (let i = -18; i < 22; i += 9) {
    ctx.beginPath();
    ctx.moveTo(i, -118);
    ctx.lineTo(i, -66);
    ctx.stroke();
  }
  for (let j = -112; j < -66; j += 9) {
    ctx.beginPath();
    ctx.moveTo(-22, j);
    ctx.lineTo(22, j);
    ctx.stroke();
  }
  ctx.fillStyle = '#3d6496';
  ctx.beginPath();
  ctx.roundRect(-20, -92, 40, 40, 6);
  ctx.fill();
  ctx.fillRect(-16, -112, 7, 22);
  ctx.fillRect(9, -112, 7, 22);
  ellipse(ctx, -12, -90, 3, 3, PALETTE.gold);
  ellipse(ctx, 12, -90, 3, 3, PALETTE.gold);
  ctx.beginPath();
  ctx.roundRect(-22, -118, 44, 66, 10);
  outline(ctx, 2.5);

  // Arms: the knife hand goes up for a throw and forward for a grab.
  const knifeArm = mode === 'windup' ? -2.6 : mode === 'hold' ? HOLD_ARM : mode === 'lunge' || mode === 'grab' ? -0.2 : -0.9 + Math.sin(anim) * 0.4;
  const forkArm = mode === 'lunge' || mode === 'grab' ? -0.3 : 0.5 - Math.sin(anim) * 0.4;
  ctx.strokeStyle = '#b8322c';
  ctx.lineWidth = 11;
  ctx.save();
  ctx.translate(14, -108);
  ctx.rotate(knifeArm);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(36, 0);
  ctx.stroke();
  ellipse(ctx, 40, 0, 7, 7, '#e8b48a');
  if (mode === 'hold') {
    // Hand closed around a pair of turkey legs: drawn by the caller.
  } else if (mode !== 'search') drawCarvingKnife(ctx, 42, 0, 0, 1.2);
  else {
    // The lantern swings from his hand while he hunts.
    ctx.rotate(-knifeArm);
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(30, 8, 16, 22);
    ellipse(ctx, 38, 19, 6, 8, '#ffd36b');
  }
  ctx.restore();
  ctx.save();
  ctx.translate(-14, -108);
  ctx.rotate(Math.PI - forkArm);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(32, 0);
  ctx.stroke();
  ellipse(ctx, 36, 0, 7, 7, '#e8b48a');
  // Carving fork.
  ctx.strokeStyle = PALETTE.steel;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(36, 0);
  ctx.lineTo(64, 0);
  ctx.moveTo(56, -5);
  ctx.lineTo(68, -5);
  ctx.moveTo(56, 5);
  ctx.lineTo(68, 5);
  ctx.moveTo(56, -5);
  ctx.lineTo(56, 5);
  ctx.stroke();
  ctx.restore();

  // Head: ruddy face, bushy beard, straw hat.
  ellipse(ctx, 2, -134, 17, 18, '#e8b48a');
  ctx.beginPath();
  ctx.moveTo(-15, -132);
  ctx.quadraticCurveTo(2, -100, 19, -132);
  ctx.quadraticCurveTo(2, -122, -15, -132);
  ctx.fillStyle = '#8a5a3a';
  ctx.fill();
  ellipse(ctx, 12, -138, 2.6, 3, PALETTE.ink);
  ellipse(ctx, 18, -131, 4, 3, '#d98a6a');
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(6, -146);
  ctx.lineTo(17, mode === 'search' ? -147 : -143);
  ctx.stroke();
  // Hat.
  ellipse(ctx, 2, -150, 32, 7, '#e0b65a');
  ctx.beginPath();
  ctx.ellipse(2, -150, 32, 7, 0, 0, Math.PI * 2);
  outline(ctx, 2);
  ctx.beginPath();
  ctx.roundRect(-15, -172, 34, 22, 8);
  ctx.fillStyle = '#e8c56c';
  ctx.fill();
  outline(ctx, 2);
  ctx.fillStyle = PALETTE.cranberry;
  ctx.fillRect(-15, -157, 34, 6);
  ctx.restore();
}

/** The warm cone of the farmer's lantern sweeping the ground ahead of him. */
export function drawLanternCone(ctx, x, y, time) {
  const sweep = Math.sin(time * 2.2) * 0.35;
  ctx.save();
  ctx.translate(x + 38, y - 100);
  ctx.rotate(0.5 + sweep);
  const glow = ctx.createRadialGradient(0, 0, 10, 0, 0, 260);
  glow.addColorStop(0, 'rgba(255,214,110,0.55)');
  glow.addColorStop(1, 'rgba(255,214,110,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, 260, -0.32, 0.32);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export { drawCarvingKnife };
