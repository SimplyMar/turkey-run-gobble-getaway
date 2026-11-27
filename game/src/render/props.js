// Drawings of everything on the course: hay bales, fences, mud, washing lines, haystacks,
// pumpkins, scarecrows, apple barrels, ovens and their fire, gravy pots, knife racks, hanging pans,
// pantries, corn and lucky feathers.
import { GROUND_Y, PALETTE } from '../config.js';
import { OVEN_JET_HEIGHT, OVEN_JET_LENGTH, hazardBox, ovenMood } from '../hazards.js';
import { drawCarvingKnife } from './characters.js';

function strokeInk(ctx, width = 2) {
  ctx.lineWidth = width;
  ctx.strokeStyle = PALETTE.ink;
  ctx.stroke();
}

function bale(ctx, left, top, w, h) {
  ctx.beginPath();
  ctx.roundRect(left, top, w, h, 6);
  ctx.fillStyle = '#e2b453';
  ctx.fill();
  strokeInk(ctx);
  ctx.strokeStyle = '#b8862f';
  ctx.lineWidth = 1.5;
  for (let i = 6; i < h; i += 7) {
    ctx.beginPath();
    ctx.moveTo(left + 4, top + i);
    ctx.lineTo(left + w - 4, top + i + 2);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.rust;
  ctx.fillRect(left + w * 0.25, top, 4, h);
  ctx.fillRect(left + w * 0.7, top, 4, h);
}

function fence(ctx, left, top, w, h) {
  ctx.fillStyle = '#9a6a3c';
  ctx.beginPath();
  ctx.moveTo(left, top + 8);
  ctx.lineTo(left + w / 2, top);
  ctx.lineTo(left + w, top + 8);
  ctx.lineTo(left + w, top + h);
  ctx.lineTo(left, top + h);
  ctx.closePath();
  ctx.fill();
  strokeInk(ctx);
  ctx.fillStyle = '#7d522c';
  ctx.fillRect(left - 20, top + 18, w + 40, 9);
  ctx.fillRect(left - 20, top + 44, w + 40, 9);
}

function mud(ctx, left, w) {
  ctx.fillStyle = '#5a3a22';
  ctx.beginPath();
  ctx.ellipse(left + w / 2, GROUND_Y + 2, w / 2, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a5434';
  ctx.beginPath();
  ctx.ellipse(left + w / 2 - 10, GROUND_Y, w / 3, 4, 0, 0, Math.PI * 2);
  ctx.fill();
}

function laundry(ctx, left, top, w, h, time) {
  ctx.strokeStyle = '#5b4632';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(left - 60, top - 18);
  ctx.quadraticCurveTo(left + w / 2, top - 4, left + w + 60, top - 18);
  ctx.stroke();
  const colours = [PALETTE.cream, '#c9553b', '#e7c26a'];
  const sway = Math.sin(time * 3) * 4;
  for (let i = 0; i < 3; i += 1) {
    const x = left + i * (w / 3);
    ctx.beginPath();
    ctx.moveTo(x + 2, top - 10);
    ctx.lineTo(x + w / 3 - 2, top - 10);
    ctx.lineTo(x + w / 3 - 2 + sway, top + h);
    ctx.lineTo(x + 2 + sway, top + h - 6);
    ctx.closePath();
    ctx.fillStyle = colours[i];
    ctx.fill();
    strokeInk(ctx, 1.5);
  }
}

function haystack(ctx, left, top, w, h) {
  ctx.beginPath();
  ctx.moveTo(left, top + h);
  ctx.quadraticCurveTo(left - 6, top + 10, left + w / 2, top);
  ctx.quadraticCurveTo(left + w + 6, top + 10, left + w, top + h);
  ctx.closePath();
  ctx.fillStyle = '#e5bf5c';
  ctx.fill();
  strokeInk(ctx);
  ctx.strokeStyle = '#b58a35';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 14; i += 1) {
    const x = left + 10 + ((i * 37) % (w - 20));
    const y = top + 18 + ((i * 23) % (h - 26));
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 8, y + 10);
    ctx.stroke();
  }
}

