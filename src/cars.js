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
      accel: 4680,           // snappy featherweight gearing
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
      accel: 4650,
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
      accel: 5400,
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
      accel: 4950,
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
      accel: 5550,           // blistering twin-turbo thrust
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
      accel: 4520,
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
      accel: 4900,           // strong single-turbo punch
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
      accel: 4600,           // zippy featherweight turbo spool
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

function roundRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

/**
 * Draws the player's period-correct supercar from the classic OutRun rear-chase angle.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} opts
 *   - car: car config object from CARS
 *   - colorIndex: index in car.colors
 *   - x, y: bottom-center anchor position on canvas
 *   - scale: visual scale (1.0 ≈ ~210px wide)
 *   - steer: -1..1 steering angle
 *   - hill: -1..1 road pitch (uphill/downhill)
 *   - braking: boolean
 *   - speedRatio: 0..1
 *   - bounce: pixel y-bounce from road texture
 *   - backfire: 0..1 flame intensity on gear upshift
 *   - time: animation timestamp (seconds)
 */
export function drawPlayerCar(ctx, opts) {
  const {
    car,
    colorIndex = 0,
    x,
    y,
    scale = 1,
    steer = 0,
    hill = 0,
    braking = false,
    speedRatio = 0,
    bounce = 0,
    backfire = 0,
    time = 0,
  } = opts;

  const palette = car.colors[colorIndex] || car.colors[0];

  ctx.save();
  ctx.translate(x, y + bounce);
  ctx.scale(scale, scale);

  // Subtle body roll into corner (grounded, not overly swingy)
  ctx.rotate(steer * 0.024);

  // Perspective shift when steering left or right
  const shift = steer * 8.5;
  const pitch = Math.max(-5, Math.min(5, hill * 7));

  // Ground contact shadow (Classic Outrun Ferrari draws its own stepped pixel shadow)
  if (car.id !== 'ferrari') {
    ctx.save();
    ctx.fillStyle = 'rgba(8, 5, 18, 0.56)';
    ctx.beginPath();
    ctx.ellipse(shift * 0.25, -4, 108, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (car.id === 'ferrari') {
    drawClassicOutrunFerrari(ctx, palette, shift, pitch, braking, speedRatio, backfire, time, steer);
  } else if (car.id === 'porsche') {
    drawPorsche959(ctx, palette, shift, pitch, braking, speedRatio, backfire, time, steer);
  } else if (car.id === 'lamborghini') {
    drawLamborghiniCountach(ctx, palette, shift, pitch, braking, speedRatio, backfire, time, steer);
  } else if (car.id === 'f40') {
    drawFerrariF40(ctx, palette, shift, pitch, braking, speedRatio, backfire, time, steer);
  } else if (car.id === 'bmwm3') {
    drawBmwM3E30(ctx, palette, shift, pitch, braking, speedRatio, backfire, time, steer);
  } else if (car.id === 'porsche930') {
    drawPorsche930(ctx, palette, shift, pitch, braking, speedRatio, backfire, time, steer);
  } else if (car.id === 'lotus') {
    drawLotusEsprit(ctx, palette, shift, pitch, braking, speedRatio, backfire, time, steer);
  } else {
    drawMazdaMiata(ctx, palette, shift, pitch, braking, speedRatio, backfire, time, steer);
  }

  ctx.restore();
}

/* ==========================================================================
   1986 CLASSIC OUTRUN FERRARI (16-Bit Arcade Pixel-Art Redesign)
   ========================================================================== */
const CAVALLINO_SPRITE = [
  '..##..',
  '.###..',
  '.##.#.',
  '..###.',
  '.####.',
  '.#..#.',
  '...#..',
];

function drawClassicOutrunFerrari(ctx, pal, shift, pitch, braking, speedRatio, backfire, time, steer) {
  // Virtual pixel unit = 3px -> ~210px wide x ~117px tall at scale 1.0
  const P = 3;
  const px = (gx, gy, gw, gh, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(gx * P), Math.round(gy * P), Math.round(gw * P), Math.round(gh * P));
  };

  // Fallback 5-tone pixel ramp if a custom palette lacks stepped tones
  const deep = pal.deep || pal.shade;
  const dark = pal.dark || pal.shade;
  const mid = pal.mid || pal.primary;
  const light = pal.light || pal.highlight;
  const bright = pal.bright || pal.highlight;

  const cabinX = Math.round(steer * 3);
  const deckShift = Math.round(cabinX * 0.4);
  const upperShift = Math.round(cabinX * 0.5);
  const pitchPx = Math.max(-2, Math.min(2, Math.round(pitch / 2.8)));
  const treadPhase = Math.floor(time * (6 + speedRatio * 14)) % 2;
  const hairStep = Math.round(Math.sin(time * (9 + speedRatio * 14)));

  // 1. Grounded stepped pixel contact shadow
  px(-35 + Math.round(shift * 0.08), -3, 70, 3, 'rgba(18, 12, 28, 0.48)');
  px(-37 + Math.round(shift * 0.08), -2, 74, 2, 'rgba(18, 12, 28, 0.54)');
  px(-34 + Math.round(shift * 0.08), 0, 68, 1, 'rgba(18, 12, 28, 0.42)');

  // 2. Wide chunky rear tires with animated staggered pixel tread blocks
  const tireXs = [-31, 18];
  for (const tx of tireXs) {
    px(tx, -8, 13, 8, '#0b0c10');
    px(tx + 1, -1, 11, 1, '#181a22');
    for (let row = 0; row < 3; row++) {
      const ty = -6 + row * 2;
      const off = (row + treadPhase) % 2;
      px(tx + 1 + off, ty, 3, 1, '#585d6b');
      px(tx + 6 + off, ty, 3, 1, '#787e8f');
      px(tx + 10, ty, 2, 1, '#474c59');
    }
    // Dark wheel-well arch
    px(tx - 1, -9, 15, 2, '#07080c');
  }

  // 3. Exposed side flank & iconic Testarossa horizontal side strakes when steering
  if (Math.abs(steer) > 0.14) {
    const flankW = Math.min(5, Math.ceil(Math.abs(steer) * 5));
    const isLeftFlank = steer > 0;
    const fx = isLeftFlank ? -33 - flankW : 33;
    px(fx, -21 + Math.round(pitchPx * 0.5), flankW, 13, dark);
    px(fx + (isLeftFlank ? 0 : flankW - 1), -19 + Math.round(pitchPx * 0.5), 1, 10, deep);
    for (let s = 0; s < 4; s++) {
      px(fx, -19 + Math.round(pitchPx * 0.5) + s * 3, flankW, 1, '#12131a');
    }
  }

  // 4. Lower sculpted rear bumper & haunches
  px(-32, -16, 64, 9, mid);
  px(-33, -15, 66, 7, mid);
  px(-33, -11, 6, 4, dark);
  px(27, -11, 6, 4, dark);
  px(-32, -8, 12, 2, deep);
  px(20, -8, 12, 2, deep);
  px(-27, -10, 54, 4, dark);

  // Retro 16-bit OutRun dithering on lower bumper corners
  for (let gx = -31; gx <= -10; gx += 2) {
    px(gx, -15, 1, 1, light);
    px(gx + 1, -13, 1, 1, dark);
  }
  for (let gx = 10; gx <= 30; gx += 2) {
    px(gx, -15, 1, 1, light);
    px(gx - 1, -13, 1, 1, dark);
  }
  // Crisp specular bumper shelf directly beneath the black tail fascia
  px(-32, -16, 64, 1, bright);
  px(-29, -15, 58, 1, light);

  // 5. Recessed black lower diffuser trough & twin dual-tip chrome exhausts
  px(-21, -11, 42, 4, '#090a0e');
  px(-19, -12, 38, 1, '#12141c');
  const exhaustXs = [-19, -15, 13, 17];
  for (const ex of exhaustXs) {
    px(ex, -11, 3, 2, '#d8dfeb');
    px(ex + 1, -10, 1, 1, '#11131a');
    if (backfire > 0.08) {
      const fl = Math.max(1, Math.round(backfire * 4));
      px(ex, -9, 3, fl, '#ff5514');
      px(ex + 1, -9, 1, Math.max(1, fl - 1), '#ffe047');
      if (backfire > 0.5) {
        px(ex + 1, -9, 1, 1, '#ffffff');
      }
    }
  }

  // 6. Crisp white centered rear license plate with stylized pixel lettering
  px(-8, -14, 16, 6, '#14161e');
  px(-7, -13, 14, 5, '#e8ecf2');
  px(-7, -13, 14, 1, '#ffffff');
  px(-5, -12, 2, 1, '#1c1f29');
  px(-5, -10, 2, 1, '#1c1f29');
  px(-2, -12, 1, 3, '#1c1f29');
  px(-1, -10, 1, 1, '#1c1f29');
  px(1, -12, 2, 3, '#1c1f29');
  px(2, -11, 1, 1, '#e8ecf2');
  px(4, -12, 1, 3, '#1c1f29');

  // 7. Full-width bold black rear tail fascia
  const tailY = -22 + Math.round(pitchPx * 0.5);
  px(-33, tailY, 66, 6, '#0a0b0f');
  px(-33, tailY, 66, 1, '#1b1d26');

  // 8. High-contrast tri-zone taillights (Red brake / Amber turn / White reverse)
  const brakeBright = braking ? '#ff2a3c' : '#c4121e';
  const brakeHot = braking ? '#ff707a' : '#e6222e';
  const brakeDeep = braking ? '#ff1c30' : '#8f0a13';
  const amberCol = '#f29411';
  const amberHi = '#ffc43d';
  const whiteLens = '#e4eaf2';

  // Left taillight cluster
  px(-33, tailY + 1, 15, 4, brakeBright);
  px(-33, tailY + 3, 15, 1, brakeHot);
  px(-33, tailY + 4, 15, 1, brakeDeep);
  px(-29, tailY + 1, 7, 2, amberCol);
  px(-28, tailY + 1, 5, 1, amberHi);
  px(-22, tailY + 1, 4, 2, whiteLens);
  px(-22, tailY + 1, 4, 1, '#ffffff');

  // Right taillight cluster (mirrored)
  px(18, tailY + 1, 15, 4, brakeBright);
  px(18, tailY + 3, 15, 1, brakeHot);
  px(18, tailY + 4, 15, 1, brakeDeep);
  px(22, tailY + 1, 7, 2, amberCol);
  px(23, tailY + 1, 5, 1, amberHi);
  px(18, tailY + 1, 4, 2, whiteLens);
  px(18, tailY + 1, 4, 1, '#ffffff');

  if (braking) {
    drawBrakeGlow(ctx, -25 * P, (tailY + 3) * P, 34);
    drawBrakeGlow(ctx, 25 * P, (tailY + 3) * P, 34);
  }

  // 9. Sculpted 6x7 white/silver Prancing Horse (Cavallino) pixel emblem
  for (let r = 0; r < CAVALLINO_SPRITE.length; r++) {
    const rowStr = CAVALLINO_SPRITE[r];
    for (let col = 0; col < rowStr.length; col++) {
      if (rowStr[col] === '#') {
        px(-3 + col, tailY + r, 1, 1, r < 2 ? '#ffffff' : '#dce3f0');
      }
    }
  }

  // 10. Upper rear deck & rounded Testarossa haunches
  const deckY = -24 + pitchPx;
  px(-32, deckY, 64, 2, mid);
  px(-30 + deckShift, deckY - 2, 60, 2, light);
  px(-27 + upperShift, deckY - 3, 54, 1, mid);
  px(-29 + deckShift, deckY - 2, 12, 1, bright);
  px(17 + deckShift, deckY - 2, 12, 1, bright);
  for (let gx = -28; gx <= 26; gx += 3) {
    px(gx + Math.round(cabinX * 0.3), deckY, 1, 1, light);
    px(gx + 1 + Math.round(cabinX * 0.3), deckY + 1, 1, 1, dark);
  }
  for (let gx = -16; gx <= 14; gx += 4) {
    px(gx + upperShift, deckY - 1, 2, 1, dark);
  }

  // 11. Open convertible cockpit cowl & tan dash rim
  const cabY = -28 + pitchPx;
  px(-21 + cabinX, cabY, 42, 2, '#0c0d12');
  px(-19 + cabinX, cabY - 1, 38, 1, '#1a1c24');
  px(-18 + cabinX, cabY - 2, 36, 1, '#b5a38d');

  // 12. Body-colored angled convertible windshield frame & side mirrors
  // Left A-pillar
  px(-22 + cabinX, cabY, 3, 2, mid);
  px(-21 + cabinX, cabY - 2, 3, 2, mid);
  px(-19 + cabinX, cabY - 4, 3, 2, light);
  px(-18 + cabinX, cabY - 6, 3, 2, mid);
  px(-16 + cabinX, cabY - 8, 3, 2, mid);
  px(-19 + cabinX, cabY - 1, 1, 2, dark);
  px(-17 + cabinX, cabY - 4, 1, 2, dark);

  // Right A-pillar
  px(19 + cabinX, cabY, 3, 2, mid);
  px(18 + cabinX, cabY - 2, 3, 2, mid);
  px(16 + cabinX, cabY - 4, 3, 2, light);
  px(15 + cabinX, cabY - 6, 3, 2, mid);
  px(13 + cabinX, cabY - 8, 3, 2, mid);
  px(18 + cabinX, cabY - 1, 1, 2, dark);
  px(16 + cabinX, cabY - 4, 1, 2, dark);

  // Top windshield header rail
  px(-15 + cabinX, cabY - 9, 30, 2, mid);
  px(-14 + cabinX, cabY - 9, 28, 1, light);
  px(-13 + cabinX, cabY - 7, 26, 1, dark);

  // Prominent body-colored side mirrors outside the A-pillars
  px(-28 + cabinX, cabY - 7, 6, 3, mid);
  px(-29 + cabinX, cabY - 6, 2, 1, light);
  px(-27 + cabinX, cabY - 6, 4, 1, '#e6ecf5');
  px(-22 + cabinX, cabY - 5, 2, 1, dark);

  px(22 + cabinX, cabY - 7, 6, 3, mid);
  px(27 + cabinX, cabY - 6, 2, 1, light);
  px(23 + cabinX, cabY - 6, 4, 1, '#e6ecf5');
  px(20 + cabinX, cabY - 5, 2, 1, dark);

  // Interior rearview mirror
  px(-1 + cabinX, cabY - 7, 2, 1, '#11131a');
  px(-3 + cabinX, cabY - 6, 6, 2, '#11131a');
  px(-2 + cabinX, cabY - 6, 4, 2, '#dfe6f2');

  // 13. Driver (left: brown hair + vibrant blue shirt)
  const dx = -10 + cabinX;
  px(dx - 5, cabY - 2, 11, 2, '#1d4fd8');
  px(dx - 4, cabY - 2, 9, 1, '#4c7dff');
  px(dx - 5, cabY - 1, 11, 1, '#102b8a');
  px(dx - 6, cabY - 2, 2, 1, '#e8b692');
  px(dx + 5, cabY - 2, 2, 1, '#e8b692');
  px(dx - 1, cabY - 3, 3, 1, '#dfa882');
  px(dx - 2, cabY - 10, 5, 1, '#8c5a12');
  px(dx - 3, cabY - 9, 7, 4, '#7d4e0d');
  px(dx - 2, cabY - 9, 4, 2, '#a36b17');
  px(dx - 2, cabY - 5, 5, 2, '#5e3807');
  px(dx - 1, cabY - 4, 3, 1, '#4d2d05');

  // 14. Blonde passenger (right: vibrant blonde hair + magenta/purple top)
  const px0 = 8 + cabinX;
  px(px0 - 4, cabY - 2, 8, 2, '#a81494');
  px(px0 - 3, cabY - 2, 6, 1, '#d636c4');
  px(px0 - 5, cabY - 2, 2, 1, '#ebbc9a');
  px(px0 + 3, cabY - 2, 2, 1, '#ebbc9a');
  px(px0 - 1, cabY - 3, 2, 1, '#e5b28e');
  px(px0 - 2, cabY - 9, 4, 1, '#fff066');
  px(px0 - 3, cabY - 8, 6, 4, '#ffd914');
  px(px0 - 2, cabY - 8, 3, 2, '#fff58f');
  px(px0 - 4, cabY - 6, 8, 2, '#f5c20a');
  px(px0 + 3, cabY - 6, 2 + Math.max(0, hairStep), 2, '#ffe029');
  px(px0 - 3, cabY - 4, 6, 1, '#dba200');
}

/* ==========================================================================
   1987 PORSCHE 959
   ========================================================================== */
function drawPorsche959(ctx, pal, shift, pitch, braking, speedRatio, backfire, time, steer) {
  // Rear tires
  drawRearTires(ctx, -84, 56, 28, 34, steer, speedRatio, time);

  // Lower dark rear bumper apron + twin exhausts
  ctx.fillStyle = '#191c24';
  roundRect(ctx, -84, -34, 168, 20, 6);
  ctx.fill();
  drawExhaustPair(ctx, -46, -21, 46, -21, backfire);

  // Wide flared 959 rear haunches (curvy sculpted silhouette)
  const bodyGrad = ctx.createLinearGradient(0, -86 + pitch, 0, -28);
  bodyGrad.addColorStop(0, pal.highlight);
  bodyGrad.addColorStop(0.32, pal.primary);
  bodyGrad.addColorStop(1, pal.shade);

  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-94, -32);
  ctx.quadraticCurveTo(-96, -58 + pitch * 0.4, -84, -72 + pitch * 0.7);
  ctx.lineTo(-68 + shift * 0.5, -80 + pitch);
  ctx.lineTo(68 + shift * 0.5, -80 + pitch);
  ctx.lineTo(84, -72 + pitch * 0.7);
  ctx.quadraticCurveTo(96, -58 + pitch * 0.4, 94, -32);
  ctx.closePath();
  ctx.fill();

  // Classic 911/959 sloping fastback cabin greenhouse
  const cabX = shift * 0.72;
  const cabY = -78 + pitch;

  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-64 + cabX * 0.75, cabY);
  ctx.quadraticCurveTo(-56 + cabX, cabY - 30, -34 + cabX, cabY - 34);
  ctx.lineTo(34 + cabX, cabY - 34);
  ctx.quadraticCurveTo(56 + cabX, cabY - 30, 64 + cabX * 0.75, cabY);
  ctx.closePath();
  ctx.fill();

  // Rear sloped glass window with classic defroster lines
  const glassGrad = ctx.createLinearGradient(0, cabY - 31, 0, cabY - 2);
  glassGrad.addColorStop(0, '#1e2c45');
  glassGrad.addColorStop(0.5, '#3b587d');
  glassGrad.addColorStop(1, '#121826');
  ctx.fillStyle = glassGrad;
  ctx.beginPath();
  ctx.moveTo(-52 + cabX * 0.8, cabY - 2);
  ctx.quadraticCurveTo(-46 + cabX, cabY - 25, -30 + cabX, cabY - 29);
  ctx.lineTo(30 + cabX, cabY - 29);
  ctx.quadraticCurveTo(46 + cabX, cabY - 25, 52 + cabX * 0.8, cabY - 2);
  ctx.closePath();
  ctx.fill();

  // Glass reflection streak
  ctx.strokeStyle = 'rgba(200, 235, 255, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-24 + cabX, cabY - 26);
  ctx.lineTo(-34 + cabX * 0.85, cabY - 6);
  ctx.stroke();

  // Engine intake vent mesh on rear deck below glass
  ctx.fillStyle = '#181b22';
  roundRect(ctx, -40 + shift * 0.45, -75 + pitch * 0.8, 80, 12, 3);
  ctx.fill();
  ctx.strokeStyle = '#333947';
  ctx.lineWidth = 1.2;
  for (let vy = -72; vy <= -65; vy += 3) {
    ctx.beginPath();
    ctx.moveTo(-36 + shift * 0.45, vy + pitch * 0.8);
    ctx.lineTo(36 + shift * 0.45, vy + pitch * 0.8);
    ctx.stroke();
  }

  // ICONIC PORSCHE 959 INTEGRATED ARCHED HOOP WING!
  // Shadow under wing
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  roundRect(ctx, -78, -68 + pitch * 0.7, 156, 8, 3);
  ctx.fill();

  // Wing bridge sweeping continuously into rear fenders
  ctx.fillStyle = pal.highlight;
  ctx.strokeStyle = pal.shade;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-88, -62 + pitch * 0.55);
  ctx.quadraticCurveTo(-86, -78 + pitch * 0.85, -70, -79 + pitch * 0.85);
  ctx.lineTo(70, -79 + pitch * 0.85);
  ctx.quadraticCurveTo(86, -78 + pitch * 0.85, 88, -62 + pitch * 0.55);
  ctx.lineTo(76, -62 + pitch * 0.55);
  ctx.quadraticCurveTo(74, -71 + pitch * 0.8, 62, -71 + pitch * 0.8);
  ctx.lineTo(-62, -71 + pitch * 0.8);
  ctx.quadraticCurveTo(-74, -71 + pitch * 0.8, -76, -62 + pitch * 0.55);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Signature full-width red Porsche taillight bar
  const barY = -56 + pitch * 0.4;
  ctx.fillStyle = braking ? '#ff2938' : '#cf1928';
  roundRect(ctx, -84, barY, 168, 13, 3);
  ctx.fill();

  // Outer amber indicator ends
  ctx.fillStyle = '#ffa826';
  roundRect(ctx, -84, barY, 18, 13, 3);
  ctx.fill();
  roundRect(ctx, 66, barY, 18, 13, 3);
  ctx.fill();

  // Center reflector band with crisp "959" lettering
  ctx.fillStyle = '#800c16';
  ctx.fillRect(-38, barY + 2, 76, 9);
  ctx.fillStyle = '#ffdfe2';
  ctx.font = 'bold 8px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('P O R S C H E', 0, barY + 9.5);

  if (braking) {
    drawBrakeGlow(ctx, -56, barY + 6, 30);
    drawBrakeGlow(ctx, 56, barY + 6, 30);
    drawBrakeGlow(ctx, 0, barY + 6, 22);
  }

  // Rear cooling vent slots beside license plate
  ctx.fillStyle = '#151820';
  roundRect(ctx, -74, -39, 32, 7, 2);
  ctx.fill();
  roundRect(ctx, 42, -39, 32, 7, 2);
  ctx.fill();

  drawPlate(ctx, 0, -37, 'S-959', '#f5f7fc', '#151822');
}

