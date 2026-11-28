// The heads-up display over the chase: feathers (lives), how close Farmer Hollis is, the route map
// from the farmyard to the woods, score and distance, corn bait and power-ups, the hiding meter,
// the stage banner, warnings at the screen edge and the big callouts.
import { ESCAPE_METRES, HOLLIS, PALETTE, PIP, STAGES } from '../config.js';
import { POWERUPS } from '../powerups.js';
import { camPoint } from '../world.js';
import { circle, glow, label, panel, roundRect } from './draw.js';
import { drawPowerIcon } from './props.js';

const STAGE_COLORS = ['#8fae3c', '#ec7a2c', '#c9a14c', '#c2305a'];
const SHORT = ['FARMYARD', 'PATCH', 'BARN', 'KITCHEN'];

function featherIcon(ctx, x, y, full) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.5);
  ctx.beginPath();
  ctx.ellipse(0, 0, 7, 17, 0, 0, Math.PI * 2);
  ctx.fillStyle = full ? '#e8782e' : 'rgba(255,255,255,0.15)';
  ctx.fill();
  if (full) {
    ctx.beginPath();
    ctx.ellipse(0, -5, 4.5, 9, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#f6c45a';
    ctx.fill();
  }
  ctx.strokeStyle = full ? '#3a1d10' : 'rgba(255,255,255,0.3)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 18);
  ctx.lineTo(0, -15);
  ctx.stroke();
  ctx.restore();
}

function hollisTag(state) {
  const h = state.hollis;
  if (h.mode === 'search') return ['SEARCHING WITH LANTERN', '#ffd27a'];
  if (h.mode === 'lost') return ['LOST YOUR TRAIL', '#bfe6a0'];
  if (h.mode === 'distracted') return ['DISTRACTED BY CORN', '#f9d55a'];
  if (h.mode === 'windup') return ['THROWING A KNIFE!', '#ff8a6a'];
  if (h.mode === 'lunge') return ['LUNGING!', '#ff6b4a'];
  if (h.mode === 'stunned') return ['TUMBLED OVER', '#bfe6a0'];
  if (h.sprintT > 0) return ['SPRINTING TO CORNER YOU', '#ff8a6a'];
  return ['CHASING', '#f6e2b8'];
}

function lifePanel(ctx, state) {
  const pip = state.pip;
  panel(ctx, 12, 12, 214, 62);
  label(ctx, 'FEATHERS', 24, 30, { size: 11, color: '#f4c27a' });
  for (let i = 0; i < PIP.maxLives; i += 1) featherIcon(ctx, 34 + i * 30, 52, i < pip.lives);
  if (pip.shield) {
    drawPowerIcon(ctx, 'shield', 168, 46, 1.1);
    label(ctx, 'SHIELD', 190, 66, { size: 10, color: '#bfe6f6', align: 'center' });
  }
  // Dash stamina.
  label(ctx, 'DASH', 150, 30, { size: 10, color: '#9fd8f0' });
  roundRect(ctx, 180, 22, 36, 8, 4);
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  ctx.fill();
  roundRect(ctx, 180, 22, 36 * pip.stamina, 8, 4);
  ctx.fillStyle = pip.stamina >= PIP.dashCost ? '#7cc6e8' : '#4a6a7a';
  ctx.fill();
}

function hollisPanel(ctx, state) {
  const h = state.hollis;
  panel(ctx, 12, 80, 214, 58);
  // A little straw-hat badge for Hollis.
  circle(ctx, 32, 106, 13, '#efbb90');
  ctx.fillStyle = '#e8c36a';
  ctx.fillRect(18, 94, 28, 5);
  ctx.fillRect(24, 86, 16, 9);
  ctx.fillStyle = '#7a4a2a';
  ctx.beginPath();
  ctx.arc(32, 112, 9, 0, Math.PI);
  ctx.fill();
  const gap = h.mode === 'search' ? null : Math.max(0, h.gap);
  label(ctx, 'FARMER HOLLIS', 54, 98, { size: 12, color: '#f4c27a' });
  label(ctx, gap === null ? 'HUNTING' : `${gap.toFixed(1)} m`, 216, 98, { size: 15, align: 'right' });
  const danger = gap === null ? 1 : 1 - Math.min(1, gap / HOLLIS.maxGap);
  roundRect(ctx, 54, 106, 162, 9, 4);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fill();
  roundRect(ctx, 54, 106, Math.max(8, 162 * danger), 9, 4);
  ctx.fillStyle = danger > 0.75 ? '#ff5a3c' : danger > 0.45 ? '#f4a23b' : '#8fc95a';
  ctx.fill();
  const [tag, color] = hollisTag(state);
  label(ctx, tag, 54, 131, { size: 11, color });
}

