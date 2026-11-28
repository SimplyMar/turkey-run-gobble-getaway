// The four painted stages behind the chase, each in parallax layers: the farmyard in afternoon sun,
// the pumpkin patch at sunset, the barn at dusk by lantern light and the farmhouse kitchen at night.
import { GROUND_Y, PALETTE } from '../config.js';
import { circle, ellipse, glow, hash, ink, label, roundRect, wrap } from './draw.js';

const W = 960;
const H = 540;

function sky(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  stops.forEach(([at, color]) => g.addColorStop(at, color));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, GROUND_Y + 2);
}

function hills(ctx, scroll, factor, baseY, amp, color, seed) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, H);
  const off = scroll * factor;
  for (let x = 0; x <= W; x += 16) {
    const u = (x + off) / 260 + seed;
    ctx.lineTo(x, baseY - Math.sin(u) * amp - Math.sin(u * 2.3 + seed) * amp * 0.4);
  }
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fill();
}

/** An autumn tree: a trunk and a cluster of round leaf blobs in the stage's warm colours. */
function tree(ctx, x, y, s, n) {
  ctx.fillStyle = '#5a3520';
  ctx.fillRect(x - 5 * s, y - 60 * s, 10 * s, 60 * s);
  const colors = ['#d9572b', '#f0a23a', '#c23b2a', '#e8802f', '#f6c453'];
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2 + n;
    circle(ctx, x + Math.cos(a) * 22 * s, y - 78 * s + Math.sin(a) * 16 * s, (20 + hash(n + i) * 8) * s, colors[(i + Math.floor(n * 7)) % colors.length]);
  }
  circle(ctx, x, y - 82 * s, 24 * s, colors[Math.floor(n * 5) % colors.length]);
}

function barn(ctx, x, y) {
  ctx.fillStyle = '#a8322a';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - 110);
  ctx.lineTo(x + 40, y - 160);
  ctx.lineTo(x + 140, y - 160);
  ctx.lineTo(x + 180, y - 110);
  ctx.lineTo(x + 180, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7f2320';
  ctx.fillRect(x, y - 112, 180, 8);
  ctx.strokeStyle = PALETTE.cream;
  ctx.lineWidth = 5;
  ctx.strokeRect(x + 60, y - 84, 60, 84);
  ctx.beginPath();
  ctx.moveTo(x + 60, y - 84);
  ctx.lineTo(x + 120, y);
  ctx.moveTo(x + 120, y - 84);
  ctx.lineTo(x + 60, y);
  ctx.stroke();
  ctx.fillStyle = PALETTE.cream;
  ctx.fillRect(x + 76, y - 138, 28, 22);
  // Silo beside it.
  ctx.fillStyle = '#a7a59c';
  ctx.fillRect(x + 196, y - 190, 54, 190);
  ellipse(ctx, x + 223, y - 190, 27, 22, '#8d8b84');
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  ctx.fillRect(x + 236, y - 190, 14, 190);
}

function windmill(ctx, x, y, time) {
  ctx.strokeStyle = '#6b4a35';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x - 18, y);
  ctx.lineTo(x, y - 120);
  ctx.lineTo(x + 18, y);
  ctx.stroke();
  ctx.save();
  ctx.translate(x, y - 120);
  ctx.rotate(time * 0.8);
  ctx.fillStyle = '#efe2c4';
  for (let i = 0; i < 6; i += 1) {
    ctx.rotate(Math.PI / 3);
    ctx.fillRect(-3, 0, 6, 42);
  }
  ctx.restore();
}

/** "WANTED for Thanksgiving dinner": Pip's face on a nailed-up poster. */
export function wantedPoster(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.rotate(-0.04);
  ctx.fillStyle = '#f3e2b6';
  ctx.fillRect(-36, -46, 72, 92);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.strokeRect(-36, -46, 72, 92);
  label(ctx, 'WANTED', 0, -30, { size: 13, heavy: true, align: 'center', color: '#8a2a1a' });
  circle(ctx, 0, -2, 15, '#d4e1ea');
  circle(ctx, 4, -6, 3, PALETTE.ink);
  ctx.fillStyle = '#f2a03a';
  ctx.beginPath();
  ctx.moveTo(12, -4);
  ctx.lineTo(22, -1);
  ctx.lineTo(12, 2);
  ctx.fill();
  ellipse(ctx, 12, 8, 3, 7, '#d3252f');
  label(ctx, 'for dinner', 0, 30, { size: 10, align: 'center', color: '#5a3420' });
  label(ctx, 'THURSDAY', 0, 41, { size: 9, heavy: true, align: 'center', color: '#8a2a1a' });
  circle(ctx, 0, -42, 3, '#7a7a7a');
  ctx.restore();
}

