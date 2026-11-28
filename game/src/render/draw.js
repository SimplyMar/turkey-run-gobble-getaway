// Small canvas helpers every drawing module shares: rounded panels, outlined text, soft shadows.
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

/** A HUD or menu panel: dark walnut with a thin warm rim. */
export function panel(ctx, x, y, w, h, { fill = 'rgba(52, 30, 18, 0.86)', stroke = 'rgba(255, 220, 160, 0.45)', r = 12, line = 2 } = {}) {
  roundRect(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.lineWidth = line;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

/** Text with an optional dark outline so it reads on any background. */
export function label(ctx, str, x, y, { size = 16, color = PALETTE.cream, align = 'left', base = 'alphabetic', heavy = false, bold = true, stroke = null, strokeW = 4 } = {}) {
  ctx.font = `${bold ? 'bold ' : ''}${size}px ${heavy ? HEAVY : FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = base;
  if (stroke) {
    ctx.lineJoin = 'round';
    ctx.lineWidth = strokeW;
    ctx.strokeStyle = stroke;
    ctx.strokeText(str, x, y);
  }
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

export function textWidth(ctx, str, size, heavy = false) {
  ctx.font = `bold ${size}px ${heavy ? HEAVY : FONT}`;
  return ctx.measureText(str).width;
}

export function groundShadow(ctx, x, y, rx, alpha = 0.28) {
  ctx.fillStyle = `rgba(40, 20, 10, ${alpha})`;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, rx * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function circle(ctx, x, y, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fill();
}

/** Strokes the current path in ink, the outline every character and prop wears. */
export function ink(ctx, width = 3) {
  ctx.lineWidth = width;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = PALETTE.ink;
  ctx.stroke();
}

/** A soft radial glow (lanterns, the sun, oven mouths). */
export function glow(ctx, x, y, r, color, alpha = 0.5) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

/** A speech bubble with a tail pointing down-left at (tx, ty). */
export function bubble(ctx, str, x, y, tx, ty, { size = 15, fill = PALETTE.cream, color = PALETTE.ink } = {}) {
  const w = textWidth(ctx, str, size) + 24;
  const h = size + 16;
  const bx = Math.max(6, Math.min(960 - w - 6, x - w / 2));
  ctx.beginPath();
  ctx.moveTo(tx, ty);
  ctx.lineTo(Math.min(Math.max(tx + 8, bx + 12), bx + w - 12), y + h / 2 - 2);
  ctx.lineTo(Math.min(Math.max(tx + 26, bx + 30), bx + w - 4), y + h / 2 - 2);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  roundRect(ctx, bx, y - h / 2, w, h, 10);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = PALETTE.ink;
  ctx.stroke();
  label(ctx, str, bx + w / 2, y + 1, { size, color, align: 'center', base: 'middle' });
}

/** Repeating offset for a parallax layer: where tile i starts on screen. */
export function wrap(scroll, factor, period) {
  return -(((scroll * factor) % period) + period) % period;
}

/** A tiny deterministic hash for per-tile variety (tree sizes, window lights). */
export function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}
