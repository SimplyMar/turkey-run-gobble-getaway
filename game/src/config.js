// Gobble Getaway tuning: every number the rules use lives here, so balancing the escape is one file.
// Units: the playfield is 960 x 540 logical pixels; 40 pixels make one metre of distance.

export const VIEW = { width: 960, height: 540 };
export const GROUND_Y = 452;
export const PX_PER_METRE = 40;
export const STEP = 1 / 60;
export const BEST_KEY = 'gobble-getaway.best';

export const TURKEY = {
  width: 54,
  height: 62,
  duckHeight: 34,
  homeX: 330,
  minX: 200,
  maxX: 620,
  shiftSpeed: 260, // how fast left/right slides the turkey along the screen
  jumpSpeed: 760,
  flapSpeed: 600,
  gravity: 2150,
  dashBoost: 0.55, // extra share of run speed while dashing
  dashTime: 0.6,
  dashCost: 0.5, // share of the stamina bar one dash spends
  staminaRegen: 0.18, // stamina bar refilled per second
  lives: 3,
  stumbleTime: 0.7,
  stumbleSlow: 0.45, // share of run speed kept while stumbling
  invulnTime: 1.4,
};

export const FARMER = {
  startGap: 14, // metres between farmer and turkey at the start
  maxGap: 30,
  grabGap: 0.6,
  lungeGap: 3.2,
  lungeTime: 0.55,
  throwRange: [5, 18],
  throwWindup: 0.6,
  knifeSpeed: 640,
  searchWalk: 150, // pixels per second the farmer walks while hunting a hidden turkey
  spotGap: 5, // hiding closer than this in front of him is hiding in plain sight
  shakeOffGap: 21,
};

/** The run goes from the farmyard through the pumpkin patch into the farmhouse kitchen and out the back door. */
export const STAGES = [
  {
    key: 'farmyard',
    name: 'The Farmyard',
    start: 0,
    speed: 330,
    farmerSpeed: 322,
    gapEvery: [1.25, 1.9],
    throwEvery: [7.5, 10],
    kinds: ['bale', 'bale', 'fence', 'mud', 'laundry', 'haystack', 'corn'],
  },
  {
    key: 'patch',
    name: 'Pumpkin Patch',
    start: 550,
    speed: 370,
    farmerSpeed: 366,
    gapEvery: [1.05, 1.6],
    throwEvery: [5.5, 7.5],
    kinds: ['pumpkin', 'pumpkin', 'bale', 'scarecrow', 'laundry', 'barrel', 'mud', 'corn'],
  },
  {
    key: 'kitchen',
    name: 'Farmhouse Kitchen',
    start: 1150,
    speed: 405,
    farmerSpeed: 402,
    gapEvery: [0.95, 1.4],
    throwEvery: [4.5, 6.5],
    kinds: ['oven', 'oven', 'pot', 'rack', 'shelf', 'pantry', 'corn'],
  },
];

export const ESCAPE_METRES = 1800;

export const SCORE = {
  perMetre: 1,
  corn: 25,
  nearMiss: 15,
  shakeOff: 150,
  escape: 1000,
};

/** The autumn palette every drawing shares. */
export const PALETTE = {
  ink: '#2a1a12',
  cream: '#fff4dc',
  pumpkin: '#e8772e',
  rust: '#b5452a',
  cranberry: '#9e1f35',
  gold: '#f2b33d',
  wheat: '#e9cf8a',
  leaf: '#c8642b',
  moss: '#6f7a33',
  dusk: '#3b2a4a',
  steel: '#cfd6dd',
  wood: '#8a5a32',
};