function pumpkin(ctx, left, top, w, h) {
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.ellipse(left + w * (0.3 + i * 0.2), top + h / 2 + 2, w * 0.24, h / 2 - 1, 0, 0, Math.PI * 2);
    ctx.fillStyle = i === 1 ? '#f08a33' : '#d96a24';
    ctx.fill();
    strokeInk(ctx, 1.5);
  }
  ctx.fillStyle = '#5d6b2a';
  ctx.fillRect(left + w / 2 - 3, top - 7, 6, 10);
}

function scarecrow(ctx, left, top, w, h, time) {
  const cx = left + w / 2;
  ctx.fillStyle = '#7d522c';
  ctx.fillRect(cx - 3, top + 20, 6, h - 20);
  ctx.fillRect(cx - 34, top + 34, 68, 6);
  ctx.save();
  ctx.translate(cx, top + 40);
  ctx.rotate(Math.sin(time * 1.5) * 0.04);
  ctx.fillStyle = '#5f7f4a';
  ctx.beginPath();
  ctx.moveTo(-30, -6);
  ctx.lineTo(30, -6);
  ctx.lineTo(18, 34);
  ctx.lineTo(-18, 34);
  ctx.closePath();
  ctx.fill();
  strokeInk(ctx, 1.5);
  ctx.restore();
  ctx.beginPath();
  ctx.arc(cx, top + 18, 14, 0, Math.PI * 2);
  ctx.fillStyle = '#d8c08a';
  ctx.fill();
  strokeInk(ctx, 1.5);
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(cx - 6, top + 14, 3, 3);
  ctx.fillRect(cx + 4, top + 14, 3, 3);
  ctx.fillStyle = '#6b4a2a';
  ctx.fillRect(cx - 20, top + 2, 40, 5);
  ctx.fillRect(cx - 11, top - 10, 22, 13);
}

function barrel(ctx, left, top, w, h) {
  ctx.beginPath();
  ctx.roundRect(left, top + 10, w, h - 10, 12);
  ctx.fillStyle = '#9c6236';
  ctx.fill();
  strokeInk(ctx);
  ctx.fillStyle = '#4a4a4a';
  ctx.fillRect(left, top + 26, w, 5);
  ctx.fillRect(left, top + h - 20, w, 5);
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.arc(left + 14 + i * 14, top + 10, 8, 0, Math.PI * 2);
    ctx.fillStyle = i % 2 ? '#c4302b' : '#d94b2b';
    ctx.fill();
    strokeInk(ctx, 1);
  }
}

