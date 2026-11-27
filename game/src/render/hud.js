// The heads-up display: feathers (lives), score and best, the route map from farmyard to woods with
// the turkey and the farmer on it, how far behind the farmer is, the dash meter, stage banners,
// throw warnings, the hide prompt and the red flash when the turkey is spotted.
import { ESCAPE_METRES, FARMER, PALETTE, STAGES, VIEW } from '../config.js';

const FONT = '"Trebuchet MS", "Segoe UI", sans-serif';

export function panel(ctx, x, y, w, h, fill = 'rgba(42,26,18,0.72)') {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255,244,220,0.35)';
  ctx.stroke();
}

function featherIcon(ctx, x, y, full) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(0.5);
  ctx.beginPath();
  ctx.ellipse(0, 0, 7, 15, 0, 0, Math.PI * 2);
  ctx.fillStyle = full ? PALETTE.pumpkin : 'rgba(255,244,220,0.18)';
  ctx.fill();
  if (full) {
    ctx.beginPath();
    ctx.ellipse(0, -8, 5, 6, 0, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.gold;
    ctx.fill();
  }
  ctx.strokeStyle = full ? PALETTE.ink : 'rgba(255,244,220,0.3)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, 15);
  ctx.lineTo(0, -15);
  ctx.stroke();
  ctx.restore();
}

function text(ctx, value, x, y, size, colour, align = 'left', weight = 'bold') {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = colour;
  ctx.fillText(value, x, y);
}

const LEG_COLOURS = ['#7d8a3a', PALETTE.pumpkin, '#e9cf8a'];

function routeMap(ctx, metres, farmerMetres) {
  const x = 330;
  const y = 22;
  const w = 300;
  panel(ctx, x - 14, 10, w + 28, 50);
  for (let i = 0; i < STAGES.length; i += 1) {
    const from = STAGES[i].start / ESCAPE_METRES;
    const to = i + 1 < STAGES.length ? STAGES[i + 1].start / ESCAPE_METRES : 1;
    ctx.fillStyle = LEG_COLOURS[i];
    ctx.fillRect(x + from * w, y, (to - from) * w, 8);
  }
  text(ctx, 'FARM', x, y + 22, 11, PALETTE.cream);
  text(ctx, 'PATCH', x + (STAGES[1].start / ESCAPE_METRES) * w, y + 22, 11, PALETTE.cream);
  text(ctx, 'KITCHEN', x + (STAGES[2].start / ESCAPE_METRES) * w, y + 22, 11, PALETTE.cream);
  text(ctx, 'WOODS', x + w, y + 22, 11, '#9fe08a', 'right');
  const farmerX = x + Math.max(0, Math.min(1, farmerMetres / ESCAPE_METRES)) * w;
  ctx.fillStyle = '#e0b65a';
  ctx.fillRect(farmerX - 7, y - 4, 14, 5);
  ctx.fillRect(farmerX - 4, y - 9, 8, 6);
  const turkeyX = x + Math.min(1, metres / ESCAPE_METRES) * w;
  ctx.beginPath();
  ctx.arc(turkeyX, y + 4, 7, 0, Math.PI * 2);
  ctx.fillStyle = '#cfe0ea';
  ctx.fill();
  ctx.fillStyle = '#d42a2a';
  ctx.fillRect(turkeyX + 3, y + 4, 4, 7);
}

