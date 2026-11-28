// Sound, all synthesised with WebAudio (no files): a plucky hoedown loop that speeds up stage by stage,
// and one effect per game event (gobble jump, flap, hit, corn, power-up, spotted, shake-off, knife...).
import { EV } from './pip.js';

const SCALE = [0, 2, 4, 7, 9, 12, 14, 16];
const TUNE = [0, 2, 4, 2, 5, 4, 2, 0, 3, 4, 5, 7, 5, 4, 2, 1];
const BASS = [0, 0, 3, 3, 4, 4, 0, 0];

export function createAudio() {
  let ctx = null;
  let master = null;
  let muted = false;
  let musicOn = false;
  let nextNote = 0;
  let step = 0;
  let tempo = 1;

  function ensure() {
    if (ctx) return true;
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return false;
    ctx = new Ctor();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(ctx.destination);
    return true;
  }

  function tone(freq, start, length, { type = 'triangle', gain = 0.2, slide = 0 } = {}) {
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), start + length);
    amp.gain.setValueAtTime(0.0001, start);
    amp.gain.exponentialRampToValueAtTime(gain, start + 0.01);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + length);
    osc.connect(amp);
    amp.connect(master);
    osc.start(start);
    osc.stop(start + length + 0.02);
  }

  function noise(start, length, gain = 0.2, freq = 1200) {
    const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * length), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    const amp = ctx.createGain();
    amp.gain.value = gain;
    src.connect(filter);
    filter.connect(amp);
    amp.connect(master);
    src.start(start);
  }

  /** A turkey "gobble": a quick wobbling warble. */
  function gobble(t, pitch = 1) {
    for (let i = 0; i < 4; i += 1) tone((520 - i * 40) * pitch, t + i * 0.05, 0.05, { type: 'square', gain: 0.06, slide: 0.7 });
  }

  const effects = [
    [EV.JUMP, (t) => tone(420, t, 0.14, { type: 'square', gain: 0.07, slide: 1.8 })],
    [EV.FLAP, (t) => noise(t, 0.12, 0.18, 900)],
    [EV.HIT, (t) => { noise(t, 0.25, 0.35, 400); tone(200, t, 0.3, { type: 'sawtooth', gain: 0.12, slide: 0.4 }); }],
    [EV.CORN, (t) => tone(880, t, 0.08, { gain: 0.08, slide: 1.5 })],
    [EV.POWER, (t) => [0, 4, 7, 12].forEach((n, i) => tone(523 * 2 ** (n / 12), t + i * 0.06, 0.16, { gain: 0.1 }))],
    [EV.SPOTTED, (t) => { tone(880, t, 0.12, { type: 'square', gain: 0.1 }); tone(660, t + 0.12, 0.2, { type: 'square', gain: 0.1 }); }],
    [EV.SHAKE, (t) => { gobble(t + 0.05, 1.2); [0, 5, 9].forEach((n, i) => tone(440 * 2 ** (n / 12), t + i * 0.08, 0.2, { gain: 0.09 })); }],
    [EV.KNIFE, (t) => noise(t, 0.3, 0.22, 3200)],
    [EV.STAGE, (t) => [0, 7, 12].forEach((n, i) => tone(392 * 2 ** (n / 12), t + i * 0.1, 0.22, { gain: 0.1 }))],
    [EV.BAIT, (t) => tone(300, t, 0.2, { gain: 0.08, slide: 2.2 })],
    [EV.HIDE, (t) => noise(t, 0.2, 0.2, 600)],
    [EV.BARK, (t) => { tone(300, t, 0.08, { type: 'sawtooth', gain: 0.12, slide: 0.6 }); tone(320, t + 0.16, 0.08, { type: 'sawtooth', gain: 0.12, slide: 0.6 }); }],
    [EV.NEAR, (t) => tone(1046, t, 0.1, { gain: 0.07, slide: 1.3 })],
    [EV.DASH, (t) => { gobble(t, 1.4); noise(t, 0.18, 0.12, 1800); }],
    [EV.BLOCK, (t) => tone(1200, t, 0.2, { type: 'sine', gain: 0.1, slide: 0.5 })],
  ];

  return {
    get muted() {
      return muted;
    },
    /** Called from a click or key press: browsers only start audio after a gesture. */
    unlock() {
      if (ensure() && ctx.state === 'suspended') ctx.resume();
    },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.5;
    },
    play(events, outcome) {
      if (!ctx || muted || !events) return;
      const t = ctx.currentTime + 0.01;
      for (const [bit, fn] of effects) if (events & bit) fn(t);
      if (events & EV.OVER) {
        const notes = outcome === 'escaped' ? [0, 4, 7, 12, 16] : [7, 5, 3, 0];
        notes.forEach((n, i) => tone(392 * 2 ** (n / 12), t + i * 0.14, 0.3, { gain: 0.12, type: outcome === 'escaped' ? 'triangle' : 'sawtooth' }));
      }
    },
    music(on, stageIndex = 0) {
      musicOn = on;
      tempo = 1 + stageIndex * 0.08;
    },
    /** Schedules the hoedown a little ahead of time; call once per frame. */
    tick() {
      if (!ctx || !musicOn || muted) return;
      const beat = 0.16 / tempo;
      if (nextNote < ctx.currentTime) nextNote = ctx.currentTime + 0.05;
      while (nextNote < ctx.currentTime + 0.2) {
        const n = TUNE[step % TUNE.length];
        if (step % 2 === 0 || n !== TUNE[(step - 1 + TUNE.length) % TUNE.length]) tone(392 * 2 ** (SCALE[n % SCALE.length] / 12), nextNote, beat * 0.9, { type: 'triangle', gain: 0.05 });
        if (step % 4 === 0) tone(98 * 2 ** (SCALE[BASS[(step / 4) % BASS.length]] / 12), nextNote, beat * 2.5, { type: 'sine', gain: 0.09 });
        if (step % 2 === 1) noise(nextNote, 0.04, 0.03, 5000);
        nextNote += beat;
        step += 1;
      }
    },
  };
}