function fenceRow(ctx, scroll, y, color) {
  const off = wrap(scroll, 1, 90);
  ctx.fillStyle = color;
  for (let x = off; x < W + 90; x += 90) ctx.fillRect(x, y - 52, 9, 54);
  ctx.fillRect(0, y - 44, W, 7);
  ctx.fillRect(0, y - 24, W, 7);
}

function dirtGround(ctx, scroll, top, base, grass) {
  ctx.fillStyle = base;
  ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
  ctx.fillStyle = grass;
  ctx.fillRect(0, GROUND_Y - 2, W, 9);
  const off = wrap(scroll, 1, 120);
  ctx.fillStyle = 'rgba(70, 40, 20, 0.22)';
  for (let x = off; x < W + 120; x += 120) {
    ctx.fillRect(x + 10, GROUND_Y + 30, 28, 5);
    ctx.fillRect(x + 70, GROUND_Y + 56, 22, 5);
    ctx.fillRect(x + 40, GROUND_Y + 76, 30, 5);
  }
  ctx.fillStyle = top;
  for (let x = off; x < W + 120; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y + 2);
    ctx.lineTo(x + 5, GROUND_Y - 9);
    ctx.lineTo(x + 10, GROUND_Y + 2);
    ctx.fill();
  }
}

function leaves(ctx, time, count, colors) {
  for (let i = 0; i < count; i += 1) {
    const x = (hash(i) * W + time * (30 + hash(i + 9) * 40)) % W;
    const y = (hash(i + 3) * GROUND_Y + time * (24 + hash(i + 5) * 30)) % GROUND_Y;
    ctx.save();
    ctx.translate(W - x, y);
    ctx.rotate(time * 2 + i);
    ellipse(ctx, 0, 0, 6, 3, colors[i % colors.length]);
    ctx.restore();
  }
}

function farmyard(ctx, scroll, time) {
  sky(ctx, [[0, '#ffb867'], [0.55, '#ffd796'], [1, '#ffe7b5']]);
  glow(ctx, 760, 150, 220, '#fff6c8', 0.7);
  circle(ctx, 760, 150, 56, '#fff1b8');
  hills(ctx, scroll, 0.08, 330, 22, '#e6a15f', 1.2);
  hills(ctx, scroll, 0.16, 365, 18, '#d28449', 3.1);
  const off = wrap(scroll, 0.3, 900);
  for (let x = off; x < W + 900; x += 900) {
    barn(ctx, x + 120, 410);
    windmill(ctx, x + 620, 410, time);
    tree(ctx, x + 520, 415, 1.1, 0.3);
    tree(ctx, x + 820, 418, 0.9, 0.7);
  }
  hills(ctx, scroll, 0.45, 430, 8, '#b9733d', 5.4);
  const off2 = wrap(scroll, 0.6, 520);
  for (let x = off2; x < W + 520; x += 520) {
    tree(ctx, x + 90, 450, 1.3, hash(Math.floor((x - off2) / 520) + 2));
    // Hay bales stacked by the fence.
    ellipse(ctx, x + 330, 440, 30, 18, '#e8c66d');
  }
  fenceRow(ctx, scroll * 0.8, GROUND_Y, '#7a4a28');
  dirtGround(ctx, scroll, '#7e8a36', '#a8743f', '#7e8a36');
  leaves(ctx, time, 14, ['#d9572b', '#f0a23a', '#c23b2a']);
}

function pumpkinField(ctx, scroll) {
  const off = wrap(scroll, 0.7, 160);
  for (let x = off; x < W + 160; x += 160) {
    const n = Math.floor((x - off) / 160);
    const s = 0.6 + hash(n + 1) * 0.5;
    ellipse(ctx, x + 40, 446, 22 * s, 16 * s, '#e0702a');
    ctx.fillStyle = '#5c6b2b';
    ctx.fillRect(x + 38, 446 - 18 * s, 4, 6);
    ellipse(ctx, x + 112, 448, 14, 10, '#c95d22');
  }
}