/** Draws the HUD for the running game. */
export function drawHud(ctx, state, best, total) {
  const { turkey, farmer } = state;
  // Lives.
  panel(ctx, 10, 10, 150, 50);
  text(ctx, 'FEATHERS', 22, 22, 10, PALETTE.wheat);
  for (let i = 0; i < 3; i += 1) featherIcon(ctx, 38 + i * 34, 42, i < turkey.lives);

  routeMap(ctx, state.metres, state.metres - Math.max(0, farmer.gap));

  // Score.
  panel(ctx, VIEW.width - 180, 10, 170, 50);
  text(ctx, String(total).padStart(5, '0'), VIEW.width - 22, 30, 24, PALETTE.cream, 'right');
  text(ctx, `BEST ${best}`, VIEW.width - 22, 50, 11, PALETTE.wheat, 'right');
  text(ctx, 'SCORE', VIEW.width - 166, 30, 11, PALETTE.wheat);
  text(ctx, `${Math.floor(state.metres)} m`, VIEW.width - 166, 49, 12, PALETTE.gold);

  // Farmer gap and dash meters.
  panel(ctx, 10, 66, 230, 46);
  const searching = farmer.mode === 'search' || farmer.mode === 'lost';
  const gap = Math.max(0, farmer.gap);
  const danger = !searching && gap < FARMER.spotGap;
  const label = searching ? (farmer.mode === 'lost' ? 'He lost you! Jump to sneak out' : 'Shh... he is searching') : `FARMER ${gap.toFixed(1)} m BEHIND`;
  text(ctx, label, 22, 79, 11, danger ? '#ff6a5a' : PALETTE.cream);
  ctx.fillStyle = 'rgba(255,244,220,0.15)';
  ctx.fillRect(22, 90, 140, 8);
  ctx.fillStyle = danger ? '#e2402e' : gap < 9 ? PALETTE.gold : '#9fd06a';
  ctx.fillRect(22, 90, 140 * Math.min(1, gap / 25), 8);
  text(ctx, 'DASH', 172, 94, 10, PALETTE.wheat);
  ctx.fillStyle = 'rgba(255,244,220,0.15)';
  ctx.fillRect(204, 90, 28, 8);
  ctx.fillStyle = turkey.stamina >= 0.5 ? '#7fd0ff' : '#5a7a8a';
  ctx.fillRect(204, 90, 28 * turkey.stamina, 8);

  // Stage banner.
  if (state.banner.time > 0) {
    const alpha = Math.min(1, state.banner.time);
    ctx.globalAlpha = alpha;
    panel(ctx, VIEW.width / 2 - 170, 150, 340, 56, 'rgba(158,31,53,0.85)');
    text(ctx, state.banner.text, VIEW.width / 2, 178, 30, PALETTE.cream, 'center');
    ctx.globalAlpha = 1;
  }

  // Spotted: red vignette.
  if (state.spottedFlash > 0) {
    const gradient = ctx.createRadialGradient(VIEW.width / 2, VIEW.height / 2, 200, VIEW.width / 2, VIEW.height / 2, 600);
    gradient.addColorStop(0, 'rgba(200,20,20,0)');
    gradient.addColorStop(1, `rgba(200,20,20,${0.5 * Math.min(1, state.spottedFlash)})`);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
}

/** A warning at the left edge for a knife on its way: which way to dodge. */
export function drawThrowWarning(ctx, high, x, y) {
  panel(ctx, x - 55, y - 16, 110, 32, 'rgba(200,30,30,0.85)');
  text(ctx, high ? '▼ DUCK!' : '▲ JUMP!', x, y, 15, PALETTE.cream, 'center');
}

/** A speech-bubble prompt over the turkey. */
export function drawPrompt(ctx, x, y, message) {
  ctx.font = `bold 13px ${FONT}`;
  const w = ctx.measureText(message).width + 20;
  // Kept fully on screen even when the speaker stands at the edge.
  const cx = Math.max(w / 2 + 6, Math.min(VIEW.width - w / 2 - 6, x));
  panel(ctx, cx - w / 2, y - 14, w, 28, 'rgba(255,244,220,0.92)');
  text(ctx, message, cx, y, 13, PALETTE.ink, 'center');
}

/** The farmer off the left edge: an arrow and how far back he is. */
export function drawFarmerArrow(ctx, gap) {
  panel(ctx, 8, 330, 82, 30, 'rgba(158,31,53,0.8)');
  text(ctx, `◀ ${gap.toFixed(0)} m`, 49, 345, 14, PALETTE.cream, 'center');
}

export { text as hudText, FONT };
