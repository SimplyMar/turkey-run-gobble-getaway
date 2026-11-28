// Gobble Getaway tuning: every number the rules use lives here, so balancing the escape is one file.
// Version 3 ("Pip vs. the Hollis Farm") retunes the run around stealth, corn bait and a smarter farm crew.
// Units: the playfield is 960 x 540 logical pixels; 40 pixels make one metre of distance.

export const VIEW = { width: 960, height: 540 };
export const GROUND_Y = 452;
export const PX_PER_METRE = 40;
export const STEP = 1 / 60;
export const SAVE_KEY = 'gobble-getaway.v4';

/** Pip the turkey: the player. */
export const PIP = {
  width: 54,
  height: 66,
  duckHeight: 34,
  drawScale: 1.2, // Pip is drawn a little larger than the base turkey figure
  homeX: 300,
  minX: 190,
  maxX: 600,
  shiftSpeed: 280,
  jumpSpeed: 780,
  flapSpeed: 560,
  flaps: 1, // extra wing-flaps allowed in the air
  gravity: 2200,
  dashBoost: 0.6,
  dashTime: 0.55,
  dashCost: 0.45,
  staminaRegen: 0.2,
  lives: 3,
  maxLives: 4,
  stumbleTime: 0.75,
  stumbleSlow: 0.45,
  mudSlow: 0.62,
  invulnTime: 1.5,
  coyote: 0.09, // a jump pressed just after leaving the ground still counts
  jumpBuffer: 0.12, // a jump pressed just before landing still counts
};

/** Farmer Hollis: the chaser who runs, throws carving knives, lunges and searches with a lantern. */
export const HOLLIS = {
  startGap: 13,
  maxGap: 26,
  grabGap: 0.7,
  lungeGap: 2.6,
  lungeTime: 0.5,
  lungeReach: 1.9,
  throwRange: [6.5, 22],
  throwWindup: 0.6,
  knifeSpeed: 540,
  sprintBoost: 0.16, // extra share of speed while he sprints to corner Pip
  sprintTime: 2.2,
  searchWalk: 125, // screen pixels per second while hunting a hidden turkey
  lanternReach: 190,
  spotRate: 0.85, // detection per second with Pip fully lit and cover quality 1
  rustle: 2.6, // detection multiplier while Pip fidgets in cover
  noHideGap: 3.6, // diving into cover closer than this is hiding in plain sight
  lostTime: 4.5, // seconds he stays lost after Pip shakes him off
  returnGap: 21,
  distractTime: 2.6,
  screenBase: 34, // farmer screen x = Pip x - screenBase - gap * screenPerMetre
  screenPerMetre: 17,
};

/** Biscuit, the Hollis farm's beagle: charges along the ground and sniffs out hiding turkeys. */
export const BISCUIT = {
  speed: 300, // screen pixels per second faster than the scrolling ground
  warn: 1.1, // seconds of barking warning before he bursts in
  eatTime: 4,
  sniffRate: 1.6,
  every: [13, 20],
};

/** Aunt Marge: works the kitchen and lobs rolling pins at turkeys on her counters. */
export const MARGE = { throwRange: 430, pinSpeed: 430, pinGravity: 480 };

export const BAIT = { start: 1, max: 5, tossSpeed: 380, tossLift: 420, lure: 2.6 };

/** The run goes farmyard, pumpkin patch, the barn after dark, the farmhouse kitchen, then out the back door. */
export const STAGES = [
  {
    key: 'farmyard',
    name: 'The Farmyard',
    blurb: 'Hop the bales. Duck the laundry. Hide in the hay.',
    start: 0,
    speed: 355,
    farmerSpeed: 346,
    gapEvery: [1.15, 1.72],
    throwEvery: [6.8, 9.2],
    sprintEvery: 0,
    dog: true,
    kinds: ['bale', 'bale', 'fence', 'mud', 'laundry', 'haystack', 'chickens'],
  },
  {
    key: 'patch',
    name: 'Pumpkin Patch',
    blurb: 'Rolling pumpkins, crows overhead, Biscuit on your tail.',
    start: 340,
    speed: 385,
    farmerSpeed: 378,
    gapEvery: [1.05, 1.55],
    throwEvery: [5.6, 7.6],
    sprintEvery: 14,
    dog: true,
    kinds: ['pumpkin', 'pumpkin', 'roller', 'crow', 'pile', 'scarecrow', 'mud'],
  },
  {
    key: 'barn',
    name: 'The Barn at Dusk',
    blurb: 'Lantern light. Pitchforks. Stay in the shadows.',
    start: 680,
    speed: 412,
    farmerSpeed: 405,
    gapEvery: [1, 1.48],
    throwEvery: [5.2, 7.0],
    sprintEvery: 12,
    dog: true,
    kinds: ['crate', 'pitchforks', 'beam', 'barrel', 'haystack', 'chickens', 'crate'],
  },
  {
    key: 'kitchen',
    name: 'Farmhouse Kitchen',
    blurb: 'Ovens roar, knives fly, and Aunt Marge has a rolling pin.',
    start: 1020,
    speed: 438,
    farmerSpeed: 432,
    gapEvery: [1.02, 1.44],
    throwEvery: [5.4, 7.2],
    sprintEvery: 11,
    dog: false,
    kinds: ['oven', 'oven', 'pot', 'rack', 'pantry', 'marge', 'oven'],
  },
];

export const ESCAPE_METRES = 1400;

export const SCORE = {
  perMetre: 1,
  corn: 25,
  nearMiss: 20,
  streakStep: 10,
  hide: 50,
  shakeOff: 150,
  bait: 40,
  power: 30,
  escape: 1000,
  perFeather: 200,
};

/** Grades handed out on the end screen, best first. */
export const GRADES = [
  { mark: 'S', title: 'Free Bird', test: (r) => r.escaped && r.hits === 0 },
  { mark: 'A', title: 'Gobbler at Large', test: (r) => r.escaped },
  { mark: 'B', title: 'Kitchen Crasher', test: (r) => r.metres >= ESCAPE_METRES * 0.73 },
  { mark: 'C', title: 'Barn Burner', test: (r) => r.metres >= ESCAPE_METRES * 0.49 },
  { mark: 'D', title: 'Patch Runner', test: (r) => r.metres >= ESCAPE_METRES * 0.24 },
  { mark: 'E', title: 'Stuffing', test: () => true },
];

/** The warm autumn palette every drawing shares. */
export const PALETTE = {
  ink: '#2a1710',
  cream: '#fff3d6',
  paper: '#f6e2b8',
  pumpkin: '#ec7a2c',
  ember: '#f05a28',
  rust: '#b4432a',
  cranberry: '#9b1d33',
  gold: '#f4b63b',
  wheat: '#ead08b',
  leaf: '#cf6a2c',
  moss: '#6e7b33',
  pine: '#2f4a32',
  dusk: '#3a2848',
  night: '#1e1630',
  steel: '#d7dde3',
  wood: '#8b5a31',
  plank: '#6d4325',
  denim: '#3d5f8f',
  sky: '#ffcf8a',
};