function cornRow(ctx, scroll, y, color, factor) {
  const off = wrap(scroll, factor, 34);
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  for (let x = off; x < W + 34; x += 34) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 4, y - 50, x - 2, y - 92);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 1, y - 40);
    ctx.quadraticCurveTo(x + 16, y - 56, x + 22, y - 48);
    ctx.moveTo(x, y - 62);
    ctx.quadraticCurveTo(x - 14, y - 76, x - 20, y - 68);
    ctx.stroke();
  }
}

function patch(ctx, scroll, time) {
  sky(ctx, [[0, '#6d3f6e'], [0.35, '#d9604a'], [0.7, '#f39a4f'], [1, '#ffc977']]);
  glow(ctx, 260, 330, 260, '#ffd27a', 0.8);
  circle(ctx, 260, 340, 70, '#ffcf6b');
  hills(ctx, scroll, 0.07, 350, 20, '#9c4a3c', 0.4);
  hills(ctx, scroll, 0.15, 380, 16, '#7d3a33', 2.2);
  cornRow(ctx, scroll, 420, '#8a5a2b', 0.35);
  const off = wrap(scroll, 0.35, 700);
  for (let x = off; x < W + 700; x += 700) {
    // A far scarecrow silhouette and crows on a wire.
    ctx.fillStyle = '#4a2a2a';
    ctx.fillRect(x + 300, 300, 6, 120);
    ctx.fillRect(x + 270, 330, 66, 6);
    circle(ctx, x + 303, 300, 12, '#4a2a2a');
    ctx.fillRect(x + 288, 286, 30, 6);
    for (let i = 0; i < 3; i += 1) ellipse(ctx, x + 520 + i * 26, 250 + Math.sin(time * 3 + i) * 2, 9, 6, '#2f1f2a');
  }
  cornRow(ctx, scroll, 446, '#b07a35', 0.55);
  pumpkinField(ctx, scroll);
  dirtGround(ctx, scroll, '#6f6a2c', '#8f5a33', '#6f6a2c');
  leaves(ctx, time, 10, ['#f0a23a', '#c23b2a', '#e8802f']);
}

