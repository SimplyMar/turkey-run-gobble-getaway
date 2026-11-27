// Backdrops with parallax layers for each leg of the escape: the sunset farmyard, the dusky
// pumpkin patch, the farmhouse kitchen and, past the back door, the moonlit woods. Where two legs
// meet on screen each is drawn in its own clip, so the turkey runs from one into the next.
import { ESCAPE_METRES, GROUND_Y, PALETTE, PX_PER_METRE, STAGES, VIEW } from '../config.js';

const W = VIEW.width;
const H = VIEW.height;

function sky(ctx, stops) {
  const gradient = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  stops.forEach((colour, index) => gradient.addColorStop(index / (stops.length - 1), colour));
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, GROUND_Y);
}

function hills(ctx, scroll, factor, baseY, amp, colour, wave) {
  const offset = scroll * factor;
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= W; x += 16) {
    const wx = x + offset;
    ctx.lineTo(x, baseY - Math.sin(wx / wave) * amp - Math.sin(wx / (wave * 0.37)) * amp * 0.35);
  }
  ctx.lineTo(W, GROUND_Y);
  ctx.closePath();
  ctx.fill();
}

/** Repeats a drawing every `spacing` pixels of a layer that scrolls at `factor` of the ground. */
function repeat(scroll, factor, spacing, draw) {
  const offset = (scroll * factor) % spacing;
  for (let x = -offset - spacing; x < W + spacing; x += spacing) {
    const index = Math.floor((x + scroll * factor) / spacing);
    draw(x, index);
  }
}

function autumnTree(ctx, x, y, size, index) {
  const colours = [PALETTE.pumpkin, PALETTE.rust, PALETTE.gold, '#c8642b'];
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(x - 5 * size, y - 40 * size, 10 * size, 40 * size);
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.arc(x + (i - 1.5) * 16 * size, y - (54 + (i % 2) * 14) * size, 24 * size, 0, Math.PI * 2);
    ctx.fillStyle = colours[(index + i) % colours.length];
    ctx.fill();
  }
}

function barn(ctx, x, y) {
  ctx.fillStyle = '#a3322a';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - 90);
  ctx.lineTo(x + 70, y - 140);
  ctx.lineTo(x + 140, y - 90);
  ctx.lineTo(x + 140, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  ctx.fillRect(x + 45, y - 70, 50, 70);
  ctx.fillStyle = '#a3322a';
  ctx.fillRect(x + 50, y - 65, 40, 65);
  ctx.strokeStyle = PALETTE.cream;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 50, y - 65);
  ctx.lineTo(x + 90, y);
  ctx.moveTo(x + 90, y - 65);
  ctx.lineTo(x + 50, y);
  ctx.stroke();
  // Silo.
  ctx.fillStyle = '#9aa0a6';
  ctx.fillRect(x + 150, y - 150, 40, 150);
  ctx.beginPath();
  ctx.arc(x + 170, y - 150, 20, Math.PI, 0);
  ctx.fill();
}

function ground(ctx, top, dirt, grass, scroll, stripe) {
  ctx.fillStyle = dirt;
  ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
  ctx.fillStyle = grass;
  ctx.fillRect(0, GROUND_Y, W, top);
  ctx.fillStyle = stripe;
  repeat(scroll, 1, 46, (x, index) => {
    ctx.fillRect(x + (index % 3) * 9, GROUND_Y + 26 + (index % 4) * 12, 18, 4);
  });
}

function drawFarmyard(ctx, scroll, time) {
  sky(ctx, ['#f3a65a', '#f6c771', '#f9dea0']);
  ctx.fillStyle = 'rgba(255,240,190,0.9)';
  ctx.beginPath();
  ctx.arc(760, 170, 46, 0, Math.PI * 2);
  ctx.fill();
  hills(ctx, scroll, 0.08, 330, 26, '#d48a52', 300);
  hills(ctx, scroll, 0.18, 370, 22, '#b9693b', 210);
  repeat(scroll, 0.3, 900, (x) => barn(ctx, x + 300, 382));
  repeat(scroll, 0.42, 230, (x, index) => autumnTree(ctx, x, 410, 0.9 + (index % 3) * 0.12, index));
  // Rail fence behind the path.
  ctx.fillStyle = '#8a5a32';
  repeat(scroll, 0.7, 120, (x) => ctx.fillRect(x, 400, 8, 52));
  ctx.fillRect(0, 412, W, 6);
  ctx.fillRect(0, 430, W, 6);
  // Drifting leaves.
  for (let i = 0; i < 10; i += 1) {
    const lx = (i * 131 - time * 40 - scroll * 0.2) % W;
    const ly = 80 + ((i * 53 + time * 30) % 300);
    ctx.fillStyle = i % 2 ? PALETTE.rust : PALETTE.gold;
    ctx.beginPath();
    ctx.ellipse(lx < 0 ? lx + W : lx, ly, 6, 3, time + i, 0, Math.PI * 2);
    ctx.fill();
  }
  ground(ctx, 10, '#a8743f', '#7d8a3a', scroll, '#946433');
}