/* ==========================================================================
   1988 LAMBORGHINI COUNTACH 5000 QV
   ========================================================================== */
function drawLamborghiniCountach(ctx, pal, shift, pitch, braking, speedRatio, backfire, time, steer) {
  // Massive ultra-wide 345mm Pirelli P7 rear tires prominently visible
  drawRearTires(ctx, -100, 62, 38, 36, steer, speedRatio, time);

  // Clean black lower rear valance & subtle diffuser cutout
  ctx.fillStyle = '#121319';
  ctx.beginPath();
  ctx.moveTo(-78, -32);
  ctx.lineTo(78, -32);
  ctx.lineTo(72, -16);
  ctx.lineTo(-72, -16);
  ctx.closePath();
  ctx.fill();

  // Quad chrome Countach exhausts (two tight pairs flanking center)
  drawExhaustPair(ctx, -32, -21, -20, -21, backfire);
  drawExhaustPair(ctx, 20, -21, 32, -21, backfire);

  // Side flank hint with Countach boxy intake edge when steering
  if (Math.abs(steer) > 0.12) {
    const side = steer > 0 ? -1 : 1;
    const flankW = Math.abs(steer) * 16;
    ctx.fillStyle = pal.shade;
    ctx.beginPath();
    ctx.moveTo(side * 105, -33);
    ctx.lineTo(side * (106 + flankW), -44);
    ctx.lineTo(side * (98 + flankW), -63);
    ctx.lineTo(side * 96, -61);
    ctx.closePath();
    ctx.fill();
    // Dark side vent opening
    ctx.fillStyle = '#13141b';
    ctx.fillRect(
      side < 0 ? -100 - flankW * 0.75 : 98,
      -54,
      flankW * 0.75,
      8
    );
  }

  // Ultra-wide, low-slung Gandini wedge rear body + flared wheel-arch haunches
  const bodyGrad = ctx.createLinearGradient(0, -76 + pitch, 0, -28);
  bodyGrad.addColorStop(0, pal.highlight);
  bodyGrad.addColorStop(0.26, pal.primary);
  bodyGrad.addColorStop(1, pal.shade);

  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-106, -32);
  ctx.lineTo(-102, -55 + pitch * 0.4);
  ctx.lineTo(-92 + shift * 0.3, -68 + pitch * 0.75);
  ctx.lineTo(92 + shift * 0.3, -68 + pitch * 0.75);
  ctx.lineTo(102, -55 + pitch * 0.4);
  ctx.lineTo(106, -32);
  ctx.lineTo(76, -30);
  ctx.lineTo(72, -34);
  ctx.lineTo(-72, -34);
  ctx.lineTo(-76, -30);
  ctx.closePath();
  ctx.fill();

  // Sharp angular fender arch crease lines
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-90 + shift * 0.3, -67 + pitch * 0.75);
  ctx.lineTo(90 + shift * 0.3, -67 + pitch * 0.75);
  ctx.stroke();

  // Upper wedge greenhouse, boxy Countach shoulder intakes & QV louvered deck
  const cabX = shift * 0.62;
  const cabY = -68 + pitch * 0.78;

  // Low trapezoidal roofline & wide C-pillar deck
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-84 + cabX * 0.42, cabY);
  ctx.lineTo(-62 + cabX, cabY - 21);
  ctx.lineTo(62 + cabX, cabY - 21);
  ctx.lineTo(84 + cabX * 0.42, cabY);
  ctx.closePath();
  ctx.fill();

  // Signature Countach boxy "ear" intake scoops perched on the rear shoulders
  for (const side of [-1, 1]) {
    ctx.fillStyle = pal.highlight;
    ctx.beginPath();
    ctx.moveTo(side * 82 + cabX * 0.42, cabY - 1);
    ctx.lineTo(side * 76 + cabX * 0.72, cabY - 14);
    ctx.lineTo(side * 50 + cabX * 0.75, cabY - 14);
    ctx.lineTo(side * 54 + cabX * 0.48, cabY - 1);
    ctx.closePath();
    ctx.fill();

    // Recessed dark intake mesh inside each boxy scoop
    ctx.fillStyle = '#14161e';
    ctx.beginPath();
    ctx.moveTo(side * 77 + cabX * 0.48, cabY - 3);
    ctx.lineTo(side * 73 + cabX * 0.7, cabY - 11.5);
    ctx.lineTo(side * 54 + cabX * 0.72, cabY - 11.5);
    ctx.lineTo(side * 57 + cabX * 0.52, cabY - 3);
    ctx.closePath();
    ctx.fill();
  }

  // Central QV V12 engine bay deck + narrow recessed rear tunnel window
  ctx.fillStyle = '#131622';
  ctx.beginPath();
  ctx.moveTo(-42 + cabX * 0.55, cabY - 1);
  ctx.lineTo(-36 + cabX * 0.9, cabY - 19);
  ctx.lineTo(36 + cabX * 0.9, cabY - 19);
  ctx.lineTo(42 + cabX * 0.55, cabY - 1);
  ctx.closePath();
  ctx.fill();

  // Narrow tinted rear tunnel glass slit at top
  ctx.fillStyle = '#2d4768';
  ctx.fillRect(-26 + cabX * 0.88, cabY - 17.5, 52, 4.5);

  // Raised Quattrovalvole engine cover louvers
  ctx.fillStyle = pal.shade;
  ctx.fillRect(-32 + cabX * 0.65, cabY - 11, 64, 9);
  ctx.strokeStyle = '#10121a';
  ctx.lineWidth = 1.4;
  for (let ly = -9; ly <= -3; ly += 2.8) {
    ctx.beginPath();
    ctx.moveTo(-30 + cabX * 0.65, cabY + ly);
    ctx.lineTo(30 + cabX * 0.65, cabY + ly);
    ctx.stroke();
  }

  // Full-width recessed matte-black Countach rear fascia panel
  const panelY = -60 + pitch * 0.45;
  ctx.fillStyle = '#12131a';
  roundRect(ctx, -96, panelY, 192, 23, 2);
  ctx.fill();

  // Crisp subtle black grille slats across center fascia
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 1;
  for (let gy = panelY + 4; gy < panelY + 20; gy += 4) {
    ctx.beginPath();
    ctx.moveTo(-42, gy);
    ctx.lineTo(42, gy);
    ctx.stroke();
  }

  // Authentic Countach angular trapezoidal taillight clusters (outer amber, red brake, inner white reverse)
  const redLight = braking ? '#ff2938' : '#d81a28';
  // Left cluster
  ctx.fillStyle = redLight;
  ctx.beginPath();
  ctx.moveTo(-91, panelY + 3);
  ctx.lineTo(-47, panelY + 3);
  ctx.lineTo(-50, panelY + 19);
  ctx.lineTo(-87, panelY + 19);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffab24';
  ctx.fillRect(-90, panelY + 3, 15, 8);
  ctx.fillStyle = '#eef3fa';
  ctx.fillRect(-57, panelY + 11, 8, 7);

  // Right cluster
  ctx.fillStyle = redLight;
  ctx.beginPath();
  ctx.moveTo(91, panelY + 3);
  ctx.lineTo(47, panelY + 3);
  ctx.lineTo(50, panelY + 19);
  ctx.lineTo(87, panelY + 19);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffab24';
  ctx.fillRect(75, panelY + 3, 15, 8);
  ctx.fillStyle = '#eef3fa';
  ctx.fillRect(49, panelY + 11, 8, 7);

  // Dark lens housing dividers
  ctx.strokeStyle = '#12131a';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-90, panelY + 11);
  ctx.lineTo(-48, panelY + 11);
  ctx.moveTo(48, panelY + 11);
  ctx.lineTo(90, panelY + 11);
  ctx.stroke();

  if (braking) {
    drawBrakeGlow(ctx, -69, panelY + 11, 30);
    drawBrakeGlow(ctx, 69, panelY + 11, 30);
  }

  // Center silver "COUNTACH" emblem strip & plate
  ctx.fillStyle = '#dfe5f2';
  ctx.font = 'bold 6.5px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('COUNTACH', 0, panelY + 7);
  drawPlate(ctx, 0, panelY + 15, '5000QV', '#f4f6fc', '#141722');

  // Subtle black rubber rear corner bumperettes
  ctx.fillStyle = '#171922';
  roundRect(ctx, -95, -39, 14, 7, 1.5);
  ctx.fill();
  roundRect(ctx, 81, -39, 14, 7, 1.5);
  ctx.fill();

  // AUTHENTIC FLAT HORIZONTAL COUNTACH REAR WING WITH TRIANGULAR ENDPLATES
  const wingY = -91 + pitch * 0.88;
  const wingShift = shift * 0.52;

  // Cast shadow on rear deck under wing
  ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
  ctx.fillRect(-84 + wingShift * 0.45, -67 + pitch * 0.75, 168, 6);

  // Twin sculpted vertical mounting pylons
  ctx.fillStyle = pal.shade;
  ctx.beginPath();
  ctx.moveTo(-48 + wingShift * 0.65, -67 + pitch * 0.78);
  ctx.lineTo(-44 + wingShift * 0.8, wingY + 7);
  ctx.lineTo(-34 + wingShift * 0.8, wingY + 7);
  ctx.lineTo(-36 + wingShift * 0.65, -67 + pitch * 0.78);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(48 + wingShift * 0.65, -67 + pitch * 0.78);
  ctx.lineTo(44 + wingShift * 0.8, wingY + 7);
  ctx.lineTo(34 + wingShift * 0.8, wingY + 7);
  ctx.lineTo(36 + wingShift * 0.65, -67 + pitch * 0.78);
  ctx.closePath();
  ctx.fill();

  // Flat, razor-straight horizontal main wing blade
  const wingGrad = ctx.createLinearGradient(0, wingY, 0, wingY + 10);
  wingGrad.addColorStop(0, pal.highlight);
  wingGrad.addColorStop(0.55, pal.primary);
  wingGrad.addColorStop(1, pal.shade);
  ctx.fillStyle = wingGrad;
  ctx.strokeStyle = pal.shade;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-98 + wingShift * 0.65, wingY + 1);
  ctx.lineTo(98 + wingShift * 0.65, wingY + 1);
  ctx.lineTo(95 + wingShift * 0.65, wingY + 9);
  ctx.lineTo(-95 + wingShift * 0.65, wingY + 9);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Signature tall angled Countach wing endplates
  ctx.fillStyle = pal.primary;
  ctx.strokeStyle = pal.shade;
  ctx.lineWidth = 1.2;
  // Left endplate
  ctx.beginPath();
  ctx.moveTo(-101 + wingShift * 0.65, wingY + 12);
  ctx.lineTo(-98 + wingShift * 0.65, wingY - 5);
  ctx.lineTo(-92 + wingShift * 0.65, wingY - 5);
  ctx.lineTo(-93 + wingShift * 0.65, wingY + 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Right endplate
  ctx.beginPath();
  ctx.moveTo(101 + wingShift * 0.65, wingY + 12);
  ctx.lineTo(98 + wingShift * 0.65, wingY - 5);
  ctx.lineTo(92 + wingShift * 0.65, wingY - 5);
  ctx.lineTo(93 + wingShift * 0.65, wingY + 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Crisp top sheen along wing leading edge
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.48)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-94 + wingShift * 0.65, wingY + 2);
  ctx.lineTo(94 + wingShift * 0.65, wingY + 2);
  ctx.stroke();
}

