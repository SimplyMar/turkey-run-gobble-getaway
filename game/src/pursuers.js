// The Hollis farm crew that hunts Pip: Farmer Hollis (chase, carving-knife throws, lunge, sprint,
// lantern search) and Biscuit the beagle (a charge along the ground, a nose for hiding turkeys).
import { BISCUIT, HOLLIS, PX_PER_METRE, GROUND_Y } from './config.js';
import { EV } from './pip.js';

const LINES = {
  start: ['Get back here, bird!', 'Dinner is at six, Pip!'],
  windup: ['Hold still!', 'This one has your name on it!', 'Carving time!'],
  sprint: ['Corner him!', 'Not this year, Pip!', 'I see you!'],
  search: ['Here, turkey turkey...', 'I know you are in here.', 'Come out, come out...'],
  spotted: ['THERE you are!', 'Gotcha now!'],
  lost: ['Where did he go?!', 'Blast it!', 'Rotten bird...'],
  bait: ['Ooh, corn.', 'Is that... corn?'],
  back: ['Come back here!', 'You can run, Pip...'],
  miss: ['Missed him!', 'Slippery bird!'],
};

export function createHollis(rng) {
  return {
    gap: HOLLIS.startGap,
    mode: 'chase', // chase | windup | lunge | stunned | search | lost | distracted | grab
    timer: 0,
    throwIn: rng.range(3, 5),
    sprintIn: 9,
    sprintT: 0,
    searchX: 0,
    stride: 0,
    shout: { text: rng.pick(LINES.start), t: 2.4 },
    high: false,
  };
}

export function createBiscuit(rng) {
  return { mode: 'idle', x: -90, timer: 0, nextIn: rng.range(8, 12), target: 0, stride: 0 };
}

export function shout(hollis, kind, rng) {
  hollis.shout = { text: rng.pick(LINES[kind]), t: 2 };
}

/** Farmer Hollis's x on screen: compressed from his gap behind Pip, or where he walks while searching. */
export function hollisScreenX(state) {
  const h = state.hollis;
  if (h.mode === 'search') return h.searchX;
  return state.pip.x - HOLLIS.screenBase - h.gap * HOLLIS.screenPerMetre;
}

/** Starts the lantern search when Pip dives into cover. */
export function beginSearch(state) {
  const h = state.hollis;
  if (h.mode === 'lost' || h.mode === 'distracted') return;
  h.searchX = Math.min(hollisScreenX(state), -30);
  h.mode = 'search';
  h.timer = 0;
  state.detect = 0;
}

/** Pip left cover mid-search: either he is still behind Pip (chase on) or he walked past (shaken off). */
export function endSearch(state, rng) {
  const h = state.hollis;
  if (h.mode !== 'search') return false;
  if (h.searchX > state.pip.x - 30) {
    loseTrail(state, rng);
    return true;
  }
  h.mode = 'chase';
  h.gap = Math.max(1.2, (state.pip.x - HOLLIS.screenBase - h.searchX) / HOLLIS.screenPerMetre);
  return false;
}

function loseTrail(state, rng) {
  const h = state.hollis;
  h.mode = 'lost';
  h.timer = HOLLIS.lostTime;
  h.gap = HOLLIS.maxGap;
  shout(h, 'lost', rng);
}

/**
 * One step of Farmer Hollis. `pipSpeed` is Pip's ground speed (pixels per second) and `stage` the
 * current stage. Returns event bits and may push a knife onto state.knives.
 */
export function stepHollis(state, stage, pipSpeed, dt, rng) {
  const h = state.hollis;
  const pip = state.pip;
  let events = 0;
  h.shout.t = Math.max(0, h.shout.t - dt);
  h.stride += dt * 12;
  h.timer = Math.max(0, h.timer - dt);

  if (h.mode === 'search') {
    h.searchX += HOLLIS.searchWalk * dt;
    const coverMid = pip.x;
    const lit = coverMid > h.searchX + 20 && coverMid < h.searchX + HOLLIS.lanternReach;
    if (lit) {
      const rustle = state.fidget ? HOLLIS.rustle : 1;
      state.detect += HOLLIS.spotRate * state.coverQuality * rustle * dt;
    }
    if (state.detect >= 1) {
      pip.hidden = false;
      pip.coverId = -1;
      h.mode = 'lunge';
      h.timer = HOLLIS.lungeTime;
      h.gap = Math.max(0.9, (pip.x - HOLLIS.screenBase - h.searchX) / HOLLIS.screenPerMetre);
      shout(h, 'spotted', rng);
      state.detect = 0;
      return events | EV.SPOTTED;
    }
    if (h.searchX > pip.x + 140) {
      loseTrail(state, rng);
      return events | EV.SHAKE;
    }
    return events;
  }

  // Everywhere else he runs: how fast depends on what he is doing.
  let pace = stage.farmerSpeed;
  if (h.sprintT > 0) {
    h.sprintT = Math.max(0, h.sprintT - dt);
    pace *= 1 + HOLLIS.sprintBoost;
  }
  if (pip.lives <= 0) pace = pipSpeed + 420; // Pip is dazed: he closes in for the grab
  if (h.mode === 'distracted') pace *= 0.3;
  if (h.mode === 'stunned') pace *= 0.2;
  if (h.mode === 'lost') pace = pipSpeed;
  if (h.mode === 'windup') pace *= 0.85;
  h.gap += ((pipSpeed - pace) / PX_PER_METRE) * dt;
  h.gap = Math.min(HOLLIS.maxGap, h.gap);

  if (h.mode === 'lost') {
    if (h.timer === 0) {
      h.mode = 'chase';
      h.gap = HOLLIS.returnGap;
      shout(h, 'back', rng);
    }
    return events;
  }
  if ((h.mode === 'distracted' || h.mode === 'stunned') && h.timer === 0) h.mode = 'chase';

  if (h.mode === 'chase') {
    if (stage.sprintEvery) {
      h.sprintIn -= dt;
      if (h.sprintIn <= 0) {
        h.sprintIn = stage.sprintEvery + rng.range(-2, 3);
        h.sprintT = HOLLIS.sprintTime;
        shout(h, 'sprint', rng);
      }
    }
    h.throwIn -= dt;
    const inRange = h.gap >= HOLLIS.throwRange[0] && h.gap <= HOLLIS.throwRange[1];
    if (h.throwIn <= 0 && inRange && !pip.hidden && pip.lives > 0) {
      h.mode = 'windup';
      h.timer = HOLLIS.throwWindup;
      h.high = rng.chance(0.5);
      if (rng.chance(0.5)) shout(h, 'windup', rng);
    } else if (h.gap < HOLLIS.lungeGap) {
      h.mode = 'lunge';
      h.timer = HOLLIS.lungeTime;
    }
  }

  if (h.mode === 'windup' && h.timer === 0) {
    const fromX = Math.max(-20, hollisScreenX(state) + 30);
    state.knives.push({
      x: fromX,
      y: h.high ? GROUND_Y - 50 : GROUND_Y - 16,
      vx: HOLLIS.knifeSpeed,
      high: h.high,
      spin: 0,
      passed: false,
    });
    h.mode = 'chase';
    h.throwIn = rng.range(stage.throwEvery[0], stage.throwEvery[1]);
    events |= EV.KNIFE;
  }

  if (h.mode === 'lunge') {
    h.gap -= (HOLLIS.lungeReach / HOLLIS.lungeTime) * dt;
    if (h.timer === 0) {
      if (h.gap <= HOLLIS.grabGap) {
        h.mode = 'grab';
        events |= EV.BLOCK; // the world decides whether the grab lands
      } else {
        h.mode = 'chase';
        if (h.gap < HOLLIS.lungeGap + 0.5) h.gap = HOLLIS.lungeGap + 0.6;
      }
    }
  }
  return events;
}

