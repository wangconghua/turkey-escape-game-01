// Turkey Run: Thanksgiving Escape — tuning, stages and palette.
// One place for every number the game balances on, so tuning never
// means hunting through the physics or the drawing code.

export const VIEW = { width: 960, height: 540 };
export const GROUND_Y = 470; // top of the ground the turkey runs on
export const TURKEY_X = 220; // the turkey stays here; the world scrolls
export const PIXELS_PER_METER = 50;

export const PLAYER = {
  width: 64,
  height: 58,
  slideHeight: 34,
  jumpVelocity: -800,
  gravity: 2200,
  slideTime: 0.55, // seconds a slide lasts
  maxHearts: 3,
};

export const RUN = {
  startSpeed: 270, // px per second
  maxSpeed: 500,
  speedGainPerMeter: 0.16, // px/s added per metre run
  escapeDistance: 1500, // metres to the woods: freedom
  farmerStartGap: 170, // px behind the turkey when the run starts
  farmerCatchGap: 12, // px: closer than this and the farmer grabs Tom
  stumbleGapLoss: 52, // px the farmer gains when Tom stumbles
  gapRecovery: 7, // px per second the gap re-opens while running clean
  invincibleTime: 1.4, // seconds of flashing safety after a stumble
};

// Stages the run passes through, in order. Each stage changes the
// scenery, the obstacles that can appear and how dense they are.
export const STAGES = [
  {
    id: 'farmyard',
    name: 'The Farmyard',
    from: 0,
    to: 400,
    sky: ['#ffd98a', '#ffb35c'],
    hill: '#c98a3d',
    hillFar: '#e0aa5e',
    ground: '#a9713a',
    grass: '#7fae4c',
    obstacles: ['fence', 'haybale', 'puddle', 'clothesline'],
    minGap: 360,
    maxGap: 620,
  },
  {
    id: 'cornfield',
    name: 'The Cornfield',
    from: 400,
    to: 900,
    sky: ['#ffcf7d', '#f79c4e'],
    hill: '#b57a2e',
    hillFar: '#d99e4a',
    ground: '#96682f',
    grass: '#8a9a3a',
    obstacles: ['fence', 'scarecrow', 'haybale', 'puddle', 'cornwall'],
    minGap: 340,
    maxGap: 580,
  },
  {
    id: 'kitchen',
    name: 'The Kitchen!',
    from: 900,
    to: 1300,
    sky: ['#f7b267', '#e07b39'],
    hill: '#8a5a30',
    hillFar: '#a9743f',
    ground: '#7c4a26',
    grass: '#6e7d3a',
    obstacles: ['oven', 'knife', 'rollingpin', 'table', 'fence'],
    minGap: 320,
    maxGap: 540,
  },
  {
    id: 'woods',
    name: 'The Woods — Almost Free!',
    from: 1300,
    to: 1500,
    sky: ['#ffe3a1', '#ffb35c'],
    hill: '#5d7d3a',
    hillFar: '#7d9c4e',
    ground: '#6b4a2a',
    grass: '#4e7d33',
    obstacles: ['log', 'fence', 'haybale'],
    minGap: 360,
    maxGap: 620,
  },
];

export const SCORE = {
  perMeter: 1,
  corn: 50,
  pie: 150,
  feather: 300,
};

// Autumn palette shared by the drawings.
export const PALETTE = {
  turkeyBody: '#8a5a2b',
  turkeyBelly: '#c98d4e',
  turkeyFeather: '#6b3f1d',
  turkeyFeatherTip: '#d9a441',
  turkeyHead: '#c65a3c',
  turkeyWattle: '#d9382b',
  turkeyBeak: '#e8a33d',
  farmerShirt: '#4a6fa5',
  farmerOveralls: '#3d5a80',
  farmerHat: '#d9b36c',
  farmerSkin: '#e8b98a',
  cornYellow: '#f2c230',
  pieCrust: '#c98d4e',
  knifeBlade: '#d7dee8',
  ovenBody: '#5b6770',
  ovenFire: '#ff7b24',
  textDark: '#3a2410',
  textCream: '#fff3d6',
};