/* ==========================================================================
   1987 FERRARI F40
   ========================================================================== */
function drawFerrariF40(ctx, pal, shift, pitch, braking, speedRatio, backfire, time, steer) {
  // Ultra-wide 335mm rear race tires
  drawRearTires(ctx, -96, 60, 36, 36, steer, speedRatio, time);

  // Deep vented lower black diffuser valance
  ctx.fillStyle = '#121319';
  ctx.beginPath();
  ctx.moveTo(-88, -34);
  ctx.lineTo(88, -34);
  ctx.lineTo(82, -17);
  ctx.lineTo(-82, -17);
  ctx.closePath();
  ctx.fill();

  // Vertical diffuser strakes
  ctx.strokeStyle = '#282b36';
  ctx.lineWidth = 1.6;
  for (const dx of [-62, -42, 42, 62]) {
    ctx.beginPath();
    ctx.moveTo(dx, -32);
    ctx.lineTo(dx * 0.94, -18);
    ctx.stroke();
  }

  // ICONIC F40 TRIPLE CENTER EXHAUSTS (outer twin main pipes + smaller center wastegate pipe)
  drawExhaustPipe(ctx, -11, -23, 4.4, backfire);
  drawExhaustPipe(ctx, 0, -23, 3.6, backfire * 0.9);
  drawExhaustPipe(ctx, 11, -23, 4.4, backfire);

  // Side flank with NACA air duct hint when steering
  if (Math.abs(steer) > 0.12) {
    const side = steer > 0 ? -1 : 1;
    const flankW = Math.abs(steer) * 16;
    ctx.fillStyle = pal.shade;
    ctx.beginPath();
    ctx.moveTo(side * 102, -33);
    ctx.lineTo(side * (102 + flankW), -45);
    ctx.lineTo(side * (94 + flankW), -66);
    ctx.lineTo(side * 92, -64);
    ctx.closePath();
    ctx.fill();
    // Signature dark side NACA intake duct
    ctx.fillStyle = '#12131a';
    ctx.beginPath();
    ctx.moveTo(side * 97, -56);
    ctx.lineTo(side * (97 + flankW * 0.8), -52);
    ctx.lineTo(side * (95 + flankW * 0.8), -44);
    ctx.lineTo(side * 96, -47);
    ctx.closePath();
    ctx.fill();
  }

  // Low, broad Pininfarina rear body + sculpted haunches
  const bodyGrad = ctx.createLinearGradient(0, -80 + pitch, 0, -28);
  bodyGrad.addColorStop(0, pal.highlight);
  bodyGrad.addColorStop(0.28, pal.primary);
  bodyGrad.addColorStop(1, pal.shade);

  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-103, -33);
  ctx.lineTo(-99, -62 + pitch * 0.5);
  ctx.lineTo(-86 + shift * 0.35, -73 + pitch * 0.8);
  ctx.lineTo(86 + shift * 0.35, -73 + pitch * 0.8);
  ctx.lineTo(99, -62 + pitch * 0.5);
  ctx.lineTo(103, -33);
  ctx.closePath();
  ctx.fill();

  // Sloping Pininfarina cabin + LOUVERED CLEAR LEXAN ENGINE DECK
  const cabX = shift * 0.65;
  const cabY = -72 + pitch * 0.85;

  // Body-colored outer rear quarters & roof pillars
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-76 + cabX * 0.45, cabY);
  ctx.lineTo(-56 + cabX, cabY - 26);
  ctx.lineTo(56 + cabX, cabY - 26);
  ctx.lineTo(76 + cabX * 0.45, cabY);
  ctx.closePath();
  ctx.fill();

  // Smoked translucent Lexan engine cover panel
  const lexanGrad = ctx.createLinearGradient(0, cabY - 24, 0, cabY - 1);
  lexanGrad.addColorStop(0, '#1e2436');
  lexanGrad.addColorStop(0.5, '#131622');
  lexanGrad.addColorStop(1, '#0b0d14');
  ctx.fillStyle = lexanGrad;
  ctx.beginPath();
  ctx.moveTo(-46 + cabX * 0.85, cabY - 23);
  ctx.lineTo(46 + cabX * 0.85, cabY - 23);
  ctx.lineTo(54 + cabX * 0.55, cabY - 1);
  ctx.lineTo(-54 + cabX * 0.55, cabY - 1);
  ctx.closePath();
  ctx.fill();

  // Twin-turbo red V8 intake plenums & alloy intercooler peeking beneath Lexan!
  ctx.fillStyle = 'rgba(218, 32, 42, 0.72)';
  roundRect(ctx, -28 + cabX * 0.68, cabY - 16, 18, 11, 2);
  ctx.fill();
  roundRect(ctx, 10 + cabX * 0.68, cabY - 16, 18, 11, 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(180, 195, 220, 0.45)';
  ctx.fillRect(-7 + cabX * 0.68, cabY - 17, 14, 12);

  // Horizontal Lexan cooling louver slots & glass sheen
  ctx.strokeStyle = 'rgba(210, 232, 255, 0.32)';
  ctx.lineWidth = 1.4;
  for (let ly = -20; ly <= -5; ly += 3.6) {
    const t = (ly + 23) / 22;
    const hw = 41 + t * 8;
    const cx = cabX * (0.85 - t * 0.28);
    ctx.beginPath();
    ctx.moveTo(cx - hw, cabY + ly);
    ctx.lineTo(cx + hw, cabY + ly);
    ctx.stroke();
  }

  // Iconic full-width matte-black perforated rear mesh grille panel
  const fasciaY = -61 + pitch * 0.45;
  ctx.fillStyle = '#121319';
  roundRect(ctx, -92, fasciaY, 184, 24, 3);
  ctx.fill();

  // Subtle mesh texture lines
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 1;
  for (let my = fasciaY + 4; my < fasciaY + 22; my += 4) {
    ctx.beginPath();
    ctx.moveTo(-88, my);
    ctx.lineTo(88, my);
    ctx.stroke();
  }

  // ICONIC QUAD CIRCULAR FERRARI F40 TAILLIGHTS
  const lightY = fasciaY + 12;
  const redOuter = braking ? '#ff2a38' : '#d81926';
  const redCore = braking ? '#ff969e' : '#ff4b57';

  for (const lx of [-76, -56, 56, 76]) {
    const isOuter = Math.abs(lx) > 65;
    // Chrome/dark bezel
    ctx.fillStyle = '#242733';
    ctx.beginPath();
    ctx.arc(lx, lightY, 8.2, 0, Math.PI * 2);
    ctx.fill();

    // Red lens ring
    ctx.fillStyle = redOuter;
    ctx.beginPath();
    ctx.arc(lx, lightY, 6.8, 0, Math.PI * 2);
    ctx.fill();

    // Inner amber (outer lamps) or bright red core (inner lamps)
    ctx.fillStyle = isOuter ? '#ffae29' : redCore;
    ctx.beginPath();
    ctx.arc(lx, lightY, 3.1, 0, Math.PI * 2);
    ctx.fill();
  }

  if (braking) {
    drawBrakeGlow(ctx, -66, lightY, 30);
    drawBrakeGlow(ctx, 66, lightY, 30);
  }

  // Silver Cavallino badge & recessed rear plate
  ctx.fillStyle = '#eef2fa';
  ctx.fillRect(-2.5, fasciaY + 3, 5, 7);
  drawPlate(ctx, 0, fasciaY + 16, 'F40', '#f4f6fc', '#141722');

  // MASSIVE INTEGRATED FERRARI F40 REAR WING!
  const wingTopY = -98 + pitch * 0.9;
  const wingShift = shift * 0.5;

  // Wing shadow on rear deck
  ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
  ctx.fillRect(-88 + wingShift * 0.4, -71 + pitch * 0.8, 176, 7);

  // Tall integrated vertical wing endplates rising straight out of rear fenders
  ctx.fillStyle = pal.shade;
  ctx.strokeStyle = pal.highlight;
  ctx.lineWidth = 1.2;
  // Left pylon/endplate
  ctx.beginPath();
  ctx.moveTo(-98, -62 + pitch * 0.5);
  ctx.lineTo(-96 + wingShift * 0.65, wingTopY);
  ctx.lineTo(-84 + wingShift * 0.65, wingTopY);
  ctx.lineTo(-85, -66 + pitch * 0.65);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Right pylon/endplate
  ctx.beginPath();
  ctx.moveTo(98, -62 + pitch * 0.5);
  ctx.lineTo(96 + wingShift * 0.65, wingTopY);
  ctx.lineTo(84 + wingShift * 0.65, wingTopY);
  ctx.lineTo(85, -66 + pitch * 0.65);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Wide flat F40 main aerofoil bridge
  const wingGrad = ctx.createLinearGradient(0, wingTopY - 2, 0, wingTopY + 11);
  wingGrad.addColorStop(0, pal.highlight);
  wingGrad.addColorStop(0.55, pal.primary);
  wingGrad.addColorStop(1, pal.shade);
  ctx.fillStyle = wingGrad;
  roundRect(ctx, -96 + wingShift * 0.65, wingTopY, 192, 11, 2);
  ctx.fill();

  // Crisp top highlight along wing leading edge
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-92 + wingShift * 0.65, wingTopY + 1.5);
  ctx.lineTo(92 + wingShift * 0.65, wingTopY + 1.5);
  ctx.stroke();
}

