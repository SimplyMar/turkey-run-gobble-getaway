// The menus: the title poster with the cast, the route and the run's challenges; the pause card;
// and the end screen for caught or escaped, with its grade, the run ledger and the restart buttons.
import { GROUND_Y, PALETTE, STAGES } from '../config.js';
import { HAZARDS } from '../hazards.js';
import { POWERUPS, POWER_KINDS } from '../powerups.js';
import { drawBackdrop, drawMood } from './backdrop.js';
import { carvingKnife, drawBiscuit, drawHollis, drawMarge, drawPip } from './cast.js';
import { circle, glow, groundShadow, label, panel, roundRect } from './draw.js';
import { drawHazard, drawPowerIcon } from './props.js';

export const BUTTONS = {
  play: { x: 372, y: 192, w: 216, h: 52 },
  again: { x: 486, y: 446, w: 196, h: 48 },
  title: { x: 700, y: 446, w: 124, h: 48 },
};

export function inButton(name, p) {
  const b = BUTTONS[name];
  return p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h;
}

function button(ctx, name, text, color, hot) {
  const b = BUTTONS[name];
  ctx.save();
  if (hot) {
    ctx.translate(b.x + b.w / 2, b.y + b.h / 2);
    ctx.scale(1.04, 1.04);
    ctx.translate(-(b.x + b.w / 2), -(b.y + b.h / 2));
  }
  roundRect(ctx, b.x, b.y + 5, b.w, b.h, 14);
  ctx.fillStyle = 'rgba(40, 15, 8, 0.6)';
  ctx.fill();
  roundRect(ctx, b.x, b.y, b.w, b.h, 14);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = PALETTE.ink;
  ctx.stroke();
  roundRect(ctx, b.x + 6, b.y + 5, b.w - 12, b.h * 0.36, 10);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fill();
  label(ctx, text, b.x + b.w / 2, b.y + b.h / 2 + 1, { size: b.h > 50 ? 22 : 18, heavy: true, align: 'center', base: 'middle', stroke: PALETTE.ink, strokeW: 4 });
  ctx.restore();
}

function woodSign(ctx, x, y, w, h) {
  ctx.fillStyle = '#5a341e';
  ctx.fillRect(x + 50, y + h - 10, 16, 40);
  ctx.fillRect(x + w - 66, y + h - 10, 16, 40);
  roundRect(ctx, x, y, w, h, 16);
  ctx.fillStyle = '#9a5f34';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = PALETTE.ink;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(70, 35, 15, 0.45)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + 10, y + (h / 4) * i);
    ctx.lineTo(x + w - 10, y + (h / 4) * i);
    ctx.stroke();
  }
  for (const [nx, ny] of [[x + 16, y + 16], [x + w - 16, y + 16], [x + 16, y + h - 16], [x + w - 16, y + h - 16]]) circle(ctx, nx, ny, 4, '#d9b25a');
}

function ribbon(ctx, text, cx, y, w, color) {
  ctx.fillStyle = '#6e1424';
  ctx.beginPath();
  ctx.moveTo(cx - w / 2 - 26, y + 4);
  ctx.lineTo(cx - w / 2 + 6, y + 4);
  ctx.lineTo(cx - w / 2 + 6, y + 34);
  ctx.lineTo(cx - w / 2 - 26, y + 34);
  ctx.lineTo(cx - w / 2 - 14, y + 19);
  ctx.closePath();
  ctx.moveTo(cx + w / 2 + 26, y + 4);
  ctx.lineTo(cx + w / 2 - 6, y + 4);
  ctx.lineTo(cx + w / 2 - 6, y + 34);
  ctx.lineTo(cx + w / 2 + 26, y + 34);
  ctx.lineTo(cx + w / 2 + 14, y + 19);
  ctx.closePath();
  ctx.fill();
  roundRect(ctx, cx - w / 2, y, w, 32, 4);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = PALETTE.ink;
  ctx.stroke();
  label(ctx, text, cx, y + 17, { size: 17, heavy: true, align: 'center', base: 'middle', color: '#fff3d6' });
}

function nameTag(ctx, text, sub, cx, y) {
  const w = Math.max(110, text.length * 9 + 24);
  panel(ctx, cx - w / 2, y, w, 34, { r: 8, fill: 'rgba(52, 26, 14, 0.9)' });
  label(ctx, text, cx, y + 15, { size: 13, heavy: true, align: 'center', color: '#f4d35e' });
  label(ctx, sub, cx, y + 29, { size: 10, align: 'center', color: '#f6e2b8' });
}

