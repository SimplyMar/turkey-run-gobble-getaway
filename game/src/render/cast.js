// Cast with layered shading & ink outline: Pip, Farmer Hollis, Biscuit, Aunt Marge (feet at x, y).
import { PALETTE } from '../config.js';
import { circle, ellipse, glow, ink, roundRect, vgrad } from './draw.js';

const FEATHER_BANDS = ['#4a2414', '#94421d', '#df7b2c', '#f6c34f', '#fff3d4'];

function feather(ctx, px, py, angle, len, width) {
  ctx.save(); ctx.translate(px, py); ctx.rotate(angle);
  for (let i = 0; i < 5; i += 1) {
    const l = len * (1 - i * 0.16);
    ctx.fillStyle = FEATHER_BANDS[4 - i];
    ctx.beginPath(); ctx.ellipse(l * 0.5, 0, l * 0.51, width * (1 - i * 0.11), 0, 0, Math.PI * 2); ctx.fill();
    if (i === 0) ink(ctx, 2);
  }
  ctx.restore();
}

function tailFan(ctx, x, y, s, spread, lift) {
  for (let i = 0; i < 9; i += 1) feather(ctx, x, y, -Math.PI * (0.5 + spread * 0.5) + (i / 8) * Math.PI * spread - lift, 41 * s, 8.6 * s);
}