/* ==========================================================================
   1986 BMW M3 (E30)
   ========================================================================== */
function drawBmwM3E30(ctx, pal, shift, pitch, braking, speedRatio, backfire, time, steer) {
  // Wide DTM-spec rear tires tucked inside boxed E30 M3 arches
  drawRearTires(ctx, -84, 56, 28, 34, steer, speedRatio, time);

  // Lower black rear apron valance + classic E30 M3 left-offset twin chrome exhausts
  ctx.fillStyle = '#14161d';
  roundRect(ctx, -84, -34, 168, 18, 3);
  ctx.fill();
  drawExhaustPair(ctx, -56, -21, -43, -21, backfire);

  // Iconic E30 M3 squared-off body with prominent BOXED FLARED REAR FENDERS!
  const bodyGrad = ctx.createLinearGradient(0, -82 + pitch, 0, -28);
  bodyGrad.addColorStop(0, pal.highlight);
  bodyGrad.addColorStop(0.28, pal.primary);
  bodyGrad.addColorStop(1, pal.shade);

  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-94, -32);
  ctx.lineTo(-92, -58 + pitch * 0.4);
  // Crisp boxed fender shelf stepping inward to the trunk shoulders!
  ctx.lineTo(-82, -62 + pitch * 0.5);
  ctx.lineTo(-78 + shift * 0.35, -77 + pitch * 0.8);
  ctx.lineTo(78 + shift * 0.35, -77 + pitch * 0.8);
  ctx.lineTo(82, -62 + pitch * 0.5);
  ctx.lineTo(92, -58 + pitch * 0.4);
  ctx.lineTo(94, -32);
  ctx.closePath();
  ctx.fill();

  // Crisp highlight on the iconic boxed fender ledges
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-91, -58 + pitch * 0.4);
  ctx.lineTo(-82, -62 + pitch * 0.5);
  ctx.moveTo(91, -58 + pitch * 0.4);
  ctx.lineTo(82, -62 + pitch * 0.5);
  ctx.stroke();

  // Upright classic 3-box E30 coupe greenhouse & raised M3 C-pillars
  const cabX = shift * 0.72;
  const cabY = -76 + pitch * 0.82;

  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-72 + cabX * 0.5, cabY);
  ctx.lineTo(-56 + cabX, cabY - 36);
  ctx.lineTo(56 + cabX, cabY - 36);
  ctx.lineTo(72 + cabX * 0.5, cabY);
  ctx.closePath();
  ctx.fill();

  // Tall classic E30 rear window with thin black trim & defroster lines
  const glassGrad = ctx.createLinearGradient(0, cabY - 33, 0, cabY - 3);
  glassGrad.addColorStop(0, '#1c2a42');
  glassGrad.addColorStop(0.55, '#3b587d');
  glassGrad.addColorStop(1, '#121826');
  ctx.fillStyle = glassGrad;
  ctx.strokeStyle = '#151822';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-60 + cabX * 0.58, cabY - 3);
  ctx.lineTo(-48 + cabX * 0.96, cabY - 31);
  ctx.lineTo(48 + cabX * 0.96, cabY - 31);
  ctx.lineTo(60 + cabX * 0.58, cabY - 3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Subtle diagonal glass highlight
  ctx.strokeStyle = 'rgba(215, 240, 255, 0.34)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-26 + cabX * 0.92, cabY - 28);
  ctx.lineTo(-38 + cabX * 0.65, cabY - 6);
  ctx.stroke();

  // ICONIC E30 M3 HIGH-DECK DTM REAR WING WITH BLACK EVO GURNEY FLAP!
  const wingY = -91 + pitch * 0.88;
  const wingShift = shift * 0.55;

  // Shadow under wing on trunk deck
  ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
  roundRect(ctx, -74 + wingShift * 0.5, -76 + pitch * 0.8, 148, 6, 2);
  ctx.fill();

  // Tall outer wing uprights standing on trunk edges
  ctx.fillStyle = pal.shade;
  ctx.fillRect(-77 + wingShift * 0.6, wingY + 5, 9, 13);
  ctx.fillRect(68 + wingShift * 0.6, wingY + 5, 9, 13);

  // Main body-colored E30 M3 horizontal wing plane
  ctx.fillStyle = pal.highlight;
  ctx.strokeStyle = pal.shade;
  ctx.lineWidth = 1.4;
  roundRect(ctx, -79 + wingShift * 0.6, wingY, 158, 9, 2);
  ctx.fill();
  ctx.stroke();

  // Signature black rubber Sport Evo gurney flap along trailing top edge
  ctx.fillStyle = '#161820';
  ctx.fillRect(-77 + wingShift * 0.6, wingY - 2.5, 154, 3.2);

  // Body-colored rear impact bumper with classic black rubber rub strip
  ctx.fillStyle = pal.shade;
  roundRect(ctx, -91, -43, 182, 11, 2);
  ctx.fill();
  ctx.fillStyle = '#161820';
  ctx.fillRect(-91, -41, 182, 4.2);

  // Classic E30 rectangular multi-cell taillights
  const tailY = -62 + pitch * 0.45;
  const redLight = braking ? '#ff2938' : '#d61b28';

  // Left taillight housing
  ctx.fillStyle = '#14161e';
  roundRect(ctx, -83, tailY, 44, 17, 2);
  ctx.fill();
  ctx.fillStyle = redLight;
  ctx.fillRect(-81, tailY + 2, 40, 13);
  ctx.fillStyle = '#ffa826';
  ctx.fillRect(-81, tailY + 2, 16, 6.5);
  ctx.fillStyle = '#eef3fa';
  ctx.fillRect(-52, tailY + 8.5, 11, 6.5);

  // Right taillight housing
  ctx.fillStyle = '#14161e';
  roundRect(ctx, 39, tailY, 44, 17, 2);
  ctx.fill();
  ctx.fillStyle = redLight;
  ctx.fillRect(41, tailY + 2, 40, 13);
  ctx.fillStyle = '#ffa826';
  ctx.fillRect(65, tailY + 2, 16, 6.5);
  ctx.fillStyle = '#eef3fa';
  ctx.fillRect(41, tailY + 8.5, 11, 6.5);

  // Crisp lens segment grid
  ctx.strokeStyle = '#14161e';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-81, tailY + 8.5);
  ctx.lineTo(-41, tailY + 8.5);
  ctx.moveTo(41, tailY + 8.5);
  ctx.lineTo(81, tailY + 8.5);
  ctx.stroke();

  if (braking) {
    drawBrakeGlow(ctx, -61, tailY + 9, 27);
    drawBrakeGlow(ctx, 61, tailY + 9, 27);
  }

  // Center BMW roundel on decklid + M3 tri-color badge on right corner
  drawBmwRoundel(ctx, 0, tailY - 5, 5.2);
  ctx.fillStyle = '#38a8ff';
  ctx.fillRect(44, tailY - 8, 3, 6);
  ctx.fillStyle = '#1e429f';
  ctx.fillRect(47, tailY - 8, 3, 6);
  ctx.fillStyle = '#e5252c';
  ctx.fillRect(50, tailY - 8, 3, 6);

  // Recessed black E30 license-plate surround & plate
  ctx.fillStyle = '#14161e';
  roundRect(ctx, -32, tailY + 1, 64, 16, 2);
  ctx.fill();
  drawPlate(ctx, 0, tailY + 9, 'M3-E30', '#f4f6fc', '#141722');
}

