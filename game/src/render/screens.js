// The menus: the title screen, the pause card and the end screens (caught, roasted or escaped),
// each with clickable buttons. Every screen returns its buttons so clicks can be matched to them.
import { GROUND_Y, PALETTE, VIEW } from '../config.js';
import { FARMER_HOLD_HAND, drawFarmer, drawTurkey, drawCarvingKnife } from './characters.js';
import { drawSceneByName } from './scenery.js';
import { FONT, hudText, panel } from './hud.js';
import { makeHazard } from '../hazards.js';
import { drawHazard } from './props.js';

function button(ctx, x, y, w, h, label, hot) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fillStyle = hot ? PALETTE.pumpkin : PALETTE.rust;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = PALETTE.ink;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(x + 6, y + 5, w - 12, h / 3);
  hudText(ctx, label, x + w / 2, y + h / 2 + 1, 20, PALETTE.cream, 'center');
  return { x, y, w, h, label };
}

function woodSign(ctx, x, y, w, h) {
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(x + 30, y + h - 4, 14, 40);
  ctx.fillRect(x + w - 44, y + h - 4, 14, 40);
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fillStyle = '#9a6a3c';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = PALETTE.ink;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(60,30,10,0.35)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + 10, y + (h / 4) * i);
    ctx.lineTo(x + w - 10, y + (h / 4) * i + 3);
    ctx.stroke();
  }
}