/** Pip the turkey: squash-and-stretch, expressive panic drops, wing beats, shield & spice glow. */
export function drawPip(ctx, x, y, { s = 1, stride = 0, ducking = false, air = false, flap = 0, scared = false, shield = false, spice = false, dash = false, squash = 0 } = {}) {
  ctx.save(); ctx.translate(x, y);
  ctx.scale(1 + squash * 0.16 - (air ? 0.05 : 0), 1 - squash * 0.14 + (air ? 0.06 : 0));
  if (spice || dash) {
    glow(ctx, -10 * s, -30 * s, 64 * s, spice ? '#ff9636' : '#fff0a8', 0.6);
    ctx.strokeStyle = spice ? 'rgba(255,168,66,0.7)' : 'rgba(255,245,185,0.65)';
    ctx.lineWidth = 3 * s; ctx.lineCap = 'round';
    for (const [dy, len] of [[-40, 38], [-24, 52], [-10, 32]]) {
      ctx.beginPath(); ctx.moveTo(-26 * s, dy * s); ctx.lineTo((-26 - len) * s, dy * s); ctx.stroke();
    }
  }
  const bodyY = -(28 - (ducking ? 10 : 0)) * s;
  ctx.strokeStyle = '#e8902e'; ctx.lineWidth = 4 * s; ctx.lineCap = 'round';
  const legs = air ? [[-0.6, 0.5], [0.45, 0.5]] : [[Math.sin(stride) * 0.9, 1], [Math.sin(stride + Math.PI) * 0.9, 1]];
  for (const [swing, reach] of legs) {
    const hipX = -2 * s; const hipY = bodyY + 12 * s; const footX = hipX + swing * 12 * s;
    const fy = (air ? hipY + 12 * s : -Math.max(0, -Math.cos(stride) * 2) * s) * reach + hipY * (1 - reach);
    ctx.beginPath(); ctx.moveTo(hipX, hipY); ctx.lineTo(footX, fy); ctx.lineTo(footX + 8 * s, fy);
    ctx.moveTo(footX, fy); ctx.lineTo(footX - 4 * s, fy + s); ctx.stroke();
  }
  tailFan(ctx, -16 * s, bodyY - 4 * s, s * (ducking ? 0.8 : 1), ducking ? 0.75 : 0.96, ducking ? 0.5 : 0.08);
  ctx.beginPath(); ctx.ellipse(0, bodyY, 24 * s, (ducking ? 15 : 21) * s, -0.1, 0, Math.PI * 2);
  ctx.fillStyle = vgrad(ctx, bodyY - 22 * s, bodyY + 22 * s, '#964e26', '#562914'); ctx.fill(); ink(ctx, 2.5 * s);
  ellipse(ctx, 8 * s, bodyY + 4 * s, 13 * s, 9 * s, '#b46230', 0.2);
  ellipse(ctx, -2 * s, bodyY - 12 * s, 14 * s, 5 * s, 'rgba(255,224,175,0.22)', -0.2);
  ctx.save(); ctx.translate(-4 * s, bodyY - 4 * s); ctx.rotate(air ? Math.sin(flap * Math.PI * 2) * 0.75 - 0.45 : -0.05);
  ctx.beginPath(); ctx.ellipse(0, 4 * s, 16 * s, 10.5 * s, 0.25, 0, Math.PI * 2);
  ctx.fillStyle = vgrad(ctx, -8 * s, 14 * s, '#6c351a', '#3e1c0e'); ctx.fill(); ink(ctx, 2 * s);
  ctx.strokeStyle = '#d88842'; ctx.lineWidth = 1.6 * s;
  for (let i = 0; i < 3; i += 1) { ctx.beginPath(); ctx.arc(-6 * s + i * 6 * s, 8 * s, 4 * s, 0, Math.PI); ctx.stroke(); }
  ctx.restore();
  const hx = (ducking ? 26 : 18) * s; const hy = ducking ? bodyY - 6 * s : bodyY - 25 * s;
  ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 9.5 * s;
  ctx.beginPath(); ctx.moveTo(12 * s, bodyY - 6 * s); ctx.quadraticCurveTo(22 * s, bodyY - 12 * s, hx, hy); ctx.stroke();
  ctx.strokeStyle = '#b4c9d8'; ctx.lineWidth = 6 * s; ctx.stroke();
  ctx.beginPath(); ctx.arc(hx, hy, 10.5 * s, 0, Math.PI * 2);
  ctx.fillStyle = vgrad(ctx, hy - 10 * s, hy + 10 * s, '#e5eff6', '#9fb6c8'); ctx.fill(); ink(ctx, 2.2 * s);
  ctx.fillStyle = '#f6a83a';
  ctx.beginPath(); ctx.moveTo(hx + 8 * s, hy - 3 * s); ctx.lineTo(hx + 19 * s, hy + (scared ? -1 : 1) * s); ctx.lineTo(hx + 8 * s, hy + 4 * s); ctx.closePath(); ctx.fill(); ink(ctx, 1.6 * s);
  if (scared) {
    ctx.fillStyle = '#d97828';
    ctx.beginPath(); ctx.moveTo(hx + 8 * s, hy + 3 * s); ctx.lineTo(hx + 16 * s, hy + 6 * s); ctx.lineTo(hx + 8 * s, hy + 7 * s); ctx.closePath(); ctx.fill(); ink(ctx, 1.4 * s);
  }
  ctx.fillStyle = '#d92630';
  ctx.beginPath(); ctx.ellipse(hx + 11 * s, hy + 7 * s, 3.2 * s, 7.2 * s, -0.3, 0, Math.PI * 2); ctx.fill(); ink(ctx, 1.2 * s);
  ctx.beginPath(); ctx.ellipse(hx + 4 * s, hy + 10.5 * s, 4.2 * s, 6.2 * s, 0.2, 0, Math.PI * 2); ctx.fill(); ink(ctx, 1.2 * s);
  circle(ctx, hx + 10 * s, hy + 4.5 * s, 1.2 * s, '#ff8d92');
  const er = (scared ? 5 : 4) * s;
  circle(ctx, hx + 3 * s, hy - 3 * s, er, '#ffffff');
  ctx.beginPath(); ctx.arc(hx + 3 * s, hy - 3 * s, er, 0, Math.PI * 2); ink(ctx, 1.4 * s);
  circle(ctx, hx + 4.2 * s, hy - 3 * s, (scared ? 1.8 : 2.2) * s, PALETTE.ink);
  circle(ctx, hx + 4.8 * s, hy - 4 * s, 0.9 * s, '#ffffff');
  if (scared) {
    ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 1.8 * s;
    ctx.beginPath(); ctx.moveTo(hx - 3 * s, hy - 11 * s); ctx.lineTo(hx + 7 * s, hy - 8.5 * s); ctx.stroke();
    ellipse(ctx, hx - 11 * s, hy - 9 * s, 2 * s, 4 * s, '#9fe2ff', -0.4);
    ellipse(ctx, hx - 15 * s, hy - 2 * s, 1.6 * s, 3 * s, '#9fe2ff', -0.7);
  }
  if (shield) {
    ctx.beginPath(); ctx.arc(0, -32 * s, 47 * s, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(130,212,245,0.2)'; ctx.fill();
    ctx.lineWidth = 2.6 * s; ctx.strokeStyle = 'rgba(205,242,255,0.92)'; ctx.stroke();
    ellipse(ctx, -16 * s, -54 * s, 10 * s, 4 * s, 'rgba(255,255,255,0.45)', -0.5);
  }
  ctx.restore();
}

/** Pip peeking out of cover while hiding. */
export function drawPipPeek(ctx, x, y, time, worried) {
  for (let i = 0; i < 5; i += 1) feather(ctx, x - 8, y, -Math.PI * 0.5 + (i - 2) * 0.32 + Math.sin(time * 2 + i) * 0.03, 22, 6);
  for (const dx of [14, 24]) {
    circle(ctx, x + dx, y + 6, 5.2, '#ffffff');
    ctx.beginPath(); ctx.arc(x + dx, y + 6, 5.2, 0, Math.PI * 2); ink(ctx, 1.4);
    circle(ctx, x + dx + (worried ? -1 : 1), y + 7, 2.2, PALETTE.ink);
    circle(ctx, x + dx + (worried ? -0.4 : 1.6), y + 6, 0.8, '#ffffff');
  }
}

function carvingKnife(ctx, x, y, angle, s) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  ctx.fillStyle = vgrad(ctx, -4 * s, 4 * s, '#7a4928', '#422412');
  roundRect(ctx, -18 * s, -4.5 * s, 20 * s, 9 * s, 3 * s); ctx.fill(); ink(ctx, 1.6 * s);
  circle(ctx, -12 * s, 0, 1.3 * s, '#e8c468'); circle(ctx, -5 * s, 0, 1.3 * s, '#e8c468');
  ctx.fillStyle = '#c4ccd4'; ctx.fillRect(0, -5.5 * s, 4 * s, 11 * s);
  ctx.beginPath(); ctx.moveTo(3 * s, -5.5 * s); ctx.lineTo(46 * s, -3.5 * s); ctx.quadraticCurveTo(56 * s, 0, 46 * s, 5.5 * s); ctx.lineTo(3 * s, 5.5 * s); ctx.closePath();
  ctx.fillStyle = vgrad(ctx, -5.5 * s, 5.5 * s, '#f7fafd', '#aeb9c4'); ctx.fill(); ink(ctx, 1.7 * s);
  ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.fillRect(7 * s, -3.5 * s, 36 * s, 2.2 * s);
  ctx.restore();
}