/* ==========================================================================
   1986 PORSCHE 911 TURBO (930)
   ========================================================================== */
function drawPorsche930(ctx, pal, shift, pitch, braking, speedRatio, backfire, time, steer) {
  // Wide rear 930 Fuchs-shod rubber under huge flared hips
  drawRearTires(ctx, -90, 58, 32, 35, steer, speedRatio, time);

  // Lower black rear valance & classic 930 sport dual exhausts
  ctx.fillStyle = '#14161d';
  roundRect(ctx, -84, -34, 168, 19, 5);
  ctx.fill();
  drawExhaustPair(ctx, -56, -21, -44, -21, backfire);
  drawExhaustPair(ctx, 44, -21, 56, -21, backfire);

  // Iconic ultra-wide flared 930 rear fender haunches
  const bodyGrad = ctx.createLinearGradient(0, -84 + pitch, 0, -28);
  bodyGrad.addColorStop(0, pal.highlight);
  bodyGrad.addColorStop(0.32, pal.primary);
  bodyGrad.addColorStop(1, pal.shade);

  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-98, -32);
  ctx.quadraticCurveTo(-101, -56 + pitch * 0.4, -85, -70 + pitch * 0.7);
  ctx.lineTo(-64 + shift * 0.45, -78 + pitch);
  ctx.lineTo(64 + shift * 0.45, -78 + pitch);
  ctx.lineTo(85, -70 + pitch * 0.7);
  ctx.quadraticCurveTo(101, -56 + pitch * 0.4, 98, -32);
  ctx.closePath();
  ctx.fill();

  // Signature black shark-fin stone guard peeking on flank when steering
  if (Math.abs(steer) > 0.14) {
    const side = steer > 0 ? -1 : 1;
    const flankW = Math.abs(steer) * 12;
    ctx.fillStyle = '#13151b';
    ctx.beginPath();
    ctx.moveTo(side * 96, -34);
    ctx.lineTo(side * (97 + flankW), -40);
    ctx.lineTo(side * (94 + flankW), -54);
    ctx.lineTo(side * 94, -50);
    ctx.closePath();
    ctx.fill();
  }

  // Classic narrow 911 greenhouse rising cleanly from wide 930 hips
  const cabX = shift * 0.74;
  const cabY = -78 + pitch;

  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-60 + cabX * 0.72, cabY);
  ctx.quadraticCurveTo(-53 + cabX, cabY - 32, -31 + cabX, cabY - 37);
  ctx.lineTo(31 + cabX, cabY - 37);
  ctx.quadraticCurveTo(53 + cabX, cabY - 32, 60 + cabX * 0.72, cabY);
  ctx.closePath();
  ctx.fill();

  // Steep classic 911 rear window with dark rubber trim
  const glassGrad = ctx.createLinearGradient(0, cabY - 33, 0, cabY - 3);
  glassGrad.addColorStop(0, '#19263c');
  glassGrad.addColorStop(0.55, '#375478');
  glassGrad.addColorStop(1, '#101622');
  ctx.fillStyle = glassGrad;
  ctx.strokeStyle = '#141720';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-48 + cabX * 0.76, cabY - 3);
  ctx.quadraticCurveTo(-42 + cabX, cabY - 28, -27 + cabX, cabY - 32);
  ctx.lineTo(27 + cabX, cabY - 32);
  ctx.quadraticCurveTo(42 + cabX, cabY - 28, 48 + cabX * 0.76, cabY - 3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glass glare streak
  ctx.strokeStyle = 'rgba(210, 240, 255, 0.34)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-21 + cabX, cabY - 29);
  ctx.lineTo(-31 + cabX * 0.8, cabY - 7);
  ctx.stroke();

  // ICONIC 930 BLACK-TRIMMED WHALE-TAIL / TEA-TRAY SPOILER!
  const tailY = -80 + pitch * 0.88;
  const tailShift = shift * 0.55;

  // Shadow underneath whale-tail
  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  roundRect(ctx, -74 + tailShift * 0.6, tailY + 13, 148, 7, 3);
  ctx.fill();

  // Thick black rubber outer tea-tray lip (the unmistakable 930 Turbo signature!)
  ctx.fillStyle = '#161820';
  ctx.strokeStyle = '#2d3240';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-74 + tailShift * 0.6, tailY + 14);
  ctx.lineTo(-78 + tailShift * 0.7, tailY + 2);
  ctx.quadraticCurveTo(-78 + tailShift * 0.7, tailY - 4, -68 + tailShift * 0.7, tailY - 4);
  ctx.lineTo(68 + tailShift * 0.7, tailY - 4);
  ctx.quadraticCurveTo(78 + tailShift * 0.7, tailY - 4, 78 + tailShift * 0.7, tailY + 2);
  ctx.lineTo(74 + tailShift * 0.6, tailY + 14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Body-colored inner spoiler tray base
  ctx.fillStyle = pal.primary;
  roundRect(ctx, -67 + tailShift * 0.65, tailY + 1, 134, 11, 2);
  ctx.fill();

  // Center black intercooler intake grille slats
  ctx.fillStyle = '#101218';
  roundRect(ctx, -44 + tailShift * 0.65, tailY + 2.5, 88, 8, 2);
  ctx.fill();
  ctx.strokeStyle = '#2b3040';
  ctx.lineWidth = 1.2;
  for (let gx = -38; gx <= 38; gx += 7.5) {
    ctx.beginPath();
    ctx.moveTo(gx + tailShift * 0.65, tailY + 3);
    ctx.lineTo(gx + tailShift * 0.65, tailY + 10);
    ctx.stroke();
  }

  // Classic full-width red Porsche reflector bar + outer taillights
  const barY = -56 + pitch * 0.42;
  ctx.fillStyle = braking ? '#ff2938' : '#cf1928';
  roundRect(ctx, -86, barY, 172, 13, 3);
  ctx.fill();

  // Amber turn signal corners
  ctx.fillStyle = '#ffa726';
  roundRect(ctx, -86, barY, 20, 13, 3);
  ctx.fill();
  roundRect(ctx, 66, barY, 20, 13, 3);
  ctx.fill();

  // Center red reflector strip with PORSCHE lettering
  ctx.fillStyle = '#8b0d17';
  ctx.fillRect(-42, barY + 2, 84, 9);
  ctx.fillStyle = '#ffdce0';
  ctx.font = 'bold 7.5px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('P O R S C H E', 0, barY + 9);

  if (braking) {
    drawBrakeGlow(ctx, -56, barY + 6.5, 29);
    drawBrakeGlow(ctx, 56, barY + 6.5, 29);
  }

  // Classic 1986 930 black rubber impact bumperettes (overriders) flanking the plate
  ctx.fillStyle = '#14161e';
  roundRect(ctx, -36, -42, 11, 14, 2);
  ctx.fill();
  roundRect(ctx, 25, -42, 11, 14, 2);
  ctx.fill();

  // Subtle black lower bumper accent strip
  ctx.fillStyle = '#181b24';
  ctx.fillRect(-84, -42, 168, 3.2);

  drawPlate(ctx, 0, -35, '930-T', '#f5f7fc', '#141722');
}