function routePanel(ctx, state) {
  panel(ctx, 262, 12, 436, 62);
  const x0 = 284;
  const x1 = 640;
  const y = 36;
  for (let i = 0; i < STAGES.length; i += 1) {
    const a = x0 + (STAGES[i].start / ESCAPE_METRES) * (x1 - x0);
    const b = x0 + ((STAGES[i + 1]?.start ?? ESCAPE_METRES) / ESCAPE_METRES) * (x1 - x0);
    roundRect(ctx, a, y - 5, b - a - 3, 10, 5);
    ctx.fillStyle = i <= state.stageIndex ? STAGE_COLORS[i] : 'rgba(255,255,255,0.18)';
    ctx.fill();
    label(ctx, SHORT[i], (a + b) / 2, 62, { size: 11, align: 'center', color: i === state.stageIndex ? '#fff3d6' : '#c9a983' });
  }
  // The woods at the finish.
  ctx.fillStyle = '#4f7a3a';
  ctx.beginPath();
  ctx.moveTo(652, 48);
  ctx.lineTo(664, 20);
  ctx.lineTo(676, 48);
  ctx.fill();
  label(ctx, 'WOODS', 664, 62, { size: 11, align: 'center', color: '#a8d878' });
  const at = (m) => x0 + Math.min(1, m / ESCAPE_METRES) * (x1 - x0);
  const hm = Math.max(0, state.metres - Math.max(0, state.hollis.gap));
  ctx.fillStyle = '#e8c36a';
  ctx.fillRect(at(hm) - 7, y - 16, 14, 5);
  ctx.fillRect(at(hm) - 4, y - 22, 8, 7);
  circle(ctx, at(state.metres), y, 9, '#d4e1ea');
  ctx.beginPath();
  ctx.arc(at(state.metres), y, 9, 0, Math.PI * 2);
  ctx.lineWidth = 2;
  ctx.strokeStyle = PALETTE.ink;
  ctx.stroke();
  circle(ctx, at(state.metres) + 9, y + 3, 3, '#d3252f');
}

function scorePanel(ctx, state, total, best) {
  panel(ctx, 734, 12, 214, 62);
  label(ctx, 'SCORE', 748, 32, { size: 11, color: '#f4c27a' });
  label(ctx, String(total).padStart(5, '0'), 936, 44, { size: 28, align: 'right', heavy: true });
  label(ctx, `${Math.floor(state.metres)} m of ${ESCAPE_METRES}`, 748, 64, { size: 12, color: '#f6e2b8' });
  label(ctx, `BEST ${best}`, 936, 64, { size: 12, align: 'right', color: '#f4b63b' });
}

function baitPanel(ctx, state) {
  panel(ctx, 734, 80, 214, 58);
  label(ctx, 'CORN BAIT  [E]', 748, 98, { size: 11, color: '#f4c27a' });
  for (let i = 0; i < 5; i += 1) {
    ctx.save();
    ctx.translate(756 + i * 18, 118);
    ctx.rotate(0.5);
    ctx.beginPath();
    ctx.ellipse(0, 0, 5, 9, 0, 0, Math.PI * 2);
    ctx.fillStyle = i < state.bait ? '#f7c637' : 'rgba(255,255,255,0.14)';
    ctx.fill();
    ctx.restore();
  }
  const pip = state.pip;
  if (pip.spice > 0) {
    drawPowerIcon(ctx, 'spice', 870, 116, 0.9);
    label(ctx, `SPICE ${pip.spice.toFixed(1)}s`, 936, 122, { size: 11, align: 'right', color: POWERUPS.spice.color });
  } else label(ctx, `${state.stats.corn} corn`, 936, 122, { size: 12, align: 'right', color: '#f6e2b8' });
}