function oven(ctx, hazard, left, top, w, h, time) {
  const mood = ovenMood(hazard, time);
  // Enamel body on little iron feet.
  ctx.fillStyle = '#2b2b2f';
  ctx.fillRect(left + 6, top + h - 8, 10, 8);
  ctx.fillRect(left + w - 16, top + h - 8, 10, 8);
  ctx.beginPath();
  ctx.roundRect(left, top, w, h - 6, 8);
  ctx.fillStyle = '#efe3c8';
  ctx.fill();
  strokeInk(ctx, 2.5);
  ctx.fillStyle = '#3a3a40';
  ctx.fillRect(left, top, w, 12);
  // Knobs.
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.arc(left + 16 + i * 20, top + 20, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#3a3a40';
    ctx.fill();
  }
  // Door window: dark when cool, glowing before it blasts, white-hot during.
  const glow = mood === 'cool' ? '#3d2a22' : mood === 'glow' ? '#f08a33' : '#ffe08a';
  ctx.beginPath();
  ctx.roundRect(left + 14, top + 32, w - 28, h - 50, 6);
  ctx.fillStyle = glow;
  ctx.fill();
  strokeInk(ctx, 2);
  ctx.fillStyle = PALETTE.steel;
  ctx.fillRect(left + 18, top + 28, w - 36, 4);
  if (mood === 'glow') {
    ctx.fillStyle = 'rgba(255,140,50,0.35)';
    ctx.beginPath();
    ctx.ellipse(left + w / 2, top - 4, w / 2, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff5a2a';
    ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', left + w / 2, top - 14);
  }
  if (mood === 'flame') {
    // The door hangs open and a jet of fire rolls across the floor toward the turkey.
    ctx.fillStyle = '#3a3a40';
    ctx.beginPath();
    ctx.moveTo(left + 4, top + h - 14);
    ctx.lineTo(left - 26, top + h - 2);
    ctx.lineTo(left - 22, top + h + 4);
    ctx.lineTo(left + 6, top + h - 6);
    ctx.fill();
    const base = GROUND_Y;
    for (let layer = 0; layer < 2; layer += 1) {
      const reach = OVEN_JET_LENGTH * (layer ? 0.7 : 1);
      const height = OVEN_JET_HEIGHT * (layer ? 0.55 : 1);
      ctx.beginPath();
      ctx.moveTo(left + 10, base);
      for (let i = 0; i <= 8; i += 1) {
        const fx = left + 10 - (reach / 8) * i;
        const lick = Math.sin(time * 28 + i * 1.7 + layer) * 7;
        ctx.lineTo(fx, base - height * (1 - (i / 8) * 0.6) - lick);
      }
      ctx.lineTo(left + 10 - reach - 12, base);
      ctx.closePath();
      ctx.fillStyle = layer ? '#ffe36a' : '#ff7a1a';
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,120,40,0.25)';
    ctx.beginPath();
    ctx.ellipse(left - OVEN_JET_LENGTH / 2, base - 10, OVEN_JET_LENGTH * 0.75, 40, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function pot(ctx, left, top, w, h, time) {
  ctx.fillStyle = '#3a3a40';
  ctx.fillRect(left + 4, top + h - 8, w - 8, 8);
  ctx.beginPath();
  ctx.roundRect(left, top + 8, w, h - 16, 8);
  ctx.fillStyle = '#7a7f88';
  ctx.fill();
  strokeInk(ctx);
  ctx.fillStyle = '#8a4a1e';
  ctx.beginPath();
  ctx.ellipse(left + w / 2, top + 10, w / 2 - 3, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i += 1) {
    const sx = left + 12 + i * 16;
    const rise = (time * 30 + i * 12) % 36;
    ctx.beginPath();
    ctx.moveTo(sx, top - rise);
    ctx.quadraticCurveTo(sx + 6, top - rise - 8, sx, top - rise - 16);
    ctx.stroke();
  }
}

function rack(ctx, left, top, w, h, fired) {
  ctx.beginPath();
  ctx.roundRect(left, top, w, h, 4);
  ctx.fillStyle = '#7d522c';
  ctx.fill();
  strokeInk(ctx);
  const handles = fired ? 3 : 5;
  for (let i = 0; i < handles; i += 1) {
    ctx.fillStyle = '#3a2416';
    ctx.fillRect(left + 8 + i * 12, top - 12, 6, 14);
  }
  if (!fired) {
    ctx.fillStyle = '#ff5a2a';
    ctx.font = 'bold 16px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('⚠', left + w / 2, top - 18);
  }
}

function shelf(ctx, left, top, w, h) {
  ctx.fillStyle = '#5b4632';
  ctx.fillRect(left - 10, top - 14, w + 20, 6);
  const sizes = [26, 32, 22];
  let x = left + 6;
  for (const size of sizes) {
    ctx.strokeStyle = '#5b4632';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + size / 2, top - 10);
    ctx.lineTo(x + size / 2, top + 6);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + size / 2, top + 10 + size / 2, size / 2, 0, Math.PI * 2);
    ctx.fillStyle = '#c4703a';
    ctx.fill();
    strokeInk(ctx, 1.5);
    ctx.fillStyle = '#6b3a1a';
    ctx.fillRect(x + size / 2 - 3, top + 4, 6, 10);
    x += size + 8;
  }
  void h;
}

function pantry(ctx, left, top, w, h) {
  ctx.beginPath();
  ctx.roundRect(left, top, w, h, 4);
  ctx.fillStyle = '#a8703f';
  ctx.fill();
  strokeInk(ctx, 2.5);
  ctx.strokeStyle = '#7d522c';
  ctx.lineWidth = 3;
  ctx.strokeRect(left + 8, top + 8, w / 2 - 12, h - 16);
  ctx.strokeRect(left + w / 2 + 4, top + 8, w / 2 - 12, h - 16);
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(left + w / 2 - 8, top + h / 2, 3, 0, Math.PI * 2);
  ctx.arc(left + w / 2 + 8, top + h / 2, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PANTRY', left + w / 2, top + 22);
}

export function drawCorn(ctx, x, y, time) {
  const bob = Math.sin(time * 4 + x * 0.05) * 3;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.rotate(0.3);
  ctx.beginPath();
  ctx.ellipse(0, 0, 7, 14, 0, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.gold;
  ctx.fill();
  strokeInk(ctx, 1.2);
  ctx.fillStyle = '#d99a20';
  for (let i = -9; i < 10; i += 5) {
    ctx.fillRect(-4, i, 3, 2);
    ctx.fillRect(1, i + 2, 3, 2);
  }
  ctx.fillStyle = '#6f9a3a';
  ctx.beginPath();
  ctx.moveTo(0, 14);
  ctx.quadraticCurveTo(-14, 6, -10, -8);
  ctx.quadraticCurveTo(-4, 6, 0, 14);
  ctx.moveTo(0, 14);
  ctx.quadraticCurveTo(14, 6, 10, -8);
  ctx.quadraticCurveTo(4, 6, 0, 14);
  ctx.fill();
  ctx.restore();
}

function feather(ctx, x, y, time) {
  ctx.save();
  ctx.translate(x, y + Math.sin(time * 3) * 5);
  ctx.rotate(0.5);
  ctx.shadowColor = '#ffe08a';
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.ellipse(0, 0, 7, 17, 0, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.gold;
  ctx.fill();
  ctx.restore();
}

/** Draws one course item at its screen position. */
export function drawHazard(ctx, hazard, scroll, time) {
  const box = hazardBox(hazard);
  const left = box.left - scroll;
  const top = box.top;
  const w = hazard.w;
  const h = hazard.h;
  switch (hazard.kind) {
    case 'bale':
      return bale(ctx, left, top, w, h);
    case 'fence':
      return fence(ctx, left, top, w, h);
    case 'mud':
      return mud(ctx, left, w);
    case 'laundry':
      return laundry(ctx, left, top, w, h, time);
    case 'haystack':
      return haystack(ctx, left, top, w, h);
    case 'pumpkin':
      return pumpkin(ctx, left, top, w, h);
    case 'scarecrow':
      return scarecrow(ctx, left, top, w, h, time);
    case 'barrel':
      return barrel(ctx, left, top, w, h);
    case 'oven':
      return oven(ctx, hazard, left, top, w, h, time);
    case 'pot':
      return pot(ctx, left, top, w, h, time);
    case 'rack':
      return rack(ctx, left, top, w, h, hazard.fired);
    case 'shelf':
      return shelf(ctx, left, top, w, h);
    case 'pantry':
      return pantry(ctx, left, top, w, h);
    case 'corn':
      return drawCorn(ctx, left + w / 2, top + h / 2, time);
    case 'feather':
      return feather(ctx, left + w / 2, top + h / 2, time);
    default:
      return undefined;
  }
}

/** A flying carving knife: thrown ones tumble, rack ones fly point first. */
export function drawFlyingKnife(ctx, knife) {
  const angle = knife.fromRack ? Math.PI : knife.spin;
  drawCarvingKnife(ctx, knife.x, knife.y, angle, 1.1);
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  const tail = knife.vx > 0 ? -1 : 1;
  ctx.moveTo(knife.x + tail * 20, knife.y);
  ctx.lineTo(knife.x + tail * 60, knife.y);
  ctx.stroke();
}
