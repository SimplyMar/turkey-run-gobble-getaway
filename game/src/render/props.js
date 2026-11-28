// Obstacles, pickups, projectiles and the back door to the woods.
import { GROUND_Y, PALETTE } from '../config.js';
import { HAZARDS, heatState } from '../hazards.js';
import { POWERUPS } from '../powerups.js';
import { carvingKnife, drawMarge } from './cast.js';
import { circle, ellipse, glow, groundShadow, ink, label, roundRect, vgrad } from './draw.js';

const G = GROUND_Y;
const box = (ctx, x, y, w, h, r, fill, lw = 2.5) => {
  roundRect(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (lw) ink(ctx, lw);
};

function bale(ctx, x, w, h) {
  box(ctx, x, G - h, w, h, 8, vgrad(ctx, G - h, G, '#edd072', '#c89b3c'));
  ctx.strokeStyle = '#a87d28';
  ctx.lineWidth = 2;
  for (let i = 8; i < w - 4; i += 9) {
    ctx.beginPath();
    ctx.moveTo(x + i, G - h + 6);
    ctx.lineTo(x + i - 3, G - 6);
    ctx.stroke();
  }
  ctx.fillStyle = '#9b2f2a';
  ctx.fillRect(x + w * 0.28, G - h, 4, h);
  ctx.fillRect(x + w * 0.68, G - h, 4, h);
}

function fence(ctx, x) {
  for (const dx of [2, 22]) box(ctx, x + dx, G - 60, 10, 60, 3, '#8b5a31', 2);
  for (const dy of [-50, -28]) box(ctx, x - 4, G + dy, 42, 9, 3, '#a06a3c', 2);
}

function chickens(ctx, x, time) {
  for (let i = 0; i < 3; i += 1) {
    const cx = x + 12 + i * 24;
    const hop = Math.abs(Math.sin(time * 9 + i * 2)) * 4;
    ctx.beginPath();
    ctx.ellipse(cx, G - 13 - hop, 11, 9, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#fbf7ee';
    ctx.fill();
    ink(ctx, 2);
    circle(ctx, cx - 8, G - 23 - hop, 5.5, '#fbf7ee');
    ctx.fillStyle = '#d3252f';
    ctx.fillRect(cx - 10, G - 31 - hop, 5, 4);
    ctx.fillStyle = '#f2a03a';
    ctx.beginPath();
    ctx.moveTo(cx - 13, G - 24 - hop);
    ctx.lineTo(cx - 19, G - 22 - hop);
    ctx.lineTo(cx - 13, G - 20 - hop);
    ctx.fill();
    circle(ctx, cx - 9, G - 25 - hop, 1.4, PALETTE.ink);
  }
}

function mud(ctx, x, w) {
  ellipse(ctx, x + w / 2, G + 2, w / 2, 9, '#5d3a1f');
  ellipse(ctx, x + w / 2 - 10, G, w / 2 - 18, 5, '#7a4d2a');
  circle(ctx, x + w * 0.3, G - 1, 3, '#8a5c34');
  circle(ctx, x + w * 0.7, G, 2, '#8a5c34');
}

function laundry(ctx, x, w, time) {
  ctx.fillStyle = '#6d4325';
  ctx.fillRect(x, G - 150, 6, 150);
  ctx.fillRect(x + w - 6, G - 150, 6, 150);
  ctx.strokeStyle = '#4b3324';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 3, G - 140);
  ctx.quadraticCurveTo(x + w / 2, G - 128, x + w - 3, G - 140);
  ctx.stroke();
  const colors = ['#fff6e2', '#c94a3a', '#e8b84a', '#7aa0c8'];
  for (let i = 0; i < 4; i += 1) {
    const sx = x + 10 + i * ((w - 20) / 4);
    const sway = Math.sin(time * 3 + i) * 3;
    ctx.beginPath();
    ctx.moveTo(sx, G - 136);
    ctx.lineTo(sx + 24, G - 136);
    ctx.lineTo(sx + 22 + sway, G - 42);
    ctx.lineTo(sx + 2 + sway, G - 44);
    ctx.closePath();
    ctx.fillStyle = colors[i];
    ctx.fill();
    ink(ctx, 2);
  }
}

function haystack(ctx, x, w, h) {
  ctx.beginPath();
  ctx.moveTo(x, G);
  ctx.quadraticCurveTo(x + 4, G - h * 0.9, x + w / 2, G - h);
  ctx.quadraticCurveTo(x + w - 4, G - h * 0.9, x + w, G);
  ctx.closePath();
  ctx.fillStyle = vgrad(ctx, G - h, G, '#edd072', '#c49638');
  ctx.fill();
  ink(ctx, 2.5);
  ctx.strokeStyle = '#a87d28';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i += 1) {
    const sx = x + 14 + ((i * 37) % (w - 28));
    const sy = G - 14 - ((i * 23) % (h - 30));
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + 9, sy - 6);
    ctx.stroke();
  }
}