/* ==========================================================================
   1988 LOTUS ESPRIT TURBO
   ========================================================================== */
function drawLotusEsprit(ctx, pal, shift, pitch, braking, speedRatio, backfire, time, steer) {
  // Wide low-slung rear tires
  drawRearTires(ctx, -90, 58, 32, 33, steer, speedRatio, time);

  // Clean black lower aerodynamic diffuser skirt + dual outboard exhausts
  ctx.fillStyle = '#14161d';
  roundRect(ctx, -88, -33, 176, 17, 3);
  ctx.fill();
  drawExhaustPair(ctx, -54, -20, 54, -20, backfire);

  // Razor-sharp Stevens/Giugiaro British wedge rear body
  const bodyGrad = ctx.createLinearGradient(0, -72 + pitch, 0, -28);
  bodyGrad.addColorStop(0, pal.highlight);
  bodyGrad.addColorStop(0.25, pal.primary);
  bodyGrad.addColorStop(1, pal.shade);

  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-98, -32);
  ctx.lineTo(-95, -59 + pitch * 0.45);
  ctx.lineTo(-84 + shift * 0.35, -70 + pitch * 0.8);
  ctx.lineTo(84 + shift * 0.35, -70 + pitch * 0.8);
  ctx.lineTo(95, -59 + pitch * 0.45);
  ctx.lineTo(98, -32);
  ctx.closePath();
  ctx.fill();

  // Wraparound black rubber impact bumper strip
  ctx.fillStyle = '#181a22';
  roundRect(ctx, -97, -41, 194, 8, 2);
  ctx.fill();

  // Low wedge cabin + SIGNATURE FLYING BUTTRESSES + REAR LOUVER SLATS
  const cabX = shift * 0.66;
  const cabY = -69 + pitch * 0.82;

  // Main fastback wedge silhouette
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-82 + cabX * 0.38, cabY);
  ctx.lineTo(-56 + cabX, cabY - 23);
  ctx.lineTo(56 + cabX, cabY - 23);
  ctx.lineTo(82 + cabX * 0.38, cabY);
  ctx.closePath();
  ctx.fill();

  // Dark recessed central engine bay channel between the flying buttresses
  ctx.fillStyle = '#10121a';
  ctx.beginPath();
  ctx.moveTo(-54 + cabX * 0.48, cabY - 1);
  ctx.lineTo(-42 + cabX * 0.92, cabY - 21);
  ctx.lineTo(42 + cabX * 0.92, cabY - 21);
  ctx.lineTo(54 + cabX * 0.48, cabY - 1);
  ctx.closePath();
  ctx.fill();

  // Steeply raked black rear louver slats across the engine bay
  for (let i = 0; i < 6; i++) {
    const t = i / 5;
    const ly = cabY - 19 + t * 16.5;
    const hw = 39 + t * 11;
    const cx = cabX * (0.9 - t * 0.4);
    ctx.fillStyle = '#282d3b';
    ctx.fillRect(cx - hw, ly, hw * 2, 1.9);
    ctx.fillStyle = '#08090e';
    ctx.fillRect(cx - hw, ly + 1.9, hw * 2, 1.2);
  }

  // Crisp highlighted inner ridges of the Lotus flying buttresses
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-43 + cabX * 0.92, cabY - 21);
  ctx.lineTo(-56 + cabX * 0.46, cabY - 1);
  ctx.moveTo(43 + cabX * 0.92, cabY - 21);
  ctx.lineTo(56 + cabX * 0.46, cabY - 1);
  ctx.stroke();

  // Subtle integrated Esprit Turbo rear deck lip spoiler
  const lipY = -68 + pitch * 0.72;
  ctx.fillStyle = pal.highlight;
  ctx.strokeStyle = pal.shade;
  ctx.lineWidth = 1.2;
  roundRect(ctx, -84 + shift * 0.3, lipY - 3, 168, 5, 1.5);
  ctx.fill();
  ctx.stroke();

  // Dark recessed rear taillight panel
  const panelY = -59 + pitch * 0.45;
  ctx.fillStyle = '#14161e';
  roundRect(ctx, -91, panelY, 182, 16, 2);
  ctx.fill();

  // Signature 1988 Esprit Turbo stepped rectangular taillights
  const redLight = braking ? '#ff2938' : '#d61c29';
  // Left taillight block
  ctx.fillStyle = redLight;
  ctx.fillRect(-87, panelY + 2.5, 44, 11);
  ctx.fillStyle = '#ffab26';
  ctx.fillRect(-87, panelY + 2.5, 18, 5.5);
  ctx.fillStyle = '#f0f4fa';
  ctx.fillRect(-52, panelY + 3, 9, 5);

  // Right taillight block
  ctx.fillStyle = redLight;
  ctx.fillRect(43, panelY + 2.5, 44, 11);
  ctx.fillStyle = '#ffab26';
  ctx.fillRect(69, panelY + 2.5, 18, 5.5);
  ctx.fillStyle = '#f0f4fa';
  ctx.fillRect(43, panelY + 3, 9, 5);

  // Crisp lens segment dividers
  ctx.strokeStyle = '#14161e';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-87, panelY + 8);
  ctx.lineTo(-43, panelY + 8);
  ctx.moveTo(43, panelY + 8);
  ctx.lineTo(87, panelY + 8);
  ctx.stroke();

  if (braking) {
    drawBrakeGlow(ctx, -65, panelY + 8, 28);
    drawBrakeGlow(ctx, 65, panelY + 8, 28);
  }

  // Bold "LOTUS" lettering centered in rear panel + yellow UK plate below bumper
  ctx.fillStyle = '#eef2fa';
  ctx.font = 'bold 7.5px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('L O T U S', 0, panelY + 10.5);

  drawPlate(ctx, 0, -35, 'ESPRIT', '#ffd84d', '#141722');
}

/* ==========================================================================
   1990 MAZDA MX-5 MIATA (NA)
   ========================================================================== */
