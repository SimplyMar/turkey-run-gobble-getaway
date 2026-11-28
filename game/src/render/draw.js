// Shared canvas helpers: rounded panels, gradients, outlined labels, soft shadows, speech bubbles.
import { PALETTE } from '../config.js';

export const FONT = '"Trebuchet MS", "Segoe UI", Verdana, sans-serif';
export const HEAVY = '"Arial Black", "Segoe UI Black", "Trebuchet MS", sans-serif';

export function roundRect(ctx, x, y, w, h, r) {
  const k = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + k, y);
  ctx.arcTo(x + w, y, x + w, y + h, k);
  ctx.arcTo(x + w, y + h, x, y + h, k);
  ctx.arcTo(x, y + h, x, y, k);
  ctx.arcTo(x, y, x + w, y, k);
  ctx.closePath();
}

export function vgrad(ctx, y0, y1, top, bot) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, top); g.addColorStop(1, bot);
  return g;
}

/** A HUD or menu panel: sculpted dark walnut with a soft inner sheen and warm rim. */
export function panel(ctx, x, y, w, h, { fill = null, stroke = 'rgba(255, 224, 168, 0.52)', r = 12, line = 2 } = {}) {
  roundRect(ctx, x, y + 3, w, h, r); ctx.fillStyle = 'rgba(18, 8, 4, 0.34)'; ctx.fill();
  roundRect(ctx, x, y, w, h, r);
  ctx.fillStyle = fill ?? vgrad(ctx, y, y + h, 'rgba(66, 38, 22, 0.92)', 'rgba(38, 20, 12, 0.92)'); ctx.fill();
  roundRect(ctx, x + 2, y + 2, w - 4, Math.min(18, h * 0.32), Math.max(4, r - 2));
  ctx.fillStyle = 'rgba(255, 238, 204, 0.08)'; ctx.fill();
  if (stroke) { roundRect(ctx, x, y, w, h, r); ctx.lineWidth = line; ctx.strokeStyle = stroke; ctx.stroke(); }
}

export function label(ctx, str, x, y, { size = 16, color = PALETTE.cream, align = 'left', base = 'alphabetic', heavy = false, bold = true, stroke = null, strokeW = 4 } = {}) {
  ctx.font = `${bold ? 'bold ' : ''}${size}px ${heavy ? HEAVY : FONT}`;
  ctx.textAlign = align; ctx.textBaseline = base;
  if (stroke) { ctx.lineJoin = 'round'; ctx.lineWidth = strokeW; ctx.strokeStyle = stroke; ctx.strokeText(str, x, y); }
  ctx.fillStyle = color; ctx.fillText(str, x, y);
}

export function textWidth(ctx, str, size, heavy = false) {
  ctx.font = `bold ${size}px ${heavy ? HEAVY : FONT}`;
  return ctx.measureText(str).width;
}

export function groundShadow(ctx, x, y, rx, alpha = 0.28) {
  ctx.fillStyle = `rgba(40, 20, 10, ${alpha})`;
  ctx.beginPath(); ctx.ellipse(x, y, rx, rx * 0.22, 0, 0, Math.PI * 2); ctx.fill();
}

export function circle(ctx, x, y, r, fill) {
  ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.fillStyle = fill; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); ctx.fill();
}

export function ink(ctx, width = 3) {
  ctx.lineWidth = width; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = PALETTE.ink; ctx.stroke();
}

export function glow(ctx, x, y, r, color, alpha = 0.5) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
}

export function bubble(ctx, str, x, y, tx, ty, { size = 15, fill = null, color = PALETTE.ink } = {}) {
  const w = textWidth(ctx, str, size) + 26; const h = size + 16;
  const bx = Math.max(8, Math.min(960 - w - 8, x - w / 2));
  const bg = fill ?? vgrad(ctx, y - h / 2, y + h / 2, '#fffaf0', '#f6e1b8');
  roundRect(ctx, bx + 2, y - h / 2 + 3, w, h, 10); ctx.fillStyle = 'rgba(30, 14, 6, 0.28)'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(tx, ty);
  ctx.lineTo(Math.min(Math.max(tx + 8, bx + 12), bx + w - 12), y + h / 2 - 2);
  ctx.lineTo(Math.min(Math.max(tx + 24, bx + 28), bx + w - 4), y + h / 2 - 2);
  ctx.closePath(); ctx.fillStyle = bg; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = PALETTE.ink; ctx.stroke();
  roundRect(ctx, bx, y - h / 2, w, h, 10); ctx.fillStyle = bg; ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = PALETTE.ink; ctx.stroke();
  label(ctx, str, bx + w / 2, y + 1, { size, color, align: 'center', base: 'middle' });
}

export function wrap(scroll, factor, period) {
  return -(((scroll * factor) % period) + period) % period;
}

export function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}