/** The title screen: a poster of the chase with the cast, route, challenges and controls. */
export function drawTitle(ctx, view) {
  const t = view.time;
  drawBackdrop(ctx, 0, t * 60, t);
  drawMood(ctx, 0);
  ctx.fillStyle = 'rgba(60, 25, 10, 0.12)';
  ctx.fillRect(0, 0, 960, 540);

  woodSign(ctx, 214, 12, 532, 142);
  label(ctx, 'GOBBLE', 480, 74, { size: 56, heavy: true, align: 'center', color: '#ffc845', stroke: PALETTE.ink, strokeW: 10 });
  label(ctx, 'GETAWAY', 480, 132, { size: 56, heavy: true, align: 'center', color: '#ff9a3c', stroke: PALETTE.ink, strokeW: 10 });
  ribbon(ctx, 'PIP vs. THE HOLLIS FARM', 480, 146, 330, PALETTE.cranberry);
  button(ctx, 'play', 'RUN FOR IT!', '#e2582c', view.hot === 'play');
  label(ctx, `Enter or click  ·  Best ${view.best}${view.bestGrade ? `  ·  Top grade ${view.bestGrade}` : ''}`, 480, 264, { size: 13, align: 'center', color: '#3a1d10' });

  // Top left: this run's challenges.
  panel(ctx, 10, 10, 182, 158);
  label(ctx, 'CHALLENGES', 22, 32, { size: 13, heavy: true, color: '#f4d35e' });
  view.goals.forEach((goal, i) => {
    const y = 58 + i * 28;
    roundRect(ctx, 20, y - 13, 16, 16, 4);
    ctx.fillStyle = goal.done ? '#8fc95a' : 'rgba(255,255,255,0.12)';
    ctx.fill();
    ctx.strokeStyle = '#f6e2b8';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    if (goal.done) label(ctx, '✓', 28, y, { size: 13, align: 'center', color: '#1d3a10' });
    label(ctx, goal.text, 42, y, { size: 11, color: '#fff3d6' });
  });
  label(ctx, `Medals ${view.medals}  ·  Runs ${view.runs}`, 22, 154, { size: 11, color: '#f4c27a' });

  // Top right: the route and what is on it.
  panel(ctx, 768, 10, 182, 158);
  label(ctx, 'THE ROUTE', 780, 32, { size: 13, heavy: true, color: '#f4d35e' });
  const colors = ['#8fae3c', '#ec7a2c', '#c9a14c', '#c2305a'];
  STAGES.forEach((stage, i) => {
    const y = 54 + i * 20;
    circle(ctx, 786, y - 4, 5, colors[i]);
    label(ctx, stage.name, 796, y, { size: 12 });
  });
  label(ctx, '→ back door to the woods', 780, 136, { size: 11, color: '#a8d878' });
  label(ctx, `${Object.keys(HAZARDS).length} obstacles · ${POWER_KINDS.length} power-ups`, 780, 154, { size: 10, color: '#f4c27a' });

  // The cast, mid-chase.
  const g = GROUND_Y;
  groundShadow(ctx, 132, g + 2, 46);
  drawHollis(ctx, 132, g, { s: 1.22, stride: t * 9, pose: 'windup', time: t });
  groundShadow(ctx, 282, g + 2, 34);
  drawBiscuit(ctx, 282, g, { s: 1.25, stride: t * 16, mode: 'run' });
  carvingKnife(ctx, 262, 318, 0.04, 1.5);
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.fillRect(170, 315, 80, 4);
  ctx.fillRect(150, 324, 56, 2);
  groundShadow(ctx, 486, g + 2, 52);
  drawPip(ctx, 486, g - 12, { s: 2.05, stride: t * 12, air: true, flap: t * 2, scared: true });
  drawHazard(ctx, { kind: 'oven', phase: 0 }, 610, 0.3);
  drawMarge(ctx, 810, g - 66, { s: 1.1, time: t });
  roundRect(ctx, 744, g - 70, 132, 70, 4);
  ctx.fillStyle = '#9a5f34';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = PALETTE.ink;
  ctx.stroke();
  ctx.fillStyle = '#efe6d6';
  ctx.fillRect(738, g - 76, 144, 10);
  nameTag(ctx, 'FARMER HOLLIS', 'carving knife, lantern', 132, 462);
  nameTag(ctx, 'BISCUIT', 'the beagle', 282, 462);
  nameTag(ctx, 'PIP', 'the turkey: you', 480, 462);
  nameTag(ctx, 'THE OVEN', 'Thanksgiving dinner', 656, 462);
  nameTag(ctx, 'AUNT MARGE', 'rolling pin', 812, 462);

  panel(ctx, 16, 504, 928, 30, { r: 8, fill: 'rgba(40, 20, 12, 0.88)' });
  label(ctx, '← → pace   ↑ / Space / click  jump, again to flap   ↓ duck · hold in cover to HIDE   Shift  dash   E / right-click  toss corn bait   P pause   M sound', 480, 524, { size: 12, align: 'center', color: '#f6e2b8' });
}

