// Draws one frame of the chase from the run's state: the stage backdrop, obstacles, pickups, the
// farm crew (with Hollis's lantern cone when he searches), Pip, flying knives and rolling pins,
// particles and the stage mood. The HUD and menus are drawn over it by hud.js and screens.js.
import { ESCAPE_METRES, GROUND_Y, HOLLIS, PIP, PX_PER_METRE, STAGES } from '../config.js';
import { HAZARDS } from '../hazards.js';
import { hollisScreenX } from '../pursuers.js';
import { CAM_FOCUS, camPoint } from '../world.js';
import { drawBackdrop, drawMood } from './backdrop.js';
import { drawBiscuit, drawHollis, drawPip, drawPipPeek } from './cast.js';
import { bubble, ellipse, groundShadow, label, panel } from './draw.js';
import { drawBackDoor, drawBait, drawHazard, drawKnife, drawPickup, drawPin } from './props.js';

const POSES = { chase: 'run', windup: 'windup', lunge: 'lunge', stunned: 'lost', search: 'search', lost: 'lost', distracted: 'distracted', grab: 'grab' };

function lanternCone(ctx, x, reach) {
  const lx = x - 6;
  const ly = GROUND_Y - 60;
  const g = ctx.createLinearGradient(lx, 0, lx + reach, 0);
  g.addColorStop(0, 'rgba(255, 214, 120, 0.55)');
  g.addColorStop(1, 'rgba(255, 214, 120, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(lx, ly);
  ctx.lineTo(lx + reach, ly - 110);
  ctx.lineTo(lx + reach, GROUND_Y + 30);
  ctx.closePath();
  ctx.fill();
}

function particles(ctx, fx) {
  for (const b of fx.bits) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, b.life * 2);
    ctx.translate(b.x, b.y);
    ctx.rotate(b.a);
    if (b.kind === 'feather') ellipse(ctx, 0, 0, b.size * 0.4, b.size, b.color);
    else ellipse(ctx, 0, 0, b.size * 0.6, b.size * 0.6, b.color);
    ctx.restore();
  }
}

function hollisBadge(ctx, state) {
  const gap = Math.max(0, state.hollis.gap);
  panel(ctx, 8, GROUND_Y - 150, 92, 34, { r: 8 });
  label(ctx, '◀ HOLLIS', 16, GROUND_Y - 137, { size: 11, color: '#f4c27a' });
  label(ctx, `${gap.toFixed(0)} m behind`, 16, GROUND_Y - 122, { size: 11 });
}

/** The chase scene for a run in play (or frozen at its end). */
export function drawScene(ctx, state) {
  const { pip, hollis, biscuit, fx } = state;
  const time = state.time;
  const stage = STAGES[state.stageIndex];
  const fade = state.stageIndex > 0 ? Math.min(1, (state.metres - stage.start) / 22) : 1;
  ctx.save();
  if (fx.shake > 0) ctx.translate(Math.sin(time * 90) * fx.shake * 7, Math.cos(time * 77) * fx.shake * 5);
  const zoom = state.cam?.zoom ?? 1;
  if (zoom !== 1) {
    ctx.translate(CAM_FOCUS.x, CAM_FOCUS.y);
    ctx.scale(zoom, zoom);
    ctx.translate(-CAM_FOCUS.x, -CAM_FOCUS.y);
  }
  drawBackdrop(ctx, state.stageIndex, state.scroll, time, fade);

  const doorX = ESCAPE_METRES * PX_PER_METRE + 40 - state.scroll;
  if (doorX < 1000) drawBackDoor(ctx, doorX);

  let hideCover = null;
  for (const h of state.hazards) {
    const sx = h.x - state.scroll;
    if (sx > 1000 || sx + h.w < -60) continue;
    if (pip.hidden && h.id === pip.coverId) {
      hideCover = h;
      continue;
    }
    if (HAZARDS[h.kind].type !== 'air') drawHazard(ctx, h, sx, time);
  }
  for (const p of state.pickups) {
    const sx = p.x - state.scroll;
    if (!p.taken && sx > -40 && sx < 1000) drawPickup(ctx, p, sx, time);
  }
  for (const b of state.baits) drawBait(ctx, b);

  const drawDog = () => {
    groundShadow(ctx, biscuit.x, GROUND_Y + 2, 30);
    drawBiscuit(ctx, biscuit.x, GROUND_Y, { stride: biscuit.stride, mode: biscuit.mode });
  };
  // A sniffing Biscuit stands in front of the cover he noses at; otherwise he runs behind the props.
  const dogActive = biscuit.mode !== 'idle' && biscuit.mode !== 'warn';
  if (dogActive && biscuit.mode !== 'sniff') drawDog();

  const hx = hollisScreenX(state);
  if (hollis.mode === 'search') lanternCone(ctx, hx, HOLLIS.lanternReach);
  if (hx > -70) {
    groundShadow(ctx, hx, GROUND_Y + 2, 34);
    drawHollis(ctx, hx, GROUND_Y, { stride: hollis.stride, pose: POSES[hollis.mode] ?? 'run', time });
  }

  // Pip: blinking while invulnerable after a hit, peeking out of cover while hidden.
  if (pip.hidden && hideCover) {
    const rule = HAZARDS[hideCover.kind];
    drawHazard(ctx, hideCover, hideCover.x - state.scroll, time);
    drawPipPeek(ctx, pip.x, GROUND_Y - (rule.h ?? 80) + 8, time, state.detect > 0.4);
    if (dogActive && biscuit.mode === 'sniff') drawDog();
  } else if (!(pip.invuln > 0 && Math.floor(time * 12) % 2 === 0 && !state.outcome)) {
    groundShadow(ctx, pip.x, GROUND_Y + 2, 26 * (1 - (GROUND_Y - pip.y) / 400));
    const danger = hollis.gap < 4 || state.knives.length > 0 || hollis.mode === 'search';
    drawPip(ctx, pip.x, pip.y, {
      s: PIP.drawScale,
      stride: pip.stride,
      ducking: pip.ducking,
      air: !pip.onGround,
      flap: pip.flapT > 0 ? pip.flapT * 3 : time * 2,
      scared: danger,
      shield: pip.shield,
      spice: pip.spice > 0,
      dash: pip.dashT > 0,
    });
  }
  for (const h of state.hazards) {
    const sx = h.x - state.scroll;
    if (HAZARDS[h.kind].type === 'air' && sx < 1000 && sx > -60) drawHazard(ctx, h, sx, time);
  }
  for (const k of state.knives) drawKnife(ctx, k);
  for (const p of state.pins) drawPin(ctx, p);
  particles(ctx, fx);
  ctx.restore();

  drawMood(ctx, state.stageIndex);
  if (fx.flash > 0) {
    ctx.fillStyle = `rgba(255, 80, 50, ${fx.flash * 0.35})`;
    ctx.fillRect(0, 0, 960, 540);
  }
  if (hollis.shout.t > 0 && hx > 10 && !state.outcome) {
    const at = camPoint(state, hx + 40, GROUND_Y - 200);
    const tail = camPoint(state, hx + 14, GROUND_Y - 176);
    bubble(ctx, hollis.shout.text, at.x, at.y, tail.x, tail.y, { size: 15 });
  }
  if (hx < -40 && hollis.mode !== 'lost' && !state.outcome) hollisBadge(ctx, state);
}