/** Farmer Hollis: run | windup | lunge | search | lost | distracted | grab | stand. */
export function drawHollis(ctx, x, y, { s = 1, stride = 0, pose = 'run', time = 0, knife = true } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.rotate(pose === 'lunge' ? 0.3 : (pose === 'run' && !knife) ? 0.17 : pose === 'run' || pose === 'windup' ? 0.11 : 0);
  const swing = (pose === 'run' || pose === 'windup' || pose === 'lunge' || pose === 'search') ? Math.sin(stride) : 0;
  const legSwing = (pose === 'run' && !knife && Math.abs(swing) < 0.35) ? 0.55 : swing;
  for (const k of [1, -1]) {
    ctx.save(); ctx.translate(k * 6, -62); ctx.rotate(legSwing * 0.55 * k);
    ctx.fillStyle = vgrad(ctx, 0, 56, '#486fa4', '#2c4870'); roundRect(ctx, -9, 0, 18, 56, 6); ctx.fill(); ink(ctx, 2.5);
    ctx.fillStyle = vgrad(ctx, 48, 62, '#563520', '#2d1a0f'); roundRect(ctx, -10, 49, 27, 13, 5); ctx.fill(); ink(ctx, 2.5);
    ctx.fillStyle = '#24140b'; ctx.fillRect(-9, 58, 25, 3);
    ctx.restore();
  }
  const backArm = pose === 'search' ? -1.2 : pose === 'lunge' ? -1.4 : (pose === 'run' && !knife) ? 0.55 : -swing * 0.7;
  ctx.save(); ctx.translate(-8, -108); ctx.rotate(backArm);
  ctx.fillStyle = '#b42e28'; roundRect(ctx, -7, 0, 14, 40, 6); ctx.fill(); ink(ctx, 2.5);
  circle(ctx, 0, 42, 7.2, '#e9b48a'); ctx.beginPath(); ctx.arc(0, 42, 7.2, 0, Math.PI * 2); ink(ctx, 1.8);
  if (pose === 'search') {
    ctx.translate(0, 50); ctx.rotate(-backArm + Math.sin(time * 3) * 0.1);
    ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(0, 2); ctx.stroke();
    glow(ctx, 0, 16, 72, '#ffd67a', 0.88);
    roundRect(ctx, -10, 2, 20, 25, 4); ctx.fillStyle = vgrad(ctx, 2, 27, '#fff6be', '#ffb84a'); ctx.fill(); ink(ctx, 2);
    ctx.fillStyle = '#4a2d1a'; ctx.fillRect(-12, -1, 24, 5); ctx.fillRect(-11, 25, 22, 4);
  }
  ctx.restore();
  ctx.fillStyle = vgrad(ctx, -116, -54, '#d94438', '#982620'); roundRect(ctx, -23, -116, 46, 62, 12); ctx.fill(); ink(ctx, 3);
  ctx.strokeStyle = 'rgba(70,15,15,0.5)'; ctx.lineWidth = 2;
  for (let i = -16; i <= 16; i += 10) { ctx.beginPath(); ctx.moveTo(i, -114); ctx.lineTo(i, -56); ctx.stroke(); }
  for (let j = -106; j <= -60; j += 10) { ctx.beginPath(); ctx.moveTo(-21, j); ctx.lineTo(21, j); ctx.stroke(); }
  ctx.fillStyle = vgrad(ctx, -92, -52, '#4a72a8', '#2d4972'); roundRect(ctx, -18, -92, 36, 40, 6); ctx.fill(); ink(ctx, 2.5);
  ctx.fillStyle = '#3d5f8f'; ctx.fillRect(-15, -112, 6, 22); ctx.fillRect(9, -112, 6, 22);
  circle(ctx, -12, -90, 3.2, '#ffd35a'); circle(ctx, 12, -90, 3.2, '#ffd35a');
  roundRect(ctx, -8, -82, 16, 12, 3); ctx.strokeStyle = '#243a59'; ctx.lineWidth = 2; ctx.stroke();
  ctx.beginPath(); ctx.arc(4, -132, 17.5, 0, Math.PI * 2); ctx.fillStyle = vgrad(ctx, -149, -114, '#f7caa2', '#d99b72'); ctx.fill(); ink(ctx, 2.5);
  ctx.fillStyle = vgrad(ctx, -134, -104, '#8b542e', '#5a3219');
  ctx.beginPath(); ctx.moveTo(-12, -134); ctx.quadraticCurveTo(-11, -103, 6, -105); ctx.quadraticCurveTo(25, -107, 23, -132); ctx.quadraticCurveTo(10, -121, -12, -134); ctx.fill(); ink(ctx, 2.2);
  if (pose === 'windup' || pose === 'lunge' || pose === 'run' || pose === 'grab') {
    ellipse(ctx, 15, -121, 5.5, 4.2, '#5a1618'); ellipse(ctx, 16, -123, 3.5, 1.4, '#fff6e8');
  }
  circle(ctx, 20, -133, 5.2, '#e89572'); circle(ctx, 19, -135, 1.5, 'rgba(255,255,255,0.4)');
  circle(ctx, 11.5, -139, 4.2, '#ffffff'); ctx.beginPath(); ctx.arc(11.5, -139, 4.2, 0, Math.PI * 2); ink(ctx, 1.4);
  circle(ctx, 12.8, -139, 2.1, PALETTE.ink);
  ctx.strokeStyle = '#4e2a16'; ctx.lineWidth = 3.4; ctx.beginPath();
  if (pose === 'lost' || pose === 'distracted') { ctx.moveTo(6, -147); ctx.lineTo(17, -149); } else { ctx.moveTo(5, -149); ctx.lineTo(18, -143.5); }
  ctx.stroke();
  ctx.beginPath(); ctx.ellipse(4, -148, 33, 7.5, -0.05, 0, Math.PI * 2); ctx.fillStyle = vgrad(ctx, -155, -140, '#f3d27a', '#c99b42'); ctx.fill(); ink(ctx, 2.5);
  roundRect(ctx, -13, -171, 34, 24, 8); ctx.fillStyle = vgrad(ctx, -171, -147, '#f7d882', '#d2a44a'); ctx.fill(); ink(ctx, 2.5);
  ctx.fillStyle = '#a8232a'; ctx.fillRect(-13, -157, 34, 6.5);
  const frontArm = pose === 'windup' ? -2.55 : pose === 'lunge' || pose === 'grab' ? -1.45 : (pose === 'run' && !knife) ? -1.22 : pose === 'distracted' ? 0.5 : swing * 0.7;
  ctx.save(); ctx.translate(10, -108); ctx.rotate(frontArm);
  ctx.fillStyle = '#d43f34'; roundRect(ctx, -7, 0, 14, 40, 6); ctx.fill(); ink(ctx, 2.5);
  circle(ctx, 0, 42, 7.5, '#f2be94'); ctx.beginPath(); ctx.arc(0, 42, 7.5, 0, Math.PI * 2); ink(ctx, 1.8);
  if (knife && pose !== 'search' && pose !== 'grab') carvingKnife(ctx, 0, 44, Math.PI * 0.5 + (pose === 'windup' ? 0.4 : 0), 1);
  ctx.restore(); ctx.restore();
}

