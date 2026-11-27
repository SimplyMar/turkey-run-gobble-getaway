// Paints one frame: fits the 960 x 540 playfield into the window, then draws the backdrop, the
// course, the farmer, the turkey, knives, effects, the HUD and whichever menu is up.
import { GROUND_Y, PALETTE, VIEW } from '../config.js';
import { KINDS, EFFECT_HIDE } from '../hazards.js';
import { farmerScreenX } from '../farmer.js';
import { drawScenery } from './scenery.js';
import { drawHazard, drawFlyingKnife } from './props.js';
import { drawFarmer, drawHiddenTail, drawLanternCone, drawTurkey } from './characters.js';
import { drawFarmerArrow, drawHud, drawPrompt, drawThrowWarning, hudText } from './hud.js';
import { drawEnd, drawPause, drawTitle } from './screens.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

function drawEffects(ctx, effects) {
  const colours = [PALETTE.rust, PALETTE.pumpkin, '#6e4127'];
  for (const bit of effects.bits) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - bit.age / bit.life);
    ctx.translate(bit.x, bit.y);
    ctx.rotate(bit.spin);
    ctx.fillStyle = colours[bit.hue];
    ctx.beginPath();
    ctx.ellipse(0, 0, 4, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  for (const pop of effects.texts) {
    ctx.globalAlpha = Math.max(0, 1 - pop.age / pop.life);
    ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 4;
    ctx.strokeStyle = PALETTE.ink;
    ctx.strokeText(pop.text, pop.x, pop.y);
    ctx.fillStyle = pop.colour;
    ctx.fillText(pop.text, pop.x, pop.y);
    ctx.globalAlpha = 1;
  }
}

/** Farmer Hollis shouts as he runs: a new line every few seconds, fitted to where the chase is. */
const SHOUTS = {
  farmyard: ['Come back here, drumstick!', 'The oven is preheating!', 'Nobody outruns Hollis!'],
  patch: ['Not my pumpkins!', 'You’ll look great with gravy!', 'Stop gobbling and stand still!'],
  kitchen: ['Get off my counter!', 'Mind the oven, it’s for YOU!', 'Somebody shut that door!'],
};

function farmerShout(state) {
  const lines = SHOUTS[['farmyard', 'patch', 'kitchen'][state.stageIndex]] ?? SHOUTS.farmyard;
  return lines[Math.floor(state.time / 4) % lines.length];
}

function hideSpotNear(state) {
  const worldX = state.scroll + state.turkey.x;
  return state.hazards.some((hazard) => KINDS[hazard.kind].effect === EFFECT_HIDE && !hazard.used && worldX > hazard.x + 10 && worldX < hazard.x + hazard.w - 10);
}