function pumpkin(ctx, cx, r, rot = 0) {
  ctx.save();
  ctx.translate(cx, G - r * 0.8);
  ctx.rotate(rot);
  for (const [dx, sc] of [[-r * 0.45, 0.62], [r * 0.45, 0.62], [0, 0.7]]) {
    ctx.beginPath();
    ctx.ellipse(dx, 0, r * sc, r * 0.8, 0, 0, Math.PI * 2);
    ctx.fillStyle = dx === 0 ? '#f08a33' : '#d96d26';
    ctx.fill();
    ink(ctx, 2.2);
  }
  box(ctx, -3, -r * 0.8 - 9, 6, 11, 2, '#5c6b2b', 1.6);
  ctx.restore();
}

function crow(ctx, x, y, time) {
  const flap = Math.sin(time * 14) * 0.8;
  ctx.beginPath();
  ctx.ellipse(x, y, 18, 9, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#2a1f2b';
  ctx.fill();
  ink(ctx, 1.8);
  ctx.save();
  ctx.translate(x + 2, y - 3);
  ctx.rotate(-flap);
  ctx.beginPath();
  ctx.ellipse(6, -10, 7, 16, 0.6, 0, Math.PI * 2);
  ctx.fillStyle = '#3b2d3d';
  ctx.fill();
  ink(ctx, 1.6);
  ctx.restore();
  circle(ctx, x - 16, y - 4, 7, '#2a1f2b');
  ctx.fillStyle = '#f2b33d';
  ctx.beginPath();
  ctx.moveTo(x - 22, y - 5);
  ctx.lineTo(x - 32, y - 2);
  ctx.lineTo(x - 22, y);
  ctx.fill();
  circle(ctx, x - 18, y - 6, 1.6, '#fff');
}

function scarecrow(ctx, x, w, time) {
  const cx = x + w / 2;
  ctx.fillStyle = '#6d4325';
  ctx.fillRect(cx - 4, G - 150, 8, 150);
  ctx.save();
  ctx.translate(cx, G - 100);
  ctx.rotate(Math.sin(time * 2) * 0.04);
  box(ctx, -w / 2, -10, w, 18, 6, '#7a6a3a', 2);
  box(ctx, -18, -14, 36, 50, 8, '#3d6b8f', 2);
  circle(ctx, 0, -32, 16, '#e9cf8a');
  ctx.beginPath();
  ctx.arc(0, -32, 16, 0, Math.PI * 2);
  ink(ctx, 2);
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(-7, -37, 4, 4);
  ctx.fillRect(4, -37, 4, 4);
  ctx.fillRect(-6, -26, 13, 2);
  ctx.fillStyle = '#5a3a20';
  ctx.beginPath();
  ctx.moveTo(-24, -44);
  ctx.lineTo(24, -44);
  ctx.lineTo(8, -62);
  ctx.lineTo(-8, -62);
  ctx.fill();
  ctx.restore();
}

function crate(ctx, x, w, h) {
  ctx.fillStyle = vgrad(ctx, G - h, G, '#b87d46', '#8a582c');
  ctx.fillRect(x, G - h, w, h);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(x, G - h, w, h);
  ctx.strokeStyle = '#6d4325';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 4, G - h + 4);
  ctx.lineTo(x + w - 4, G - 4);
  ctx.moveTo(x + w - 4, G - h + 4);
  ctx.lineTo(x + 4, G - 4);
  ctx.stroke();
}