function drawPatch(ctx, scroll) {
  sky(ctx, ['#5b3b5e', '#c4625a', '#f1a35c']);
  hills(ctx, scroll, 0.08, 340, 24, '#7b4a4f', 260);
  // Farmhouse with lit windows ahead, where the turkey is heading.
  repeat(scroll, 0.22, 1100, (x) => {
    ctx.fillStyle = '#6b4a3a';
    ctx.fillRect(x + 400, 280, 170, 110);
    ctx.beginPath();
    ctx.moveTo(x + 385, 282);
    ctx.lineTo(x + 485, 220);
    ctx.lineTo(x + 585, 282);
    ctx.fill();
    ctx.fillStyle = '#ffd36b';
    ctx.fillRect(x + 425, 310, 26, 26);
    ctx.fillRect(x + 515, 310, 26, 26);
  });
  // Corn stalks.
  repeat(scroll, 0.5, 34, (x, index) => {
    const h = 90 + (index % 5) * 10;
    ctx.fillStyle = index % 2 ? '#b58a35' : '#c99a40';
    ctx.fillRect(x, GROUND_Y - h, 6, h);
    ctx.beginPath();
    ctx.ellipse(x + 10, GROUND_Y - h + 30, 14, 4, -0.5, 0, Math.PI * 2);
    ctx.fill();
  });
  repeat(scroll, 0.75, 170, (x, index) => {
    ctx.fillStyle = index % 2 ? '#e0742a' : '#c95f22';
    ctx.beginPath();
    ctx.ellipse(x, GROUND_Y - 10, 18, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  });
  ground(ctx, 8, '#8a5c34', '#6f6a2c', scroll, '#7a4f2c');
}

function drawKitchen(ctx, scroll) {
  // Wallpaper with a warm diamond print.
  ctx.fillStyle = '#f2dfb8';
  ctx.fillRect(0, 0, W, GROUND_Y);
  ctx.fillStyle = 'rgba(181,69,42,0.14)';
  repeat(scroll, 0.85, 40, (x, index) => {
    for (let y = 20 + (index % 2) * 20; y < 300; y += 40) {
      ctx.beginPath();
      ctx.moveTo(x, y - 8);
      ctx.lineTo(x + 8, y);
      ctx.lineTo(x, y + 8);
      ctx.lineTo(x - 8, y);
      ctx.fill();
    }
  });
  // Upper cabinets, a night window and the wall calendar.
  repeat(scroll, 0.85, 640, (x) => {
    ctx.fillStyle = '#a8703f';
    ctx.fillRect(x + 20, 40, 220, 90);
    ctx.strokeStyle = '#7d522c';
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 28, 48, 98, 74);
    ctx.strokeRect(x + 134, 48, 98, 74);
    ctx.fillStyle = '#1f2b4a';
    ctx.fillRect(x + 300, 60, 120, 110);
    ctx.fillStyle = '#f6efc8';
    ctx.beginPath();
    ctx.arc(x + 390, 90, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.cream;
    ctx.lineWidth = 6;
    ctx.strokeRect(x + 300, 60, 120, 110);
    ctx.beginPath();
    ctx.moveTo(x + 360, 60);
    ctx.lineTo(x + 360, 170);
    ctx.moveTo(x + 300, 115);
    ctx.lineTo(x + 420, 115);
    ctx.stroke();
    // Calendar: Thursday is circled.
    ctx.fillStyle = '#fffaf0';
    ctx.fillRect(x + 480, 70, 90, 100);
    ctx.fillStyle = PALETTE.cranberry;
    ctx.fillRect(x + 480, 70, 90, 22);
    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('NOVEMBER', x + 525, 86);
    ctx.fillStyle = '#9a8a7a';
    for (let r = 0; r < 4; r += 1) for (let c = 0; c < 5; c += 1) ctx.fillRect(x + 487 + c * 16, 100 + r * 16, 10, 8);
    ctx.strokeStyle = '#d42a2a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(x + 540, 152, 12, 9, 0, 0, Math.PI * 2);
    ctx.stroke();
  });
  // Autumn leaf garland along the top.
  repeat(scroll, 0.85, 36, (x, index) => {
    ctx.fillStyle = [PALETTE.rust, PALETTE.gold, PALETTE.pumpkin][index % 3];
    ctx.beginPath();
    ctx.ellipse(x, 18 + Math.sin(index) * 4, 10, 6, index, 0, Math.PI * 2);
    ctx.fill();
  });
  // Counter run behind the floor.
  ctx.fillStyle = '#8a5a32';
  ctx.fillRect(0, 352, W, 100);
  ctx.fillStyle = '#d9c9a8';
  ctx.fillRect(0, 344, W, 12);
  ctx.strokeStyle = '#6b4426';
  ctx.lineWidth = 3;
  repeat(scroll, 1, 110, (x) => ctx.strokeRect(x + 6, 364, 98, 80));
  // Checkered floor.
  const tile = 32;
  const offset = scroll % (tile * 2);
  for (let row = 0; row < 3; row += 1) {
    for (let x = -offset - tile * 2; x < W + tile; x += tile) {
      const odd = (Math.floor((x + scroll) / tile) + row) % 2 === 0;
      ctx.fillStyle = odd ? '#c4703a' : '#f2dfb8';
      ctx.fillRect(x, GROUND_Y + row * tile, tile, tile);
    }
  }
}

function drawWoods(ctx, scroll, time) {
  sky(ctx, ['#141a33', '#2b2f55', '#4b3f6a']);
  ctx.fillStyle = '#f6efc8';
  ctx.beginPath();
  ctx.arc(700, 110, 40, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 30; i += 1) {
    ctx.fillStyle = `rgba(255,255,230,${0.4 + 0.4 * Math.sin(time * 2 + i)})`;
    ctx.fillRect((i * 97) % W, (i * 41) % 220, 2, 2);
  }
  repeat(scroll, 0.4, 90, (x, index) => {
    ctx.fillStyle = index % 2 ? '#1f2a2a' : '#283636';
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y);
    ctx.lineTo(x + 40, GROUND_Y - 170 - (index % 3) * 30);
    ctx.lineTo(x + 80, GROUND_Y);
    ctx.fill();
  });
  ground(ctx, 8, '#3a2e2a', '#2f3a24', scroll, '#2a221e');
}

