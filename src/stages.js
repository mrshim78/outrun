/**
 * MIATA RUN — Expanded 4-Stage (10-Destination) OutRun Route Pyramid
 *
 *   Stage 1 (Start): Miami Beach
 *     ├── Stage 2L: Santa Monica
 *     │     ├── Stage 3L: Amalfi Coast (Coastal Cliffside Tunnels)
 *     │     │     ├── Goal A: San Francisco (Golden Gate Overpasses)
 *     │     │     └── Goal B: Monaco Riviera (Monte Carlo F1 Tunnel)
 *     │     └── Stage 3M: Swiss Alps (Alpine Mountain Tunnels)
 *     │           ├── Goal B: Monaco Riviera
 *     │           └── Goal C: Rio Beach (Copacabana Sunset)
 *     └── Stage 2R: Las Vegas Strip
 *           ├── Stage 3M: Swiss Alps (Alpine Mountain Tunnels)
 *           │     ├── Goal B: Monaco Riviera
 *           │     └── Goal C: Rio Beach
 *           └── Stage 3R: Route 66 (Monument Valley Overpasses)
 *                 ├── Goal C: Rio Beach
 *                 └── Goal D: Tokyo Bay (Shuto Overpasses & Bay Tunnel)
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
    timeBonus: 26,
    timeBonusByDifficulty: { easy: 30, medium: 26, hard: 23 },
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
      density: 16,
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
    timeBonus: 21,
    timeBonusByDifficulty: { easy: 25, medium: 21, hard: 19 },
    trafficDensity: 1.0,
    forkLeft: 'amalfi',
    forkRight: 'swiss',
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
      density: 15,
    },
    layout: [
      { type: 'straight', len: 30 },
      { type: 'hill', len: 48, curve: 1.9, hill: 22 },
      { type: 'straight', len: 18, overpass: true },
      { type: 'hill', len: 48, curve: -2.1, hill: -24 },
      { type: 'scurve', len: 70, curve: 2.4, hill: 16 },
      { type: 'curve', len: 55, curve: -2.5, hill: 18 },
      { type: 'curve', len: 48, curve: 2.2, hill: -12 },
      { type: 'fork', len: 70 },
    ],
  },

  canyon: {
    id: 'canyon',
    tier: 2,
    name: 'LAS VEGAS STRIP',
    subtitle: 'MOJAVE SUNSET BOULEVARD',
    difficulty: 'HARD',
    timeBonus: 22,
    timeBonusByDifficulty: { easy: 26, medium: 22, hard: 19 },
    trafficDensity: 1.12,
    forkLeft: 'swiss',
    forkRight: 'route66',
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
      density: 15,
    },
    layout: [
      { type: 'straight', len: 28 },
      { type: 'curve', len: 55, curve: 2.7, hill: 18 },
      { type: 'straight', len: 18, overpass: true },
      { type: 'curve', len: 55, curve: -2.9, hill: -20 },
      { type: 'scurve', len: 76, curve: 2.8, hill: 22 },
      { type: 'curve', len: 58, curve: 3.1, hill: -16 },
      { type: 'curve', len: 48, curve: -2.6, hill: 14 },
      { type: 'fork', len: 70 },
    ],
  },

  amalfi: {
    id: 'amalfi',
    tier: 3,
    name: 'AMALFI COAST',
    subtitle: 'TYRRHENIAN CLIFFSIDE TUNNELS',
    difficulty: 'SCENIC',
    timeBonus: 22,
    timeBonusByDifficulty: { easy: 26, medium: 22, hard: 20 },
    trafficDensity: 1.05,
    forkLeft: 'pier',
    forkRight: 'riviera',
    theme: {
      backdropKey: 'amalfi',
      skyTop: '#0e69cc',
      skyMid: '#4ebeff',
      skyHorizon: '#fff1d1',
      sunColor: '#fff4a8',
      sunGlow: 'rgba(255, 224, 128, 0.56)',
      sunY: 0.22,
      roadLight: '#636873',
      roadDark: '#575c66',
      grassLight: '#8ea868',
      grassDark: '#7b9457',
      rumbleLight: '#e85a3a',
      rumbleDark: '#ffffff',
      laneColor: '#ffffff',
      tunnelLight: '#ffbe55',
      stars: false,
      neonGrid: false,
    },
    scenery: {
      left: ['villa', 'cypress', 'arch', 'billboard_outrun'],
      right: ['cypress', 'palm', 'lamp', 'billboard_testa'],
      density: 14,
    },
    layout: [
      { type: 'straight', len: 26 },
      { type: 'curve', len: 52, curve: 2.4, hill: 14 },
      { type: 'curve', len: 38, curve: -1.7, hill: 4, tunnel: true },
      { type: 'scurve', len: 68, curve: 2.6, hill: -16 },
      { type: 'curve', len: 34, curve: 1.9, hill: 0, tunnel: true },
      { type: 'hill', len: 46, curve: -2.3, hill: 16 },
      { type: 'fork', len: 70 },
    ],
  },

  swiss: {
    id: 'swiss',
    tier: 3,
    name: 'SWISS ALPS',
    subtitle: 'GOTTHARD MOUNTAIN PASS',
    difficulty: 'TECHNICAL',
    timeBonus: 22,
    timeBonusByDifficulty: { easy: 26, medium: 22, hard: 20 },
    trafficDensity: 1.12,
    forkLeft: 'riviera',
    forkRight: 'rio',
    theme: {
      backdropKey: 'swiss',
      skyTop: '#1c53a8',
      skyMid: '#6fb3f2',
      skyHorizon: '#e8f4ff',
      sunColor: '#fffce0',
      sunGlow: 'rgba(220, 240, 255, 0.55)',
      sunY: 0.20,
      roadLight: '#5c6370',
      roadDark: '#515763',
      grassLight: '#4e9162',
      grassDark: '#3f7d52',
      rumbleLight: '#e62e3d',
      rumbleDark: '#ffffff',
      laneColor: '#ffffff',
      tunnelLight: '#ffd27a',
      stars: false,
      neonGrid: false,
    },
    scenery: {
      left: ['pine', 'boulder', 'billboard_turbo', 'pine'],
      right: ['pine', 'lamp', 'boulder', 'billboard_outrun'],
      density: 14,
    },
    layout: [
      { type: 'straight', len: 26 },
      { type: 'hill', len: 50, curve: 2.6, hill: 24 },
      { type: 'curve', len: 42, curve: -2.0, hill: 6, tunnel: true },
      { type: 'scurve', len: 72, curve: 2.9, hill: -22 },
      { type: 'curve', len: 40, curve: 2.1, hill: 4, tunnel: true },
      { type: 'curve', len: 46, curve: -2.7, hill: -14 },
      { type: 'fork', len: 70 },
    ],
  },

  route66: {
    id: 'route66',
    tier: 3,
    name: 'ROUTE 66',
    subtitle: 'MONUMENT VALLEY OVERPASS',
    difficulty: 'FAST',
    timeBonus: 22,
    timeBonusByDifficulty: { easy: 26, medium: 22, hard: 20 },
    trafficDensity: 1.18,
    forkLeft: 'rio',
    forkRight: 'alpine',
    theme: {
      backdropKey: 'route66',
      skyTop: '#4c1d4f',
      skyMid: '#d9534f',
      skyHorizon: '#ffc86b',
      sunColor: '#ffe082',
      sunGlow: 'rgba(255, 146, 68, 0.68)',
      sunY: 0.35,
      roadLight: '#5a5359',
      roadDark: '#4f484e',
      grassLight: '#d97848',
      grassDark: '#c4683b',
      rumbleLight: '#ff9c2a',
      rumbleDark: '#fff1cc',
      laneColor: '#ffd452',
      stars: false,
      neonGrid: false,
    },
    scenery: {
      left: ['mesa_pillar', 'cactus', 'billboard_vegas', 'boulder'],
      right: ['cactus', 'mesa_pillar', 'billboard_turbo', 'lamp_neon'],
      density: 15,
    },
    layout: [
      { type: 'straight', len: 28 },
      { type: 'curve', len: 54, curve: 2.8, hill: 14 },
      { type: 'straight', len: 20, overpass: true },
      { type: 'scurve', len: 72, curve: -3.0, hill: 18 },
      { type: 'straight', len: 20, overpass: true },
      { type: 'curve', len: 56, curve: 3.1, hill: -18 },
      { type: 'fork', len: 70 },
    ],
  },

  pier: {
    id: 'pier',
    tier: 4,
    name: 'SAN FRANCISCO',
    subtitle: 'GOLDEN GATE SUNSET BAY',
    difficulty: 'GOAL A',
    timeBonus: 0,
    trafficDensity: 1.12,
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
      density: 15,
    },
    layout: [
      { type: 'straight', len: 26 },
      { type: 'curve', len: 56, curve: -2.5, hill: 20 },
      { type: 'straight', len: 20, overpass: true },
      { type: 'scurve', len: 72, curve: 2.6, hill: -18 },
      { type: 'curve', len: 58, curve: 2.9, hill: 20 },
      { type: 'straight', len: 18, overpass: true },
      { type: 'curve', len: 52, curve: -2.6, hill: -14 },
      { type: 'straight', len: 48 },
    ],
  },

  riviera: {
    id: 'riviera',
    tier: 4,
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
      tunnelLight: '#ffca66',
      stars: true,
      neonGrid: false,
    },
    scenery: {
      left: ['villa', 'cypress', 'lamp', 'arch', 'billboard_testa'],
      right: ['palm', 'lamp', 'cypress', 'billboard_outrun'],
      density: 15,
    },
    layout: [
      { type: 'straight', len: 26 },
      { type: 'curve', len: 55, curve: 3.0, hill: 16 },
      { type: 'curve', len: 46, curve: 2.1, hill: -4, tunnel: true },
      { type: 'scurve', len: 76, curve: -3.1, hill: 18 },
      { type: 'straight', len: 18, overpass: true },
      { type: 'curve', len: 58, curve: -3.2, hill: -16 },
      { type: 'straight', len: 48 },
    ],
  },

  rio: {
    id: 'rio',
    tier: 4,
    name: 'RIO BEACH',
    subtitle: 'COPACABANA GOLDEN SUNSET',
    difficulty: 'GOAL C',
    timeBonus: 0,
    trafficDensity: 1.18,
    forkLeft: null,
    forkRight: null,
    theme: {
      backdropKey: 'rio',
      skyTop: '#272975',
      skyMid: '#db5c74',
      skyHorizon: '#ffd37a',
      sunColor: '#ffe07d',
      sunGlow: 'rgba(255, 166, 94, 0.66)',
      sunY: 0.34,
      roadLight: '#585669',
      roadDark: '#4d4b5e',
      grassLight: '#f0ce86', // Copacabana golden sand
      grassDark: '#e3be74',
      rumbleLight: '#28c76f', // Vibrant Brazilian green/gold kerbs!
      rumbleDark: '#ffe047',
      laneColor: '#ffffff',
      tunnelLight: '#ffd866',
      stars: true,
      neonGrid: false,
    },
    scenery: {
      left: ['palm', 'palm2', 'cabana', 'billboard_miami', 'lamp'],
      right: ['palm', 'umbrella', 'surfboard', 'billboard_synth'],
      density: 15,
    },
    layout: [
      { type: 'straight', len: 26 },
      { type: 'curve', len: 55, curve: -2.8, hill: 16 },
      { type: 'curve', len: 38, curve: 1.8, hill: 0, tunnel: true },
      { type: 'scurve', len: 74, curve: 3.1, hill: -16 },
      { type: 'curve', len: 56, curve: -3.0, hill: 16 },
      { type: 'straight', len: 48 },
    ],
  },

  alpine: {
    id: 'alpine',
    tier: 4,
    name: 'TOKYO BAY',
    subtitle: 'SHUTO EXPRESSWAY MIDNIGHT',
    difficulty: 'GOAL D',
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
      tunnelLight: '#3bf0ff',
      stars: true,
      neonGrid: false,
    },
    scenery: {
      left: ['lamp_neon', 'neon_arch', 'billboard_tokyo', 'lamp_neon'],
      right: ['lamp_neon', 'billboard_synth', 'lamp_neon', 'billboard_turbo'],
      density: 13,
    },
    layout: [
      { type: 'straight', len: 26 },
      { type: 'straight', len: 22, overpass: true },
      { type: 'curve', len: 55, curve: 3.3, hill: 18 },
      { type: 'curve', len: 48, curve: -2.4, hill: -8, tunnel: true },
      { type: 'scurve', len: 78, curve: 3.4, hill: 16 },
      { type: 'straight', len: 22, overpass: true },
      { type: 'curve', len: 58, curve: -3.4, hill: -14 },
      { type: 'straight', len: 48 },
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
      isTunnel: Boolean(extra.isTunnel),
      tunnelStart: Boolean(extra.tunnelStart),
      isOverpass: Boolean(extra.isOverpass),
      overpassStart: Boolean(extra.overpassStart),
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

  // Dynamic road widths per section (wide coastal boulevards <-> tight scenic stretches & tunnels!)
  stage.layout.forEach((section, sIdx) => {
    const scaledLen = section.type === 'fork' ? 115 : Math.round(section.len * 3.0);
    const enter = Math.max(10, Math.floor(scaledLen * 0.22));
    const leave = Math.max(10, Math.floor(scaledLen * 0.22));
    const hold = Math.max(14, scaledLen - enter - leave);
    const hill = (section.hill || 0) * 1.4;

    // Pick smooth width profile: wide 1.12 boulevard on start/straight, 0.90 inside tunnels/hills
    const targetWidth = section.type === 'fork'
      ? 1.0
      : (section.tunnel ? 0.92 : sIdx === 0 ? 1.12 : section.type === 'scurve' ? 0.86 : section.type === 'hill' ? 0.92 : 1.04);
    const startW = prevWidth;
    const widthFn = (i, tot) => {
      const ramp = Math.min(1, i / Math.max(1, Math.floor(tot * 0.28)));
      return {
        forkWidth: easeInOut(startW, targetWidth, ramp),
        isTunnel: Boolean(section.tunnel),
        tunnelStart: Boolean(section.tunnel) && i === 0,
        isOverpass: Boolean(section.overpass),
        overpassStart: Boolean(section.overpass) && i === 0,
      };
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
    if (seg.isTunnel || seg.isOverpass) continue;
    const fw = seg.forkWidth || 1;

    // Curve warning signs on the outside of sharp turns (cleanly spaced)
    if (Math.abs(seg.curve) >= 2.4 && i % 11 === 0) {
      const outside = seg.curve > 0 ? -(fw + 0.32) : (fw + 0.32);
      seg.sprites.push({
        type: seg.curve > 0 ? 'chevron_right' : 'chevron_left',
        offset: outside,
        scale: 0.72,
      });
    }

    // Staggered left & right roadside scenery so trees never crowd or strobe into view
    if (i % density === 0) {
      const leftPool = stage.scenery.left;
      const leftType = leftPool[Math.floor(rand() * leftPool.length)];
      const extraSpreadL = leftType.startsWith('billboard') ? 0.72 : (0.65 + rand() * 0.95);
      seg.sprites.push({
        type: leftType,
        offset: -(fw + extraSpreadL),
        scale: 0.92 + rand() * 0.22,
      });
    } else if ((i + Math.floor(density / 2)) % density === 0) {
      const rightPool = stage.scenery.right;
      const rightType = rightPool[Math.floor(rand() * rightPool.length)];
      const extraSpreadR = rightType.startsWith('billboard') ? 0.72 : (0.65 + rand() * 0.95);
      seg.sprites.push({
        type: rightType,
        offset: fw + extraSpreadR,
        scale: 0.92 + rand() * 0.22,
      });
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