function pitchforks(ctx, x, w) {
  ctx.fillStyle = '#7a4a28';
  ctx.fillRect(x, G - 14, w, 14);
  ink(ctx, 2);
  ctx.strokeStyle = '#cfd6dd';
  ctx.lineWidth = 3;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + 6 + i * 9, G - 14);
    ctx.lineTo(x + 6 + i * 9, G - 44);
    ctx.stroke();
  }
}

function beam(ctx, x, w) {
  ctx.fillStyle = '#4a2b1d';
  ctx.fillRect(x, G - 170, 14, 170);
  ctx.fillRect(x + w - 14, G - 170, 14, 170);
  box(ctx, x - 6, G - 64, w + 12, 24, 4, '#7a4a28');
  ctx.strokeStyle = '#b58a4a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 10, G - 64);
  ctx.lineTo(x + 10, G - 110);
  ctx.moveTo(x + w - 10, G - 64);
  ctx.lineTo(x + w - 10, G - 110);
  ctx.stroke();
  glow(ctx, x + w / 2, G - 30, 50, '#ffcf6a', 0.5);
  box(ctx, x + w / 2 - 7, G - 40, 14, 16, 3, '#ffd772', 1.6);
}

function barrel(ctx, x, w, h) {
  box(ctx, x, G - h, w, h, 18, vgrad(ctx, G - h, G, '#b56e38', '#75411d'));
  ctx.strokeStyle = 'rgba(55, 24, 10, 0.35)';
  ctx.lineWidth = 2;
  for (let dx = 18; dx < w - 12; dx += 16) {
    ctx.beginPath();
    ctx.moveTo(x + dx, G - h + 4);
    ctx.lineTo(x + dx, G - 4);
    ctx.stroke();
  }
  ctx.fillStyle = '#5a5d62';
  ctx.fillRect(x + 2, G - h + 14, w - 4, 6);
  ctx.fillRect(x + 2, G - 20, w - 4, 6);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(x + 6, G - h + 15, w - 12, 2);
}

function oven(ctx, h, x, time) {
  const rule = HAZARDS.oven;
  const heat = heatState(h, time);
  const w = rule.w;
  if (heat === 'burn') {
    const flick = Math.sin(time * 30) * 6;
    glow(ctx, x + w / 2, G - 96, 175, '#ff7220', 0.72);
    glow(ctx, x + w / 2, G + 8, 95, '#ff8828', 0.32);
    ctx.fillStyle = '#e03e12';
    ctx.beginPath();
    ctx.moveTo(x + 6, G - rule.h);
    ctx.quadraticCurveTo(x - 10, G - 122, x + w * 0.28, G - rule.flameH + flick);
    ctx.quadraticCurveTo(x + w * 0.44, G - 144, x + w * 0.54, G - rule.flameH - 12 - flick);
    ctx.quadraticCurveTo(x + w * 0.72, G - 134, x + w * 0.84, G - rule.flameH + 18);
    ctx.quadraticCurveTo(x + w + 10, G - 110, x + w - 6, G - rule.h);
    ctx.fill();
    ctx.fillStyle = '#ff9824';
    ctx.beginPath();
    ctx.moveTo(x + 15, G - rule.h);
    ctx.quadraticCurveTo(x + 12, G - 116, x + w * 0.5, G - 154 - flick);
    ctx.quadraticCurveTo(x + w - 12, G - 116, x + w - 15, G - rule.h);
    ctx.fill();
    ctx.fillStyle = '#ffe56a';
    ctx.beginPath();
    ctx.moveTo(x + 26, G - rule.h);
    ctx.quadraticCurveTo(x + 28, G - 104, x + w * 0.5, G - 128 + flick * 0.5);
    ctx.quadraticCurveTo(x + w - 28, G - 104, x + w - 26, G - rule.h);
    ctx.fill();
    ellipse(ctx, x + w / 2, G - rule.h - 20, 13, 20, '#fff9d6');
    for (let i = 0; i < 6; i += 1) {
      const et = (time * 2.2 + i * 0.19) % 1;
      const ex = x + 14 + ((i * 23) % (w - 28)) + Math.sin(time * 9 + i) * 7;
      circle(ctx, ex, G - rule.h - 30 - et * 145, 3.2 * (1 - et * 0.5), i % 2 ? '#fff0a0' : '#ff8c2c');
    }
  } else if (heat === 'warn') {
    glow(ctx, x + w / 2, G - rule.h, 80, '#ff8a3a', 0.5);
    for (let i = 0; i < 3; i += 1) ellipse(ctx, x + 24 + i * 22, G - rule.h - 8 - Math.abs(Math.sin(time * 12 + i)) * 10, 5.5, 9, '#ff8a3a');
  }
  box(ctx, x, G - rule.h, w, rule.h, 6, vgrad(ctx, G - rule.h, G, '#4d525c', '#2c3037'));
  ctx.fillStyle = '#686e78';
  ctx.fillRect(x + 4, G - rule.h + 4, w - 8, 12);
  for (let i = 0; i < 4; i += 1) circle(ctx, x + 16 + i * 20, G - rule.h + 10, 3.5, '#f2ece0');
  box(ctx, x + 12, G - rule.h + 22, w - 24, rule.h - 30, 5, heat === 'idle' ? '#563628' : vgrad(ctx, G - rule.h + 22, G - 8, '#ffcf54', '#e85a1c'), 2);
  ctx.fillStyle = '#d7dde3';
  ctx.fillRect(x + 18, G - rule.h + 18, w - 36, 3);
  if (heat !== 'idle') {
    ctx.strokeStyle = 'rgba(110, 26, 8, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 14, G - 22);
    ctx.lineTo(x + w - 14, G - 22);
    ctx.stroke();
    glow(ctx, x + w / 2, G - rule.h / 2, 46, '#ffd26a', 0.72);
  }
}