function drawMazdaMiata(ctx, pal, shift, pitch, braking, speedRatio, backfire, time, steer) {
  // Nimble 185/60R14 roadster rear tires clearly visible beneath tapered NA rear bumper
  drawRearTires(ctx, -82, 58, 24, 31, steer, speedRatio, time);

  // Subtle underbody differential, lower suspension wishbone hint & rear pinch-weld valance
  ctx.fillStyle = '#12141c';
  ctx.beginPath();
  ctx.moveTo(-64, -30);
  ctx.lineTo(64, -30);
  ctx.lineTo(54, -18);
  ctx.lineTo(-54, -18);
  ctx.closePath();
  ctx.fill();
  // Subtle metallic differential housing glint dead-center underneath
  ctx.fillStyle = '#2a2f3d';
  ctx.beginPath();
  ctx.ellipse(0, -21, 9, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Authentic single right-side chrome NA Miata exhaust pipe
  drawExhaustPipe(ctx, 48, -21, 4.4, backfire);

  // Side flank hint with subtle NA rear red side-marker reflector when steering
  if (Math.abs(steer) > 0.14) {
    const side = steer > 0 ? -1 : 1;
    const flankW = Math.abs(steer) * 14;
    ctx.fillStyle = pal.shade;
    ctx.beginPath();
    ctx.moveTo(side * 86, -33);
    ctx.lineTo(side * (88 + flankW), -42);
    ctx.lineTo(side * (84 + flankW), -61);
    ctx.lineTo(side * 80, -63);
    ctx.closePath();
    ctx.fill();
    // Iconic NA red rear side-marker lamp
    ctx.fillStyle = '#e02430';
    ctx.fillRect(side < 0 ? -86 - flankW * 0.65 : 83 + flankW * 0.2, -48, flankW * 0.45, 3.2);
  }

  // OPEN-TOP NA ROADSTER COCKPIT (teardrop mirrors, curved A-pillars, tombstone seats, folded boot)
  const cabX = shift * 0.7;
  const cabY = -72 + pitch * 0.85;

  // Iconic rounded body-colored NA teardrop side mirrors peeking outside the A-pillars!
  for (const side of [-1, 1]) {
    const mx = side * 66 + cabX * 0.72;
    const my = cabY - 4;
    // Short dark mirror stalk
    ctx.strokeStyle = '#181b24';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(side * 56 + cabX * 0.75, my + 2);
    ctx.lineTo(mx, my);
    ctx.stroke();
    // Rounded teardrop mirror shell
    ctx.fillStyle = pal.primary;
    ctx.strokeStyle = pal.shade;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(mx + side * 3, my - 1, 7, 4.4, side * -0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Tiny mirror glass reflection on inner edge
    ctx.fillStyle = '#9ddcff';
    ctx.beginPath();
    ctx.ellipse(mx + side * 1.8, my - 1, 3.8, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Curved NA windshield glass with crisp tinted sky sheen
  const glassGrad = ctx.createLinearGradient(0, cabY - 24, 0, cabY + 2);
  glassGrad.addColorStop(0, 'rgba(95, 185, 245, 0.44)');
  glassGrad.addColorStop(0.55, 'rgba(155, 225, 255, 0.28)');
  glassGrad.addColorStop(1, 'rgba(25, 45, 78, 0.36)');
  ctx.fillStyle = glassGrad;
  ctx.beginPath();
  ctx.moveTo(-53 + cabX * 0.8, cabY + 2);
  ctx.quadraticCurveTo(-48 + cabX, cabY - 21, -35 + cabX, cabY - 24);
  ctx.lineTo(35 + cabX, cabY - 24);
  ctx.quadraticCurveTo(48 + cabX, cabY - 21, 53 + cabX * 0.8, cabY + 2);
  ctx.closePath();
  ctx.fill();

  // Diagonal windshield glass reflection streaks (keeps windshield clearly distinct from sky/sun)
  ctx.strokeStyle = 'rgba(235, 248, 255, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-30 + cabX * 0.94, cabY - 21);
  ctx.lineTo(-40 + cabX * 0.84, cabY - 4);
  ctx.moveTo(22 + cabX * 0.94, cabY - 21);
  ctx.lineTo(14 + cabX * 0.86, cabY - 6);
  ctx.stroke();

  // Thick sculpted body-colored NA windshield A-pillars & header frame
  ctx.strokeStyle = '#151822';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-53 + cabX * 0.8, cabY + 2);
  ctx.quadraticCurveTo(-48 + cabX, cabY - 21, -35 + cabX, cabY - 24);
  ctx.lineTo(35 + cabX, cabY - 24);
  ctx.quadraticCurveTo(48 + cabX, cabY - 21, 53 + cabX * 0.8, cabY + 2);
  ctx.stroke();
  ctx.strokeStyle = pal.highlight;
  ctx.lineWidth = 2.8;
  ctx.stroke();

  // Center interior rearview mirror
  ctx.fillStyle = '#14161e';
  roundRect(ctx, -6.5 + cabX, cabY - 20.5, 13, 3.8, 1.5);
  ctx.fill();

  // Iconic NA Miata black single-piece "tombstone" high-back bucket seats with bolster shading
  for (const sx of [-34, 14]) {
    ctx.fillStyle = '#1a1d26';
    ctx.strokeStyle = '#3c4356';
    ctx.lineWidth = 1.1;
    roundRect(ctx, sx + cabX * 0.88, cabY - 17, 20, 19, 8);
    ctx.fill();
    ctx.stroke();
    // Subtle inner headrest stitching panel
    ctx.fillStyle = '#252a36';
    roundRect(ctx, sx + 4 + cabX * 0.88, cabY - 14.5, 12, 9, 4);
    ctx.fill();
  }

  // Driver (left) & wind-blown passenger (right)
  const hairWave = Math.sin(time * (10 + speedRatio * 18)) * (1.4 + speedRatio * 3.2);
  // Driver head + crisp 80s shades hair + white collar
  ctx.fillStyle = '#332018';
  ctx.beginPath();
  ctx.arc(-24 + cabX * 0.88, cabY - 15.5, 6.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#eef2fa';
  ctx.beginPath();
  ctx.ellipse(-24 + cabX * 0.88, cabY - 4.5, 10, 4.8, 0, Math.PI, 0);
  ctx.fill();

  // Passenger head + flowing golden hair + teal coastal top
  ctx.fillStyle = '#e5a93c';
  ctx.beginPath();
  ctx.arc(24 + cabX * 0.88, cabY - 15.5, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(20 + cabX * 0.88, cabY - 16.5);
  ctx.quadraticCurveTo(32 + cabX * 0.88 + hairWave, cabY - 18 + hairWave * 0.35, 39 + cabX * 0.88 + hairWave * 1.15, cabY - 10);
  ctx.quadraticCurveTo(30 + cabX * 0.88, cabY - 9, 21 + cabX * 0.88, cabY - 12);
  ctx.fill();
  ctx.fillStyle = '#38d2e6';
  ctx.beginPath();
  ctx.ellipse(24 + cabX * 0.88, cabY - 4.5, 9.5, 4.8, 0, Math.PI, 0);
  ctx.fill();

  // Iconic chrome NA Miata seatbelt tower anchors peeking behind the seats
  ctx.fillStyle = '#ced8ea';
  roundRect(ctx, -45 + cabX * 0.72, cabY - 8, 4.2, 8, 1.5);
  ctx.fill();
  roundRect(ctx, 40.8 + cabX * 0.72, cabY - 8, 4.2, 8, 1.5);
  ctx.fill();

  // Neatly folded black vinyl soft-top tonneau stack behind cockpit
  ctx.fillStyle = '#161820';
  ctx.strokeStyle = '#32384a';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-63 + cabX * 0.52, cabY + 4);
  ctx.quadraticCurveTo(-58 + cabX * 0.65, cabY - 4, -44 + cabX * 0.72, cabY - 4);
  ctx.lineTo(44 + cabX * 0.72, cabY - 4);
  ctx.quadraticCurveTo(58 + cabX * 0.65, cabY - 4, 63 + cabX * 0.52, cabY + 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // SCULPTED 2-TIER 1990 NA MIATA REAR DECK, ROUNDED HAUNCHES & WRAPAROUND BUMPER
  const deckY = -68 + pitch * 0.76;
  const bumperShelfY = -42 + pitch * 0.28;

  // Upper sculpted quarter panels & curved trunk deck (slightly narrower than lower hips!)
  const upperGrad = ctx.createLinearGradient(0, deckY - 3, 0, bumperShelfY + 4);
  upperGrad.addColorStop(0, pal.highlight);
  upperGrad.addColorStop(0.32, pal.primary);
  upperGrad.addColorStop(1, pal.shade);

  ctx.fillStyle = upperGrad;
  ctx.beginPath();
  ctx.moveTo(-71 + shift * 0.3, deckY);
  ctx.quadraticCurveTo(shift * 0.25, deckY - 4.5, 71 + shift * 0.3, deckY);
  // Soft muscular NA rear fender shoulders flaring smoothly down to taillight beltline
  ctx.quadraticCurveTo(85, deckY + 6, 88, bumperShelfY);
  ctx.lineTo(-88, bumperShelfY);
  ctx.quadraticCurveTo(-85, deckY + 6, -71 + shift * 0.3, deckY);
  ctx.closePath();
  ctx.fill();

  // Protruding rounded wraparound NA Miata rear bumper tapering cleanly under the car
  const bumperGrad = ctx.createLinearGradient(0, bumperShelfY - 1, 0, -24);
  bumperGrad.addColorStop(0, pal.highlight);
  bumperGrad.addColorStop(0.24, pal.primary);
  bumperGrad.addColorStop(0.75, pal.primary);
  bumperGrad.addColorStop(1, pal.shade);

  ctx.fillStyle = bumperGrad;
  ctx.beginPath();
  ctx.moveTo(-90, bumperShelfY);
  ctx.quadraticCurveTo(0, bumperShelfY - 2, 90, bumperShelfY);
  ctx.quadraticCurveTo(91, -32, 76, -26);
  // Clean slight semicircular exhaust cutout on lower right bumper edge!
  ctx.lineTo(56, -25.5);
  ctx.quadraticCurveTo(48, -28.5, 40, -25.5);
  ctx.quadraticCurveTo(0, -24.5, -76, -26);
  ctx.quadraticCurveTo(-91, -32, -90, bumperShelfY);
  ctx.closePath();
  ctx.fill();

  // Crisp glossy specular crease along the top lip of the NA rear bumper!
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.38)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-87, bumperShelfY + 1);
  ctx.quadraticCurveTo(0, bumperShelfY - 1, 87, bumperShelfY + 1);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-88, bumperShelfY - 0.5);
  ctx.quadraticCurveTo(0, bumperShelfY - 2.5, 88, bumperShelfY - 0.5);
  ctx.stroke();

  // Soft highlight sheen crowning the curved trunk lid & rear fender tops
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.48)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-66 + shift * 0.3, deckY + 1.8);
  ctx.quadraticCurveTo(shift * 0.25, deckY - 2, 66 + shift * 0.3, deckY + 1.8);
  ctx.stroke();

  // Authentic curved NA trunk-lid shut lines descending cleanly to the finish panel
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-48 + shift * 0.25, deckY + 0.5);
  ctx.quadraticCurveTo(-46, -62 + pitch * 0.5, -42, -57 + pitch * 0.44);
  ctx.moveTo(48 + shift * 0.25, deckY + 0.5);
  ctx.quadraticCurveTo(46, -62 + pitch * 0.5, 42, -57 + pitch * 0.44);
  ctx.stroke();

  // ICONIC 1990 US-SPEC NA MIATA CENTER TRUNK-LIP 3RD BRAKE LIGHT (CHMSL) + SILVER KEYHOLE!
  const chmslY = -63.5 + pitch * 0.62;
  ctx.fillStyle = '#181a22';
  roundRect(ctx, -16 + shift * 0.16, chmslY - 2, 32, 4.2, 2);
  ctx.fill();
  ctx.fillStyle = braking ? '#ff2a38' : '#b81420';
  roundRect(ctx, -14.5 + shift * 0.16, chmslY - 1.2, 29, 2.6, 1.3);
  ctx.fill();
  if (braking) {
    drawBrakeGlow(ctx, shift * 0.16, chmslY, 16);
  }
  // Tiny silver trunk lock cylinder right below CHMSL
  ctx.fillStyle = '#dfe6f4';
  ctx.beginPath();
  ctx.arc(0, chmslY + 4.8, 1.7, 0, Math.PI * 2);
  ctx.fill();

  // NA MIATA REAR FINISH PANEL (body-colored recessed center bay bridging the two oval lamps!)
  const panelTop = -56 + pitch * 0.42;
  const panelBot = bumperShelfY - 1;
  const panelGrad = ctx.createLinearGradient(0, panelTop, 0, panelBot);
  panelGrad.addColorStop(0, 'rgba(8, 10, 18, 0.34)');
  panelGrad.addColorStop(0.45, 'rgba(8, 10, 18, 0.14)');
  panelGrad.addColorStop(1, 'rgba(255, 255, 255, 0.05)');
  ctx.fillStyle = panelGrad;
  ctx.beginPath();
  ctx.moveTo(-36, panelTop);
  ctx.lineTo(36, panelTop);
  ctx.lineTo(31, panelBot);
  ctx.lineTo(-31, panelBot);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.34)';
  ctx.lineWidth = 1.1;
  ctx.stroke();

  const tailY = (panelTop + panelBot) * 0.5;
  drawPlate(ctx, 0, tailY + 0.5, 'MX-5', '#f5f7fc', '#141722');

  // ICONIC 1990 NA MIATA OVAL TRIPLE-ZONE TAILLIGHTS (smooth body wrap on outer fender edges!)
  const redOuter = braking ? '#ff2434' : '#d61624';
  const redCore = braking ? '#ffa0a8' : '#ff4d5b';

  for (const side of [-1, 1]) {
    const cx = side * 56; // tucked inward so smooth painted fender wraps around the outside!
    ctx.save();
    // Smooth oval/capsule dark rubber gasket housing
    ctx.fillStyle = '#15171f';
    roundRect(ctx, cx - 18, tailY - 7.4, 36, 14.8, 7.4);
    ctx.fill();

    // Inner bright crimson oval housing base
    ctx.fillStyle = redOuter;
    roundRect(ctx, cx - 16.4, tailY - 6.1, 32.8, 12.2, 6.1);
    ctx.fill();

    // Iconic round red outer brake/tail lamp ring inside the outer end of the oval!
    const outerX = cx + side * 8.2;
    ctx.strokeStyle = 'rgba(95, 0, 12, 0.45)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(outerX, tailY, 4.9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = redCore;
    ctx.beginPath();
    ctx.arc(outerX, tailY, 2.7, 0, Math.PI * 2);
    ctx.fill();

    // Inner half: crisp upper amber turn signal + lower white reverse lens with thin dark divider!
    const innerX = cx - side * 6.2;
    ctx.fillStyle = '#ffa724';
    roundRect(ctx, innerX - 6.8, tailY - 5.2, 13.6, 5.1, 2.4);
    ctx.fill();
    ctx.fillStyle = '#eef4fc';
    roundRect(ctx, innerX - 6.4, tailY + 0.7, 12.8, 4.5, 2);
    ctx.fill();

    // Crisp internal vertical & horizontal dark lens dividers (sells authentic NA multi-chamber lamp!)
    ctx.strokeStyle = 'rgba(20, 22, 30, 0.65)';
    ctx.lineWidth = 1;
    const divX = cx + side * 1.4;
    ctx.beginPath();
    ctx.moveTo(divX, tailY - 5.8);
    ctx.lineTo(divX, tailY + 5.8);
    ctx.moveTo(innerX - 6.8, tailY + 0.3);
    ctx.lineTo(divX, tailY + 0.3);
    ctx.stroke();

    // Glossy glass lens highlight arc across top
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(cx - 11, tailY - 4.4);
    ctx.lineTo(cx + 11, tailY - 4.4);
    ctx.stroke();
    ctx.restore();
  }

  if (braking) {
    drawBrakeGlow(ctx, -60, tailY, 28);
    drawBrakeGlow(ctx, 60, tailY, 28);
  }

  // Authentic 1990 "mazda" (left) & "MIATA" (right) trunk badges (red script on Blue/White, silver on Red!)
  const isRedBody = pal.primary.toLowerCase().startsWith('#e0');
  ctx.font = 'bold 5.6px monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(15, 17, 24, 0.45)';
  ctx.fillText('mazda', -55.5, panelTop - 2);
  ctx.fillText('MIATA', 56.5, panelTop - 2);
  ctx.fillStyle = isRedBody ? '#f4f6fc' : '#e8eef8';
  ctx.fillText('mazda', -56, panelTop - 2.6);
  ctx.fillStyle = isRedBody ? '#f4f6fc' : '#e01e2b';
  ctx.fillText('MIATA', 56, panelTop - 2.6);
}