const SCENES = { farmyard: drawFarmyard, patch: drawPatch, kitchen: drawKitchen, woods: drawWoods };

function doorway(ctx, x, kind) {
  if (kind === 'kitchen') {
    // The farmhouse wall the turkey bursts through.
    ctx.fillStyle = '#6b4a3a';
    ctx.fillRect(x - 30, 120, 30, GROUND_Y - 120);
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(x - 6, 250, 12, GROUND_Y - 250);
  } else if (kind === 'woods') {
    ctx.fillStyle = '#8a5a32';
    ctx.fillRect(x - 14, 180, 28, GROUND_Y - 180);
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 18px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FREEDOM →', x + 70, 240);
  } else {
    ctx.fillStyle = '#7d522c';
    ctx.fillRect(x - 4, 380, 8, GROUND_Y - 380);
    ctx.fillRect(x - 40, 384, 80, 14);
    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PUMPKINS', x, 395);
  }
}

/** Draws the backdrop for the view starting at `scroll` world pixels. */
export function drawScenery(ctx, scroll, time) {
  const legs = STAGES.map((stage) => ({ key: stage.key, start: stage.start * PX_PER_METRE }));
  legs.push({ key: 'woods', start: ESCAPE_METRES * PX_PER_METRE });
  for (let i = 0; i < legs.length; i += 1) {
    const left = legs[i].start - scroll;
    const right = i + 1 < legs.length ? legs[i + 1].start - scroll : Infinity;
    if (right <= 0 || left >= W) continue;
    ctx.save();
    ctx.beginPath();
    ctx.rect(Math.max(0, left), 0, Math.min(W, right) - Math.max(0, left), H);
    ctx.clip();
    SCENES[legs[i].key](ctx, scroll, time);
    ctx.restore();
    if (left > 0 && left < W) doorway(ctx, left, legs[i].key);
  }
}

export function drawSceneByName(ctx, key, scroll, time) {
  SCENES[key](ctx, scroll, time);
}