function pot(ctx, h, x, time) {
  const rule = HAZARDS.pot;
  const heat = heatState(h, time);
  if (heat === 'burn') {
    for (let i = 0; i < 6; i += 1) {
      const t = (time * 2 + i / 6) % 1;
      ctx.fillStyle = `rgba(245, 245, 250, ${0.75 - t * 0.6})`;
      ctx.beginPath();
      ctx.arc(x + rule.w / 2 + Math.sin(i * 2 + time * 5) * 10, G - rule.h - t * (rule.steamH - rule.h), 14 + t * 14, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  box(ctx, x, G - rule.h, rule.w, rule.h, 8, vgrad(ctx, G - rule.h, G, '#b2bbc5', '#78828d'));
  ctx.fillStyle = '#d2d9e0';
  ctx.fillRect(x - 6, G - rule.h + 4, rule.w + 12, 6);
  if (heat === 'warn') ctx.fillStyle = '#ffe9b0';
  ctx.fillRect(x + 8, G - rule.h - 4, rule.w - 16, 4);
}

function rack(ctx, x, w) {
  ctx.fillStyle = '#6d4325';
  ctx.fillRect(x, G - 170, 8, 112);
  ctx.fillRect(x + w - 8, G - 170, 8, 112);
  box(ctx, x - 4, G - 66, w + 8, 12, 4, '#8b5a31', 2);
  for (let i = 0; i < 4; i += 1) {
    const cx = x + 14 + i * ((w - 28) / 3);
    box(ctx, cx - 9, G - 54, 18, 18, 3, '#d7dde3', 1.6);
    ctx.fillStyle = '#4a2b1d';
    ctx.fillRect(cx - 3, G - 62, 6, 9);
  }
}

function pantry(ctx, x, w, h) {
  ctx.fillStyle = '#7d4b2a';
  ctx.fillRect(x, G - h, w, h);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(x, G - h, w, h);
  ctx.fillStyle = '#5a341e';
  ctx.fillRect(x + 6, G - h + 6, w / 2 - 8, h - 12);
  ctx.fillStyle = '#b07848';
  ctx.fillRect(x + w / 2 + 2, G - h + 6, w / 2 - 8, h - 12);
  for (let i = 0; i < 2; i += 1) box(ctx, x + 12 + i * 18, G - h + 24, 14, 20, 3, '#9b1d33', 0);
  circle(ctx, x + w / 2 + 10, G - h / 2, 4, '#e6b45b');
}

function margeCounter(ctx, h, x, time) {
  drawMarge(ctx, x + 60, G - 66, { s: 1, throwing: h.thrown, time });
  box(ctx, x, G - 70, 120, 70, 4, vgrad(ctx, G - 70, G, '#a8693a', '#744322'));
  ctx.fillStyle = '#efe6d6';
  ctx.fillRect(x - 6, G - 76, 132, 10);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 6, G - 76, 132, 10);
  ellipse(ctx, x + 98, G - 80, 14, 5, '#d58a3a');
}

/** Draws one obstacle at screen x. */
export function drawHazard(ctx, h, sx, time) {
  const rule = HAZARDS[h.kind];
  if (rule.type === 'block' || rule.type === 'cover' || rule.type === 'oven' || rule.type === 'pot') groundShadow(ctx, sx + rule.w / 2, G + 2, rule.w * 0.55, 0.22);
  switch (h.kind) {
    case 'bale': return bale(ctx, sx, rule.w, rule.h);
    case 'fence': return fence(ctx, sx);
    case 'chickens': return chickens(ctx, sx, time);
    case 'mud': return mud(ctx, sx, rule.w);
    case 'laundry': return laundry(ctx, sx, rule.w, time);
    case 'haystack': return haystack(ctx, sx, rule.w, rule.h);
    case 'pumpkin': return pumpkin(ctx, sx + rule.w / 2, 26);
    case 'roller': return pumpkin(ctx, sx + rule.w / 2, 26, -time * 8);
    case 'crow': return crow(ctx, sx + rule.w / 2, G - rule.fly, time);
    case 'pile':
      pumpkin(ctx, sx + 30, 30);
      pumpkin(ctx, sx + 100, 32);
      pumpkin(ctx, sx + 64, 36);
      return undefined;
    case 'scarecrow': return scarecrow(ctx, sx, rule.w, time);
    case 'crate': return crate(ctx, sx, rule.w, rule.h);
    case 'pitchforks': return pitchforks(ctx, sx, rule.w);
    case 'beam': return beam(ctx, sx, rule.w);
    case 'barrel': return barrel(ctx, sx, rule.w, rule.h);
    case 'oven': return oven(ctx, h, sx, time);
    case 'pot': return pot(ctx, h, sx, time);
    case 'rack': return rack(ctx, sx, rule.w);
    case 'pantry': return pantry(ctx, sx, rule.w, rule.h);
    case 'marge': return margeCounter(ctx, h, sx, time);
    default: return undefined;
  }
}

/** Golden corn and power-up bubbles, bobbing in the air. */
export function drawPickup(ctx, p, sx, time) {
  const y = p.y + Math.sin(time * 4 + p.bob * 6) * 4;
  if (p.kind === 'corn') {
    glow(ctx, sx, y, 22, '#ffe27a', 0.5);
    ctx.save();
    ctx.translate(sx, y);
    ctx.rotate(0.5);
    ctx.beginPath();
    ctx.ellipse(0, 0, 7, 13, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#f7c637';
    ctx.fill();
    ink(ctx, 1.8);
    ctx.fillStyle = '#e09a1f';
    for (let i = -8; i <= 8; i += 4) ctx.fillRect(-4, i, 8, 1.5);
    ctx.fillStyle = '#7d9a3a';
    ctx.beginPath();
    ctx.moveTo(0, 13);
    ctx.quadraticCurveTo(-12, 4, -6, -6);
    ctx.quadraticCurveTo(-4, 6, 0, 13);
    ctx.fill();
    ctx.restore();
    return;
  }
  const info = POWERUPS[p.kind];
  glow(ctx, sx, y, 46, info.color, 0.55);
  circle(ctx, sx, y, 20, 'rgba(255, 250, 235, 0.92)');
  ctx.beginPath();
  ctx.arc(sx, y, 20, 0, Math.PI * 2);
  ctx.lineWidth = 3;
  ctx.strokeStyle = info.color;
  ctx.stroke();
  drawPowerIcon(ctx, p.kind, sx, y, 1);
}

/** The little picture inside each power-up bubble (also used on the HUD and title). */
export function drawPowerIcon(ctx, kind, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (kind === 'shield') {
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.quadraticCurveTo(12, -10, 11, 0);
    ctx.quadraticCurveTo(8, 10, 0, 13);
    ctx.quadraticCurveTo(-8, 10, -11, 0);
    ctx.quadraticCurveTo(-12, -10, 0, -12);
    ctx.fillStyle = '#7cc6e8';
    ctx.fill();
    ink(ctx, 2);
    ellipse(ctx, 0, 0, 3, 8, '#ffffff', 0.4);
  } else if (kind === 'spice') {
    ctx.beginPath();
    ctx.ellipse(0, 2, 12, 9, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#ec7a2c';
    ctx.fill();
    ink(ctx, 2);
    ctx.fillStyle = '#5c6b2b';
    ctx.fillRect(-2, -11, 4, 6);
    ctx.fillStyle = '#fff3d6';
    ctx.beginPath();
    ctx.moveTo(-14, -2);
    ctx.lineTo(-22, -6);
    ctx.lineTo(-22, 2);
    ctx.fill();
  } else if (kind === 'smoke') {
    circle(ctx, -5, 2, 8, '#c2305a');
    circle(ctx, 5, 0, 9, '#d8486f');
    circle(ctx, 0, -6, 7, '#e86a8c');
  } else if (kind === 'wishbone') {
    ctx.strokeStyle = '#d9a72a';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-9, -11);
    ctx.quadraticCurveTo(-2, 6, 0, 12);
    ctx.quadraticCurveTo(2, 6, 9, -11);
    ctx.stroke();
  }
  ctx.restore();
}

/** A carving knife spinning through the air, with a dramatic gleaming motion swoosh. */
export function drawKnife(ctx, k) {
  ctx.strokeStyle = 'rgba(255, 248, 224, 0.78)';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  for (const [dy, len, gap] of [[-7, 68, 24], [0, 96, 18], [7, 56, 32]]) {
    ctx.beginPath();
    ctx.moveTo(k.x - gap - len, k.y + dy);
    ctx.lineTo(k.x - gap, k.y + dy);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(160, 42, 24, 0.42)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(k.x - 108, k.y - 3);
  ctx.lineTo(k.x - 20, k.y - 3);
  ctx.stroke();
  glow(ctx, k.x + 22, k.y, 38, '#fff7dc', 0.6);
  carvingKnife(ctx, k.x - 18, k.y, Math.sin(k.spin * 20) * 0.08, 1.2);
}

export function drawPin(ctx, p) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.spin);
  box(ctx, -18, -5, 36, 10, 5, '#d8b07a', 2);
  ctx.fillStyle = '#8b5a31';
  ctx.fillRect(-26, -2.5, 8, 5);
  ctx.fillRect(18, -2.5, 8, 5);
  ctx.restore();
}

export function drawBait(ctx, b) {
  ctx.save();
  ctx.translate(b.x, b.y);
  ctx.rotate(b.landed ? 1.5 : b.x * 0.05);
  ctx.beginPath();
  ctx.ellipse(0, 0, 5, 10, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#f7c637';
  ctx.fill();
  ink(ctx, 1.6);
  ctx.restore();
  if (b.landed) for (let i = 0; i < 4; i += 1) circle(ctx, b.x - 8 + i * 6, b.y + 4, 2, '#f9d55a');
}

/** The farmhouse back door: the way out to the woods at the end of the kitchen. */
export function drawBackDoor(ctx, sx) {
  ctx.fillStyle = '#1f2a3a';
  ctx.fillRect(sx, G - 190, 110, 190);
  ctx.fillStyle = '#2f4a32';
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(sx + 14 + i * 26, G);
    ctx.lineTo(sx + 26 + i * 26, G - 120);
    ctx.lineTo(sx + 38 + i * 26, G);
    ctx.fill();
  }
  circle(ctx, sx + 80, G - 156, 12, '#f7efcf');
  ctx.strokeStyle = '#6d4325';
  ctx.lineWidth = 10;
  ctx.strokeRect(sx, G - 190, 110, 190);
  label(ctx, 'FREEDOM', sx + 55, G - 204, { size: 18, heavy: true, color: '#f4d35e', align: 'center', stroke: PALETTE.ink, strokeW: 5 });
}
