// Every sound is synthesised with Web Audio, so the game ships no audio files: a gobble for jumps,
// a flap, thuds and sizzles for hits, a whoosh for knives, an alarm sting when the turkey is
// spotted, a fanfare for escaping, and a jaunty banjo-ish chase loop that speeds up indoors.

const NOTES = [196, 220, 247, 294, 330, 392, 440, 494, 587];
const TUNE = [0, 2, 4, 5, 4, 2, 3, 1, 0, 2, 4, 7, 5, 4, 2, 0];
const BASS = [0, 0, 3, 3, 1, 1, 4, 4];

export function createAudio() {
  let ctx = null;
  let master = null;
  let muted = false;
  let musicOn = false;
  let nextBeat = 0;
  let beat = 0;
  let tempo = 0.16;

  function ensure() {
    if (ctx) return true;
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return false;
    ctx = new Context();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(ctx.destination);
    return true;
  }

  function tone(freq, start, length, type = 'square', volume = 0.15, slideTo = 0) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + length);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    osc.connect(gain).connect(master);
    osc.start(start);
    osc.stop(start + length + 0.02);
  }

  function noise(start, length, volume = 0.2, filterFreq = 1200) {
    const buffer = ctx.createBuffer(1, Math.max(1, Math.floor(ctx.sampleRate * length)), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    source.connect(filter).connect(gain).connect(master);
    source.start(start);
  }

  const SOUNDS = {
    gobble(t) {
      for (let i = 0; i < 4; i += 1) tone(520 - i * 40, t + i * 0.05, 0.05, 'sawtooth', 0.08, 300);
    },
    flap(t) {
      noise(t, 0.12, 0.18, 900);
    },
    trip(t) {
      tone(140, t, 0.18, 'triangle', 0.25, 70);
    },
    hurt(t) {
      noise(t, 0.3, 0.25, 2600);
      tone(300, t, 0.25, 'sawtooth', 0.1, 120);
    },
    corn(t) {
      tone(880, t, 0.06, 'square', 0.07);
      tone(1320, t + 0.05, 0.08, 'square', 0.06);
    },
    throw(t) {
      noise(t, 0.25, 0.14, 4000);
      tone(900, t, 0.2, 'sine', 0.05, 1600);
    },
    spotted(t) {
      tone(660, t, 0.12, 'square', 0.12);
      tone(880, t + 0.12, 0.2, 'square', 0.12);
    },
    hide(t) {
      noise(t, 0.2, 0.15, 500);
    },
    shake(t) {
      [392, 494, 587].forEach((f, i) => tone(f, t + i * 0.08, 0.14, 'triangle', 0.12));
    },
    dash(t) {
      tone(300, t, 0.25, 'sawtooth', 0.08, 900);
    },
    stage(t) {
      [330, 392, 494].forEach((f, i) => tone(f, t + i * 0.1, 0.16, 'triangle', 0.12));
    },
    caught(t) {
      [392, 330, 262, 196].forEach((f, i) => tone(f, t + i * 0.18, 0.22, 'triangle', 0.15));
    },
    escaped(t) {
      [392, 494, 587, 784, 587, 784].forEach((f, i) => tone(f, t + i * 0.11, 0.2, 'square', 0.1));
    },
  };

  return {
    /** Unlocks audio on the first key or click (browsers keep it silent until then). */
    wake() {
      if (!ensure()) return;
      if (ctx.state === 'suspended') ctx.resume();
    },
    play(name) {
      if (!ctx || muted || !SOUNDS[name]) return;
      SOUNDS[name](ctx.currentTime + 0.01);
    },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.5;
      return !muted;
    },
    isOn() {
      return !muted;
    },
    setMusic(on, stageIndex = 0) {
      musicOn = on;
      tempo = [0.17, 0.15, 0.13][stageIndex] ?? 0.15;
    },
    /** Schedules the chase loop a little ahead of time; call every frame. */
    tick() {
      if (!ctx || !musicOn || muted) return;
      if (nextBeat < ctx.currentTime) nextBeat = ctx.currentTime + 0.05;
      while (nextBeat < ctx.currentTime + 0.2) {
        tone(NOTES[TUNE[beat % TUNE.length]] * 2, nextBeat, tempo * 0.9, 'triangle', 0.045);
        if (beat % 2 === 0) tone(NOTES[BASS[(beat / 2) % BASS.length]] / 2, nextBeat, tempo * 1.6, 'sine', 0.08);
        nextBeat += tempo;
        beat += 1;
      }
    },
  };
}
