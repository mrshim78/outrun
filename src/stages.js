/**
 * OUTRUN '86 — Branching City & Coastal Stage Pyramid
 *
 * Classic 3-stage OutRun route pyramid inspired by Sega's OutRun & Turbo OutRun:
 *   Stage 1: Miami Beach (Sunny Tropical Art Deco Coast)
 *     ├── Left (Easy): Santa Monica (Hollywood Hills & Pacific Pier)
 *     │     ├── Left (Goal A): San Francisco (Golden Gate Bridge & Bay)
 *     │     └── Right (Goal B): Monaco Riviera (Monte Carlo & Mediterranean)
 *     └── Right (Hard): Las Vegas Strip (Mojave Sunset & Classic 80s Casinos)
 *           ├── Left (Goal B): Monaco Riviera (Monte Carlo & Mediterranean)
 *           └── Right (Goal C): Tokyo Bay (Tokyo Tower & Shuto Night)
 */

export const SEGMENT_LENGTH = 200;
export const RUMBLE_LENGTH = 3;
export const ROAD_WIDTH = 2000;

export const STAGES = {
  beach: {
    id: 'beach',
    tier: 1,
    name: 'MIAMI BEACH',
    subtitle: 'SOUTH BEACH COASTAL HIGHWAY',
    difficulty: 'START',
    timeBonus: 38,
    trafficDensity: 0.85,
    forkLeft: 'valley',
    forkRight: 'canyon',
    theme: {
      backdropKey: 'miami',
      skyTop: '#0d7ae5',
      skyMid: '#4bc6ff',
      skyHorizon: '#d9f6ff',
      sunColor: '#fff6ba',
      sunGlow: 'rgba(255, 232, 138, 0.55)',
      sunY: 0.20,
      roadLight: '#6b6f7a',
      roadDark: '#616570',
      grassLight: '#f5dc9d', // warm Miami sand
      grassDark: '#ebd08a',
      rumbleLight: '#f03a47',
      rumbleDark: '#ffffff',
      laneColor: '#ffffff',
      stars: false,
      neonGrid: false,
    },
    scenery: {
      left: ['palm', 'palm2', 'cabana', 'billboard_miami', 'billboard_outrun'],
      right: ['palm', 'palm2', 'umbrella', 'lifeguard', 'surfboard'],
      density: 6,
    },
    layout: [
      { type: 'straight', len: 45 },
      { type: 'curve', len: 55, curve: 1.6, hill: 12 },
      { type: 'hill', len: 50, curve: -1.3, hill: -14 },
      { type: 'scurve', len: 70, curve: 2.1, hill: 14 },
      { type: 'straight', len: 30, hill: -10 },
      { type: 'curve', len: 65, curve: -2.2, hill: 18 },
      { type: 'hill', len: 45, curve: 1.5, hill: -16 },
      { type: 'curve', len: 50, curve: 1.9, hill: 10 },
      { type: 'fork', len: 75 },
    ],
  },

  valley: {
    id: 'valley',
    tier: 2,
    name: 'SANTA MONICA',
    subtitle: 'PACIFIC COAST & HOLLYWOOD',
    difficulty: 'EASY',
    timeBonus: 36,
    trafficDensity: 1.0,
    forkLeft: 'pier',
    forkRight: 'riviera',
    theme: {
      backdropKey: 'santamonica',
      skyTop: '#2472d4',
      skyMid: '#7dc0ff',
      skyHorizon: '#ffe0a6',
      sunColor: '#ffe796',
      sunGlow: 'rgba(255, 206, 102, 0.58)',
      sunY: 0.26,
      roadLight: '#626670',
      roadDark: '#585c66',
      grassLight: '#7bc45c', // sunny California coastal greenery
      grassDark: '#6bb34f',
      rumbleLight: '#f5b82e',
      rumbleDark: '#ffffff',
      laneColor: '#fff6cc',
      stars: false,
      neonGrid: false,
    },
    scenery: {
      left: ['palm', 'palm2', 'billboard_miami', 'cabana', 'villa'],
      right: ['palm', 'lifeguard', 'umbrella', 'billboard_synth'],
      density: 5,
    },
    layout: [
      { type: 'straight', len: 35 },
      { type: 'hill', len: 55, curve: 1.9, hill: 22 },
      { type: 'hill', len: 55, curve: -2.1, hill: -24 },
      { type: 'scurve', len: 80, curve: 2.4, hill: 16 },
      { type: 'curve', len: 65, curve: -2.6, hill: 20 },
      { type: 'hill', len: 50, curve: 1.8, hill: -20 },
      { type: 'curve', len: 55, curve: 2.3, hill: 12 },
      { type: 'fork', len: 75 },
    ],
  },

  canyon: {
    id: 'canyon',
    tier: 2,
    name: 'LAS VEGAS STRIP',
    subtitle: 'MOJAVE SUNSET BOULEVARD',
    difficulty: 'HARD',
    timeBonus: 38,
    trafficDensity: 1.15,
    forkLeft: 'riviera',
    forkRight: 'alpine',
    theme: {
      backdropKey: 'vegas',
      skyTop: '#3e1a5e',
      skyMid: '#c74c5b',
      skyHorizon: '#ffba66',
      sunColor: '#ffe073',
      sunGlow: 'rgba(255, 134, 62, 0.65)',
      sunY: 0.34,
      roadLight: '#58525e',
      roadDark: '#4f4954',
      grassLight: '#d98450', // warm Nevada desert sand
      grassDark: '#c77442',
      rumbleLight: '#ff4f3b',
      rumbleDark: '#ffecb8',
      laneColor: '#ffd452',
      stars: false,
      neonGrid: false,
    },
    scenery: {
      left: ['cactus', 'lamp_neon', 'billboard_vegas', 'mesa_pillar'],
      right: ['cactus', 'lamp_neon', 'billboard_turbo', 'boulder'],
      density: 5,
    },
    layout: [
      { type: 'straight', len: 30 },
      { type: 'curve', len: 60, curve: 2.8, hill: 20 },
      { type: 'curve', len: 60, curve: -3.0, hill: -22 },
      { type: 'scurve', len: 85, curve: 2.9, hill: 24 },
      { type: 'curve', len: 65, curve: 3.2, hill: -18 },
      { type: 'hill', len: 55, curve: -2.8, hill: 22 },
      { type: 'curve', len: 55, curve: 2.7, hill: -18 },
      { type: 'fork', len: 75 },
    ],
  },

  pier: {
    id: 'pier',
    tier: 3,
    name: 'SAN FRANCISCO',
    subtitle: 'GOLDEN GATE SUNSET BAY',
    difficulty: 'GOAL A',
    timeBonus: 0,
    trafficDensity: 1.1,
    forkLeft: null,
    forkRight: null,
    theme: {
      backdropKey: 'sanfrancisco',
      skyTop: '#2a286e',
      skyMid: '#d66688',
      skyHorizon: '#ffd296',
      sunColor: '#ffae66',
      sunGlow: 'rgba(255, 114, 130, 0.62)',
      sunY: 0.38,
      roadLight: '#585569',
      roadDark: '#4f4c60',
      grassLight: '#689c6a', // Marin coastal bluff green
      grassDark: '#5a8a5c',
      rumbleLight: '#e04834', // Golden Gate international orange
      rumbleDark: '#fff3db',
      laneColor: '#ffe9a8',
      stars: true,
      neonGrid: false,
    },
    scenery: {
      left: ['cypress', 'lamp', 'billboard_outrun', 'pine'],
      right: ['lamp', 'cypress', 'billboard_testa', 'pine'],
      density: 5,
    },
    layout: [
      { type: 'straight', len: 30 },
      { type: 'curve', len: 65, curve: -2.5, hill: 20 },
      { type: 'scurve', len: 80, curve: 2.6, hill: -18 },
      { type: 'curve', len: 70, curve: 2.9, hill: 22 },
      { type: 'hill', len: 55, curve: -2.4, hill: -22 },
      { type: 'curve', len: 65, curve: -2.7, hill: 14 },
      { type: 'straight', len: 55 },
    ],
  },

  riviera: {
    id: 'riviera',
    tier: 3,
    name: 'MONACO RIVIERA',
    subtitle: 'MONTE CARLO HARBOR DUSK',
    difficulty: 'GOAL B',
    timeBonus: 0,
    trafficDensity: 1.2,
    forkLeft: null,
    forkRight: null,
    theme: {
      backdropKey: 'monaco',
      skyTop: '#161b59',
      skyMid: '#7d337d',
      skyHorizon: '#ff7a8a',
      sunColor: '#ff8a75',
      sunGlow: 'rgba(255, 98, 138, 0.65)',
      sunY: 0.38,
      roadLight: '#4c4b61',
      roadDark: '#424157',
      grassLight: '#4e8a6b', // Riviera promenade cypress greenery
      grassDark: '#42785c',
      rumbleLight: '#f02e47', // Classic Monaco GP red/white kerbs!
      rumbleDark: '#ffffff',
      laneColor: '#ffe79e',
      stars: true,
      neonGrid: false,
    },
    scenery: {
      left: ['villa', 'cypress', 'lamp', 'arch', 'billboard_testa'],
      right: ['palm', 'lamp', 'cypress', 'billboard_outrun'],
      density: 5,
    },
    layout: [
      { type: 'straight', len: 30 },
      { type: 'curve', len: 65, curve: 3.0, hill: 18 },
      { type: 'scurve', len: 90, curve: -3.1, hill: 20 },
      { type: 'curve', len: 70, curve: 3.3, hill: -22 },
      { type: 'curve', len: 65, curve: -3.3, hill: 16 },
      { type: 'hill', len: 55, curve: 2.7, hill: -18 },
      { type: 'straight', len: 55 },
    ],
  },

  alpine: {
    id: 'alpine',
    tier: 3,
    name: 'TOKYO BAY',
    subtitle: 'SHUTO EXPRESSWAY MIDNIGHT',
    difficulty: 'GOAL C',
    timeBonus: 0,
    trafficDensity: 1.25,
    forkLeft: null,
    forkRight: null,
    theme: {
      backdropKey: 'tokyo',
      skyTop: '#060a24',
      skyMid: '#132259',
      skyHorizon: '#3c458c',
      sunColor: '#eef6ff', // crisp midnight moon
      sunGlow: 'rgba(130, 195, 255, 0.42)',
      sunY: 0.22,
      roadLight: '#363b52',
      roadDark: '#2e3347',
      grassLight: '#1c2445', // elevated bay expressway deck
      grassDark: '#161d38',
      rumbleLight: '#3bf0ff',
      rumbleDark: '#ffffff',
      laneColor: '#8cd9ff',
      stars: true,
      neonGrid: false,
    },
    scenery: {
      left: ['lamp_neon', 'neon_arch', 'billboard_tokyo', 'lamp_neon'],
      right: ['lamp_neon', 'billboard_synth', 'lamp_neon', 'billboard_turbo'],
      density: 4,
    },
    layout: [
      { type: 'straight', len: 30 },
      { type: 'curve', len: 65, curve: 3.3, hill: 22 },
      { type: 'curve', len: 70, curve: -3.5, hill: -24 },
      { type: 'scurve', len: 95, curve: 3.4, hill: 20 },
      { type: 'curve', len: 70, curve: 3.6, hill: -20 },
      { type: 'curve', len: 70, curve: -3.4, hill: 18 },
      { type: 'straight', len: 55 },
    ],
  },
};

