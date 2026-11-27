// Boot and the game loop: reads input each frame, advances the world in fixed 1/60 s steps, plays
// sounds for what happened, and moves between the title, play, pause and end screens.
//
// ?seed=N fixes the course. ?shot=title|farm|kitchen|end stages that scene for a screenshot
// instead of running the loop and sets window.__shotReady once it is painted.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EV_CORN, EV_DASH, EV_FLAP, EV_HIDE, EV_HURT, EV_JUMP, EV_NEARMISS, EV_OVER, EV_SHAKEOFF, EV_SPOTTED, EV_STAGE, EV_THROW, EV_TRIP, EV_FEATHER, EV_LUNGE, OUTCOME_ESCAPED } from './world.js';
import { ACT_CONFIRM, ACT_DASH, ACT_HIDE, ACT_JUMP, ACT_MUTE, ACT_PAUSE, createInput } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render/renderer.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const fixedSeed = Number.isInteger(seedParam) ? seedParam : null;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const renderer = createRenderer(canvas);

function newSeed() {
  return fixedSeed ?? Math.floor(Math.random() * 4294967296);
}

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage may be off (a private window): the best score then lasts this visit.
  }
}

function inside(point, b) {
  return point.x >= b.x && point.x <= b.x + b.w && point.y >= b.y && point.y <= b.y + b.h;
}

const SOUND_FOR = [
  [EV_JUMP, 'gobble'],
  [EV_FLAP, 'flap'],
  [EV_TRIP, 'trip'],
  [EV_HURT, 'hurt'],
  [EV_CORN, 'corn'],
  [EV_FEATHER, 'shake'],
  [EV_THROW, 'throw'],
  [EV_HIDE, 'hide'],
  [EV_SPOTTED, 'spotted'],
  [EV_SHAKEOFF, 'shake'],
  [EV_DASH, 'dash'],
  [EV_STAGE, 'stage'],
  [EV_NEARMISS, 'corn'],
  [EV_LUNGE, 'spotted'],
];

function runShot(name) {
  const scene = stageShot(name, createWorld(createRandom(fixedSeed ?? 1)), fixedSeed ?? 1);
  let painted = 0;
  function paint() {
    renderer.draw(scene.world, scene.screen, scene.view);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let world = createWorld(createRandom(newSeed()));
  const input = createInput(canvas, renderer.toLogical);
  const audio = createAudio();
  let screen = SCREEN_TITLE;
  let best = readBest();
  let tally = null;
  let buttons = [];
  let accumulator = 0;
  let last = performance.now();
  let clock = 0;

  function announce(message) {
    status.textContent = message;
  }

  function startRun() {
    world = createWorld(createRandom(newSeed()));
    accumulator = 0;
    screen = SCREEN_PLAY;
    audio.setMusic(true, 0);
    announce('Run! Farmer Hollis is right behind you.');
  }

  function endRun() {
    const state = world.state;
    const score = world.total();
    const newBest = score > best;
    if (newBest) {
      best = score;
      saveBest(best);
    }
    tally = { metres: Math.floor(state.metres), corn: state.corn, nearMisses: state.nearMisses, shakeOffs: state.shakeOffs, score, best, newBest };
    screen = SCREEN_OVER;
    audio.setMusic(false);
    const escaped = state.outcome === OUTCOME_ESCAPED;
    audio.play(escaped ? 'escaped' : 'caught');
    announce(escaped ? `Escaped! Score ${score}.` : `Caught after ${tally.metres} metres. Score ${score}. Press R to run again.`);
  }

  function press(label) {
    if (label.includes('RUN')) startRun();
    else if (label === 'TITLE') screen = SCREEN_TITLE;
    else if (label === 'KEEP RUNNING') screen = SCREEN_PLAY;
  }

  function handleInput() {
    const actions = input.takeActions();
    const clicks = input.takeClicks();
    if (actions || clicks.length) audio.wake();
    if (actions & ACT_MUTE) audio.toggleMute();
    let jump = (actions & ACT_JUMP) !== 0;
    for (const point of clicks) {
      const hit = buttons.find((b) => inside(point, b));
      if (hit) {
        press(hit.label);
        return null;
      }
      jump = true;
    }
    if (screen === SCREEN_TITLE || screen === SCREEN_OVER) {
      if (actions & ACT_CONFIRM || (screen === SCREEN_TITLE && jump)) startRun();
      return null;
    }
    if (screen === SCREEN_PAUSED) {
      if (actions & (ACT_PAUSE | ACT_CONFIRM)) screen = SCREEN_PLAY;
      return null;
    }
    if (actions & ACT_PAUSE) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
      return null;
    }
    return { jump, dash: (actions & ACT_DASH) !== 0, hide: (actions & ACT_HIDE) !== 0 };
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const elapsed = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    clock += elapsed;
    let pressed = handleInput();
    if (screen === SCREEN_PLAY) {
      accumulator += elapsed;
      while (accumulator >= STEP && screen === SCREEN_PLAY) {
        const controls = { lean: input.lean(), duck: input.ducking(), jump: false, dash: false, hide: false, ...(pressed ?? {}) };
        pressed = null;
        const events = world.step(STEP, controls);
        for (const [bit, sound] of SOUND_FOR) if (events & bit) audio.play(sound);
        if (events & EV_STAGE) {
          audio.setMusic(true, world.state.stageIndex);
          announce(world.state.banner.text);
        }
        if (events & EV_SPOTTED) announce('Spotted!');
        if (events & EV_OVER) endRun();
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
      if (screen === SCREEN_OVER) world.step(STEP, {});
    }
    audio.tick();
    buttons = renderer.draw(world, screen, { time: clock, best, sound: audio.isOn(), tally });
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) screen = SCREEN_PAUSED;
  });

  announce('Gobble Getaway. Press Space or click to run.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