/* ==========================================================================
   SHARED CAR DETAILS
   ========================================================================== */

function drawBmwRoundel(ctx, cx, cy, r) {
  ctx.save();
  // Outer black ring with thin chrome rim
  ctx.fillStyle = '#0d0f14';
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d8e2f0';
  ctx.lineWidth = 1;
  ctx.stroke();

  const innerR = r * 0.68;
  // White quarters
  ctx.fillStyle = '#f5f8ff';
  ctx.beginPath();
  ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
  ctx.fill();

  // Blue quadrants (top-left & bottom-right)
  ctx.fillStyle = '#1c7ed6';
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.arc(cx, cy, innerR, Math.PI, Math.PI * 1.5);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.arc(cx, cy, innerR, 0, Math.PI * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawExhaustPipe(ctx, ex, ey, radius, backfire) {
  ctx.fillStyle = '#7b8394';
  ctx.beginPath();
  ctx.arc(ex, ey, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#090a0f';
  ctx.beginPath();
  ctx.arc(ex, ey, radius * 0.62, 0, Math.PI * 2);
  ctx.fill();

  if (backfire > 0.05) {
    const flameR = radius * 2.4 * backfire;
    const grad = ctx.createRadialGradient(ex, ey, 1, ex, ey + 5, flameR);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.35, '#ffcf40');
    grad.addColorStop(0.75, '#ff4d1a');
    grad.addColorStop(1, 'rgba(255, 60, 0, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(ex, ey + 2, flameR, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawRearTires(ctx, leftX, rightX, w, h, steer, speedRatio, time) {
  const treadOffset = (time * speedRatio * 24) % 6;
  const positions = [leftX, rightX];

  for (const tx of positions) {
    ctx.save();
    ctx.fillStyle = '#111217';
    roundRect(ctx, tx, -h - 4, w, h, 5);
    ctx.fill();

    // Subtle animated tread bars
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 1.6;
    for (let ty = -h + treadOffset; ty < -6; ty += 6) {
      ctx.beginPath();
      ctx.moveTo(tx + 4, ty);
      ctx.lineTo(tx + w - 4, ty);
      ctx.stroke();
    }

    // Tire rim glints on inner edge
    ctx.fillStyle = 'rgba(220, 232, 255, 0.14)';
    ctx.fillRect(tx + 3, -h, 4, h - 8);
    ctx.restore();
  }
}

function drawExhaustPair(ctx, x1, y1, x2, y2, backfire) {
  const coords = [[x1, y1], [x2, y2]];
  for (const [ex, ey] of coords) {
    ctx.fillStyle = '#7b8394';
    ctx.beginPath();
    ctx.arc(ex, ey, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#090a0f';
    ctx.beginPath();
    ctx.arc(ex, ey, 2.8, 0, Math.PI * 2);
    ctx.fill();

    if (backfire > 0.05) {
      const grad = ctx.createRadialGradient(ex, ey, 1, ex, ey + 5, 11 * backfire);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.35, '#ffcf40');
      grad.addColorStop(0.75, '#ff4d1a');
      grad.addColorStop(1, 'rgba(255, 60, 0, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(ex, ey + 2, 11 * backfire, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawBrakeGlow(ctx, x, y, radius) {
  const grad = ctx.createRadialGradient(x, y, 2, x, y, radius);
  grad.addColorStop(0, 'rgba(255, 70, 80, 0.85)');
  grad.addColorStop(0.5, 'rgba(255, 25, 45, 0.35)');
  grad.addColorStop(1, 'rgba(255, 20, 40, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function drawPlate(ctx, cx, cy, text, bg, fg) {
  ctx.fillStyle = bg;
  roundRect(ctx, cx - 22, cy - 6, 44, 12, 2);
  ctx.fill();
  ctx.fillStyle = fg;
  ctx.font = 'bold 8px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, cx, cy + 0.5);
  ctx.textBaseline = 'alphabetic';
}

/**
 * Renders the animated garage showcase preview on the Car Select screen.
 */
export function drawGaragePreview(ctx, width, height, car, colorIndex, time) {
  ctx.clearRect(0, 0, width, height);

  // Retro synth sunset backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, '#13082e');
  bg.addColorStop(0.58, '#46165e');
  bg.addColorStop(0.62, '#1c1038');
  bg.addColorStop(1, '#0b061a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Striped OutRun sun behind car
  const sunX = width * 0.5;
  const sunY = height * 0.42;
  const sunR = 54;
  const sunGrad = ctx.createLinearGradient(sunX, sunY - sunR, sunX, sunY + sunR);
  sunGrad.addColorStop(0, '#fff299');
  sunGrad.addColorStop(0.5, '#ff8e3c');
  sunGrad.addColorStop(1, '#ff2e93');
  ctx.save();
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = sunGrad;
  ctx.fillRect(sunX - sunR, sunY - sunR, sunR * 2, sunR * 2);
  ctx.fillStyle = '#381252';
  for (let sy = sunY + 6; sy < sunY + sunR; sy += 9) {
    ctx.fillRect(sunX - sunR, sy, sunR * 2, 2.5);
  }
  ctx.restore();

  // Perspective neon grid floor
  const horizon = height * 0.6;
  ctx.strokeStyle = 'rgba(59, 240, 255, 0.25)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 6; i++) {
    const t = i / 5;
    const gy = horizon + t * t * (height - horizon);
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(width, gy);
    ctx.stroke();
  }
  for (let i = -5; i <= 5; i++) {
    ctx.beginPath();
    ctx.moveTo(width * 0.5 + i * 20, horizon);
    ctx.lineTo(width * 0.5 + i * 78, height);
    ctx.stroke();
  }

  // Showroom turntable glow disc
  const discGrad = ctx.createRadialGradient(width * 0.5, height * 0.84, 14, width * 0.5, height * 0.84, 130);
  discGrad.addColorStop(0, 'rgba(59, 240, 255, 0.32)');
  discGrad.addColorStop(0.65, 'rgba(255, 59, 154, 0.14)');
  discGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = discGrad;
  ctx.beginPath();
  ctx.ellipse(width * 0.5, height * 0.84, 132, 26, 0, 0, Math.PI * 2);
  ctx.fill();

  // Gentle swaying idle animation
  const sway = Math.sin(time * 1.4) * 0.42;
  const idleBounce = Math.sin(time * 9) * 0.7;
  const revFlash = Math.pow(Math.max(0, Math.sin(time * 2.1)), 12) * 0.75;

  drawPlayerCar(ctx, {
    car,
    colorIndex,
    x: width * 0.5,
    y: height * 0.86,
    scale: 1.12,
    steer: sway,
    hill: 0.12,
    braking: Math.sin(time * 1.1) > 0.65,
    speedRatio: 0.35,
    bounce: idleBounce,
    backfire: revFlash,
    time,
  });
}