/** The running world: everything but the menus. */
export function drawWorld(ctx, state) {
  const { turkey, farmer } = state;
  drawScenery(ctx, state.scroll, state.time);
  const scroll = state.scroll;
  // Hiding spots stand behind; everything else in front of the backdrop.
  for (const hazard of state.hazards) if (KINDS[hazard.kind].effect === EFFECT_HIDE) drawHazard(ctx, hazard, scroll, state.time);
  for (const hazard of state.hazards) if (KINDS[hazard.kind].effect !== EFFECT_HIDE && !hazard.done) drawHazard(ctx, hazard, scroll, state.time);

  // Ground shadows.
  ctx.fillStyle = 'rgba(42,26,18,0.25)';
  const fx = farmerScreenX(farmer, turkey.x);
  ctx.beginPath();
  ctx.ellipse(fx, GROUND_Y + 4, 30, 6, 0, 0, Math.PI * 2);
  if (!turkey.hidden) ctx.ellipse(turkey.x, GROUND_Y + 4, 24 * Math.max(0.4, 1 - (GROUND_Y - turkey.y) / 300), 5, 0, 0, Math.PI * 2);
  ctx.fill();

  if (turkey.hidden) {
    const spot = turkey.hideSpot;
    drawHiddenTail(ctx, spot.x - scroll + spot.w / 2 - 10, GROUND_Y - spot.h + 14, state.time);
  }

  const farmerMode = farmer.mode;
  if (farmerMode === 'search') drawLanternCone(ctx, fx, GROUND_Y, state.time);
  if (fx > -80 && farmerMode !== 'lost') {
    drawFarmer(ctx, fx, GROUND_Y, { anim: farmer.runAnim, mode: farmerMode });
    if (farmerMode === 'windup') hudText(ctx, '!', fx + 10, GROUND_Y - 200, 40, '#ff4a3a', 'center');
    if (farmerMode === 'search') hudText(ctx, '?', fx + 10, GROUND_Y - 196, 36, PALETTE.cream, 'center');
    if (farmerMode === 'lunge') hudText(ctx, 'GOTCHA—', fx + 20, GROUND_Y - 196, 22, '#ff4a3a', 'center');
    else if ((farmerMode === 'chase' || farmerMode === 'recover') && fx > 30) drawPrompt(ctx, fx + 40, GROUND_Y - 200, farmerShout(state));
  } else if (farmerMode !== 'lost' && farmerMode !== 'search') drawFarmerArrow(ctx, farmer.gap);

  if (!turkey.hidden) {
    drawTurkey(ctx, turkey.x, turkey.y, {
      anim: turkey.runAnim,
      ducking: turkey.ducking && turkey.onGround,
      airborne: !turkey.onGround,
      hurt: turkey.invuln > 0,
      dash: turkey.dash > 0,
      scared: farmer.gap < 6 && farmerMode !== 'lost',
    });
    if (hideSpotNear(state) && turkey.onGround && !state.outcome) drawPrompt(ctx, turkey.x, turkey.y - 104, '↓ Hide!');
  }

  for (const knife of state.knives) drawFlyingKnife(ctx, knife);
  // Which way to dodge, shown above the turkey while a throw winds up or a rack knife is inbound.
  if (farmerMode === 'windup') drawThrowWarning(ctx, farmer.throwHigh, turkey.x, turkey.y - 130);
  for (const knife of state.knives) if (knife.fromRack && knife.x > turkey.x + 160) drawThrowWarning(ctx, knife.high, turkey.x, turkey.y - 130);
  drawEffects(ctx, state.effects);
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let scale = 1;
  let offsetX = 0;
  let offsetY = 0;

  function fit() {
    const ratio = window.devicePixelRatio || 1;
    const width = canvas.clientWidth || window.innerWidth;
    const height = canvas.clientHeight || window.innerHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    scale = Math.min(canvas.width / VIEW.width, canvas.height / VIEW.height);
    offsetX = (canvas.width - VIEW.width * scale) / 2;
    offsetY = (canvas.height - VIEW.height * scale) / 2;
  }
  fit();
  window.addEventListener('resize', fit);

  return {
    /** Maps a mouse position in the window to playfield coordinates. */
    toLogical(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      const ratio = canvas.width / rect.width;
      return { x: ((clientX - rect.left) * ratio - offsetX) / scale, y: ((clientY - rect.top) * ratio - offsetY) / scale };
    },
    /** Draws the frame; returns the clickable buttons on screen. */
    draw(world, screen, view) {
      const state = world.state;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = '#1a110c';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, VIEW.width, VIEW.height);
      ctx.clip();
      let buttons = [];
      if (screen === SCREEN_TITLE) buttons = drawTitle(ctx, view.time, view.best, view.sound);
      else {
        ctx.save();
        if (state.shake > 0) ctx.translate(Math.sin(state.time * 90) * 6 * state.shake, Math.cos(state.time * 70) * 4 * state.shake);
        drawWorld(ctx, state);
        ctx.restore();
        if (screen !== SCREEN_OVER) drawHud(ctx, state, view.best, world.total());
        if (screen === SCREEN_PAUSED) buttons = drawPause(ctx);
        if (screen === SCREEN_OVER) buttons = drawEnd(ctx, state.outcome, view.tally, view.time);
      }
      ctx.restore();
      return buttons;
    },
  };
}