function barnInside(ctx, scroll, time) {
  ctx.fillStyle = '#4a2b1d';
  ctx.fillRect(0, 0, W, GROUND_Y);
  const off = wrap(scroll, 0.5, 46);
  for (let x = off; x < W + 46; x += 46) {
    ctx.fillStyle = hash(Math.floor((x - off) / 46)) > 0.5 ? '#5a3424' : '#52301f';
    ctx.fillRect(x, 0, 44, GROUND_Y);
  }
  // Rafters and posts.
  const post = wrap(scroll, 0.5, 320);
  ctx.fillStyle = '#3a2116';
  ctx.fillRect(0, 60, W, 22);
  ctx.fillRect(0, 200, W, 14);
  for (let x = post; x < W + 320; x += 320) {
    ctx.fillRect(x, 0, 26, GROUND_Y);
    ctx.beginPath();
    ctx.moveTo(x + 26, 82);
    ctx.lineTo(x + 90, 82);
    ctx.lineTo(x + 26, 140);
    ctx.fill();
  }
  // Hayloft with a moonlit opening.
  const loft = wrap(scroll, 0.5, 960);
  for (let x = loft; x < W + 960; x += 960) {
    ctx.fillStyle = '#1d1b3a';
    ctx.fillRect(x + 560, 96, 120, 96);
    circle(ctx, x + 640, 130, 20, '#f4ecc8');
    ctx.strokeStyle = '#3a2116';
    ctx.lineWidth = 8;
    ctx.strokeRect(x + 560, 96, 120, 96);
    // Hay bales stacked up in the loft.
    for (const [bx, by] of [[220, 166], [270, 166], [320, 166], [245, 132], [295, 132], [760, 166], [810, 166]]) {
      roundRect(ctx, x + bx, by, 48, 34, 5);
      ctx.fillStyle = '#d9b25a';
      ctx.fill();
      ctx.strokeStyle = '#8a6a2a';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#9b2f2a';
      ctx.fillRect(x + bx + 14, by, 3, 34);
      ctx.fillRect(x + bx + 32, by, 3, 34);
    }
    wantedPoster(ctx, x + 430, 250, 0.9);
    // Tools hung on the wall: a pitchfork and a horseshoe.
    ctx.strokeStyle = '#8a6a4a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + 120, 236);
    ctx.lineTo(x + 120, 330);
    ctx.stroke();
    ctx.strokeStyle = '#b8c0c8';
    ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x + 120 + i * 8, 236);
      ctx.lineTo(x + 120 + i * 8, 214);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(x + 880, 270, 12, Math.PI * 0.15, Math.PI * 0.85, true);
    ctx.stroke();
  }
  // Stall gates along the lower wall.
  const stall = wrap(scroll, 0.75, 220);
  for (let x = stall; x < W + 220; x += 220) {
    ctx.fillStyle = '#6b4128';
    ctx.fillRect(x, 352, 200, 10);
    ctx.fillRect(x, 400, 200, 10);
    ctx.fillRect(x, 352, 10, 100);
    ctx.fillRect(x + 190, 352, 10, 100);
    ctx.strokeStyle = '#6b4128';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(x + 10, 362);
    ctx.lineTo(x + 190, 450);
    ctx.stroke();
  }
  // Hanging lanterns: pools of warm light the farmer's search walks through.
  const lamp = wrap(scroll, 0.5, 480);
  for (let x = lamp; x < W + 480; x += 480) {
    ctx.strokeStyle = '#2a1810';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 200, 82);
    ctx.lineTo(x + 200, 236);
    ctx.stroke();
    glow(ctx, x + 200, 250, 210, '#ffbf5a', 0.42 + Math.sin(time * 6 + x) * 0.03);
    roundRect(ctx, x + 190, 236, 20, 26, 4);
    ctx.fillStyle = '#ffd772';
    ctx.fill();
    ink(ctx, 2);
  }
  ctx.fillStyle = '#6b4a2a';
  ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
  // Loose straw scattered on the boards, at odd angles.
  ctx.strokeStyle = 'rgba(217, 178, 90, 0.75)';
  ctx.lineWidth = 2;
  const straw = wrap(scroll, 1, 90);
  for (let x = straw; x < W + 90; x += 90) {
    for (let i = 0; i < 6; i += 1) {
      const sx = x + hash(i) * 80;
      const sy = GROUND_Y + 8 + hash(i + 7) * 76;
      const a = hash(i + 3) * 3;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + Math.cos(a) * 14, sy + Math.sin(a) * 5);
      ctx.stroke();
    }
  }
  ctx.fillStyle = '#c9a14c';
  ctx.fillRect(0, GROUND_Y - 2, W, 6);
}