/** Biscuit the beagle. mode: 'run' | 'sniff' | 'eat' | 'sit'. */
export function drawBiscuit(ctx, x, y, { s = 1, stride = 0, mode = 'run' } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const run = mode === 'run'; const k = run ? Math.sin(stride) : 0;
  for (const [hx, ph] of [[-20, 0], [-12, Math.PI], [14, Math.PI * 0.5], [22, Math.PI * 1.5]]) {
    ctx.save(); ctx.translate(hx, -18); ctx.rotate(run ? Math.sin(stride + ph) * 0.6 : 0);
    ctx.fillStyle = '#f9f2e4'; roundRect(ctx, -3.5, 0, 7, 18, 3); ctx.fill(); ink(ctx, 1.8); ctx.restore();
  }
  ctx.save(); ctx.translate(-26, -30); ctx.rotate(-0.9 + Math.sin(stride * 1.5) * 0.32);
  ctx.fillStyle = '#7a4a24'; roundRect(ctx, -3, -22, 6, 22, 3); ctx.fill(); ink(ctx, 1.8);
  circle(ctx, 0, -22, 4.2, '#ffffff'); ctx.restore();
  ctx.beginPath(); ctx.ellipse(0, -28 + k * 1.5, 28, 13.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = vgrad(ctx, -42, -14, '#fffaf0', '#e5d4b6'); ctx.fill(); ink(ctx, 2.2);
  ctx.beginPath(); ctx.ellipse(-4, -33 + k * 1.5, 18, 8, 0, Math.PI, Math.PI * 2); ctx.fillStyle = '#2b1d16'; ctx.fill();
  ellipse(ctx, 6, -30 + k * 1.5, 10, 7, '#b46c32');
  const hx = 30; const hy = -40 + (mode === 'sniff' || mode === 'eat' ? 16 : 0);
  ctx.beginPath(); ctx.ellipse(hx, hy, 12.5, 10.5, 0.2, 0, Math.PI * 2); ctx.fillStyle = vgrad(ctx, hy - 10, hy + 10, '#c07638', '#8d4f22'); ctx.fill(); ink(ctx, 2);
  ctx.beginPath(); ctx.ellipse(hx + 11, hy + 4, 8.2, 6, 0, 0, Math.PI * 2); ctx.fillStyle = '#fff9ee'; ctx.fill(); ink(ctx, 1.6);
  circle(ctx, hx + 18, hy + 2, 3.2, PALETTE.ink); circle(ctx, hx + 17.4, hy + 1.2, 1, 'rgba(255,255,255,0.6)');
  circle(ctx, hx + 4, hy - 3, 3.3, '#ffffff'); circle(ctx, hx + 4.8, hy - 3, 1.9, PALETTE.ink);
  ctx.beginPath(); ctx.ellipse(hx - 5, hy + 5, 5.2, 11.5, 0.3 + (run ? Math.sin(stride) * 0.35 : 0), 0, Math.PI * 2); ctx.fillStyle = '#5a3218'; ctx.fill(); ink(ctx, 1.6);
  if (run) { ctx.fillStyle = '#ea5564'; ctx.beginPath(); ctx.ellipse(hx + 14, hy + 11, 3, 5.2, 0, 0, Math.PI * 2); ctx.fill(); }
  if (mode === 'sniff') {
    ctx.strokeStyle = 'rgba(255, 240, 196, 0.8)'; ctx.lineWidth = 1.8;
    for (let i = 0; i < 2; i += 1) { ctx.beginPath(); ctx.arc(hx + 22 + i * 5, hy + 1, 4 + i * 3, -0.7, 0.7); ctx.stroke(); }
    ctx.font = 'bold 15px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center';
    ctx.lineWidth = 3; ctx.strokeStyle = PALETTE.ink; ctx.strokeText('?', hx + 12, hy - 14);
    ctx.fillStyle = '#ffe588'; ctx.fillText('?', hx + 12, hy - 14);
  }
  ctx.fillStyle = '#c83428'; ctx.fillRect(hx - 12, hy + 6, 11, 4.5); circle(ctx, hx - 5, hy + 12, 2.6, '#f6c84a');
  ctx.restore();
}

/** Aunt Marge behind her counter, rolling pin ready. */
export function drawMarge(ctx, x, y, { s = 1, throwing = false, time = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const bob = Math.sin(time * 4) * 1.5;
  ctx.fillStyle = vgrad(ctx, -70 + bob, bob, '#b2223c', '#7a1426'); roundRect(ctx, -24, -70 + bob, 48, 70, 14); ctx.fill(); ink(ctx, 2.5);
  ctx.fillStyle = '#fff8ee'; roundRect(ctx, -16, -52 + bob, 32, 52, 8); ctx.fill(); ink(ctx, 2);
  ctx.strokeStyle = '#d4c3b0'; ctx.lineWidth = 1.4; ctx.strokeRect(-9, -30 + bob, 18, 12);
  ctx.beginPath(); ctx.arc(0, -84 + bob, 16, 0, Math.PI * 2); ctx.fillStyle = vgrad(ctx, -100 + bob, -68 + bob, '#f8cfb0', '#e0a984'); ctx.fill(); ink(ctx, 2.2);
  ctx.beginPath(); ctx.arc(-2, -104 + bob, 11, 0, Math.PI * 2); ctx.fillStyle = vgrad(ctx, -115 + bob, -93 + bob, '#e4e0dc', '#b0aba6'); ctx.fill(); ink(ctx, 2);
  ctx.fillStyle = '#d4d0cc'; ctx.beginPath(); ctx.ellipse(0, -94 + bob, 17, 7, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 1.8;
  for (const gx of [-6, 6]) {
    circle(ctx, gx, -85 + bob, 4.6, 'rgba(255,255,255,0.45)');
    ctx.beginPath(); ctx.arc(gx, -85 + bob, 4.6, 0, Math.PI * 2); ctx.stroke();
    circle(ctx, gx, -85 + bob, 1.7, PALETTE.ink);
  }
  ellipse(ctx, -11, -78 + bob, 3.8, 2.5, '#ec8787'); ellipse(ctx, 11, -78 + bob, 3.8, 2.5, '#ec8787');
  ctx.beginPath(); ctx.arc(0, -76 + bob, 5, 0.2, Math.PI - 0.2); ctx.stroke();
  ctx.save(); ctx.translate(-18, -60 + bob); ctx.rotate(throwing ? -2.4 : -0.6 + Math.sin(time * 4) * 0.2);
  ctx.fillStyle = '#a82038'; roundRect(ctx, -6, 0, 12, 32, 5); ctx.fill(); ink(ctx, 2);
  if (!throwing) { ctx.fillStyle = vgrad(ctx, 30, 40, '#ebd09a', '#b6854c'); roundRect(ctx, -22, 30, 44, 10, 5); ctx.fill(); ink(ctx, 2); }
  ctx.restore(); ctx.restore();
}

export { carvingKnife };
