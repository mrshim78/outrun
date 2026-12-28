/**
 * COAST RUN '86 — Period-Correct 1986–1988 Supercars
 *
 * 1. 1986 Ferrari Testarossa Spider (Rosso Corsa / Giallo Modena / Bianco)
 * 2. 1987 Porsche 959 (Polar Silver / Guards Red / Midnight Blue)
 * 3. 1988 Lamborghini Countach 5000 QV (Giallo Fly / Bianco Polo / Nero)
 */

export const CARS = [
  {
    id: 'ferrari',
    brand: 'FERRARI',
    shortModel: 'TESTAROSSA',
    name: 'FERRARI TESTAROSSA SPIDER',
    year: 1986,
    engineSpec: '4.9L Flat-12 • 390 HP • Mid-Engine RWD',
    blurb: 'The ultimate 1986 arcade icon. Open-top coastal style, balanced cornering, and a screaming Italian Flat-12.',
    colors: [
      { name: 'Rosso Corsa', primary: '#e01b24', shade: '#990d14', highlight: '#ff666b', trim: '#1b1d24' },
      { name: 'Giallo Modena', primary: '#f5c71a', shade: '#b58805', highlight: '#fff08a', trim: '#1b1d24' },
      { name: 'Bianco Miami', primary: '#f1f3f8', shade: '#b2b9c9', highlight: '#ffffff', trim: '#1d212b' },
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
      turbo: true,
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
      turbo: false,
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

  // Ground contact shadow
  ctx.save();
  ctx.fillStyle = 'rgba(8, 5, 18, 0.56)';
  ctx.beginPath();
  ctx.ellipse(shift * 0.25, -4, 108, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (car.id === 'ferrari') {
    drawFerrariTestarossa(ctx, palette, shift, pitch, braking, speedRatio, backfire, time, steer);
  } else if (car.id === 'porsche') {
    drawPorsche959(ctx, palette, shift, pitch, braking, speedRatio, backfire, time, steer);
  } else {
    drawLamborghiniCountach(ctx, palette, shift, pitch, braking, speedRatio, backfire, time, steer);
  }

  ctx.restore();
}

/* ==========================================================================
   1986 FERRARI TESTAROSSA SPIDER
   ========================================================================== */
function drawFerrariTestarossa(ctx, pal, shift, pitch, braking, speedRatio, backfire, time, steer) {
  // Rear tires (wide 80s rubber)
  drawRearTires(ctx, -92, 62, 30, 34, steer, speedRatio, time);

  // Lower black diffuser & valance
  ctx.fillStyle = '#171920';
  roundRect(ctx, -94, -36, 188, 22, 4);
  ctx.fill();

  // Quad chrome exhaust pipes
  drawExhaustPair(ctx, -56, -21, -44, -21, backfire);
  drawExhaustPair(ctx, 44, -21, 56, -21, backfire);

  // Side flank visible when steering (with iconic Testarossa side strakes!)
  if (Math.abs(steer) > 0.12) {
    const side = steer > 0 ? -1 : 1; // left flank visible when steering right
    const flankW = Math.abs(steer) * 18;
    ctx.fillStyle = pal.shade;
    ctx.beginPath();
    if (side < 0) {
      ctx.moveTo(-102, -32);
      ctx.lineTo(-102 - flankW, -44);
      ctx.lineTo(-94 - flankW, -64);
      ctx.lineTo(-92, -62);
    } else {
      ctx.moveTo(102, -32);
      ctx.lineTo(102 + flankW, -44);
      ctx.lineTo(94 + flankW, -64);
      ctx.lineTo(92, -62);
    }
    ctx.closePath();
    ctx.fill();

    // Signature horizontal Testarossa strakes
    ctx.strokeStyle = '#14151c';
    ctx.lineWidth = 1.6;
    for (let s = 0; s < 4; s++) {
      const sy = -39 - s * 5.2;
      ctx.beginPath();
      ctx.moveTo(side * 96, sy);
      ctx.lineTo(side * (96 + flankW * 0.9), sy - 3);
      ctx.stroke();
    }
  }

  // Wide lower haunches & main sculpted body
  const bodyGrad = ctx.createLinearGradient(0, -78 + pitch, 0, -28);
  bodyGrad.addColorStop(0, pal.highlight);
  bodyGrad.addColorStop(0.28, pal.primary);
  bodyGrad.addColorStop(1, pal.shade);

  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-103, -32);
  ctx.lineTo(-98, -60 + pitch * 0.5);
  ctx.lineTo(-82 + shift * 0.4, -74 + pitch);
  ctx.lineTo(82 + shift * 0.4, -74 + pitch);
  ctx.lineTo(98, -60 + pitch * 0.5);
  ctx.lineTo(103, -32);
  ctx.closePath();
  ctx.fill();

  // Rear deck lid / engine louvers
  ctx.fillStyle = pal.shade;
  ctx.beginPath();
  ctx.moveTo(-64 + shift * 0.45, -73 + pitch);
  ctx.lineTo(-54 + shift * 0.55, -83 + pitch);
  ctx.lineTo(54 + shift * 0.55, -83 + pitch);
  ctx.lineTo(64 + shift * 0.45, -73 + pitch);
  ctx.closePath();
  ctx.fill();

  // Engine vent slats
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 1.8;
  for (let i = -38; i <= 38; i += 9.5) {
    ctx.beginPath();
    ctx.moveTo(i + shift * 0.5, -81 + pitch);
    ctx.lineTo(i * 1.12 + shift * 0.45, -74 + pitch);
    ctx.stroke();
  }

  // Open-top Spider cabin: windshield frame + tan interior + driver & blonde passenger!
  const cabX = shift * 0.7;
  const cabY = -82 + pitch;

  // Windshield glass (angled silver-cyan frame)
  ctx.fillStyle = 'rgba(130, 215, 255, 0.35)';
  ctx.strokeStyle = '#d9e3f0';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-58 + cabX, cabY);
  ctx.lineTo(-47 + cabX, cabY - 22);
  ctx.lineTo(47 + cabX, cabY - 22);
  ctx.lineTo(58 + cabX, cabY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Rearview mirror
  ctx.fillStyle = '#181a22';
  ctx.fillRect(-7 + cabX, cabY - 19, 14, 4);

  // Driver (left) & Passenger (right) silhouettes + tan headrests
  const hairWave = Math.sin(time * (10 + speedRatio * 18)) * (1.5 + speedRatio * 3.5);

  // Tan bucket seats
  ctx.fillStyle = '#c89258';
  roundRect(ctx, -38 + cabX, cabY - 14, 24, 15, 5);
  ctx.fill();
  roundRect(ctx, 14 + cabX, cabY - 14, 24, 15, 5);
  ctx.fill();

  // Driver head (dark sunglasses hair)
  ctx.fillStyle = '#3b261b';
  ctx.beginPath();
  ctx.arc(-25 + cabX, cabY - 16, 7.5, 0, Math.PI * 2);
  ctx.fill();
  // Driver shoulders (white 80s shirt)
  ctx.fillStyle = '#eef2fa';
  ctx.beginPath();
  ctx.ellipse(-25 + cabX, cabY - 4, 12, 6, 0, Math.PI, 0);
  ctx.fill();

  // Blonde passenger with flowing wind-blown hair (iconic OutRun detail!)
  ctx.fillStyle = '#f5cc45';
  ctx.beginPath();
  ctx.arc(25 + cabX, cabY - 16, 7.2, 0, Math.PI * 2);
  ctx.fill();
  // Flowing hair strands
  ctx.beginPath();
  ctx.moveTo(20 + cabX, cabY - 17);
  ctx.quadraticCurveTo(34 + cabX + hairWave, cabY - 18 + hairWave * 0.4, 42 + cabX + hairWave * 1.2, cabY - 10);
  ctx.quadraticCurveTo(32 + cabX, cabY - 8, 22 + cabX, cabY - 11);
  ctx.fill();
  // Passenger top (pastel pink 80s vibe)
  ctx.fillStyle = '#ff6aa8';
  ctx.beginPath();
  ctx.ellipse(25 + cabX, cabY - 4, 11, 5.5, 0, Math.PI, 0);
  ctx.fill();

  // Signature black louvered Testarossa rear grille panel
  ctx.fillStyle = '#14151b';
  roundRect(ctx, -92, -62 + pitch * 0.4, 184, 23, 3);
  ctx.fill();

  // Taillights glowing behind the black louvers
  const tailGlow = braking ? '#ff2938' : '#d61c29';
  ctx.fillStyle = tailGlow;
  ctx.fillRect(-87, -59 + pitch * 0.4, 34, 16);
  ctx.fillRect(53, -59 + pitch * 0.4, 34, 16);
  // Amber turn signal corners
  ctx.fillStyle = '#ffae2b';
  ctx.fillRect(-87, -59 + pitch * 0.4, 10, 8);
  ctx.fillRect(77, -59 + pitch * 0.4, 10, 8);

  if (braking) {
    drawBrakeGlow(ctx, -70, -51 + pitch * 0.4, 28);
    drawBrakeGlow(ctx, 70, -51 + pitch * 0.4, 28);
  }

  // Horizontal black louvers crossing the entire rear panel (the Testarossa signature!)
  ctx.fillStyle = '#111218';
  for (let ly = -60; ly <= -41; ly += 4.2) {
    ctx.fillRect(-93, ly + pitch * 0.4, 186, 1.9);
  }

  // Central silver Cavallino emblem & license plate
  ctx.fillStyle = '#f5f7ff';
  ctx.fillRect(-3.5, -55 + pitch * 0.4, 7, 10);
  drawPlate(ctx, 0, -35, 'OUTRUN', '#ffd84d', '#151822');

  // Top body highlight sheen
  ctx.strokeStyle = 'rgba(255,255,255,0.42)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-78 + shift * 0.4, -72 + pitch);
  ctx.lineTo(78 + shift * 0.4, -72 + pitch);
  ctx.stroke();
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
  // Massive ultra-wide 345mm Pirelli rear tires prominently visible!
  drawRearTires(ctx, -98, 60, 38, 38, steer, speedRatio, time);

  // Cut-away lower valance + quad center-clustered exhaust pipes
  ctx.fillStyle = '#14151c';
  ctx.beginPath();
  ctx.moveTo(-74, -34);
  ctx.lineTo(74, -34);
  ctx.lineTo(66, -18);
  ctx.lineTo(-66, -18);
  ctx.closePath();
  ctx.fill();

  // Quad Countach exhaust cluster
  drawExhaustPair(ctx, -28, -22, -16, -22, backfire);
  drawExhaustPair(ctx, 16, -22, 28, -22, backfire);

  // Razor-sharp Gandini wedge lower body + flared wheel arches
  const bodyGrad = ctx.createLinearGradient(0, -76 + pitch, 0, -28);
  bodyGrad.addColorStop(0, pal.highlight);
  bodyGrad.addColorStop(0.26, pal.primary);
  bodyGrad.addColorStop(1, pal.shade);

  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-104, -34);
  ctx.lineTo(-100, -58 + pitch * 0.4);
  ctx.lineTo(-86 + shift * 0.35, -72 + pitch * 0.8);
  ctx.lineTo(86 + shift * 0.35, -72 + pitch * 0.8);
  ctx.lineTo(100, -58 + pitch * 0.4);
  ctx.lineTo(104, -34);
  ctx.lineTo(74, -32);
  ctx.lineTo(66, -37);
  ctx.lineTo(-66, -37);
  ctx.lineTo(-74, -32);
  ctx.closePath();
  ctx.fill();

  // Flat angular greenhouse & QV engine humps
  const cabX = shift * 0.65;
  const cabY = -72 + pitch * 0.85;

  // Rear trapezoidal upper deck
  ctx.fillStyle = pal.shade;
  ctx.beginPath();
  ctx.moveTo(-78 + cabX * 0.5, cabY);
  ctx.lineTo(-58 + cabX, cabY - 22);
  ctx.lineTo(58 + cabX, cabY - 22);
  ctx.lineTo(78 + cabX * 0.5, cabY);
  ctx.closePath();
  ctx.fill();

  // Iconic Countach rear NACA/box air intakes on shoulders
  ctx.fillStyle = '#181a24';
  ctx.beginPath();
  ctx.moveTo(-72 + cabX * 0.55, cabY - 3);
  ctx.lineTo(-64 + cabX * 0.8, cabY - 17);
  ctx.lineTo(-46 + cabX * 0.85, cabY - 17);
  ctx.lineTo(-50 + cabX * 0.6, cabY - 3);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(72 + cabX * 0.55, cabY - 3);
  ctx.lineTo(64 + cabX * 0.8, cabY - 17);
  ctx.lineTo(46 + cabX * 0.85, cabY - 17);
  ctx.lineTo(50 + cabX * 0.6, cabY - 3);
  ctx.closePath();
  ctx.fill();

  // Narrow recessed rear tunnel window & slatted V12 engine louvers
  ctx.fillStyle = '#111521';
  ctx.beginPath();
  ctx.moveTo(-36 + cabX * 0.85, cabY - 19);
  ctx.lineTo(36 + cabX * 0.85, cabY - 19);
  ctx.lineTo(40 + cabX * 0.65, cabY - 2);
  ctx.lineTo(-40 + cabX * 0.65, cabY - 2);
  ctx.closePath();
  ctx.fill();

  // Louver bars across engine bay
  ctx.strokeStyle = pal.primary;
  ctx.lineWidth = 1.6;
  for (let y = -15; y <= -5; y += 3.3) {
    ctx.beginPath();
    ctx.moveTo(-35 + cabX * 0.75, cabY + y);
    ctx.lineTo(35 + cabX * 0.75, cabY + y);
    ctx.stroke();
  }

  // Deep black rear taillight panel (angular Countach housing)
  const panelY = -60 + pitch * 0.4;
  ctx.fillStyle = '#13141a';
  ctx.beginPath();
  ctx.moveTo(-95, panelY + 2);
  ctx.lineTo(-86, panelY + 20);
  ctx.lineTo(86, panelY + 20);
  ctx.lineTo(95, panelY + 2);
  ctx.closePath();
  ctx.fill();

  // Angular hexagonal/trapezoidal Countach taillights
  const redLight = braking ? '#ff2938' : '#d81b28';
  // Left cluster
  ctx.fillStyle = redLight;
  ctx.beginPath();
  ctx.moveTo(-88, panelY + 5);
  ctx.lineTo(-52, panelY + 5);
  ctx.lineTo(-56, panelY + 17);
  ctx.lineTo(-82, panelY + 17);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffad24';
  ctx.fillRect(-88, panelY + 5, 14, 7);

  // Right cluster
  ctx.fillStyle = redLight;
  ctx.beginPath();
  ctx.moveTo(88, panelY + 5);
  ctx.lineTo(52, panelY + 5);
  ctx.lineTo(56, panelY + 17);
  ctx.lineTo(82, panelY + 17);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffad24';
  ctx.fillRect(74, panelY + 5, 14, 7);

  if (braking) {
    drawBrakeGlow(ctx, -68, panelY + 11, 30);
    drawBrakeGlow(ctx, 68, panelY + 11, 30);
  }

  // License plate & QV script
  drawPlate(ctx, 0, panelY + 11, '5000QV', '#f2f4fa', '#161822');

  // ICONIC COUNTACH GIANT V-SHAPED REAR WING!
  const wingY = -91 + pitch * 0.9;
  const wingShift = shift * 0.55;

  // Twin angled pylons
  ctx.fillStyle = pal.shade;
  ctx.beginPath();
  ctx.moveTo(-48 + wingShift * 0.8, -71 + pitch * 0.8);
  ctx.lineTo(-42 + wingShift, wingY + 5);
  ctx.lineTo(-33 + wingShift, wingY + 5);
  ctx.lineTo(-36 + wingShift * 0.8, -71 + pitch * 0.8);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(48 + wingShift * 0.8, -71 + pitch * 0.8);
  ctx.lineTo(42 + wingShift, wingY + 5);
  ctx.lineTo(33 + wingShift, wingY + 5);
  ctx.lineTo(36 + wingShift * 0.8, -71 + pitch * 0.8);
  ctx.closePath();
  ctx.fill();

  // Sharp V-chevron wing blade + endplates
  ctx.fillStyle = pal.highlight;
  ctx.strokeStyle = pal.shade;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-98 + wingShift * 0.7, wingY + 4);
  ctx.lineTo(-92 + wingShift * 0.7, wingY - 4);
  ctx.lineTo(0 + wingShift, wingY + 2);
  ctx.lineTo(92 + wingShift * 0.7, wingY - 4);
  ctx.lineTo(98 + wingShift * 0.7, wingY + 4);
  ctx.lineTo(0 + wingShift, wingY + 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Wing side endplates
  ctx.fillStyle = pal.primary;
  ctx.fillRect(-100 + wingShift * 0.7, wingY - 5, 7, 15);
  ctx.fillRect(93 + wingShift * 0.7, wingY - 5, 7, 15);
}

/* ==========================================================================
   SHARED CAR DETAILS
   ========================================================================== */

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