function bigTitle(ctx, words, x, y, size, fill, time) {
  ctx.font = `900 ${size}px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let cursor = x - ctx.measureText(words).width / 2;
  for (let i = 0; i < words.length; i += 1) {
    const ch = words[i];
    const cw = ctx.measureText(ch).width;
    const bob = Math.sin(time * 4 + i * 0.6) * 3;
    ctx.lineWidth = 8;
    ctx.strokeStyle = PALETTE.ink;
    ctx.strokeText(ch, cursor + cw / 2, y + bob);
    ctx.fillStyle = fill;
    ctx.fillText(ch, cursor + cw / 2, y + bob);
    cursor += cw;
  }
}

/** The title screen: the chase in a nutshell, the start button and the controls. */
export function drawTitle(ctx, time, best, sound) {
  drawSceneByName(ctx, 'farmyard', time * 120, time);
  // The cast mid-chase: farmer winding up, the turkey bolting, an oven blazing ahead.
  const oven = makeHazard('oven', 0, { phase: 2.6 - 0.84 });
  drawHazard(ctx, oven, -770, 0);
  drawFarmer(ctx, 200, GROUND_Y, { anim: time * 11, mode: 'windup', scale: 1.35 });
  const knifeX = 300 + ((time * 260) % 260);
  drawCarvingKnife(ctx, knifeX, GROUND_Y - 150 + Math.sin(time * 3) * 6, time * 14, 1.5);
  drawTurkey(ctx, 560, GROUND_Y - Math.abs(Math.sin(time * 5)) * 26, { anim: time * 14, scale: 1.7, scared: true });

  woodSign(ctx, 210, 22, 540, 118);
  bigTitle(ctx, 'GOBBLE GETAWAY', VIEW.width / 2, 72, 60, PALETTE.gold, time);
  hudText(ctx, 'Thanksgiving is Thursday. Pip the turkey has other plans.', VIEW.width / 2, 118, 17, PALETTE.cream, 'center');

  const buttons = [button(ctx, VIEW.width / 2 - 120, 160, 240, 56, '▶  RUN FOR IT!', Math.sin(time * 5) > 0)];
  hudText(ctx, `Best escape score: ${best}   ·   Sound ${sound ? 'on' : 'off'} (M)`, VIEW.width / 2, 234, 13, PALETTE.ink, 'center');

  panel(ctx, 40, 468, VIEW.width - 80, 62);
  hudText(ctx, '← →  pace     ↑ / Space / click  jump (again to flap)     ↓  duck · hide in hay     Shift  gobble dash     P  pause', VIEW.width / 2, 486, 14, PALETTE.cream, 'center');
  hudText(ctx, 'Outrun Farmer Hollis from the farmyard to the woods. Dodge ovens and carving knives. Hide to shake him off.', VIEW.width / 2, 512, 13, PALETTE.wheat, 'center', 'normal');
  return buttons;
}

export function drawPause(ctx) {
  ctx.fillStyle = 'rgba(20,12,8,0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, VIEW.width / 2 - 170, 170, 340, 190);
  hudText(ctx, 'Catching your breath', VIEW.width / 2, 210, 26, PALETTE.cream, 'center');
  hudText(ctx, 'The farmer is waiting too...', VIEW.width / 2, 244, 14, PALETTE.wheat, 'center', 'normal');
  return [button(ctx, VIEW.width / 2 - 100, 280, 200, 52, 'KEEP RUNNING', true)];
}

const ENDINGS = {
  caught: { title: 'CAUGHT!', line: 'Farmer Hollis has you by the drumstick.', colour: '#e2402e' },
  roasted: { title: 'ROASTED!', line: 'Out of feathers. Into the roasting pan.', colour: PALETTE.pumpkin },
  escaped: { title: 'ESCAPED!', line: 'Pip disappears into the woods. Tofurky this year!', colour: '#9fe08a' },
};

function caughtPicture(ctx, x, y, time) {
  // Farmer Hollis holds Pip up by the legs over a waiting roasting pan.
  const scale = 1.05;
  const farmerX = x - 80;
  drawFarmer(ctx, farmerX, y, { anim: time * 4, mode: 'hold', scale });
  const handX = farmerX + FARMER_HOLD_HAND.x * scale;
  const handY = y + FARMER_HOLD_HAND.y * scale;
  ctx.save();
  ctx.translate(handX, handY);
  ctx.rotate(Math.PI + Math.sin(time * 7) * 0.12);
  drawTurkey(ctx, 0, 0, { anim: time * 25, scale: 0.95, scared: true, airborne: true });
  ctx.restore();
  // Roasting pan, garnished.
  const panX = x + 82;
  ctx.fillStyle = '#7a7f88';
  ctx.beginPath();
  ctx.roundRect(panX - 60, y - 30, 120, 30, 8);
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = PALETTE.ink;
  ctx.stroke();
  ctx.fillStyle = '#5a5f68';
  ctx.fillRect(panX - 74, y - 26, 14, 6);
  ctx.fillRect(panX + 60, y - 26, 14, 6);
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.arc(panX - 36 + i * 24, y - 32, 7, 0, Math.PI * 2);
    ctx.fillStyle = i % 2 ? '#c4302b' : '#6f9a3a';
    ctx.fill();
  }
  // Speech bubble.
  panel(ctx, x + 10, y - 200, 130, 40, 'rgba(255,244,220,0.95)');
  hudText(ctx, 'Dinner at six!', x + 75, y - 180, 15, PALETTE.ink, 'center');
}

function escapedPicture(ctx, x, y, time) {
  ctx.fillStyle = '#f6efc8';
  ctx.beginPath();
  ctx.arc(x + 60, y - 150, 26, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 3; i += 1) {
    ctx.fillStyle = '#283636';
    ctx.beginPath();
    ctx.moveTo(x - 110 + i * 70, y);
    ctx.lineTo(x - 80 + i * 70, y - 120);
    ctx.lineTo(x - 50 + i * 70, y);
    ctx.fill();
  }
  drawTurkey(ctx, x, y - Math.abs(Math.sin(time * 6)) * 20, { anim: time * 10, scale: 1.2, airborne: Math.sin(time * 6) > 0.3 });
}

/** The end screen with the run's tally; returns its buttons. */
export function drawEnd(ctx, outcome, tally, time) {
  const ending = ENDINGS[outcome] ?? ENDINGS.caught;
  ctx.fillStyle = 'rgba(20,12,8,0.6)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, 110, 50, VIEW.width - 220, 440, 'rgba(42,26,18,0.92)');
  bigTitle(ctx, ending.title, VIEW.width / 2, 104, 64, ending.colour, time);
  hudText(ctx, ending.line, VIEW.width / 2, 150, 18, PALETTE.cream, 'center');

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(140, 176, 320, 220, 10);
  ctx.fillStyle = outcome === 'escaped' ? '#1f2a44' : '#f2dfb8';
  ctx.fill();
  ctx.clip();
  if (outcome === 'escaped') escapedPicture(ctx, 300, 380, time);
  else caughtPicture(ctx, 290, 386, time);
  ctx.restore();

  const rows = [
    ['Distance', `${tally.metres} m`],
    ['Corn gobbled', String(tally.corn)],
    ['Close shaves', String(tally.nearMisses)],
    ['Shook him off', `${tally.shakeOffs}×`],
    ['Score', String(tally.score)],
    ['Best', tally.newBest ? `${tally.best}  NEW!` : String(tally.best)],
  ];
  rows.forEach(([name, value], index) => {
    const y = 196 + index * 33;
    hudText(ctx, name, 490, y, 17, PALETTE.wheat, 'left', 'normal');
    hudText(ctx, value, 810, y, 19, index >= 4 ? PALETTE.gold : PALETTE.cream, 'right');
  });
  const buttons = [button(ctx, 300, 414, 200, 54, '↻  RUN AGAIN (R)', true), button(ctx, 520, 414, 140, 54, 'TITLE', false)];
  return buttons;
}