function kitchen(ctx, scroll, time) {
  ctx.fillStyle = '#f2d9a8';
  ctx.fillRect(0, 0, W, GROUND_Y);
  // Wallpaper: little sprigs of wheat in a diamond lattice.
  const off = wrap(scroll, 0.5, 60);
  ctx.fillStyle = 'rgba(190, 110, 60, 0.28)';
  for (let x = off; x < W + 60; x += 60) {
    for (let y = 20; y < 300; y += 60) {
      ctx.save();
      ctx.translate(x + ((y / 60) % 2) * 30, y);
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-5, -5, 10, 10);
      ctx.restore();
    }
  }
  const unit = wrap(scroll, 0.5, 640);
  for (let x = unit; x < W + 640; x += 640) {
    // Window onto the night with the moon.
    ctx.fillStyle = '#1c2147';
    ctx.fillRect(x + 250, 70, 150, 130);
    circle(ctx, x + 350, 110, 18, '#f7efcf');
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 5; i += 1) ctx.fillRect(x + 262 + hash(i) * 120, 150 + hash(i + 4) * 40, 2, 2);
    ctx.strokeStyle = '#fff6e2';
    ctx.lineWidth = 8;
    ctx.strokeRect(x + 250, 70, 150, 130);
    ctx.beginPath();
    ctx.moveTo(x + 325, 70);
    ctx.lineTo(x + 325, 200);
    ctx.moveTo(x + 250, 135);
    ctx.lineTo(x + 400, 135);
    ctx.stroke();
    // Curtains.
    ctx.fillStyle = '#b8352f';
    ctx.beginPath();
    ctx.moveTo(x + 236, 60);
    ctx.quadraticCurveTo(x + 270, 130, x + 244, 214);
    ctx.lineTo(x + 230, 214);
    ctx.lineTo(x + 230, 60);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 414, 60);
    ctx.quadraticCurveTo(x + 380, 130, x + 406, 214);
    ctx.lineTo(x + 420, 214);
    ctx.lineTo(x + 420, 60);
    ctx.fill();
    // Wall cabinets.
    ctx.fillStyle = '#9a5f34';
    ctx.fillRect(x + 20, 40, 180, 110);
    ctx.fillRect(x + 450, 40, 160, 110);
    ctx.strokeStyle = '#6d4325';
    ctx.lineWidth = 4;
    ctx.strokeRect(x + 30, 50, 75, 90);
    ctx.strokeRect(x + 115, 50, 75, 90);
    ctx.strokeRect(x + 460, 50, 68, 90);
    ctx.strokeRect(x + 532, 50, 68, 90);
    // Copper pans on a rail.
    ctx.fillStyle = '#5b3a24';
    ctx.fillRect(x + 20, 176, 180, 5);
    for (let i = 0; i < 3; i += 1) {
      circle(ctx, x + 50 + i * 60, 214, 18 - i * 2, '#c8743a');
      circle(ctx, x + 50 + i * 60, 214, 11 - i * 2, '#e39553');
      ctx.fillRect(x + 48 + i * 60, 180, 4, 18);
    }
    // The calendar: Thursday circled in red.
    ctx.fillStyle = '#fffaf0';
    ctx.fillRect(x + 470, 176, 96, 104);
    ctx.fillStyle = PALETTE.cranberry;
    ctx.fillRect(x + 470, 176, 96, 24);
    label(ctx, 'NOVEMBER', x + 518, 194, { size: 13, align: 'center' });
    ctx.fillStyle = '#a99a88';
    for (let r = 0; r < 4; r += 1) for (let c = 0; c < 6; c += 1) ctx.fillRect(x + 478 + c * 14, 210 + r * 16, 9, 9);
    ctx.strokeStyle = '#d42a2a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(x + 538, 262, 11, 9, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Counter backsplash and lower cabinets.
  ctx.fillStyle = '#e9c48c';
  ctx.fillRect(0, 300, W, 30);
  ctx.fillStyle = '#d7b07a';
  for (let x = wrap(scroll, 1, 30); x < W + 30; x += 30) ctx.fillRect(x, 300, 2, 30);
  ctx.fillStyle = '#efe6d6';
  ctx.fillRect(0, 330, W, 12);
  ctx.fillStyle = '#8d5530';
  ctx.fillRect(0, 342, W, GROUND_Y - 342);
  const door = wrap(scroll, 1, 120);
  ctx.strokeStyle = '#6a3d22';
  ctx.lineWidth = 4;
  for (let x = door; x < W + 120; x += 120) {
    ctx.strokeRect(x + 10, 356, 100, 84);
    circle(ctx, x + 96, 398, 4, '#e6b45b');
  }
  // Checkerboard floor.
  const tile = 36;
  const t0 = wrap(scroll, 1, tile * 2);
  for (let row = 0; row * 22 < H - GROUND_Y; row += 1) {
    for (let x = t0 - tile * 2; x < W + tile; x += tile) {
      const odd = (Math.round((x - t0) / tile) + row) % 2 === 0;
      ctx.fillStyle = odd ? '#c4602f' : '#f4e3c3';
      ctx.fillRect(x, GROUND_Y + row * 22, tile + 1, 23);
    }
  }
  ctx.fillStyle = 'rgba(60, 25, 10, 0.18)';
  ctx.fillRect(0, GROUND_Y, W, 6);
  glow(ctx, 480, 0, 380, '#fff3c8', 0.25 + Math.sin(time) * 0.01);
}

const PAINTERS = [farmyard, patch, barnInside, kitchen];

/** Paints stage `index`, cross-fading from the stage before over the first metres of a new stage. */
export function drawBackdrop(ctx, index, scroll, time, fade = 1) {
  if (fade < 1 && index > 0) {
    PAINTERS[index - 1](ctx, scroll, time);
    ctx.save();
    ctx.globalAlpha = fade;
    PAINTERS[index](ctx, scroll, time);
    ctx.restore();
  } else PAINTERS[index](ctx, scroll, time);
}

/** Night stages darken the edges and the far corners so the lit chase stands out. */
export function drawMood(ctx, index) {
  const strength = [0.18, 0.26, 0.5, 0.22][index];
  const g = ctx.createRadialGradient(480, 300, 200, 480, 300, 620);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, `rgba(30, 12, 20, ${strength})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}
