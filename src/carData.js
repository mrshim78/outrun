/**
 * MIATA RUN — 1990 Mazda MX-5 Miata (NA) & Period-Correct 1986–1988 Icons
 *
 * 1. 1990 Mazda MX-5 Miata NA (Classic Red / Mariner Blue / Crystal White) — Default Hero Car
 * 2. 1986 Classic Outrun Ferrari (Rosso Corsa / Giallo Modena / Bianco Miami)
 * 3. 1987 Porsche 959 Sport (Polar Silver / Guards Red / Prussian Blue)
 * 4. 1988 Lamborghini Countach 5000 QV (Giallo Fly / Bianco Polo / Nero Tenebre)
 * 5. 1987 Ferrari F40 (Rosso Corsa / Giallo Fly / Nero Daytona)
 * 6. 1986 BMW M3 E30 (Henna Red / Alpinweiss / Diamond Black)
 * 7. 1986 Porsche 911 Turbo 930 (Guards Red / Black Metallic / Grand Prix White)
 * 8. 1988 Lotus Esprit Turbo (Pearl White / Calypso Red / British Racing Green)
 */

export const UNITS_PER_KMH = 46;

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
      speedBar: 63,
      accelBar: 72,
      handlingBar: 100,
      offroadBar: 84,
    },
    physics: {
      maxSpeed: 215 * UNITS_PER_KMH, // strict 215 km/h (134 mph)
      accel: 1950,                   // peppy NA low-end gearing
      powerband: 'na_linear',
      braking: 11200,                // featherweight stopping power
      decel: 2250,
      offRoadDecel: 2900,
      offRoadLimit: 0.58,
      handling: 1.94,                // #1 pure 50/50 go-kart agility
      centrifugal: 0.052,            // rock-solid through every bend
      driftGrip: 0.99,               // carries almost 100% speed through curves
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
      topSpeedDisplay: 290,
      speedBar: 86,
      accelBar: 82,
      handlingBar: 86,
      offroadBar: 74,
    },
    physics: {
      maxSpeed: 290 * UNITS_PER_KMH, // strict 290 km/h (180 mph)
      accel: 2360,
      powerband: 'v12_top',
      braking: 9800,
      decel: 2450,
      offRoadDecel: 3900,
      offRoadLimit: 0.50,
      handling: 1.58,                // balanced, composed coastal GT steering
      centrifugal: 0.100,            // steady corner stability
      driftGrip: 0.92,
      topKmh: 290,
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
    shortModel: '959 SPORT',
    name: 'PORSCHE 959 SPORT',
    year: 1987,
    engineSpec: '2.85L Twin-Turbo Flat-6 • 450 PS • Lightweight AWD',
    blurb: 'Ultra-rare lightweight Group B hypercar (29 built). Fastest car in the garage at 339 km/h with fierce AWD launch — thrilling and twitchy at top speed.',
    colors: [
      { name: 'Polar Silver', primary: '#cfd7e3', shade: '#7d899c', highlight: '#ffffff', trim: '#1c2029' },
      { name: 'Guards Red', primary: '#d92121', shade: '#8c0f0f', highlight: '#ff6b6b', trim: '#1c2029' },
      { name: 'Prussian Blue', primary: '#254a8a', shade: '#132852', highlight: '#6e9ae6', trim: '#161b26' },
    ],
    stats: {
      topSpeedDisplay: 339,
      speedBar: 100,
      accelBar: 100,
      handlingBar: 74,
      offroadBar: 94,
    },
    physics: {
      maxSpeed: 339 * UNITS_PER_KMH, // strict 339 km/h (211 mph) — Fastest car!
      accel: 3020,                   // rocket twin-turbo AWD launch & top pull
      powerband: 'twin_turbo',
      braking: 10500,
      decel: 2550,
      offRoadDecel: 2200,            // Group B AWD still saves you on shoulders
      offRoadLimit: 0.68,
      handling: 1.36,                // wild & demanding at 339 km/h
      centrifugal: 0.145,            // pushes wide at hypercar velocity
      driftGrip: 0.85,
      topKmh: 339,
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
      topSpeedDisplay: 324,
      speedBar: 95,
      accelBar: 92,
      handlingBar: 62,
      offroadBar: 60,
    },
    physics: {
      maxSpeed: 324 * UNITS_PER_KMH, // strict 324 km/h (201 mph) — matches Ferrari F40
      accel: 2740,
      powerband: 'v12_top',
      braking: 8900,
      decel: 2350,
      offRoadDecel: 4950,
      offRoadLimit: 0.41,
      handling: 1.22,                // heaviest turn-in & wildest wide-body V12
      centrifugal: 0.175,            // widest corner push — rewards braking & apex discipline
      driftGrip: 0.80,               // big tail-out scrub if thrown into bends flat-out
      topKmh: 324,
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
      speedBar: 95,
      accelBar: 97,
      handlingBar: 66,
      offroadBar: 52,
    },
    physics: {
      maxSpeed: 324 * UNITS_PER_KMH, // strict 324 km/h (201 mph)
      accel: 2880,                   // raw twin-turbo V8 thrust
      powerband: 'twin_turbo',
      braking: 10600,
      decel: 2550,
      offRoadDecel: 5600,            // low carbon-Kevlar splitter hates sand/dirt
      offRoadLimit: 0.36,
      handling: 1.26,                // raw, unassisted & unforgiving at 324 km/h
      centrifugal: 0.165,            // heavy lateral G-force in high-speed bends
      driftGrip: 0.82,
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
      speedBar: 71,
      accelBar: 76,
      handlingBar: 94,
      offroadBar: 86,
    },
    physics: {
      maxSpeed: 242 * UNITS_PER_KMH, // strict 242 km/h (150 mph)
      accel: 2120,
      powerband: 'na_linear',
      braking: 10500,
      decel: 2400,
      offRoadDecel: 2850,            // rally-tarmac poise on shoulders
      offRoadLimit: 0.59,
      handling: 1.76,                // telepathic E30 DTM chassis balance
      centrifugal: 0.075,
      driftGrip: 0.96,               // minimal speed loss through sweeping bends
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
      topSpeedDisplay: 275,
      speedBar: 81,
      accelBar: 86,
      handlingBar: 82,
      offroadBar: 78,
    },
    physics: {
      maxSpeed: 275 * UNITS_PER_KMH, // strict 275 km/h (171 mph)
      accel: 2400,                   // classic single-turbo mid-RPM surge
      powerband: 'turbo_surge',
      braking: 10200,
      decel: 2450,
      offRoadDecel: 3300,            // rear-engine traction digs in well
      offRoadLimit: 0.54,
      handling: 1.52,                // playful yet controlled rear-engine poise
      centrifugal: 0.115,
      driftGrip: 0.89,
      topKmh: 275,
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
      accelBar: 80,
      handlingBar: 96,
      offroadBar: 72,
    },
    physics: {
      maxSpeed: 254 * UNITS_PER_KMH, // strict 254 km/h (158 mph)
      accel: 2220,                   // light turbo wedge with mid-range punch
      powerband: 'turbo_surge',
      braking: 10700,
      decel: 2450,
      offRoadDecel: 4000,
      offRoadLimit: 0.48,
      handling: 1.84,                // razor mid-engine corner carver
      centrifugal: 0.068,            // darts through hairpins on rails
      driftGrip: 0.97,               // holds corner speed like glue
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