function hideMeter(ctx, state) {
  if (!state.pip.hidden) return;
  const searching = state.hollis.mode === 'search';
  panel(ctx, 330, 84, 300, 54, { fill: 'rgba(24, 30, 18, 0.88)', stroke: 'rgba(200, 240, 160, 0.5)' });
  // An eye that opens as the lantern finds Pip.
  const open = Math.min(1, state.detect);
  ctx.beginPath();
  ctx.ellipse(356, 111, 16, 4 + open * 8, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#fff6e2';
  ctx.fill();
  circle(ctx, 356, 111, 3 + open * 3, open > 0.66 ? '#d62a2a' : PALETTE.ink);
  label(ctx, searching ? 'HIDDEN: hold DOWN, keep still' : 'HIDDEN: the coast is clear', 382, 104, { size: 13, color: '#d6f5a8' });
  roundRect(ctx, 382, 114, 236, 10, 5);
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  ctx.fill();
  roundRect(ctx, 382, 114, Math.max(6, 236 * open), 10, 5);
  ctx.fillStyle = open > 0.66 ? '#ff5a3c' : open > 0.33 ? '#f4a23b' : '#8fc95a';
  ctx.fill();
  label(ctx, 'SEEN', 618, 134, { size: 9, align: 'right', color: '#ffb4a2' });
}

function warnings(ctx, state) {
  const h = state.hollis;
  for (const k of state.knives) {
    if (k.x > 40) continue;
    edgeAlert(ctx, k.y, 'KNIFE!', '#ff5a3c', state.time);
  }
  if (h.mode === 'windup') {
    const offscreen = state.pip.x - HOLLIS.screenBase - h.gap * HOLLIS.screenPerMetre < 0;
    if (offscreen) edgeAlert(ctx, h.high ? 402 : 436, 'KNIFE!', '#ff8a3a', state.time);
  }
  if (state.biscuit.mode === 'warn') edgeAlert(ctx, 420, 'WOOF!', '#f4d35e', state.time);
}

function edgeAlert(ctx, y, text, color, time) {
  const pulse = 0.75 + Math.sin(time * 18) * 0.25;
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.beginPath();
  ctx.moveTo(8, y);
  ctx.lineTo(28, y - 16);
  ctx.lineTo(28, y + 16);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
  label(ctx, text, 34, y + 6, { size: 16, heavy: true, color, stroke: PALETTE.ink, strokeW: 4 });
}

function stageBanner(ctx, state) {
  const b = state.banner;
  if (b.t <= 0) return;
  const stage = STAGES[b.index];
  const a = Math.min(1, b.t / 0.4, (2.6 - b.t) / 0.3);
  ctx.save();
  ctx.globalAlpha = Math.max(0, a);
  panel(ctx, 250, 170, 460, 92, { fill: 'rgba(52, 24, 14, 0.9)', stroke: STAGE_COLORS[b.index], line: 3, r: 16 });
  label(ctx, `STAGE ${b.index + 1} OF ${STAGES.length}`, 480, 196, { size: 13, align: 'center', color: STAGE_COLORS[b.index] });
  label(ctx, stage.name.toUpperCase(), 480, 228, { size: 28, align: 'center', heavy: true });
  label(ctx, stage.blurb, 480, 251, { size: 14, align: 'center', color: '#f6e2b8' });
  ctx.restore();
}

function floating(ctx, state) {
  const fx = state.fx;
  for (const t of fx.texts) {
    // Score pops float where the chase cam shows the spot they came from.
    const at = state.cam ? camPoint(state, t.x, t.y) : t;
    ctx.save();
    ctx.globalAlpha = Math.min(1, t.life * 2);
    label(ctx, t.text, Math.max(70, Math.min(890, at.x)), at.y, { size: 15, align: 'center', color: t.color, stroke: PALETTE.ink, strokeW: 4 });
    ctx.restore();
  }
  const c = fx.callout;
  if (c) {
    const a = Math.min(1, c.t / 0.3);
    const grow = 1 + Math.max(0, c.t - 1.3) * 0.6;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(480, 300);
    ctx.scale(grow, grow);
    glow(ctx, 0, -14, 200, c.color, 0.3);
    label(ctx, c.word, 0, 0, { size: 52, heavy: true, align: 'center', color: c.color, stroke: PALETTE.ink, strokeW: 8 });
    if (c.sub) label(ctx, c.sub, 0, 30, { size: 17, align: 'center', color: '#fff3d6', stroke: PALETTE.ink, strokeW: 4 });
    ctx.restore();
  }
}

/** Draws the whole HUD for a run in play. */
export function drawHud(ctx, state, total, best) {
  lifePanel(ctx, state);
  hollisPanel(ctx, state);
  routePanel(ctx, state);
  scorePanel(ctx, state, total, best);
  baitPanel(ctx, state);
  hideMeter(ctx, state);
  warnings(ctx, state);
  stageBanner(ctx, state);
  floating(ctx, state);
}
