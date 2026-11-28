// Boots Gobble Getaway: sizes the canvas, runs the fixed-step loop, moves between the title, the run,
// the pause card and the end screen, keeps the best score and medals, and stages screenshot scenes.
import { SAVE_KEY, STEP, VIEW } from './config.js';
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { freshSeed } from './random.js';
import { createState, stepState, totalScore, EV } from './world.js';
import { goalsMet, pickGoals } from './goals.js';
import { drawScene } from './render/renderer.js';
import { drawHud } from './render/hud.js';
import { drawEnd, drawPause, drawTitle, inButton } from './render/screens.js';
import { stageShot, tallyOf } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
let scale = 1;
let offX = 0;
let offY = 0;

function resize() {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
  scale = Math.min(canvas.width / VIEW.width, canvas.height / VIEW.height);
  offX = (canvas.width - VIEW.width * scale) / 2;
  offY = (canvas.height - VIEW.height * scale) / 2;
}
window.addEventListener('resize', resize);
resize();

function toLogical(clientX, clientY) {
  const dpr = window.devicePixelRatio || 1;
  return { x: (clientX * dpr - offX) / scale, y: (clientY * dpr - offY) / scale };
}

function loadSave() {
  try {
    return { best: 0, bestGrade: '', runs: 0, medals: 0, ...JSON.parse(localStorage.getItem(SAVE_KEY) ?? '{}') };
  } catch {
    return { best: 0, bestGrade: '', runs: 0, medals: 0 };
  }
}
function storeSave() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch {
    // Private windows may refuse storage; the game plays on without a saved best.
  }
}

const save = loadSave();
const audio = createAudio();
const input = createInput(canvas, toLogical);
let screen = 'title';
let state = null;
let goals = pickGoals(save.runs);
let tally = null;
let screenTime = 0;

function say(text) {
  status.textContent = text;
}

function startRun() {
  state = createState(freshSeed());
  goals = pickGoals(save.runs);
  screen = 'play';
  screenTime = 0;
  input.clear();
  audio.music(true, 0);
  say('Run! Farmer Hollis is right behind you.');
}

function finishRun() {
  tally = tallyOf(state, goals, save.best);
  save.runs += 1;
  save.medals += tally.goals.filter((g) => g.done).length;
  if (tally.newBest) save.best = tally.score;
  const order = 'SABCDE';
  if (!save.bestGrade || order.indexOf(tally.grade.mark) < order.indexOf(save.bestGrade)) save.bestGrade = tally.grade.mark;
  storeSave();
  screen = 'over';
  screenTime = 0;
  audio.music(false);
  say(`${tally.outcome === 'escaped' ? 'Escaped' : 'Caught'}! Score ${tally.score}, grade ${tally.grade.mark}. Press R to run again.`);
}

function titleView() {
  return {
    time: screenTime,
    best: save.best,
    bestGrade: save.bestGrade,
    runs: save.runs,
    medals: save.medals,
    goals: goalsMet(goals, { hides: 0, shakeOffs: 0, dogBaited: 0, knivesDodged: 0, corn: 0, ovensPassed: 0, powerups: 0, nearMisses: 0, hits: 0 }, { metres: 0, escaped: false }),
    hot: inButton('play', input.pointer) ? 'play' : null,
  };
}

function update(dt) {
  screenTime += dt;
  if (input.take('mute')) audio.toggleMute();
  if (screen === 'title') {
    const click = input.takeClick();
    if (input.take('confirm') || input.take('jump') || (click && inButton('play', click))) {
      audio.unlock();
      startRun();
    }
    return;
  }
  if (screen === 'pause') {
    if (input.take('pause') || input.take('confirm')) screen = 'play';
    if (input.take('restart')) startRun();
    input.takeClick();
    return;
  }
  if (screen === 'over') {
    const click = input.takeClick();
    if (screenTime > 0.5 && (input.take('restart') || input.take('confirm') || (click && inButton('again', click)))) startRun();
    else if (click && inButton('title', click)) {
      screen = 'title';
      screenTime = 0;
      goals = pickGoals(save.runs);
    }
    input.take('jump');
    return;
  }
  // Playing.
  if (input.take('pause')) {
    screen = 'pause';
    return;
  }
  if (input.take('restart')) {
    startRun();
    return;
  }
  input.takeClick();
  const before = state.stageIndex;
  const events = stepState(state, input.controls(), dt);
  audio.play(events, state.outcome);
  if (state.stageIndex !== before) {
    audio.music(true, state.stageIndex);
    say(`Stage ${state.stageIndex + 1}`);
  }
  if (events & EV.SPOTTED) say('Spotted! Run!');
  if (state.outcome && state.overT > 1.1) finishRun();
}

function render() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#1a110c';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, offX, offY);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, VIEW.width, VIEW.height);
  ctx.clip();
  if (screen === 'title') drawTitle(ctx, titleView());
  else {
    drawScene(ctx, state);
    if (screen === 'play' || screen === 'pause') drawHud(ctx, state, totalScore(state), Math.max(save.best, totalScore(state)));
    if (screen === 'pause') drawPause(ctx);
    if (screen === 'over') drawEnd(ctx, { tally, time: screenTime, hot: inButton('again', input.pointer) ? 'again' : inButton('title', input.pointer) ? 'title' : null });
  }
  ctx.restore();
}

/** ?shot=chase|title|stealth|end draws one staged frame for the screenshots and stops. */
function renderShot(name, seed) {
  const shot = stageShot(name, seed);
  ctx.setTransform(scale, 0, 0, scale, offX, offY);
  if (shot.screen === 'title') drawTitle(ctx, shot.view);
  else {
    drawScene(ctx, shot.state);
    if (shot.screen === 'play') drawHud(ctx, shot.state, totalScore(shot.state), shot.view.best);
    else drawEnd(ctx, shot.view);
  }
  window.__shotReady = true;
}

const params = new URLSearchParams(location.search);
if (params.has('shot')) renderShot(params.get('shot'), Number(params.get('seed') ?? 1));
else {
  let last = performance.now();
  let acc = 0;
  const frame = (now) => {
    acc += Math.min(0.1, (now - last) / 1000);
    last = now;
    while (acc >= STEP) {
      update(STEP);
      acc -= STEP;
    }
    audio.tick();
    render();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  say('Gobble Getaway. Press Enter to run.');
}