/** Hollis's lunge reached Pip but Pip still had feathers to spare: he tumbles and drops back. */
export function hollisTumbles(state, rng) {
  const h = state.hollis;
  h.mode = 'stunned';
  h.timer = 1.1;
  h.gap = 5.5;
  shout(h, 'miss', rng);
}

/** Corn bait landed: Hollis stops to look and Biscuit stops to eat. */
export function lureCrew(state, baitX, rng) {
  let lured = 0;
  const h = state.hollis;
  if (h.mode === 'search') {
    h.mode = 'distracted';
    h.timer = HOLLIS.distractTime;
    h.gap = Math.max(h.gap, HOLLIS.returnGap - 6);
    lured += 1;
  } else if (h.mode !== 'lost' && h.mode !== 'grab') {
    h.mode = 'distracted';
    h.timer = HOLLIS.distractTime;
    lured += 1;
  }
  if (lured) shout(h, 'bait', rng);
  const dog = state.biscuit;
  if (dog.mode === 'warn' || dog.mode === 'run' || dog.mode === 'sniff') {
    dog.mode = 'eat';
    dog.timer = BISCUIT.eatTime;
    dog.target = baitX;
    state.stats.dogBaited += 1;
    lured += 1;
  }
  return lured;
}

/**
 * One step of Biscuit. Returns event bits; contact with Pip is checked by the world through
 * biscuitBox().
 */
export function stepBiscuit(state, stage, groundSpeed, dt, rng) {
  const dog = state.biscuit;
  let events = 0;
  dog.stride += dt * 18;
  dog.timer = Math.max(0, dog.timer - dt);
  if (dog.mode === 'idle') {
    if (!stage.dog) return 0;
    dog.nextIn -= dt;
    if (dog.nextIn <= 0 && state.hollis.mode !== 'grab') {
      dog.mode = 'warn';
      dog.timer = BISCUIT.warn;
      dog.x = -90;
      events |= EV.BARK;
    }
  } else if (dog.mode === 'warn') {
    if (dog.timer === 0) dog.mode = 'run';
  } else if (dog.mode === 'run') {
    if (state.pip.hidden) {
      dog.mode = 'sniff';
      dog.target = state.pip.x - 112;
    } else {
      dog.x += BISCUIT.speed * dt;
      if (dog.x > 1060) {
        dog.mode = 'idle';
        dog.nextIn = rng.range(BISCUIT.every[0], BISCUIT.every[1]);
      }
    }
  } else if (dog.mode === 'sniff') {
    dog.x += Math.sign(dog.target - dog.x) * Math.min(Math.abs(dog.target - dog.x), BISCUIT.speed * dt);
    if (Math.abs(dog.x - dog.target) < 4 && state.pip.hidden) state.detect += BISCUIT.sniffRate * dt;
    if (!state.pip.hidden) dog.mode = 'run';
  } else if (dog.mode === 'eat') {
    dog.x -= groundSpeed * dt; // the corn lies on the ground, which scrolls away under him
    if (dog.timer === 0 || dog.x < -120) {
      dog.mode = 'idle';
      dog.nextIn = rng.range(BISCUIT.every[0], BISCUIT.every[1]);
      dog.x = -120;
    }
  }
  return events;
}

/** Biscuit's bite box on screen while he charges, else null. */
export function biscuitBox(state) {
  const dog = state.biscuit;
  if (dog.mode !== 'run') return null;
  return { x: dog.x - 30, y: GROUND_Y - 34, w: 60, h: 32 };
}
