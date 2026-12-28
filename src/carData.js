/**
 * MIATA RUN — 1990 Mazda MX-5 Miata (NA) & Period-Correct 1986–1988 Icons
 *
 * 1. 1990 Mazda MX-5 Miata NA (Classic Red / Mariner Blue / Crystal White) — Default Hero Car
 * 2. 1986 Classic Outrun Ferrari (Rosso Corsa / Giallo Modena / Bianco Miami)
 * 3. 1987 Porsche 959 Komfort (Polar Silver / Guards Red / Prussian Blue)
 * 4. 1988 Lamborghini Countach 5000 QV (Giallo Fly / Bianco Polo / Nero Tenebre)
 * 5. 1987 Ferrari F40 (Rosso Corsa / Giallo Fly / Nero Daytona)
 * 6. 1986 BMW M3 E30 (Henna Red / Alpinweiss / Diamond Black)
 * 7. 1986 Porsche 911 Turbo 930 (Guards Red / Black Metallic / Grand Prix White)
 * 8. 1988 Lotus Esprit Turbo (Pearl White / Calypso Red / British Racing Green)
 */

export const CARS = [
  {
    id: 'miata',
    brand: 'MAZDA',
    shortModel: 'MIATA NA',
    name: 'MAZDA MX-5 MIATA (NA)',
    year: 1990,
    engineSpec: '1.6L DOHC Inline-4 • 116 HP • Front-Engine RWD',
    blurb: 'Pure open-top roadster joy. Featherweight 50/50 balance, iconic oval taillights, and effortless momentum through every coastal bend.',
    colors: [
      { name: 'Classic Red', primary: '#e01b24', shade: '#920c14', highlight: '#ff686e', trim: '#171920' },
      { name: 'Mariner Blue', primary: '#1467cc', shade: '#093b7d', highlight: '#5fa7ff', trim: '#151924' },
      { name: 'Crystal White', primary: '#f2f4f8', shade: '#aab3c4', highlight: '#ffffff', trim: '#171920' },
    ],
    stats: {
      topSpeedDisplay: 215,
      speedBar: 66,
      accelBar: 82,
      handlingBar: 100,
      offroadBar: 84,
    },
    physics: {
      maxSpeed: 11250,       // maps to ~215 km/h (nimble momentum car!)
      accel: 2340,           // smooth featherweight gearing
      braking: 10900,        // ultra-light stopping power
      decel: 2350,
      offRoadDecel: 3000,
      offRoadLimit: 0.56,
      handling: 1.72,        // #1 pure 50/50 go-kart agility
      centrifugal: 0.058,    // effortless cornering without lifting
      driftGrip: 0.98,
      topKmh: 215,
    },
    audio: {
      type: 'miatai4',
      baseFreq: 80,
      maxFreq: 295,
      harmonicRatio: 1.5,
      osc1Wave: 'triangle',
      osc2Wave: 'sawtooth',
      osc2Gain: 0.36,
      subGain: 0.22,
      filterQ: 2.7,
      detune: 2,
      turbo: false,
    },
  },
  {
    id: 'ferrari',
    brand: 'FERRARI',
    shortModel: 'CLASSIC OUTRUN',
    name: 'CLASSIC OUTRUN FERRARI',
    year: 1986,
    engineSpec: '4.9L Flat-12 • 390 HP • Mid-Engine RWD',
    blurb: 'The ultimate 1986 arcade icon. Classic open-top coastal style, balanced cornering, and a screaming Italian Flat-12.',
    colors: [
      {
        name: 'Rosso Corsa',
        primary: '#e01b24',
        shade: '#990d14',
        highlight: '#ff666b',
        trim: '#1b1d24',
        deep: '#6e0711',
        dark: '#a61421',
        mid: '#dc2b37',
        light: '#f05f68',
        bright: '#ff9ea6',
      },
      {
        name: 'Giallo Modena',
        primary: '#f5c71a',
        shade: '#b58805',
        highlight: '#fff08a',
        trim: '#1b1d24',
        deep: '#785600',
        dark: '#b58405',
        mid: '#e8b912',
        light: '#ffda47',
        bright: '#fff2a6',
      },
      {
        name: 'Bianco Miami',
        primary: '#f1f3f8',
        shade: '#b2b9c9',
        highlight: '#ffffff',
        trim: '#1d212b',
        deep: '#6a7387',
        dark: '#9aa4b8',
        mid: '#d5dce8',
        light: '#eef2f9',
        bright: '#ffffff',
      },
    ],
    stats: {
      topSpeedDisplay: 295,
      speedBar: 86,
      accelBar: 84,
      handlingBar: 88,
      offroadBar: 76,
    },
    physics: {
      maxSpeed: 13000,       // internal units/sec -> maps to ~295 km/h
      accel: 2325,
      braking: 9600,
      decel: 2500,
      offRoadDecel: 4000,
      offRoadLimit: 0.48,
      handling: 1.46,        // planted, crisp OutRun steering
      centrifugal: 0.095,    // gentle corner pull — never throws car off road
      driftGrip: 0.92,
      topKmh: 295,
    },
    audio: {
      type: 'flat12',
      baseFreq: 68,
      maxFreq: 255,
      harmonicRatio: 1.5,
      osc1Wave: 'sawtooth',
      osc2Wave: 'triangle',
      osc2Gain: 0.45,
      subGain: 0.38,
      filterQ: 3.2,
      detune: 0,
      turbo: false,
    },
  },
  {
    id: 'porsche',
    brand: 'PORSCHE',
    shortModel: '959',
    name: 'PORSCHE 959 KOMFORT',
    year: 1987,
    engineSpec: '2.85L Twin-Turbo Flat-6 • 450 HP • AWD',
    blurb: 'Stuttgart’s Group B space-age hypercar. Twin-turbo launch, razor AWD cornering, and unmatched off-road grip.',
    colors: [
      { name: 'Polar Silver', primary: '#cfd7e3', shade: '#7d899c', highlight: '#ffffff', trim: '#1c2029' },
      { name: 'Guards Red', primary: '#d92121', shade: '#8c0f0f', highlight: '#ff6b6b', trim: '#1c2029' },
      { name: 'Prussian Blue', primary: '#254a8a', shade: '#132852', highlight: '#6e9ae6', trim: '#161b26' },
    ],
    stats: {
      topSpeedDisplay: 317,
      speedBar: 93,
      accelBar: 96,
      handlingBar: 95,
      offroadBar: 96,
    },
    physics: {
      maxSpeed: 13850,       // maps to ~317 km/h
      accel: 2700,
      braking: 10600,
      decel: 2600,
      offRoadDecel: 2400,    // AWD shines if you dip onto shoulder!
      offRoadLimit: 0.65,
      handling: 1.58,        // sharpest AWD precision
      centrifugal: 0.075,    // planted AWD rail-like grip
      driftGrip: 0.96,
      topKmh: 317,
    },
    audio: {
      type: 'flat6turbo',
      baseFreq: 54,
      maxFreq: 215,
      harmonicRatio: 2.0,
      osc1Wave: 'sawtooth',
      osc2Wave: 'sawtooth',
      osc2Gain: 0.42,
      subGain: 0.45,
      filterQ: 3.4,
      detune: 4,
      turbo: true,
      turboPitch: 3400,
    },
  },
  {
    id: 'lamborghini',
    brand: 'LAMBORGHINI',
    shortModel: 'COUNTACH',
    name: 'LAMBORGHINI COUNTACH 5000 QV',
    year: 1988,
    engineSpec: '5.2L V12 • 455 HP • Mid-Engine RWD',
    blurb: 'Pure wedge drama and thunderous V12 speed. Wildest top-end velocity with exhilarating wide tail-out drifts.',
    colors: [
      { name: 'Giallo Fly', primary: '#ffd014', shade: '#b88600', highlight: '#fff39c', trim: '#18181f' },
      { name: 'Bianco Polo', primary: '#eef2f7', shade: '#a4aebf', highlight: '#ffffff', trim: '#18181f' },
      { name: 'Nero Tenebre', primary: '#2d313d', shade: '#12141b', highlight: '#6c748a', trim: '#0d0e14' },
    ],
    stats: {
      topSpeedDisplay: 325,
      speedBar: 100,
      accelBar: 90,
      handlingBar: 78,
      offroadBar: 70,
    },
    physics: {
      maxSpeed: 14350,       // maps to ~325 km/h
      accel: 2475,
      braking: 9200,
      decel: 2400,
      offRoadDecel: 4400,
      offRoadLimit: 0.45,
      handling: 1.38,        // stable high-speed V12 cruiser
      centrifugal: 0.115,    // slight sporty corner weight, totally controllable
      driftGrip: 0.88,
      topKmh: 325,
    },
    audio: {
      type: 'v12',
      baseFreq: 58,
      maxFreq: 240,
      harmonicRatio: 1.333,
      osc1Wave: 'sawtooth',
      osc2Wave: 'sawtooth',
      osc2Gain: 0.5,
      subGain: 0.42,
      filterQ: 3.6,
      detune: -3,
      turbo: false,
    },
  },
  {
    id: 'f40',
    brand: 'FERRARI',
    shortModel: 'F40',
    name: 'FERRARI F40',
    year: 1987,
    engineSpec: '2.9L Twin-Turbo V8 • 471 HP • Mid-Engine RWD',
    blurb: "Enzo's raw carbon-Kevlar masterpiece. Featherweight twin-turbo launch, huge rear wing grip, and a snarling flat-plane V8.",
    colors: [
      { name: 'Rosso Corsa', primary: '#e11922', shade: '#940a11', highlight: '#ff666b', trim: '#171920' },
      { name: 'Giallo Fly', primary: '#f4c518', shade: '#b08304', highlight: '#ffef85', trim: '#171920' },
      { name: 'Nero Daytona', primary: '#2a2e39', shade: '#101218', highlight: '#687188', trim: '#0c0d12' },
    ],
    stats: {
      topSpeedDisplay: 324,
      speedBar: 99,
      accelBar: 98,
      handlingBar: 93,
      offroadBar: 64,
    },
    physics: {
      maxSpeed: 14280,       // maps to ~324 km/h
      accel: 2775,           // strong twin-turbo build-up
      braking: 10800,
      decel: 2550,
      offRoadDecel: 4800,    // track-focused aero hates sand/dirt
      offRoadLimit: 0.42,
      handling: 1.54,        // razor track-car turn-in
      centrifugal: 0.088,
      driftGrip: 0.90,
      topKmh: 324,
    },
    audio: {
      type: 'v8twin',
      baseFreq: 62,
      maxFreq: 248,
      harmonicRatio: 1.25,
      osc1Wave: 'sawtooth',
      osc2Wave: 'square',
      osc2Gain: 0.36,
      subGain: 0.52,
      filterQ: 4.1,
      detune: 8,
      turbo: true,
      turboPitch: 3900,
    },
  },
  {
    id: 'bmwm3',
    brand: 'BMW',
    shortModel: 'M3 E30',
    name: 'BMW M3 (E30)',
    year: 1986,
    engineSpec: '2.3L S14 Inline-4 • 200 HP • Front-Engine RWD',
    blurb: 'DTM homologation legend with boxed flared fenders, high rear wing, and a razor-sharp, high-revving Motorsport four-cylinder.',
    colors: [
      { name: 'Henna Red', primary: '#db281c', shade: '#8e130b', highlight: '#ff7062', trim: '#171920' },
      { name: 'Alpinweiss', primary: '#f1f4f8', shade: '#a7b1c2', highlight: '#ffffff', trim: '#171920' },
      { name: 'Diamond Black', primary: '#2b2f3a', shade: '#11131a', highlight: '#6a738a', trim: '#0d0f14' },
    ],
    stats: {
      topSpeedDisplay: 242,
      speedBar: 73,
      accelBar: 80,
      handlingBar: 94,
      offroadBar: 84,
    },
    physics: {
      maxSpeed: 11550,       // maps to ~242 km/h
      accel: 2260,
      braking: 10200,
      decel: 2450,
      offRoadDecel: 3100,    // rally-tarmac poise on shoulders
      offRoadLimit: 0.56,
      handling: 1.57,        // telepathic E30 chassis balance
      centrifugal: 0.078,
      driftGrip: 0.95,
      topKmh: 242,
    },
    audio: {
      type: 's14i4',
      baseFreq: 74,
      maxFreq: 285,
      harmonicRatio: 1.5,
      osc1Wave: 'sawtooth',
      osc2Wave: 'triangle',
      osc2Gain: 0.5,
      subGain: 0.28,
      filterQ: 3.1,
      detune: 3,
      turbo: false,
    },
  },
  {
    id: 'porsche930',
    brand: 'PORSCHE',
    shortModel: '911 TURBO',
    name: 'PORSCHE 911 TURBO (930)',
    year: 1986,
    engineSpec: '3.3L Turbo Flat-6 • 300 HP • Rear-Engine RWD',
    blurb: 'Wide flared hips, black-trimmed whale-tail, and raw single-turbo surge. Rewards bold, high-angle rear-engine drifts.',
    colors: [
      { name: 'Guards Red', primary: '#de1f26', shade: '#8e0e14', highlight: '#ff6b70', trim: '#14161c' },
      { name: 'Black Metallic', primary: '#2d313d', shade: '#11131a', highlight: '#6c758c', trim: '#0d0f14' },
      { name: 'Grand Prix White', primary: '#f1f2ee', shade: '#aeb2a9', highlight: '#ffffff', trim: '#16181f' },
    ],
    stats: {
      topSpeedDisplay: 278,
      speedBar: 82,
      accelBar: 88,
      handlingBar: 82,
      offroadBar: 82,
    },
    physics: {
      maxSpeed: 12550,       // maps to ~278 km/h
      accel: 2450,           // progressive single-turbo punch
      braking: 10100,
      decel: 2500,
      offRoadDecel: 3250,    // rear-engine traction digs in well
      offRoadLimit: 0.55,
      handling: 1.43,
      centrifugal: 0.112,    // playful rear-weight swing
      driftGrip: 0.86,
      topKmh: 278,
    },
    audio: {
      type: 'flat6single',
      baseFreq: 50,
      maxFreq: 205,
      harmonicRatio: 1.75,
      osc1Wave: 'sawtooth',
      osc2Wave: 'sawtooth',
      osc2Gain: 0.48,
      subGain: 0.56,
      filterQ: 3.9,
      detune: -7,
      turbo: true,
      turboPitch: 2850,
    },
  },
  {
    id: 'lotus',
    brand: 'LOTUS',
    shortModel: 'ESPRIT',
    name: 'LOTUS ESPRIT TURBO',
    year: 1988,
    engineSpec: '2.2L Turbo Inline-4 • 215 HP • Mid-Engine RWD',
    blurb: 'Razor-sharp British wedge with flying buttresses and rear louver slats. Lightest chassis in the garage for effortless corner carving.',
    colors: [
      { name: 'Pearl White', primary: '#f4f6fa', shade: '#aeb7c7', highlight: '#ffffff', trim: '#191c24' },
      { name: 'Calypso Red', primary: '#d9262e', shade: '#8e1117', highlight: '#ff6e75', trim: '#191c24' },
      { name: 'British Racing Green', primary: '#165c3b', shade: '#0a3320', highlight: '#42a875', trim: '#141918' },
    ],
    stats: {
      topSpeedDisplay: 254,
      speedBar: 75,
      accelBar: 83,
      handlingBar: 98,
      offroadBar: 74,
    },
    physics: {
      maxSpeed: 11850,       // maps to ~254 km/h
      accel: 2300,           // progressive featherweight turbo spool
      braking: 10400,
      decel: 2550,
      offRoadDecel: 3900,
      offRoadLimit: 0.49,
      handling: 1.64,        // sharpest pure steering agility
      centrifugal: 0.068,    // darts through hairpins on rails
      driftGrip: 0.96,
      topKmh: 254,
    },
    audio: {
      type: 'inline4turbo',
      baseFreq: 76,
      maxFreq: 280,
      harmonicRatio: 2.0,
      osc1Wave: 'triangle',
      osc2Wave: 'sawtooth',
      osc2Gain: 0.44,
      subGain: 0.25,
      filterQ: 3.4,
      detune: 5,
      turbo: true,
      turboPitch: 3650,
    },
  },
];

export function getCarById(id) {
  return CARS.find((c) => c.id === id) || CARS[0];
}
