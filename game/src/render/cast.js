// The cast, drawn in code with the shared ink outline: Pip the turkey, Farmer Hollis, Biscuit the
// beagle and Aunt Marge. Every figure is drawn from its feet at (x, y), facing right, at scale s.
import { PALETTE } from '../config.js';
import { circle, ellipse, glow, ink, roundRect } from './draw.js';

const FEATHER_BANDS = ['#4a2414', '#8c3f1f', '#d9752d', '#f2b84a', '#fff0cf'];

function feather(ctx, px, py, angle, len, width) {
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(angle);
  for (let i = 0; i < FEATHER_BANDS.length; i += 1) {
    const l = len * (1 - i * 0.16);
    ctx.fillStyle = FEATHER_BANDS[FEATHER_BANDS.length - 1 - i];
    if (i === 0) {
      ctx.beginPath();
      ctx.ellipse(len * 0.5, 0, len * 0.52, width, 0, 0, Math.PI * 2);
      ctx.fill();
      ink(ctx, 2);
    } else {
      ctx.beginPath();
      ctx.ellipse(l * 0.5, 0, l * 0.5, width * (1 - i * 0.12), 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/** Pip's fanned tail: nine banded feathers in an arc behind the body. */
function tailFan(ctx, x, y, s, spread, lift) {
  const n = 9;
  for (let i = 0; i < n; i += 1) {
    const t = i / (n - 1);
    const angle = -Math.PI * (0.5 + spread * 0.5) + t * Math.PI * spread - lift;
    feather(ctx, x, y, angle - Math.PI * 0.5 + Math.PI * 0.5, 40 * s, 8.5 * s);
  }
}

/**
 * Pip the turkey. Options: stride (run phase), ducking, air, flap (0..1 wing beat), scared, blink,
 * shield (a blue feather bubble), spice (an orange speed glow).
 */
export function drawPip(ctx, x, y, { s = 1, stride = 0, ducking = false, air = false, flap = 0, scared = false, shield = false, spice = false, dash = false } = {}) {
  ctx.save();
  if (spice || dash) glow(ctx, x - 10 * s, y - 30 * s, 60 * s, spice ? '#ff9a3c' : '#fff0b0', 0.55);
  const low = ducking ? 1 : 0;
  const bodyY = y - (28 - low * 10) * s;
  // Legs first, behind the body.
  ctx.strokeStyle = '#e8902e';
  ctx.lineWidth = 4 * s;
  ctx.lineCap = 'round';
  const legs = air ? [[-0.6, 0.5], [0.4, 0.5]] : [[Math.sin(stride) * 0.9, 1], [Math.sin(stride + Math.PI) * 0.9, 1]];
  for (const [swing, reach] of legs) {
    const hipX = x - 2 * s;
    const hipY = bodyY + 12 * s;
    const footX = hipX + swing * 12 * s;
    const footY = air ? hipY + 12 * s : y - Math.max(0, -Math.cos(stride) * 2) * s;
    ctx.beginPath();
    ctx.moveTo(hipX, hipY);
    ctx.lineTo(footX, footY * reach + hipY * (1 - reach));
    ctx.lineTo(footX + 8 * s, footY * reach + hipY * (1 - reach));
    ctx.stroke();
  }
  tailFan(ctx, x - 16 * s, bodyY - 4 * s, s * (ducking ? 0.8 : 1), ducking ? 0.75 : 0.95, ducking ? 0.5 : 0.1);
  // Body and wing.
  ctx.beginPath();
  ctx.ellipse(x, bodyY, 23 * s, (ducking ? 15 : 20) * s, -0.1, 0, Math.PI * 2);
  ctx.fillStyle = '#6e3a1e';
  ctx.fill();
  ink(ctx, 2.5 * s);
  ctx.fillStyle = '#8c4a24';
  ctx.beginPath();
  ctx.ellipse(x + 8 * s, bodyY + 4 * s, 12 * s, 9 * s, 0.2, 0, Math.PI * 2);
  ctx.fill();
  const wingLift = air ? Math.sin(flap * Math.PI * 2) * 0.7 - 0.4 : 0;
  ctx.save();
  ctx.translate(x - 4 * s, bodyY - 4 * s);
  ctx.rotate(wingLift);
  ctx.beginPath();
  ctx.ellipse(0, 4 * s, 15 * s, 10 * s, 0.25, 0, Math.PI * 2);
  ctx.fillStyle = '#4e2614';
  ctx.fill();
  ink(ctx, 2 * s);
  ctx.strokeStyle = '#c8783a';
  ctx.lineWidth = 1.5 * s;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(-6 * s + i * 6 * s, 8 * s, 4 * s, 0, Math.PI);
    ctx.stroke();
  }
  ctx.restore();
  // Neck and head.
  const headX = x + (ducking ? 26 : 18) * s;
  const headY = ducking ? bodyY - 6 * s : bodyY - 24 * s;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 9 * s;
  ctx.beginPath();
  ctx.moveTo(x + 12 * s, bodyY - 6 * s);
  ctx.quadraticCurveTo(x + 22 * s, bodyY - 12 * s, headX, headY);
  ctx.stroke();
  ctx.strokeStyle = '#b9cbd8';
  ctx.lineWidth = 6 * s;
  ctx.stroke();
  circle(ctx, headX, headY, 10 * s, '#d4e1ea');
  ctx.beginPath();
  ctx.arc(headX, headY, 10 * s, 0, Math.PI * 2);
  ink(ctx, 2.2 * s);
  // Beak, snood and wattle.
  ctx.fillStyle = '#f2a03a';
  ctx.beginPath();
  ctx.moveTo(headX + 8 * s, headY - 2 * s);
  ctx.lineTo(headX + 18 * s, headY + 1 * s);
  ctx.lineTo(headX + 8 * s, headY + 4 * s);
  ctx.closePath();
  ctx.fill();
  ink(ctx, 1.6 * s);
  ctx.fillStyle = '#d3252f';
  ctx.beginPath();
  ctx.ellipse(headX + 11 * s, headY + 6 * s, 3 * s, 7 * s, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(headX + 4 * s, headY + 10 * s, 4 * s, 6 * s, 0.2, 0, Math.PI * 2);
  ctx.fill();
  // Eye: wide when scared.
  circle(ctx, headX + 3 * s, headY - 3 * s, (scared ? 4.6 : 3.8) * s, '#ffffff');
  circle(ctx, headX + 4 * s, headY - 3 * s, (scared ? 1.6 : 2.2) * s, PALETTE.ink);
  if (scared) {
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.6 * s;
    ctx.beginPath();
    ctx.moveTo(headX - 2 * s, headY - 10 * s);
    ctx.lineTo(headX + 7 * s, headY - 8 * s);
    ctx.stroke();
  }
  if (shield) {
    ctx.beginPath();
    ctx.arc(x, y - 32 * s, 46 * s, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(140, 210, 240, 0.18)';
    ctx.fill();
    ctx.lineWidth = 2.5 * s;
    ctx.strokeStyle = 'rgba(190, 235, 250, 0.9)';
    ctx.stroke();
  }
  ctx.restore();
}

/** Only Pip's tail tips and two wide eyes peek out of cover while hiding. */
export function drawPipPeek(ctx, x, y, time, worried) {
  for (let i = 0; i < 5; i += 1) {
    const a = -Math.PI * 0.5 + (i - 2) * 0.32 + Math.sin(time * 2 + i) * 0.03;
    feather(ctx, x - 8, y, a, 22, 6);
  }
  circle(ctx, x + 14, y + 6, 5, '#ffffff');
  circle(ctx, x + 24, y + 6, 5, '#ffffff');
  circle(ctx, x + 15 + (worried ? -1 : 1), y + 7, 2.2, PALETTE.ink);
  circle(ctx, x + 25 + (worried ? -1 : 1), y + 7, 2.2, PALETTE.ink);
}

function carvingKnife(ctx, x, y, angle, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = '#5b351d';
  roundRect(ctx, -16 * s, -4 * s, 18 * s, 8 * s, 3 * s);
  ctx.fill();
  ink(ctx, 1.5 * s);
  ctx.beginPath();
  ctx.moveTo(2 * s, -5 * s);
  ctx.lineTo(44 * s, -3 * s);
  ctx.quadraticCurveTo(52 * s, 0, 44 * s, 5 * s);
  ctx.lineTo(2 * s, 5 * s);
  ctx.closePath();
  ctx.fillStyle = '#e8eef3';
  ctx.fill();
  ink(ctx, 1.6 * s);
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.fillRect(6 * s, -3 * s, 34 * s, 2 * s);
  ctx.restore();
}

/**
 * Farmer Hollis. pose: 'run' | 'windup' | 'lunge' | 'search' | 'lost' | 'distracted' | 'grab' | 'stand'.
 */
export function drawHollis(ctx, x, y, { s = 1, stride = 0, pose = 'run', time = 0 } = {}) {
  ctx.save();
  const lean = pose === 'lunge' ? 0.32 : pose === 'run' || pose === 'windup' ? 0.1 : 0;
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.rotate(lean);
  const moving = pose === 'run' || pose === 'windup' || pose === 'lunge' || pose === 'search';
  const swing = moving ? Math.sin(stride) : 0;
  // Legs and boots.
  for (const k of [1, -1]) {
    const a = swing * 0.55 * k;
    ctx.save();
    ctx.translate(k * 6, -62);
    ctx.rotate(a);
    ctx.fillStyle = PALETTE.denim;
    roundRect(ctx, -9, 0, 18, 56, 6);
    ctx.fill();
    ink(ctx, 2.5);
    ctx.fillStyle = '#3b2416';
    roundRect(ctx, -10, 50, 26, 12, 5);
    ctx.fill();
    ink(ctx, 2.5);
    ctx.restore();
  }
  // Back arm.
  const backArm = pose === 'search' ? -1.2 : pose === 'lunge' ? -1.4 : -swing * 0.7;
  ctx.save();
  ctx.translate(-8, -108);
  ctx.rotate(backArm);
  ctx.fillStyle = '#b8322c';
  roundRect(ctx, -7, 0, 14, 40, 6);
  ctx.fill();
  ink(ctx, 2.5);
  circle(ctx, 0, 42, 7, '#e9b48a');
  if (pose === 'search') {
    // The lantern, swinging gently.
    ctx.translate(0, 50);
    ctx.rotate(-backArm + Math.sin(time * 3) * 0.1);
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(0, 2);
    ctx.stroke();
    glow(ctx, 0, 16, 60, '#ffd27a', 0.8);
    roundRect(ctx, -9, 2, 18, 24, 4);
    ctx.fillStyle = '#ffe28a';
    ctx.fill();
    ink(ctx, 2);
    ctx.fillStyle = '#3a2416';
    ctx.fillRect(-10, 0, 20, 4);
  }
  ctx.restore();
  // Torso: plaid shirt and overall bib.
  ctx.fillStyle = '#c23a31';
  roundRect(ctx, -22, -116, 44, 62, 12);
  ctx.fill();
  ink(ctx, 3);
  ctx.strokeStyle = 'rgba(70, 15, 15, 0.55)';
  ctx.lineWidth = 2;
  for (let i = -16; i <= 16; i += 10) {
    ctx.beginPath();
    ctx.moveTo(i, -114);
    ctx.lineTo(i, -56);
    ctx.stroke();
  }
  for (let j = -106; j <= -60; j += 10) {
    ctx.beginPath();
    ctx.moveTo(-20, j);
    ctx.lineTo(20, j);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.denim;
  roundRect(ctx, -17, -92, 34, 40, 6);
  ctx.fill();
  ink(ctx, 2.5);
  ctx.fillRect(-15, -112, 6, 22);
  ctx.fillRect(9, -112, 6, 22);
  circle(ctx, -12, -90, 3, PALETTE.gold);
  circle(ctx, 12, -90, 3, PALETTE.gold);
  roundRect(ctx, -8, -82, 16, 12, 3);
  ctx.strokeStyle = '#2b4466';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Head: face, big beard, nose, a fierce brow.
  circle(ctx, 4, -132, 17, '#efbb90');
  ctx.beginPath();
  ctx.arc(4, -132, 17, 0, Math.PI * 2);
  ink(ctx, 2.5);
  ctx.fillStyle = '#7a4a2a';
  ctx.beginPath();
  ctx.moveTo(-12, -134);
  ctx.quadraticCurveTo(-10, -104, 6, -106);
  ctx.quadraticCurveTo(24, -108, 22, -132);
  ctx.quadraticCurveTo(10, -122, -12, -134);
  ctx.fill();
  ink(ctx, 2);
  circle(ctx, 20, -133, 5, '#e59a78');
  circle(ctx, 11, -139, 2.6, PALETTE.ink);
  ctx.strokeStyle = '#5a3420';
  ctx.lineWidth = 3;
  ctx.beginPath();
  if (pose === 'lost' || pose === 'distracted') {
    ctx.moveTo(6, -147);
    ctx.lineTo(16, -149);
  } else {
    ctx.moveTo(5, -148);
    ctx.lineTo(17, -144);
  }
  ctx.stroke();
  // Straw hat with a red band.
  ctx.fillStyle = '#e8c36a';
  ctx.beginPath();
  ctx.ellipse(4, -148, 32, 7, -0.05, 0, Math.PI * 2);
  ctx.fill();
  ink(ctx, 2.5);
  roundRect(ctx, -12, -170, 32, 24, 8);
  ctx.fillStyle = '#e8c36a';
  ctx.fill();
  ink(ctx, 2.5);
  ctx.fillStyle = '#a3262c';
  ctx.fillRect(-12, -156, 32, 6);
  // Front arm: knife raised for the throw, reaching in the lunge.
  const frontArm = pose === 'windup' ? -2.6 : pose === 'lunge' || pose === 'grab' ? -1.5 : pose === 'distracted' ? 0.5 : swing * 0.7;
  ctx.save();
  ctx.translate(10, -108);
  ctx.rotate(frontArm);
  ctx.fillStyle = '#c23a31';
  roundRect(ctx, -7, 0, 14, 40, 6);
  ctx.fill();
  ink(ctx, 2.5);
  circle(ctx, 0, 42, 7.5, '#efbb90');
  if (pose !== 'search' && pose !== 'grab') carvingKnife(ctx, 0, 44, Math.PI * 0.5 + (pose === 'windup' ? 0.4 : 0), 1);
  ctx.restore();
  ctx.restore();
}

/** Biscuit the beagle. mode: 'run' | 'sniff' | 'eat' | 'sit'. */
export function drawBiscuit(ctx, x, y, { s = 1, stride = 0, mode = 'run' } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const run = mode === 'run';
  const k = run ? Math.sin(stride) : 0;
  ctx.strokeStyle = PALETTE.ink;
  for (const [hx, ph] of [[-20, 0], [-12, Math.PI], [14, Math.PI * 0.5], [22, Math.PI * 1.5]]) {
    const a = run ? Math.sin(stride + ph) * 0.6 : 0;
    ctx.save();
    ctx.translate(hx, -18);
    ctx.rotate(a);
    ctx.fillStyle = '#f7f0e2';
    roundRect(ctx, -3.5, 0, 7, 18, 3);
    ctx.fill();
    ink(ctx, 1.8);
    ctx.restore();
  }
  // Tail up and wagging.
  ctx.save();
  ctx.translate(-26, -30);
  ctx.rotate(-0.9 + Math.sin(stride * 1.5) * 0.3);
  ctx.fillStyle = '#7a4a24';
  roundRect(ctx, -3, -22, 6, 22, 3);
  ctx.fill();
  ink(ctx, 1.8);
  circle(ctx, 0, -22, 4, '#ffffff');
  ctx.restore();
  ctx.beginPath();
  ctx.ellipse(0, -28 + k * 1.5, 28, 13, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#f7f0e2';
  ctx.fill();
  ink(ctx, 2.2);
  ctx.beginPath();
  ctx.ellipse(-4, -33 + k * 1.5, 18, 8, 0, Math.PI, Math.PI * 2);
  ctx.fillStyle = '#2b1d16';
  ctx.fill();
  ellipse(ctx, 6, -30 + k * 1.5, 10, 7, '#a8642e');
  // Head: down to the ground when sniffing or eating.
  const down = mode === 'sniff' || mode === 'eat' ? 16 : 0;
  const hx = 30;
  const hy = -40 + down;
  ctx.beginPath();
  ctx.ellipse(hx, hy, 12, 10, 0.2, 0, Math.PI * 2);
  ctx.fillStyle = '#a8642e';
  ctx.fill();
  ink(ctx, 2);
  ctx.beginPath();
  ctx.ellipse(hx + 11, hy + 4, 8, 6, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#f7f0e2';
  ctx.fill();
  ink(ctx, 1.6);
  circle(ctx, hx + 18, hy + 2, 3, PALETTE.ink);
  circle(ctx, hx + 4, hy - 3, 2.2, PALETTE.ink);
  ctx.beginPath();
  ctx.ellipse(hx - 5, hy + 5, 5, 11, 0.3 + (run ? Math.sin(stride) * 0.3 : 0), 0, Math.PI * 2);
  ctx.fillStyle = '#5a3218';
  ctx.fill();
  ink(ctx, 1.6);
  if (mode === 'run') {
    ctx.fillStyle = '#e0505e';
    ctx.beginPath();
    ctx.ellipse(hx + 14, hy + 11, 3, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(hx - 12, hy + 6, 10, 4);
  ctx.restore();
}

/** Aunt Marge from the waist up behind her counter, rolling pin ready. */
export function drawMarge(ctx, x, y, { s = 1, throwing = false, time = 0 } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const bob = Math.sin(time * 4) * 1.5;
  ctx.fillStyle = '#9b1d33';
  roundRect(ctx, -24, -70 + bob, 48, 70, 14);
  ctx.fill();
  ink(ctx, 2.5);
  ctx.fillStyle = '#fff6ea';
  roundRect(ctx, -16, -52 + bob, 32, 52, 8);
  ctx.fill();
  ink(ctx, 2);
  circle(ctx, 0, -84 + bob, 16, '#f1c4a0');
  ctx.beginPath();
  ctx.arc(0, -84 + bob, 16, 0, Math.PI * 2);
  ink(ctx, 2.2);
  circle(ctx, -2, -104 + bob, 11, '#c9c4c0');
  ctx.beginPath();
  ctx.arc(-2, -104 + bob, 11, 0, Math.PI * 2);
  ink(ctx, 2);
  ctx.fillStyle = '#c9c4c0';
  ctx.beginPath();
  ctx.ellipse(0, -94 + bob, 17, 7, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(-6, -85 + bob, 4.5, 0, Math.PI * 2);
  ctx.moveTo(10.5, -85 + bob);
  ctx.arc(6, -85 + bob, 4.5, 0, Math.PI * 2);
  ctx.stroke();
  circle(ctx, -6, -85 + bob, 1.6, PALETTE.ink);
  circle(ctx, 6, -85 + bob, 1.6, PALETTE.ink);
  ellipse(ctx, -11, -78 + bob, 3.5, 2.5, '#e98a8a');
  ellipse(ctx, 11, -78 + bob, 3.5, 2.5, '#e98a8a');
  ctx.beginPath();
  ctx.arc(0, -76 + bob, 5, 0.2, Math.PI - 0.2);
  ctx.stroke();
  // Arms and the rolling pin.
  ctx.save();
  ctx.translate(-18, -60 + bob);
  ctx.rotate(throwing ? -2.4 : -0.6 + Math.sin(time * 4) * 0.2);
  ctx.fillStyle = '#9b1d33';
  roundRect(ctx, -6, 0, 12, 32, 5);
  ctx.fill();
  ink(ctx, 2);
  if (!throwing) {
    ctx.fillStyle = '#d8b07a';
    roundRect(ctx, -22, 30, 44, 10, 5);
    ctx.fill();
    ink(ctx, 2);
  }
  ctx.restore();
  ctx.restore();
}

export { carvingKnife };
