// Lays out the course ahead of the turkey, stage by stage: the gaps shrink and the kinds change
// from hay bales and washing lines in the farmyard to ovens, gravy pots and knife racks indoors.
import { ESCAPE_METRES, PX_PER_METRE, STAGES, VIEW } from './config.js';
import { makeHazard } from './hazards.js';

const LOOKAHEAD = 260;
const QUIET_BEFORE_DOOR = 70; // metres kept clear before each stage's doorway and the escape

export function stageAt(metres) {
  let index = 0;
  for (let i = 0; i < STAGES.length; i += 1) if (metres >= STAGES[i].start) index = i;
  return index;
}

function nearDoorway(metres) {
  for (const stage of STAGES) {
    if (stage.start > 0 && metres > stage.start - QUIET_BEFORE_DOOR && metres < stage.start + 12) return true;
  }
  return metres > ESCAPE_METRES - QUIET_BEFORE_DOOR;
}

export function createSpawner(random) {
  let nextX = VIEW.width + 120;
  let lastKind = '';
  let sinceHide = 0;

  function cornRow(list, x, high) {
    const count = 3 + Math.floor(random.next() * 3);
    for (let i = 0; i < count; i += 1) {
      const arc = high ? Math.sin((i / (count - 1)) * Math.PI) * 70 + 70 : 18;
      list.push(makeHazard('corn', x + i * 38, { lift: arc }));
    }
    return count * 38;
  }

  function place(list, kind, x, lives) {
    switch (kind) {
      case 'corn':
        return cornRow(list, x, random.chance(0.45));
      case 'oven':
        list.push(makeHazard('oven', x, { phase: random.range(0, 2.6) }));
        return 92;
      case 'rack':
        list.push(makeHazard('rack', x));
        return 70;
      case 'bale':
        list.push(makeHazard('bale', x));
        if (random.chance(0.3)) {
          list.push(makeHazard('bale', x + 70));
          return 136;
        }
        return 66;
      default: {
        const hazard = makeHazard(kind, x);
        list.push(hazard);
        if (kind === 'fence' || kind === 'pumpkin' || kind === 'pot') {
          if (random.chance(0.35)) list.push(makeHazard('corn', x + hazard.w / 2 - 13, { lift: hazard.h + 70 }));
        }
        if (lives < 3 && random.chance(0.12)) list.push(makeHazard('feather', x + hazard.w + 60));
        return hazard.w;
      }
    }
  }

  return {
    reset(fromX = 0) {
      nextX = fromX + VIEW.width + 120;
      lastKind = '';
      sinceHide = 0;
    },
    /** Adds hazards until the course is laid out a little past the right edge of the view. */
    fill(list, scroll, lives) {
      while (nextX < scroll + VIEW.width + LOOKAHEAD) {
        const metres = nextX / PX_PER_METRE;
        const stage = STAGES[stageAt(metres)];
        if (nearDoorway(metres)) {
          nextX += 200;
          continue;
        }
        let kind = random.pick(stage.kinds);
        const hides = kind === 'haystack' || kind === 'barrel' || kind === 'pantry';
        if (hides && sinceHide < 2) kind = stage.kinds[0];
        if (kind === lastKind && kind !== 'corn' && random.chance(0.5)) kind = random.pick(stage.kinds);
        const width = place(list, kind, nextX, lives);
        sinceHide = kind === 'haystack' || kind === 'barrel' || kind === 'pantry' ? 0 : sinceHide + 1;
        lastKind = kind;
        nextX += width + random.range(stage.gapEvery[0], stage.gapEvery[1]) * stage.speed;
      }
    },
  };
}