export function drawPause(ctx) {
  ctx.fillStyle = 'rgba(20, 10, 6, 0.55)';
  ctx.fillRect(0, 0, 960, 540);
  panel(ctx, 330, 190, 300, 150, { r: 18 });
  label(ctx, 'PAUSED', 480, 248, { size: 40, heavy: true, align: 'center', color: '#f4d35e' });
  label(ctx, 'P to run on  ·  R to restart', 480, 290, { size: 15, align: 'center' });
  label(ctx, 'Hollis is catching his breath too.', 480, 318, { size: 13, align: 'center', color: '#f4c27a' });
}

function escapeArt(ctx, x, y, w, h, t) {
  ctx.save();
  roundRect(ctx, x, y, w, h, 12);
  ctx.clip();
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#1d1840');
  g.addColorStop(1, '#5a3a5e');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  circle(ctx, x + w - 60, y + 50, 26, '#f7efcf');
  glow(ctx, x + w - 60, y + 50, 90, '#f7efcf', 0.3);
  // The farmhouse far behind, its kitchen window lit.
  ctx.fillStyle = '#2a1e2e';
  ctx.fillRect(x + 20, y + h - 90, 80, 50);
  ctx.beginPath();
  ctx.moveTo(x + 14, y + h - 90);
  ctx.lineTo(x + 60, y + h - 124);
  ctx.lineTo(x + 106, y + h - 90);
  ctx.fill();
  ctx.fillStyle = '#ffcf6a';
  ctx.fillRect(x + 40, y + h - 76, 16, 14);
  for (let i = 0; i < 6; i += 1) {
    const tx = x + 120 + i * 34;
    ctx.fillStyle = i % 2 ? '#2f4a32' : '#3d5c3a';
    ctx.beginPath();
    ctx.moveTo(tx, y + h - 34);
    ctx.lineTo(tx + 20, y + h - 120 - (i % 3) * 14);
    ctx.lineTo(tx + 40, y + h - 34);
    ctx.fill();
  }
  ctx.fillStyle = '#3a2a22';
  ctx.fillRect(x, y + h - 36, w, 36);
  drawPip(ctx, x + w * 0.52, y + h - 36, { s: 1.35, stride: t * 12, scared: false });
  label(ctx, 'Free!', x + w * 0.52 + 44, y + h - 108, { size: 18, heavy: true, color: '#f4d35e', stroke: PALETTE.ink, strokeW: 4 });
  ctx.restore();
}

function caughtArt(ctx, x, y, w, h, t) {
  ctx.save();
  roundRect(ctx, x, y, w, h, 12);
  ctx.clip();
  ctx.fillStyle = '#f2d9a8';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#c4602f';
  ctx.fillRect(x, y + h - 30, w, 30);
  drawHollis(ctx, x + 90, y + h - 24, { s: 0.92, pose: 'grab', time: t });
  ctx.save();
  ctx.translate(x + 150, y + h - 112);
  ctx.rotate(Math.PI * 0.85);
  drawPip(ctx, 0, 0, { s: 1, scared: true });
  ctx.restore();
  roundRect(ctx, x + w - 130, y + h - 54, 110, 24, 8);
  ctx.fillStyle = '#8d9097';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = PALETTE.ink;
  ctx.stroke();
  for (let i = 0; i < 4; i += 1) circle(ctx, x + w - 112 + i * 24, y + h - 58, 7, i % 2 ? '#c0392b' : '#7d9a3a');
  label(ctx, 'Dinner at six!', x + w - 76, y + 40, { size: 15, heavy: true, align: 'center', color: PALETTE.cranberry });
  ctx.restore();
}