function easeIn(a, b, pct) {
  return a + (b - a) * Math.pow(pct, 2);
}

function easeInOut(a, b, pct) {
  return a + (b - a) * (-Math.cos(pct * Math.PI) / 2 + 0.5);
}

/**
 * Builds the flat array of road segments for a given stage.
 */
export function buildStageRoad(stageId, isFinalStage = false) {
  const stage = STAGES[stageId];
  const segments = [];

  function lastY() {
    return segments.length === 0 ? 0 : segments[segments.length - 1].p2.world.y;
  }

  function addSegment(curve, y, extra = {}) {
    const n = segments.length;
    const isDark = Math.floor(n / RUMBLE_LENGTH) % 2 === 1;
    segments.push({
      index: n,
      p1: { world: { y: lastY(), z: n * SEGMENT_LENGTH }, camera: {}, screen: {} },
      p2: { world: { y, z: (n + 1) * SEGMENT_LENGTH }, camera: {}, screen: {} },
      curve,
      sprites: [],
      cars: [],
      isDark,
      forkWidth: extra.forkWidth || 1,
      isForkZone: Boolean(extra.isForkZone),
      isCheckpoint: Boolean(extra.isCheckpoint),
      isFinish: Boolean(extra.isFinish),
      clip: 0,
    });
  }

  function addRoad(enter, hold, leave, curve, yDelta, extraFn = null) {
    const startY = lastY();
    const endY = startY + yDelta * SEGMENT_LENGTH;
    const total = enter + hold + leave;
    for (let n = 0; n < enter; n++) {
      const pct = n / total;
      const extra = extraFn ? extraFn(n, total) : {};
      addSegment(easeIn(0, curve, n / enter), easeInOut(startY, endY, pct), extra);
    }
    for (let n = 0; n < hold; n++) {
      const pct = (enter + n) / total;
      const extra = extraFn ? extraFn(enter + n, total) : {};
      addSegment(curve, easeInOut(startY, endY, pct), extra);
    }
    for (let n = 0; n < leave; n++) {
      const pct = (enter + hold + n) / total;
      const extra = extraFn ? extraFn(enter + hold + n, total) : {};
      addSegment(easeInOut(curve, 0, n / leave), easeInOut(startY, endY, pct), extra);
    }
  }

  let forkStartIndex = -1;
  let forkDecisionIndex = -1;
  let prevWidth = 1.0;

  // Dynamic road widths per section (wide coastal boulevards <-> tight scenic stretches!)
  stage.layout.forEach((section, sIdx) => {
    const scaledLen = section.type === 'fork' ? 120 : Math.round(section.len * 3.6);
    const enter = Math.max(12, Math.floor(scaledLen * 0.22));
    const leave = Math.max(12, Math.floor(scaledLen * 0.22));
    const hold = Math.max(16, scaledLen - enter - leave);
    const hill = (section.hill || 0) * 1.4;

    // Pick smooth width profile: wide 1.15 boulevard on start/straight, 0.86 tighter on winding hills/scurves
    const targetWidth = section.type === 'fork'
      ? 1.0
      : (sIdx === 0 ? 1.12 : section.type === 'scurve' ? 0.86 : section.type === 'hill' ? 0.92 : 1.04);
    const startW = prevWidth;
    const widthFn = (i, tot) => {
      const ramp = Math.min(1, i / Math.max(1, Math.floor(tot * 0.28)));
      return { forkWidth: easeInOut(startW, targetWidth, ramp) };
    };

    if (section.type === 'straight') {
      addRoad(enter, hold, leave, 0, hill, widthFn);
      prevWidth = targetWidth;
    } else if (section.type === 'curve') {
      addRoad(enter, hold, leave, section.curve, hill, widthFn);
      prevWidth = targetWidth;
    } else if (section.type === 'hill') {
      addRoad(enter, hold, leave, section.curve || 0, hill, widthFn);
      prevWidth = targetWidth;
    } else if (section.type === 'scurve') {
      const half = Math.floor(scaledLen / 2);
      const hE = Math.max(10, Math.floor(half * 0.24));
      const hH = Math.max(12, half - hE * 2);
      addRoad(hE, hH, hE, section.curve, hill * 0.55, widthFn);
      addRoad(hE, hH, hE, -section.curve * 0.95, -hill * 0.45, () => ({ forkWidth: targetWidth }));
      prevWidth = targetWidth;
    } else if (section.type === 'fork') {
      forkStartIndex = segments.length;
      const total = scaledLen;
      addRoad(18, total - 36, 18, 0, 0, (i, tot) => {
        const progress = i / tot;
        const baseW = easeInOut(startW, 1.0, Math.min(1, progress * 3));
        const widen = baseW + Math.sin(Math.min(1, progress * 1.15) * Math.PI * 0.5) * 0.72;
        return {
          forkWidth: widen,
          isForkZone: progress > 0.1,
        };
      });
      forkDecisionIndex = segments.length - 12;
      prevWidth = 1.65;
    }
  });

  const finishIndex = segments.length - 8;
  // Long F1 Grand Prix run-out straightaway (340 segments > braking distance + DRAW_DISTANCE)
  // so the road NEVER runs out when the car gracefully slows to a stop!
  const runOutSegments = isFinalStage ? 360 : 220;
  for (let i = 0; i < runOutSegments; i++) {
    addSegment(0, lastY(), {
      forkWidth: stage.forkLeft ? 1.65 : 1,
    });
  }

  if (isFinalStage) {
    // Bold 3-segment F1 checkered finish line band across the asphalt
    for (let k = -1; k <= 1; k++) {
      segments[finishIndex + k].isFinish = true;
    }
    segments[finishIndex].sprites.push({ type: 'finish_arch', offset: 0, scale: 1.5 });

    // Checkered-flag F1 marshals right at the line & down the victory cool-down straight
    for (let m = finishIndex - 6; m <= finishIndex + 115; m += 24) {
      segments[m].sprites.push({ type: 'flag_marshal', offset: -1.26, scale: 0.95 });
      segments[m + 6].sprites.push({ type: 'flag_marshal', offset: 1.26, scale: 0.95 });
    }

    // Cheering F1 Grandstands lining BOTH sides leading up to & far past the finish line!
    for (let g = finishIndex - 52; g <= finishIndex + 240; g += 16) {
      segments[g].sprites.push({ type: 'grandstand', offset: -2.05, scale: 1.38 });
      segments[g].sprites.push({ type: 'grandstand', offset: 2.05, scale: 1.38 });
    }
  } else {
    segments[finishIndex].isCheckpoint = true;
    segments[finishIndex].sprites.push({ type: 'checkpoint_arch', offset: 0, scale: 1.5 });
  }

  if (stage.tier === 1 && segments.length > 26) {
    segments[16].sprites.push({ type: 'start_arch', offset: 0, scale: 1.5 });
    // Classic Genesis starting grid framed cleanly inside viewport: 3-light signal left + flagger & crowd right/left!
    segments[17].sprites.push({ type: 'start_signal', offset: -1.32, scale: 0.92 });
    segments[17].sprites.push({ type: 'flag_marshal', offset: 1.32, scale: 0.88 });
    segments[21].sprites.push({ type: 'start_crowd', offset: 1.62, scale: 1.05 });
    segments[22].sprites.push({ type: 'start_crowd', offset: -1.66, scale: 1.05 });
  }

  if (forkStartIndex > 0 && stage.forkLeft) {
    segments[forkStartIndex + 6].sprites.push({
      type: 'fork_arch',
      offset: 0,
      scale: 1.55,
      leftLabel: STAGES[stage.forkLeft].name,
      rightLabel: STAGES[stage.forkRight].name,
    });
    for (let i = forkStartIndex + 22; i < finishIndex - 4; i += 6) {
      segments[i].sprites.push({ type: 'fork_post', offset: 0, scale: 0.75 });
    }
  }

  let seed = stageId.split('').reduce((a, c) => a + c.charCodeAt(0) * 31, 1337);
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const density = stage.scenery.density;
  // Keep starting grid (Stage 1) and final F1 grandstand zone clear of normal roadside clutter
  const sceneryStart = stage.tier === 1 ? 24 : 10;
  const sceneryEnd = isFinalStage ? finishIndex - 58 : segments.length - 14;
  for (let i = sceneryStart; i < sceneryEnd; i++) {
    const seg = segments[i];
    const fw = seg.forkWidth || 1;

    // Curve warning chevrons on the outside of sharp turns
    if (Math.abs(seg.curve) >= 2.4 && i % 5 === 0) {
      const outside = seg.curve > 0 ? -(fw + 0.25) : (fw + 0.25);
      seg.sprites.push({
        type: seg.curve > 0 ? 'chevron_right' : 'chevron_left',
        offset: outside,
        scale: 0.7,
      });
    }

    if (i % density === 0) {
      const leftPool = stage.scenery.left;
      const rightPool = stage.scenery.right;
      const leftType = leftPool[Math.floor(rand() * leftPool.length)];
      const rightType = rightPool[Math.floor(rand() * rightPool.length)];

      const extraSpreadL = leftType.startsWith('billboard') ? 0.68 : (0.58 + rand() * 1.45);
      const extraSpreadR = rightType.startsWith('billboard') ? 0.68 : (0.58 + rand() * 1.45);

      seg.sprites.push({
        type: leftType,
        offset: -(fw + extraSpreadL),
        scale: 0.9 + rand() * 0.28,
      });
      seg.sprites.push({
        type: rightType,
        offset: fw + extraSpreadR,
        scale: 0.9 + rand() * 0.28,
      });

      if (rand() > 0.58) {
        const bgType = leftPool[Math.floor(rand() * leftPool.length)];
        if (!bgType.startsWith('billboard') && bgType !== 'arch' && bgType !== 'neon_arch') {
          seg.sprites.push({
            type: bgType,
            offset: (rand() > 0.5 ? 1 : -1) * (fw + 2.4 + rand() * 2.2),
            scale: 1.0 + rand() * 0.35,
          });
        }
      }
    }
  }

  return {
    stage,
    segments,
    trackLength: finishIndex * SEGMENT_LENGTH,
    finishIndex,
    forkStartIndex,
    forkDecisionIndex,
  };
}