/** The end screen over the frozen last frame of the run. */
export function drawEnd(ctx, view) {
  const r = view.tally;
  const escaped = r.outcome === 'escaped';
  const appear = Math.min(1, view.time / 0.35);
  ctx.fillStyle = `rgba(22, 10, 6, ${0.6 * appear})`;
  ctx.fillRect(0, 0, 960, 540);
  ctx.save();
  ctx.globalAlpha = appear;
  panel(ctx, 110, 26, 740, 486, { r: 20, fill: 'rgba(48, 24, 14, 0.95)', stroke: escaped ? '#f4d35e' : '#e2582c', line: 3 });
  label(ctx, escaped ? 'ESCAPED!' : 'CAUGHT!', 480, 92, { size: 56, heavy: true, align: 'center', color: escaped ? '#f4d35e' : '#ff5a3c', stroke: PALETTE.ink, strokeW: 8 });
  label(ctx, escaped ? 'Pip is out the back door and gone into the woods.' : 'Farmer Hollis has you by the drumstick.', 480, 122, { size: 16, align: 'center' });

  // Grade medal.
  const mx = 776;
  const my = 76;
  glow(ctx, mx, my, 70, escaped ? '#f4d35e' : '#e2582c', 0.35);
  circle(ctx, mx, my, 38, escaped ? '#f4b63b' : '#b4432a');
  ctx.beginPath();
  ctx.arc(mx, my, 38, 0, Math.PI * 2);
  ctx.lineWidth = 4;
  ctx.strokeStyle = PALETTE.ink;
  ctx.stroke();
  label(ctx, r.grade.mark, mx, my + 16, { size: 44, heavy: true, align: 'center', color: '#fff3d6', stroke: PALETTE.ink, strokeW: 5 });
  label(ctx, r.grade.title.toUpperCase(), mx, my + 56, { size: 12, heavy: true, align: 'center', color: '#f4d35e' });

  const artX = 140;
  if (escaped) escapeArt(ctx, artX, 146, 320, 196, view.time);
  else caughtArt(ctx, artX, 146, 320, 196, view.time);

  // Challenges under the picture.
  label(ctx, 'CHALLENGES', artX, 372, { size: 12, heavy: true, color: '#f4d35e' });
  r.goals.forEach((goal, i) => {
    const y = 394 + i * 22;
    label(ctx, goal.done ? '✓' : '○', artX + 6, y, { size: 14, align: 'center', color: goal.done ? '#8fc95a' : '#a08a70' });
    label(ctx, goal.text, artX + 20, y, { size: 13, color: goal.done ? '#d6f5a8' : '#c9b393' });
  });

  // The run ledger.
  const rows = [
    ['Distance', `${r.metres} m`],
    ['Golden corn', String(r.corn)],
    ['Close shaves', String(r.nearMisses)],
    ['Hides · shake-offs', `${r.hides} · ${r.shakeOffs}`],
    ['Knives dodged', String(r.knives)],
    ['Ovens leapt', String(r.ovens)],
    ['Biscuit baited', String(r.dog)],
    ['Feather bonus', escaped ? `+${r.featherBonus}` : '—'],
  ];
  const lx = 492;
  rows.forEach(([name, value], i) => {
    const y = 160 + i * 28;
    if (i % 2 === 0) {
      ctx.fillStyle = 'rgba(255, 230, 190, 0.06)';
      ctx.fillRect(lx - 8, y - 18, 340, 26);
    }
    label(ctx, name, lx, y, { size: 15, color: '#f4c27a', bold: false });
    label(ctx, value, lx + 324, y, { size: 15, align: 'right' });
  });
  ctx.fillStyle = 'rgba(244, 211, 94, 0.5)';
  ctx.fillRect(lx - 8, 384, 340, 2);
  label(ctx, 'SCORE', lx, 416, { size: 18, heavy: true, color: '#f4d35e' });
  label(ctx, String(r.score), lx + 324, 418, { size: 30, heavy: true, align: 'right', color: '#fff3d6' });
  label(ctx, r.newBest ? 'NEW BEST!' : `Best ${r.best}`, lx + 324, 436, { size: 12, align: 'right', color: r.newBest ? '#8fc95a' : '#f4b63b' });
  button(ctx, 'again', 'RUN AGAIN (R)', '#e2582c', view.hot === 'again');
  button(ctx, 'title', 'TITLE', '#8b5a31', view.hot === 'title');
  ctx.restore();
}

export function powerLegend(ctx, x, y) {
  POWER_KINDS.forEach((kind, i) => {
    drawPowerIcon(ctx, kind, x + i * 60, y, 0.8);
    label(ctx, POWERUPS[kind].short, x + i * 60, y + 22, { size: 9, align: 'center' });
  });
}
