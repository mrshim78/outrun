/**
 * MIATA RUN — Pseudo-3D "Super Scaler" Arcade Racing Engine
 *
 * Handles:
 * - True pseudo-3D road projection with curves, rolling hills, horizon clipping,
 *   and widening split-highway OutRun forks
 * - Parallax skies, sunset/ocean/mountain/synthwave-city horizons, stars & clouds
 * - Arcade supercar physics, centrifugal drift, slipstream, forgiving crash bounce
 * - Traffic AI, near-miss "CLOSE CALL" bonuses, dust/smoke/sparks/fireworks
 * - Live attract-mode cruise for Title & Garage backdrop
 */

import { SEGMENT_LENGTH, ROAD_WIDTH, STAGES, buildStageRoad } from './stages.js';
import { createSpriteLibrary, TRAFFIC_TYPES } from './sprites.js';
import { createBackdropLibrary } from './backdrops.js';
import { drawPlayerCar, getCarById } from './cars.js';

const CAMERA_HEIGHT = 1020;
const FIELD_OF_VIEW = 100;
const CAMERA_DEPTH = 1 / Math.tan((FIELD_OF_VIEW / 2) * (Math.PI / 180));
const DRAW_DISTANCE = 175;
const LANES = 3;
const PARTICLE_POOL_SIZE = 180;
const START_TIME_BY_DIFFICULTY = {
  easy: 50,
  medium: 42,
  hard: 36,
};
const MAX_BOOSTS_PER_RUN = 2;
const BOOST_DURATION_SEC = 3.5;
const BOOST_SPEED_BONUS_KMH = 42;
const BOOST_ACCEL_MULT = 1.65;
const OFF_TRACK_RESET_HITS = 3;
const OFF_TRACK_CLEAN_ROAD_SEC = 0.45;
const TRACK_RESET_FLASH_COUNT = 3;
const TRACK_RESET_BLINK_OFF_SEC = 0.16;
const TRACK_RESET_BLINK_ON_SEC = 0.22;
const TRACK_RESET_BLINK_CYCLE_SEC = TRACK_RESET_BLINK_OFF_SEC + TRACK_RESET_BLINK_ON_SEC;
const TRACK_RESET_FLASH_DURATION = TRACK_RESET_FLASH_COUNT * TRACK_RESET_BLINK_CYCLE_SEC; // 1.14s
const TRACK_RESET_INVULN_SEC = 2.0;

function parseHexColor(hex) {
  if (!hex || hex[0] !== '#' || (hex.length !== 7 && hex.length !== 4)) return null;
  if (hex.length === 4) {
    return [
      parseInt(hex[1] + hex[1], 16),
      parseInt(hex[2] + hex[2], 16),
      parseInt(hex[3] + hex[3], 16),
    ];
  }
  return [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ];
}

function lerpHex(a, b, t) {
  if (t >= 0.995 || !a) return b;
  if (t <= 0.005 || !b) return a;
  const ca = parseHexColor(a);
  const cb = parseHexColor(b);
  if (!ca || !cb) return b;
  const r = Math.round(ca[0] + (cb[0] - ca[0]) * t);
  const g = Math.round(ca[1] + (cb[1] - ca[1]) * t);
  const bl = Math.round(ca[2] + (cb[2] - ca[2]) * t);
  return `rgb(${r},${g},${bl})`;
}

export function formatLapTime(sec) {
  const safe = Math.max(0, sec || 0);
  const mins = Math.floor(safe / 60);
  const secs = Math.floor(safe % 60);
  const hundredths = Math.floor((safe * 100) % 100);
  return `${String(mins).padStart(2, '0')}'${String(secs).padStart(2, '0')}"${String(hundredths).padStart(2, '0')}`;
}

export class OutRunEngine {
  constructor(canvas, audio, callbacks = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.audio = audio;
    this.callbacks = callbacks;

    this.sprites = createSpriteLibrary();
    this.backdrops = createBackdropLibrary();

    // Logical canvas dimensions (scaled for DPR cleanly)
    this.width = 960;
    this.height = 540;

    // Mode: 'attract' | 'countdown' | 'racing' | 'paused' | 'finished' | 'timeout'
    this.mode = 'attract';
    this.car = getCarById('miata');
    this.colorIndex = 0;

    // Route & stage state
    this.stageData = null;
    this.stageHistory = [];
    this.stageIndex = 0; // 0, 1, 2, 3 (4 stages per run!)
    this.prevTheme = null;
    this.themeBlend = 1.0;
    this.tunnelDarkness = 0;

    // Player state
    this.position = 0;      // z along current stage
    this.playerX = 0;       // -1..1 across normal road width
    this.speed = 0;         // z units/sec
    this.steerVisual = 0;   // smoothed -1..1
    this.gear = 1;
    this.prevGear = 1;
    this.rpm = 0.2;
    this.draftCharge = 0;       // 0..1 slipstream build-up
    this.draftBoostTimer = 0;   // >0 active +20 km/h slipstream boost
    this.draftCooldown = 0;
    this.isDrafting = false;
    this.boostCollected = 0;
    this.boostCharges = 0;
    this.boostActiveTimer = 0;
    this.boostPickups = [];
    this.backfireTimer = 0;
    this.invulnTimer = 0;
    this.crashPauseTimer = 0;
    this.offTrackHitCount = 0;
    this.onRoadCleanTimer = 0;
    this.trackResetFlashTimer = 0;
    this.shakeTimer = 0;
    this.shakeAmp = 0;
    this.impactFlashTimer = 0;
    this.impactFlashMax = 0.28;
    this.impactFlashSeverity = 'heavy';
    this.wobbleTimer = 0;
    this.wobbleDuration = 0.65;
    this.wobbleAmp = 0;
    this.wobbleDir = 1;
    this.driftIntensity = 0;

    // Race scoring & timer
    this.difficulty = 'medium'; // 'easy' | 'medium' | 'hard'
    this.timeLeft = START_TIME_BY_DIFFICULTY.medium;
    this.lastLowTimeBeepSec = 11;
    this.score = 0;
    this.stageLapTime = 0;
    this.lapSplits = [];
    this.routeIds = ['beach'];
    this.totalDistance = 0;
    this.topSpeedKmh = 0;
    this.nearMisses = 0;
    this.countdownTimer = 0;
    this.countdownElapsed = 0;
    this.countdownStage = 0; // 0=all dark, 1=red1, 2=red1+2, 3=red1+2+3, 4=green/GO

    // Fork prompt tracking
    this.forkPromptActive = false;
    this.forkChoice = 'left';

    // Traffic & visual effects (pre-allocated particle pool for zero per-frame GC!)
    this.traffic = [];
    this.particles = Array.from({ length: PARTICLE_POOL_SIZE }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      size: 3,
      color: '#ffffff',
      life: 0,
      maxLife: 1,
      gravity: 0,
      isConfetti: false,
      spin: 0,
    }));
    this._particleCursor = 0;
    this._skyGradKey = '';
    this._skyGrad = null;
    this._blendedTheme = {};
    this._visibleRoadSegs = [];
    this._beamSpine = [];
    this._carPose = { x: 0, y: 0, scale: 1, bounce: 0, steer: 0, hill: 0 };
    this._hudSnap = {
      timeLeft: 65,
      score: 0,
      lapTimeSec: 0,
      kmh: 0,
      gear: 1,
      draftCharge: 0,
      draftActive: false,
      isDrafting: false,
      boostCharges: 0,
      boostCollected: 0,
      boostMax: MAX_BOOSTS_PER_RUN,
      boostActive: false,
      boostRatio: 0,
      rpm: 0.2,
      progress: 0,
      stageName: '',
      stageIndex: 0,
      routeIds: this.routeIds,
    };
    this.skyOffset = 0;
    this.hillOffset = 0;
    this.elapsed = 0;
    this.timeScale = 1.0;

    // Input state
    this.input = {
      steer: 0,       // -1..1 analog or digital
      gas: false,
      brake: false,
      autoGas: false,
    };

    // Load Coconut Beach for live attract-mode background (no traffic on start screen)
    this._loadStage('beach', false, { spawnTraffic: false });
    this.speed = 6400;
  }

  resize(cssWidth, cssHeight) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(320, Math.floor(cssWidth));
    this.height = Math.max(320, Math.floor(cssHeight));
    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  setSelectedCar(car, colorIndex) {
    this.car = car;
    this.colorIndex = colorIndex;
  }

  setInput(patch) {
    Object.assign(this.input, patch);
  }

  setDifficulty(level) {
    this.difficulty = (level === 'easy' || level === 'hard') ? level : 'medium';
  }

  enterAttractMode({ keepMusic = false } = {}) {
    this.mode = 'attract';
    this.timeScale = 1.0;
    this._prePauseMode = null;
    this.audio.stopEngine();
    if (!keepMusic) {
      this.audio.stopMusic();
    }
    this.audio.setMusicDucked(false);
    this.prevTheme = null;
    this.themeBlend = 1.0;
    this.tunnelDarkness = 0;
    this.shakeTimer = 0;
    this.impactFlashTimer = 0;
    this.wobbleTimer = 0;
    this.wobbleAmp = 0;
    this.invulnTimer = 0;
    this.offTrackHitCount = 0;
    this.onRoadCleanTimer = 0;
    this.trackResetFlashTimer = 0;
    this.driftIntensity = 0;
    this.steerVisual = 0;
    this.draftCharge = 0;
    this.draftBoostTimer = 0;
    this.draftCooldown = 0;
    this.isDrafting = false;
    this.boostCollected = 0;
    this.boostCharges = 0;
    this.boostActiveTimer = 0;
    this.boostPickups = [];
    this.backfireTimer = 0;
    this._loadStage('beach', false, { spawnTraffic: false });
    this.position = 0;
    this.playerX = 0;
    this.speed = 6800;
    this.crashPauseTimer = 0;
    this._clearParticles();
    this.forkPromptActive = false;
  }

  startNewRun(car, colorIndex, autoGas = false) {
    this.car = car;
    this.colorIndex = colorIndex;
    this.input.autoGas = autoGas;

    this.stageIndex = 0;
    this.stageHistory = ['MIAMI BEACH'];
    this.routeIds = ['beach'];
    this.lapSplits = [];
    this.stageLapTime = 0;
    this.prevTheme = null;
    this.themeBlend = 1.0;
    this.tunnelDarkness = 0;

    this.position = 0;
    this.playerX = 0;
    this.speed = 0;
    this.steerVisual = 0;
    this.gear = 1;
    this.prevGear = 1;
    this.rpm = 0.25;
    this.draftCharge = 0;
    this.draftBoostTimer = 0;
    this.draftCooldown = 0;
    this.isDrafting = false;
    this.boostCollected = 0;
    this.boostCharges = 0;
    this.boostActiveTimer = 0;
    this.boostPickups = [];
    this.backfireTimer = 0;
    this.invulnTimer = 0;
    this.crashPauseTimer = 0;
    this.offTrackHitCount = 0;
    this.onRoadCleanTimer = 0;
    this.trackResetFlashTimer = 0;
    this.shakeTimer = 0;
    this.impactFlashTimer = 0;
    this.wobbleTimer = 0;
    this.wobbleAmp = 0;
    this.driftIntensity = 0;

    this.timeLeft = START_TIME_BY_DIFFICULTY[this.difficulty] || START_TIME_BY_DIFFICULTY.medium;
    this.lastLowTimeBeepSec = 11;
    this.score = 0;
    this.totalDistance = 0;
    this.topSpeedKmh = 0;
    this.nearMisses = 0;
    this._loadStage('beach', false);
    this._clearParticles();
    this.forkPromptActive = false;

    this.mode = 'countdown';
    this.countdownElapsed = 0;
    this.countdownStage = 0;
    this.countdownTimer = 2.75;

    this.audio.startEngine(car.audio);
    this.audio.setMusicDucked(true);
    this.audio.startMusic({ preserveIfPlaying: true });

    this.callbacks.onStageChange?.(this.stageData.stage, this.stageIndex, [...this.routeIds]);
    this.callbacks.onCountdownLights?.(0);
    this.callbacks.onBanner?.('GET READY', `${car.year} ${car.brand} ${car.shortModel}`, 0.35, 'countdown');
  }

  setPaused(paused) {
    if (paused && (this.mode === 'racing' || this.mode === 'countdown')) {
      this._prePauseMode = this.mode;
      this.mode = 'paused';
      this.audio.updateEngine(0.1, false, 0, true);
      this.audio.setMusicDucked(true);
    } else if (!paused && this.mode === 'paused') {
      this.mode = this._prePauseMode || 'racing';
      this.audio.setMusicDucked(this.mode === 'countdown');
    }
  }

  _loadStage(stageId, isFinal, { spawnTraffic = true } = {}) {
    this.stageData = buildStageRoad(stageId, isFinal);
    this.position = 0;
    this.forkPromptActive = false;
    if (spawnTraffic) {
      this._spawnTraffic(this.stageData.stage.trafficDensity);
      if (this.boostCollected < MAX_BOOSTS_PER_RUN) {
        this._spawnBoostPickups();
      } else {
        this.boostPickups = [];
      }
    } else {
      this.traffic = [];
      this.boostPickups = [];
      this._rebuildSegmentCars();
    }
  }

  _spawnBoostPickups() {
    this.boostPickups = [];
    const remaining = MAX_BOOSTS_PER_RUN - this.boostCollected;
    if (remaining <= 0 || !this.stageData) return;

    const minSeg = 75;
    const forkCap = this.stageData.forkStartIndex > 0
      ? this.stageData.forkStartIndex - 20
      : this.stageData.finishIndex - 85;
    const maxSeg = Math.min(this.stageData.finishIndex - 85, forkCap);
    if (maxSeg <= minSeg + 10) return;

    const count = Math.min(remaining, 2);
    const lanes = [-0.62, 0, 0.62];
    const span = maxSeg - minSeg;
    const chosen = [];

    for (let i = 0; i < count; i++) {
      let segIdx = minSeg + Math.floor(Math.random() * span);
      if (chosen.length > 0 && Math.abs(segIdx - chosen[0]) < 35) {
        segIdx = chosen[0] + (chosen[0] + 45 <= maxSeg ? 45 : -45);
        segIdx = Math.max(minSeg, Math.min(maxSeg, segIdx));
      }
      chosen.push(segIdx);
      const offset = lanes[Math.floor(Math.random() * lanes.length)];
      this.boostPickups.push({
        segIdx,
        z: segIdx * SEGMENT_LENGTH,
        offset,
        collected: false,
        bobPhase: Math.random() * Math.PI * 2,
      });
    }
  }

  triggerBoost() {
    if (
      this.mode !== 'racing' ||
      this.boostCharges <= 0 ||
      this.boostActiveTimer > 0 ||
      this.crashPauseTimer > 0
    ) {
      return false;
    }
    this.boostCharges -= 1;
    this.boostActiveTimer = BOOST_DURATION_SEC;
    this.backfireTimer = Math.max(this.backfireTimer, 0.45);
    this.audio.playNitroBoost?.();
    this._spawnBoostBurstParticles('#ffd447');
    this.callbacks.onBoostActivate?.(this.boostCharges);
    return true;
  }

  _updateBoostPickups(playerZ) {
    if (this.boostCollected >= MAX_BOOSTS_PER_RUN || !this.boostPickups.length) return;
    for (const pickup of this.boostPickups) {
      if (pickup.collected) continue;
      if (
        Math.abs(pickup.z - playerZ) < SEGMENT_LENGTH * 2.1 &&
        Math.abs(this.playerX - pickup.offset) < 0.38
      ) {
        pickup.collected = true;
        this.boostCollected += 1;
        this.boostCharges += 1;
        this.audio.playBoostPickup?.();
        this._spawnBoostBurstParticles('#3bf0ff');
        this.callbacks.onBoostPickup?.(this.boostCharges, this.boostCollected, MAX_BOOSTS_PER_RUN);
        if (this.boostCollected >= MAX_BOOSTS_PER_RUN) {
          for (const p of this.boostPickups) p.collected = true;
          break;
        }
      }
    }
  }

  _spawnBoostBurstParticles(color) {
    const baseY = this.height * (this.height > this.width ? 0.80 : 0.87);
    const carScale = this._getPlayerCarScale();
    for (let i = 0; i < 18; i++) {
      const ang = (i / 18) * Math.PI * 2;
      const spd = 70 + Math.random() * 140;
      this._emitParticle(
        this.width * 0.5 + (Math.random() - 0.5) * 44 * carScale,
        baseY - 18 * carScale,
        Math.cos(ang) * spd,
        Math.sin(ang) * spd - 45,
        3.5 + Math.random() * 4,
        i % 2 === 0 ? color : '#ffffff',
        0.34 + Math.random() * 0.18,
        0.54,
        90,
        false,
        0
      );
    }
  }

  _drawBoostPickup(ctx, seg, pickup, planeMetrics, horizonFade) {
    if (pickup.collected) return;
    const pct = (pickup.z % SEGMENT_LENGTH) / SEGMENT_LENGTH;
    const pX = seg.p1.screen.x + (seg.p2.screen.x - seg.p1.screen.x) * pct;
    const pY = seg.p1.screen.y + (seg.p2.screen.y - seg.p1.screen.y) * pct;
    const pW = seg.p1.screen.w + (seg.p2.screen.w - seg.p1.screen.w) * pct;
    if (pW < 12 || pY > seg.clip + 2) return;

    const sz = Math.max(8, (pW / planeMetrics.cWAtCar) * planeMetrics.heroW * 0.28);
    const drawX = pX + pickup.offset * pW;
    const bob = Math.sin(this.elapsed * 6.5 + pickup.bobPhase) * sz * 0.18;
    const orbY = pY - sz * 1.1 + bob;
    if (orbY - sz * 1.4 > seg.clip) return;

    const pulse = 0.85 + 0.15 * Math.sin(this.elapsed * 9 + pickup.bobPhase);

    ctx.save();
    if (seg.clip < this.height) {
      ctx.beginPath();
      ctx.rect(0, 0, this.width, seg.clip);
      ctx.clip();
    }
    ctx.globalAlpha = horizonFade;

    // Ground glow shadow ellipse
    ctx.fillStyle = 'rgba(59, 240, 255, 0.35)';
    ctx.beginPath();
    ctx.ellipse(drawX, pY - Math.max(1, sz * 0.08), sz * 0.95 * pulse, sz * 0.24, 0, 0, Math.PI * 2);
    ctx.fill();

    // Expanding pulse ring
    ctx.strokeStyle = 'rgba(255, 224, 71, 0.72)';
    ctx.lineWidth = Math.max(1.5, sz * 0.08);
    ctx.beginPath();
    ctx.arc(drawX, orbY, sz * (0.98 + 0.18 * (pulse - 0.85) / 0.15), 0, Math.PI * 2);
    ctx.stroke();

    // Outer cyan diamond halo
    ctx.fillStyle = '#3bf0ff';
    ctx.strokeStyle = '#0c1438';
    ctx.lineWidth = Math.max(1.5, sz * 0.12);
    ctx.beginPath();
    ctx.moveTo(drawX, orbY - sz * 0.92);
    ctx.lineTo(drawX + sz * 0.82, orbY);
    ctx.lineTo(drawX, orbY + sz * 0.92);
    ctx.lineTo(drawX - sz * 0.82, orbY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Gold/white interior lightning bolt
    ctx.fillStyle = '#ffe047';
    ctx.strokeStyle = '#0c1438';
    ctx.lineWidth = Math.max(1, sz * 0.06);
    ctx.beginPath();
    ctx.moveTo(drawX + sz * 0.12, orbY - sz * 0.56);
    ctx.lineTo(drawX - sz * 0.30, orbY + sz * 0.04);
    ctx.lineTo(drawX - sz * 0.02, orbY + sz * 0.04);
    ctx.lineTo(drawX - sz * 0.16, orbY + sz * 0.56);
    ctx.lineTo(drawX + sz * 0.32, orbY - sz * 0.08);
    ctx.lineTo(drawX + sz * 0.04, orbY - sz * 0.08);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  _spawnTraffic(density) {
    this.traffic = [];
    const usableEnd = Math.max(120, this.stageData.finishIndex - 70);
    // Clean arcade spacing: ~1 traffic car every 55-65 segments so lanes are fun to weave through
    const spacing = Math.max(42, Math.round(62 / density));
    const lanes = [-0.66, 0, 0.66];
    let lastLane = -1;

    for (let seg = 48; seg < usableEnd; seg += spacing) {
      const z = (seg + Math.floor(Math.random() * 14)) * SEGMENT_LENGTH;
      const spec = TRAFFIC_TYPES[Math.floor(Math.random() * TRAFFIC_TYPES.length)];
      // Avoid stacking two cars directly in the same lane back-to-back
      let laneIdx = Math.floor(Math.random() * lanes.length);
      if (laneIdx === lastLane) laneIdx = (laneIdx + 1 + Math.floor(Math.random() * 2)) % lanes.length;
      lastLane = laneIdx;
      const lane = lanes[laneIdx];

      this.traffic.push({
        z,
        offset: lane,
        baseOffset: lane,
        speed: spec.speed * 11500,
        sprite: spec.sprite,
        vehicleClass: spec.vehicleClass || 'sedan',
        width: spec.width,
        visualScale: spec.visualScale || 1.0,
        nearMissAwarded: false,
        hitTimer: 0,
        hitSwerveVel: 0,
        hitBoostTimer: 0,
      });
    }

    this._rebuildSegmentCars();
  }

  _rebuildSegmentCars() {
    const segs = this.stageData.segments;
    for (let i = 0; i < segs.length; i++) {
      if (segs[i].cars.length > 0) segs[i].cars.length = 0;
    }

    for (const car of this.traffic) {
      const idx = Math.floor(car.z / SEGMENT_LENGTH);
      if (idx >= 0 && idx < segs.length) {
        segs[idx].cars.push(car);
      }
    }
  }

  setTimeScale(scale) {
    this.timeScale = Math.max(0.05, Math.min(1, scale));
  }

  update(dt) {
    const clampedDt = Math.max(0, Math.min(dt, 0.05)) * (this.mode === 'racing' ? this.timeScale : 1);
    this.elapsed += clampedDt;

    if (this.mode === 'paused') return;

    if (this.mode === 'attract') {
      this._updateAttract(clampedDt);
      return;
    }

    if (this.mode === 'countdown') {
      // Rhythmic F1 starting clock: brief settle -> Red 1 -> Red 2 -> Red 3 -> Green / GO!
      const F1_BEATS = [0.35, 1.15, 1.95, 2.75];
      this.countdownElapsed += clampedDt;
      this.countdownTimer = Math.max(0, F1_BEATS[F1_BEATS.length - 1] - this.countdownElapsed);

      while (
        this.countdownStage < F1_BEATS.length &&
        this.countdownElapsed >= F1_BEATS[this.countdownStage]
      ) {
        this.countdownStage += 1;
        if (this.countdownStage <= 3) {
          this.audio.playCountdown(this.countdownStage);
          this.callbacks.onCountdownLights?.(this.countdownStage);
        } else {
          this.mode = 'racing';
          this.audio.setMusicDucked(false);
          this.audio.playCountdown(4);
          this.callbacks.onCountdownLights?.(4);
          this.callbacks.onBanner?.('GO!!', this.stageData.stage.name, 1.05, 'go');
          break;
        }
      }

      // Allow engine revving during countdown!
      const revving = this.input.gas || this.input.autoGas;
      this.rpm += ((revving ? 0.72 : 0.22) - this.rpm) * clampedDt * 7;
      this.audio.updateEngine(this.rpm, revving, 0, false);
      return;
    }

    if (this.mode === 'finished' || this.mode === 'timeout') {
      // Graceful, smooth deceleration down the extended straightaway (never runs out of road!)
      const isVictory = this.mode === 'finished';
      const brakeRate = isVictory ? Math.max(1850, this.speed * 1.05) : Math.max(2400, this.speed * 1.25);
      this.speed = Math.max(0, this.speed - brakeRate * clampedDt);
      this.position += this.speed * clampedDt;

      // Gently auto-center car on the Grand Prix straight as it rolls to a stop
      this.playerX += (0 - this.playerX) * Math.min(1, clampedDt * 2.2);
      this.steerVisual += (0 - this.steerVisual) * Math.min(1, clampedDt * 6);

      // Wind engine RPM & gear down smoothly to a purring idle
      const phys = this.car.physics;
      const speedNorm = this.speed / phys.maxSpeed;
      const gearThresholds = [0, 0.22, 0.42, 0.62, 0.82, 1.05];
      let g = 1;
      for (let i = 1; i <= 5; i++) {
        if (speedNorm >= gearThresholds[i - 1]) g = i;
      }
      this.gear = g;
      this.rpm = 0.16 + speedNorm * 0.45;
      this.audio.updateEngine(this.rpm, false, 0, false);

      this._updateParticles(clampedDt);
      if (isVictory) {
        if (Math.random() < clampedDt * 4.5) this._spawnFirework();
        if (Math.random() < clampedDt * 18) this._spawnConfetti();
      }
      return;
    }

    // === ACTIVE RACING UPDATE ===
    const phys = this.car.physics;
    const segs = this.stageData.segments;
    const playerSegIdx = Math.min(segs.length - 1, Math.floor((this.position + CAMERA_HEIGHT * CAMERA_DEPTH) / SEGMENT_LENGTH));
    const playerSeg = segs[playerSegIdx] || segs[0];
    const speedRatio = Math.min(1, this.speed / phys.maxSpeed);

    // Timer & live stage LAP stopwatch (with classic OutRun 10-second center countdown & warning beep)
    this.timeLeft -= clampedDt;
    this.stageLapTime += clampedDt;
    const secCeil = Math.ceil(this.timeLeft);
    if (secCeil >= 1 && secCeil <= 10 && secCeil < this.lastLowTimeBeepSec) {
      this.lastLowTimeBeepSec = secCeil;
      this.audio.playLowTimeBeep?.(secCeil);
      const kind = secCeil <= 3 ? 'lowtime banner-lowtime-urgent' : 'lowtime';
      this.callbacks.onBanner?.(String(secCeil), '', 0.78, kind);
    }
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this.mode = 'timeout';
      this.offTrackHitCount = 0;
      this.onRoadCleanTimer = 0;
      this.trackResetFlashTimer = 0;
      this.audio.updateEngine(0.1, false, 0, false);
      this.callbacks.onBanner?.('TIME OVER', this.stageData.stage.name, 1.8, 'lowtime banner-lowtime-urgent');
      const splits = [...this.lapSplits, { stage: this.stageData.stage.name, time: this.stageLapTime }];
      this.callbacks.onRaceEnd?.({
        finished: false,
        score: Math.floor(this.score),
        timeBonus: 0,
        nearMisses: this.nearMisses,
        topSpeedKmh: Math.round(this.topSpeedKmh),
        distanceKm: (this.totalDistance / 12000).toFixed(1),
        route: [...this.stageHistory],
        routeIds: [...this.routeIds],
        lapSplits: splits,
        totalTimeSec: splits.reduce((a, b) => a + b.time, 0),
        stageName: this.stageData.stage.name,
      });
      return;
    }

    // 1-second recovery pause after a heavy crash (car holds at 0 KM/H before relaunching)
    const isCrashPaused = this.crashPauseTimer > 0;
    if (isCrashPaused) {
      this.crashPauseTimer = Math.max(0, this.crashPauseTimer - clampedDt);
    }

    // Smooth, planted steering with progressive ramp (locked while stopped in crash recovery)
    const steerInput = isCrashPaused ? 0 : Math.max(-1, Math.min(1, this.input.steer));
    const steerEase = steerInput === 0 ? 14 : 9.5;
    this.steerVisual += (steerInput - this.steerVisual) * Math.min(1, clampedDt * steerEase);

    if (!isCrashPaused) {
      const dx = clampedDt * phys.handling * (0.30 + 0.70 * speedRatio);
      this.playerX += this.steerVisual * dx;

      // Distinct per-car centrifugal corner pull (higher ceiling so heavy supercars genuinely push wider!)
      const rawCentrifugal = clampedDt * phys.handling * speedRatio * speedRatio * playerSeg.curve * phys.centrifugal;
      const maxCentrifugal = clampedDt * phys.handling * 0.62;
      const centrifugalPush = Math.max(-maxCentrifugal, Math.min(maxCentrifugal, rawCentrifugal));
      this.playerX -= centrifugalPush;
    }

    // Allow wider lateral travel during fork zone!
    const roadLimit = (playerSeg.forkWidth || 1);
    const maxLateral = roadLimit + 1.05;
    this.playerX = Math.max(-maxLateral, Math.min(maxLateral, this.playerX));

    // Gas / Brake / Coasting / Corner Scrub / Off-road deceleration + Slipstream Boost!
    const isGas = !isCrashPaused && (this.input.gas || this.input.autoGas) && !this.input.brake;
    const isBrake = !isCrashPaused && this.input.brake;
    const offRoad = Math.abs(this.playerX) > roadLimit + 0.04;

    if (this.draftBoostTimer > 0) this.draftBoostTimer = Math.max(0, this.draftBoostTimer - clampedDt);
    if (this.draftCooldown > 0) this.draftCooldown = Math.max(0, this.draftCooldown - clampedDt);
    if (this.boostActiveTimer > 0) this.boostActiveTimer = Math.max(0, this.boostActiveTimer - clampedDt);
    const isNitro = this.boostActiveTimer > 0;

    const unitsPerKmh = phys.maxSpeed / phys.topKmh;
    const draftBonusSpeed = this.draftBoostTimer > 0 ? Math.round(20 * unitsPerKmh) : 0;
    const nitroBonusSpeed = isNitro ? Math.round(BOOST_SPEED_BONUS_KMH * unitsPerKmh) : 0;
    const effectiveMaxSpeed = phys.maxSpeed + draftBonusSpeed + nitroBonusSpeed;
    const boostAccelMult = isNitro ? BOOST_ACCEL_MULT : (this.draftBoostTimer > 0 ? 1.28 : 1.0);

    // Per-car cornering grip load (uses driftGrip!): high-grip momentum cars carry speed through curves,
    // while heavier tail-happy supercars scrub real speed & lose traction when turning hard at high speed.
    let cornerSpeedCap = effectiveMaxSpeed;
    let cornerScrubRate = 0;
    if (!isCrashPaused && !isNitro && speedRatio > 0.35) {
      const steerMag = Math.abs(this.steerVisual);
      const curveMag = Math.abs(playerSeg.curve);
      if (steerMag > 0.10 || curveMag > 1.2) {
        const gripDeficit = Math.max(0.01, 1.0 - (phys.driftGrip || 0.90));
        const cornerIntensity = Math.min(1.5, steerMag * 0.70 + curveMag * 0.28);
        // Corner speed ceiling drops meaningfully for lower-grip exotics, barely touches Miata/Lotus/M3!
        const scrubFrac = Math.min(0.24, gripDeficit * cornerIntensity * 0.85);
        cornerSpeedCap = effectiveMaxSpeed * (1 - scrubFrac);
        cornerScrubRate = gripDeficit * cornerIntensity * 14500;
      }
    }

    const offRoadSpeedCap = offRoad ? phys.maxSpeed * phys.offRoadLimit : effectiveMaxSpeed;
    const activeCeiling = Math.min(effectiveMaxSpeed, cornerSpeedCap, offRoadSpeedCap);

    if (isCrashPaused) {
      this.speed = 0;
    } else if (isGas || (isNitro && !isBrake)) {
      // Strictly clamp normal acceleration at activeCeiling so cars NEVER creep past advertised topKmh
      // and never overpower off-road or hard-cornering speed ceilings!
      if (this.speed < activeCeiling) {
        const torqueCurve = this._evalTorqueCurve(phys.powerband, speedRatio);
        this.speed = Math.min(activeCeiling, this.speed + phys.accel * torqueCurve * boostAccelMult * clampedDt);
      }
    } else if (isBrake) {
      this.speed -= phys.braking * clampedDt;
    } else {
      this.speed -= phys.decel * clampedDt;
    }

    // Apply off-road shoulder drag, cornering tire scrub, or post-boost glide-down when above activeCeiling
    if (!isCrashPaused) {
      if (offRoad && this.speed > offRoadSpeedCap) {
        this.speed = Math.max(offRoadSpeedCap, this.speed - phys.offRoadDecel * clampedDt);
      } else if (cornerScrubRate > 0 && this.speed > cornerSpeedCap) {
        this.speed = Math.max(cornerSpeedCap, this.speed - cornerScrubRate * clampedDt);
      } else if (this.speed > effectiveMaxSpeed) {
        // Smooth glide back down ONLY after an explicit boost ends
        this.speed = Math.max(effectiveMaxSpeed, this.speed - 2800 * clampedDt);
      }
    }
    this.speed = Math.max(0, this.speed);

    // Advance forward
    const dz = this.speed * clampedDt;
    this.position += dz;
    this.totalDistance += dz;

    // Score ticks up rapidly at high speed!
    const currentKmh = (this.speed / phys.maxSpeed) * phys.topKmh;
    if (currentKmh > this.topSpeedKmh) this.topSpeedKmh = currentKmh;
    this.score += (dz * 0.028) * (1 + speedRatio * 0.65);

    // Automatic 5-speed Gear & RPM calculation
    const speedNorm = this.speed / phys.maxSpeed;
    const gearThresholds = [0, 0.22, 0.42, 0.62, 0.82, 1.05];
    let g = 1;
    for (let i = 1; i <= 5; i++) {
      if (speedNorm >= gearThresholds[i - 1]) g = i;
    }
    if (g > this.prevGear && speedNorm > 0.18) {
      this.backfireTimer = 0.22;
      this.audio.playGearShift(Boolean(this.car.audio.turbo));
      this.callbacks.onGearShift?.(g);
    }
    this.prevGear = g;
    this.gear = g;

    const gMin = gearThresholds[g - 1];
    const gMax = gearThresholds[g];
    const gearLocal = Math.max(0, Math.min(1, (speedNorm - gMin) / (gMax - gMin)));
    this.rpm = 0.22 + gearLocal * 0.76;

    // Drift detection scaled by per-car driftGrip (tail-happy supercars squeal & smoke earlier than rail-like cars)
    const driftSlipFactor = 1.0 + (1.0 - (phys.driftGrip || 0.90)) * 3.2;
    const lateralStress = Math.abs(this.steerVisual) * speedRatio * driftSlipFactor * (0.20 + Math.abs(playerSeg.curve) * 0.16 + (isBrake ? 0.48 : 0));
    this.driftIntensity = Math.min(1, lateralStress);

    // Emit tire smoke / off-road sand / nitro exhaust flame particles
    if (isNitro && Math.random() < clampedDt * 35) {
      this._spawnWheelParticle(Math.random() > 0.45 ? '#ffaa24' : '#3bf0ff', 1);
    }
    if (offRoad && speedRatio > 0.18) {
      this._spawnWheelParticle(this.stageData.stage.theme.grassLight, 2);
    } else if (this.driftIntensity > 0.62 && speedRatio > 0.55) {
      this._spawnWheelParticle('rgba(235, 240, 255, 0.68)', 1);
    }

    // Smooth parallax scrolling
    this.skyOffset += playerSeg.curve * speedRatio * clampedDt * 24;
    const slope = (playerSeg.p2.world.y - playerSeg.p1.world.y) / SEGMENT_LENGTH;
    this.hillOffset += (slope - this.hillOffset) * Math.min(1, clampedDt * 5);

    // Smooth sky/ambient cross-fade across stage transitions & tunnel darkness transition
    if (this.themeBlend < 1) {
      this.themeBlend = Math.min(1, this.themeBlend + clampedDt / 1.4);
      if (this.themeBlend >= 1) this.prevTheme = null;
    }
    const targetTunnel = playerSeg.isTunnel ? 1.0 : playerSeg.isOverpass ? 0.38 : 0.0;
    this.tunnelDarkness += (targetTunnel - this.tunnelDarkness) * Math.min(1, clampedDt * 6.5);

    // Update timers
    if (this.backfireTimer > 0) this.backfireTimer = Math.max(0, this.backfireTimer - clampedDt);
    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - clampedDt);
    if (this.trackResetFlashTimer > 0) {
      this.trackResetFlashTimer = Math.max(0, this.trackResetFlashTimer - clampedDt);
    }
    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - clampedDt);
    if (this.impactFlashTimer > 0) this.impactFlashTimer = Math.max(0, this.impactFlashTimer - clampedDt);
    if (this.wobbleTimer > 0) {
      this.wobbleTimer = Math.max(0, this.wobbleTimer - clampedDt);
      if (this.wobbleAmp > 0.45 && speedRatio > 0.25 && Math.random() < clampedDt * 28) {
        this._spawnWheelParticle('rgba(235, 240, 255, 0.72)', 2);
      }
    }

    // Reset consecutive off-track obstacle hit counter once cleanly back on asphalt
    if (this.offTrackHitCount > 0) {
      const onCleanAsphalt =
        Math.abs(this.playerX) <= roadLimit - 0.04 &&
        !isCrashPaused &&
        speedRatio > 0.08;
      if (onCleanAsphalt) {
        this.onRoadCleanTimer += clampedDt;
        if (this.onRoadCleanTimer >= OFF_TRACK_CLEAN_ROAD_SEC) {
          this.offTrackHitCount = 0;
          this.onRoadCleanTimer = 0;
        }
      } else if (offRoad || (!isCrashPaused && Math.abs(this.playerX) > roadLimit - 0.04)) {
        this.onRoadCleanTimer = 0;
      }
    }

    // Update audio (realistic per-car engine + turbo spool + high-speed wind rush)
    this.audio.updateEngine(this.rpm, isGas, offRoad ? 0.15 : this.driftIntensity, false, speedRatio);

    // Update Traffic AI + Collisions + Near Misses + Road Boost Pickups
    this._updateTraffic(clampedDt, playerSegIdx, speedRatio);
    this._updateBoostPickups(this.position + this._getPlayerPlaneMetrics().playerZOffset);

    // Roadside solid obstacle collision check (only when genuinely off in the sand/props)
    if (Math.abs(this.playerX) > roadLimit + 0.20 && this.invulnTimer <= 0) {
      for (const sp of playerSeg.sprites) {
        if (sp.type.endsWith('_arch') || sp.type === 'fork_post') continue;
        if (Math.abs(this.playerX - sp.offset) < 0.24) {
          this.offTrackHitCount += 1;
          this.onRoadCleanTimer = 0;
          if (this.offTrackHitCount >= OFF_TRACK_RESET_HITS) {
            this._triggerOffTrackReset();
          } else {
            const kickTowardRoad = this.playerX >= 0 ? -1 : 1;
            this._triggerCrash({
              severity: 'heavy',
              speedKeepRatio: 0,
              lateralKick: kickTowardRoad * 0.42,
              label: 'CRASH!',
              debrisColor: this.stageData.stage.theme.grassLight,
            });
          }
          break;
        }
      }
    }

    // Fork prompt UI when approaching stage fork
    const st = this.stageData.stage;
    if (st.forkLeft && this.stageData.forkStartIndex > 0) {
      const inFork = playerSegIdx >= this.stageData.forkStartIndex - 14 && playerSegIdx < this.stageData.finishIndex;
      if (inFork) {
        this.forkChoice = this.playerX <= 0 ? 'left' : 'right';
        if (!this.forkPromptActive) {
          this.forkPromptActive = true;
          this.callbacks.onForkPrompt?.(true, STAGES[st.forkLeft].name, STAGES[st.forkRight].name, this.forkChoice);
        } else {
          this.callbacks.onForkPrompt?.(true, STAGES[st.forkLeft].name, STAGES[st.forkRight].name, this.forkChoice);
        }
      } else if (this.forkPromptActive) {
        this.forkPromptActive = false;
        this.callbacks.onForkPrompt?.(false);
      }
    }

    // Stage Checkpoint / Finish transition!
    if (this.position >= this.stageData.trackLength) {
      this._handleStageEnd();
    }

    this._updateParticles(clampedDt);
  }

  _evalTorqueCurve(powerband, speedRatio) {
    const r = Math.max(0, Math.min(1, speedRatio));
    switch (powerband) {
      case 'na_linear':
        // Featherweight NA (Miata, E30 M3): snappy off-the-line response, smooth taper near top speed
        return 1.28 - 0.60 * r;
      case 'turbo_surge':
        // Classic 80s single-turbo (911 Turbo 930, Lotus Esprit): brief low-end lag, fierce mid-RPM boost surge
        if (r < 0.28) return 0.80 + (r / 0.28) * 0.30;
        return 1.38 - 0.56 * ((r - 0.28) / 0.72);
      case 'twin_turbo':
        // Twin-turbo hypercars (Porsche 959, Ferrari F40): strong launch + relentless mid-to-top boost pull
        if (r < 0.22) return 1.08 + (r / 0.22) * 0.26;
        return 1.34 - 0.40 * ((r - 0.22) / 0.78);
      case 'v12_top':
        // 12-cylinder exotics (Countach, Classic Outrun Ferrari): muscular launch, huge upper-end legs
        if (r < 0.35) return 0.96 + (r / 0.35) * 0.30;
        return 1.26 - 0.28 * ((r - 0.35) / 0.65);
      default:
        return 1.20 - 0.48 * r;
    }
  }

  _updateAttract(dt) {
    const segs = this.stageData.segments;
    const idx = Math.min(segs.length - 1, Math.floor(this.position / SEGMENT_LENGTH));
    const seg = segs[idx] || segs[0];

    // Gentle autopilot weaving
    const targetX = Math.sin(this.elapsed * 0.55) * 0.42;
    this.playerX += (targetX - this.playerX) * dt * 2.5;
    this.steerVisual = Math.max(-0.5, Math.min(0.5, (targetX - this.playerX) * 2 + seg.curve * 0.08));

    this.position += this.speed * dt;
    if (this.position >= this.stageData.trackLength - SEGMENT_LENGTH * 18) {
      this.position = 0;
    }
    this.skyOffset += seg.curve * 0.5 * dt * 18;
    const slope = (seg.p2.world.y - seg.p1.world.y) / SEGMENT_LENGTH;
    this.hillOffset += (slope - this.hillOffset) * dt * 4;
  }

  _getPlayerPlaneMetrics(W = this.width, H = this.height) {
    const isPortrait = H > W;
    const carYFrac = isPortrait ? 0.80 : 0.88;
    const horizonFrac = isPortrait ? 0.44 : 0.48;
    const verticalRatio = Math.max(0.45, (carYFrac - horizonFrac) / 0.5);
    const cWAtCar = (verticalRatio / CAMERA_HEIGHT) * ROAD_WIDTH * W * 0.5;
    const heroW = 200 * this._getPlayerCarScale();
    const playerZOffset = (CAMERA_HEIGHT * CAMERA_DEPTH) / verticalRatio;
    return { cWAtCar, heroW, playerZOffset, carY: H * carYFrac };
  }

  _updateTraffic(dt, playerSegIdx, speedRatio, passive = false) {
    const metrics = this._getPlayerPlaneMetrics();
    const playerZ = this.position + metrics.playerZOffset;
    const trackLen = this.stageData.trackLength;

    let draftingNow = false;
    const isGasPressed = (this.input.gas || this.input.autoGas) && !this.input.brake;

    for (const car of this.traffic) {
      // Traffic forward motion (with brief momentum transfer if recently rear-ended)
      let moveSpeed = car.speed;
      if (car.hitBoostTimer > 0) {
        car.hitBoostTimer = Math.max(0, car.hitBoostTimer - dt);
        moveSpeed += 4200 * (car.hitBoostTimer / 0.45);
      }
      car.z += moveSpeed * dt;

      // Visible bumped traffic car swerve reaction & smooth recovery into its lane
      if (car.hitTimer > 0) {
        car.hitTimer = Math.max(0, car.hitTimer - dt);
      }
      if (Math.abs(car.hitSwerveVel) > 0.005 || Math.abs(car.offset - car.baseOffset) > 0.005) {
        car.offset += car.hitSwerveVel * dt;
        car.hitSwerveVel *= Math.max(0, 1 - dt * 5.2);
        car.offset += (car.baseOffset - car.offset) * Math.min(1, dt * 2.1);
        car.offset = Math.max(-0.92, Math.min(0.92, car.offset));
      }

      if (car.z > trackLen + SEGMENT_LENGTH * 20) {
        car.z = SEGMENT_LENGTH * 28;
        car.nearMissAwarded = false;
        car.hitTimer = 0;
        car.hitBoostTimer = 0;
        car.hitSwerveVel = 0;
        car.offset = car.baseOffset;
      }

      if (passive) continue;

      const dz = car.z - playerZ;
      const dx = Math.abs(car.offset - this.playerX);

      // Exact visual-aligned horizontal hit threshold based on normalized traffic scale
      const visualHitDx = (metrics.heroW * (1 + car.visualScale) * 0.43) / metrics.cWAtCar;
      const hitDx = Math.max(0.18, Math.min(0.56, visualHitDx));
      const directDx = hitDx * 0.70;

      // Slipstream / Draft zone behind a traffic car ahead
      if (
        isGasPressed &&
        speedRatio > 0.42 &&
        this.draftBoostTimer <= 0 &&
        this.draftCooldown <= 0 &&
        dz >= 150 && dz <= 980 &&
        dx < Math.max(0.24, hitDx * 1.15)
      ) {
        draftingNow = true;
      }

      if (dz > -95 && dz < 145 && dx < hitDx) {
        if (this.invulnTimer <= 0) {
          const closingSpeed = Math.max(0, this.speed - car.speed);
          const isDirectRearEnd = dx < directDx && closingSpeed > 1200;
          const severity = isDirectRearEnd ? 'heavy' : 'scrape';
          const awayFromCar = this.playerX <= car.offset ? -1 : 1;

          // Visible reaction on the bumped traffic car (swerves away + flashes brake/hazard lights + lurches cleanly ahead)
          car.hitTimer = isDirectRearEnd ? 1.35 : 0.85;
          car.hitSwerveVel = -awayFromCar * (isDirectRearEnd ? 1.55 : 0.95);
          car.hitBoostTimer = isDirectRearEnd ? 0.55 : 0.25;
          car.z += isDirectRearEnd ? 155 : 65;

          this.audio.playTrafficHorn(car.vehicleClass);
          this._triggerCrash({
            severity,
            speedKeepRatio: isDirectRearEnd ? 0 : 0.72,
            lateralKick: awayFromCar * (isDirectRearEnd ? 0.30 : 0.22),
            label: isDirectRearEnd ? 'CRASH!' : 'SCRAPE!',
          });
        }
      } else if (
        !car.nearMissAwarded &&
        dz < -75 && dz > -340 &&
        dx < (hitDx + 0.34) &&
        speedRatio > 0.50
      ) {
        car.nearMissAwarded = true;
        this.nearMisses += 1;
        this.score += 500;
        this.audio.playNearMiss();
        this.callbacks.onNearMiss?.();
        this.callbacks.onToast?.('CLOSE CALL! +500');
      }
    }

    if (!passive) {
      const wasDrafting = this.isDrafting;
      this.isDrafting = draftingNow;
      if (draftingNow) {
        this.draftCharge = Math.min(1, this.draftCharge + dt * 1.05);
        if (this.draftCharge >= 1) {
          this._triggerSlipstreamBoost();
        }
      } else {
        // Pulling out to overtake when draft is mostly charged immediately triggers boost!
        if (wasDrafting && this.draftCharge >= 0.72 && this.draftBoostTimer <= 0 && this.draftCooldown <= 0) {
          this._triggerSlipstreamBoost();
        } else {
          this.draftCharge = Math.max(0, this.draftCharge - dt * 0.85);
        }
      }
    }

    this._rebuildSegmentCars();
  }

  _triggerSlipstreamBoost() {
    this.draftCharge = 0;
    this.isDrafting = false;
    this.draftBoostTimer = 2.2;
    this.draftCooldown = 1.2;
    this.score += 300;
    this.backfireTimer = 0.24;
    this.audio.playDraftBoost();
    this.callbacks.onNearMiss?.();
    this.callbacks.onToast?.('SLIPSTREAM BOOST! +300');
  }

  _triggerCrash(opts) {
    const {
      severity = 'heavy',
      speedKeepRatio = 0,
      lateralKick = 0.26,
      label = 'CRASH!',
      debrisColor = null,
    } = opts;
    const isHeavy = severity === 'heavy';

    this.speed *= speedKeepRatio;
    if (this.speed <= 1) {
      this.speed = 0;
      this.gear = 1;
      this.prevGear = 1;
      this.rpm = 0.18;
      this.audio.updateEngine(0.18, false, 0, false, 0);
    }
    this.playerX += lateralKick;
    this.draftCharge = 0;
    this.draftBoostTimer = 0;
    this.isDrafting = false;
    if (isHeavy) this.boostActiveTimer = 0;
    this.crashPauseTimer = isHeavy ? 1.0 : 0;
    this.invulnTimer = isHeavy ? 2.0 : 0.78;
    this.shakeTimer = isHeavy ? 0.42 : 0.18;
    this.shakeAmp = isHeavy ? 15 : 6;
    this.impactFlashTimer = isHeavy ? 0.36 : 0.20;
    this.impactFlashMax = this.impactFlashTimer;
    this.impactFlashSeverity = severity;

    // Damped skid/spin-out sway animation on the player car (always visible, never blinks!)
    this.wobbleDuration = isHeavy ? 0.85 : 0.36;
    this.wobbleTimer = this.wobbleDuration;
    this.wobbleAmp = isHeavy ? 0.92 : 0.38;
    this.wobbleDir = lateralKick >= 0 ? 1 : -1;

    this.audio.playCrash(severity);
    this.callbacks.onCollision?.(severity);
    if (label) {
      this.callbacks.onToast?.(label);
    }

    const baseY = this.height * (this.height > this.width ? 0.79 : 0.86);
    const sparkCount = isHeavy ? 26 : 14;
    for (let i = 0; i < sparkCount; i++) {
      const isDebris = isHeavy && i % 4 === 0;
      this._emitParticle(
        this.width * 0.5 + (Math.random() - 0.5) * 95,
        baseY - 12 + (Math.random() - 0.5) * 32,
        (Math.random() - 0.5) * (isHeavy ? 460 : 320) + lateralKick * 280,
        -130 - Math.random() * (isHeavy ? 290 : 180),
        isDebris ? (4 + Math.random() * 4) : (2.5 + Math.random() * 3.5),
        isDebris
          ? (debrisColor || '#262936')
          : (i % 2 === 0 ? '#ffe047' : '#ff5529'),
        (isHeavy ? 0.52 : 0.34) + Math.random() * 0.24,
        isHeavy ? 0.76 : 0.58,
        620,
        isDebris,
        Math.random() * Math.PI * 2
      );
    }

    if (isHeavy) {
      this._spawnWheelParticle('rgba(235, 240, 255, 0.78)', 6);
    }
  }

  _triggerOffTrackReset() {
    this.offTrackHitCount = 0;
    this.onRoadCleanTimer = 0;

    // Reposition car to road center facing straight ahead
    this.playerX = 0;
    this.steerVisual = 0;
    this.wobbleTimer = 0;
    this.wobbleAmp = 0;

    // Reset velocity/drivetrain so player can immediately resume accelerating safely
    this.speed = 0;
    this.gear = 1;
    this.prevGear = 1;
    this.rpm = 0.18;
    this.crashPauseTimer = 0;
    this.draftCharge = 0;
    this.draftBoostTimer = 0;
    this.isDrafting = false;
    this.boostActiveTimer = 0;
    this.audio.updateEngine(0.18, false, 0, false, 0);

    // 3x blink flash & post-reset invulnerability
    this.trackResetFlashTimer = TRACK_RESET_FLASH_DURATION;
    this.invulnTimer = TRACK_RESET_INVULN_SEC;

    this.shakeTimer = 0.26;
    this.shakeAmp = 9;
    this.impactFlashTimer = 0.22;
    this.impactFlashMax = 0.22;
    this.impactFlashSeverity = 'scrape';

    this.audio.playTrackReset?.();
    this.callbacks.onCollision?.('scrape');
    this.callbacks.onToast?.('TRACK RESET!');
    this._spawnBoostBurstParticles('#3bf0ff');
  }

  _isResetFlashHidden() {
    if (this.trackResetFlashTimer <= 0) return false;
    const elapsed = TRACK_RESET_FLASH_DURATION - this.trackResetFlashTimer;
    if (elapsed < 0 || elapsed >= TRACK_RESET_FLASH_DURATION) return false;
    const cycleIndex = Math.floor(elapsed / TRACK_RESET_BLINK_CYCLE_SEC);
    if (cycleIndex >= TRACK_RESET_FLASH_COUNT) return false;
    const phaseInCycle = elapsed - cycleIndex * TRACK_RESET_BLINK_CYCLE_SEC;
    return phaseInCycle < TRACK_RESET_BLINK_OFF_SEC;
  }

  _handleStageEnd() {
    const stage = this.stageData.stage;
    if (this.forkPromptActive) {
      this.forkPromptActive = false;
      this.callbacks.onForkPrompt?.(false);
    }

    if (stage.forkLeft) {
      // Record completed stage lap split!
      const completedLap = this.stageLapTime;
      this.lapSplits.push({ stage: stage.name, time: completedLap });
      this.stageLapTime = 0;

      // Transition into chosen next stage!
      const nextId = this.playerX <= 0 ? stage.forkLeft : stage.forkRight;
      const nextStage = STAGES[nextId];
      this.stageIndex += 1;
      this.stageHistory.push(nextStage.name);
      this.routeIds.push(nextId);

      const bonus = stage.timeBonusByDifficulty?.[this.difficulty] || stage.timeBonus || 22;
      this.timeLeft = Math.min(99, this.timeLeft + bonus);
      this.lastLowTimeBeepSec = Math.min(11, Math.ceil(this.timeLeft) + 1);
      this.score += 2500;
      this.audio.playCheckpoint();
      this.callbacks.onCheckpoint?.(nextStage, bonus);

      const isFinal = this.stageIndex >= 3;
      this.prevTheme = stage.theme;
      this.themeBlend = 0;
      this.offTrackHitCount = 0;
      this.onRoadCleanTimer = 0;
      this.trackResetFlashTimer = 0;
      this._loadStage(nextId, isFinal);
      // Smoothly bring car back toward center of new highway
      this.playerX = Math.max(-0.65, Math.min(0.65, this.playerX * 0.4));

      this.callbacks.onStageChange?.(nextStage, this.stageIndex, [...this.routeIds]);
      this.callbacks.onBanner?.('EXTENDED PLAY!', `LAP ${formatLapTime(completedLap)}  •  +${bonus}s  •  ${nextStage.name}`, 2.4, 'checkpoint');
    } else {
      // FINAL GOAL REACHED — F1 GRAND PRIX VICTORY CELEBRATION!
      this.mode = 'finished';
      this.offTrackHitCount = 0;
      this.onRoadCleanTimer = 0;
      this.trackResetFlashTimer = 0;
      const completedLap = this.stageLapTime;
      this.lapSplits.push({ stage: stage.name, time: completedLap });
      const timeBonus = Math.floor(this.timeLeft * 250);
      this.score += 5000 + timeBonus;
      this.audio.playVictory();
      this.callbacks.onBanner?.('CONGRATULATIONS!!', `${stage.name} GOAL  •  LAP ${formatLapTime(completedLap)}`, 3.2, 'goal');
      for (let i = 0; i < 4; i++) this._spawnFirework();
      for (let i = 0; i < 28; i++) this._spawnConfetti();

      const totalTimeSec = this.lapSplits.reduce((a, b) => a + b.time, 0);
      this.callbacks.onRaceEnd?.({
        finished: true,
        score: Math.floor(this.score),
        timeBonus,
        nearMisses: this.nearMisses,
        topSpeedKmh: Math.round(this.topSpeedKmh),
        distanceKm: (this.totalDistance / 12000).toFixed(1),
        route: [...this.stageHistory],
        routeIds: [...this.routeIds],
        lapSplits: [...this.lapSplits],
        totalTimeSec,
        stageName: stage.name,
      });
    }
  }

  _clearParticles() {
    for (let i = 0; i < this.particles.length; i++) {
      this.particles[i].active = false;
    }
    this._particleCursor = 0;
  }

  _emitParticle(x, y, vx, vy, size, color, life, maxLife, gravity, isConfetti = false, spin = 0) {
    const pool = this.particles;
    const len = pool.length;
    let p = null;
    for (let attempt = 0; attempt < len; attempt++) {
      const idx = (this._particleCursor + attempt) % len;
      if (!pool[idx].active) {
        p = pool[idx];
        this._particleCursor = (idx + 1) % len;
        break;
      }
    }
    if (!p) {
      p = pool[this._particleCursor];
      this._particleCursor = (this._particleCursor + 1) % len;
    }
    p.active = true;
    p.x = x;
    p.y = y;
    p.vx = vx;
    p.vy = vy;
    p.size = size;
    p.color = color;
    p.life = life;
    p.maxLife = maxLife;
    p.gravity = gravity;
    p.isConfetti = isConfetti;
    p.spin = spin;
  }

  _spawnWheelParticle(color, count) {
    const baseY = this.height * (this.height > this.width ? 0.80 : 0.87);
    const carScale = this._getPlayerCarScale();
    for (let i = 0; i < count; i++) {
      const side = Math.random() > 0.5 ? 1 : -1;
      this._emitParticle(
        this.width * 0.5 + side * 66 * carScale + (Math.random() - 0.5) * 16,
        baseY - 6 + (Math.random() - 0.5) * 6,
        side * (24 + Math.random() * 48) - this.steerVisual * 65,
        -20 - Math.random() * 42,
        5 + Math.random() * 7,
        color,
        0.28 + Math.random() * 0.16,
        0.44,
        35,
        false,
        0
      );
    }
  }

  _spawnFirework() {
    const fx = this.width * (0.18 + Math.random() * 0.64);
    const fy = this.height * (0.12 + Math.random() * 0.28);
    const colors = ['#ffd447', '#ff3b9a', '#3bf0ff', '#4dffb8', '#ff8c37'];
    const c = colors[Math.floor(Math.random() * colors.length)];
    for (let i = 0; i < 24; i++) {
      const ang = (i / 24) * Math.PI * 2;
      const spd = 70 + Math.random() * 140;
      this._emitParticle(
        fx,
        fy,
        Math.cos(ang) * spd,
        Math.sin(ang) * spd,
        3 + Math.random() * 3,
        c,
        0.8 + Math.random() * 0.4,
        1.2,
        120,
        false,
        0
      );
    }
  }

  _spawnConfetti() {
    const colors = ['#ffd447', '#ff3b9a', '#3bf0ff', '#4dffb8', '#ffffff', '#ff6b35'];
    const fromSide = Math.random() > 0.5;
    const x = fromSide
      ? (Math.random() > 0.5 ? this.width * (0.04 + Math.random() * 0.22) : this.width * (0.74 + Math.random() * 0.22))
      : this.width * Math.random();
    this._emitParticle(
      x,
      fromSide ? this.height * (0.45 + Math.random() * 0.18) : -10,
      (Math.random() - 0.5) * 140,
      fromSide ? (-180 - Math.random() * 140) : (60 + Math.random() * 75),
      4 + Math.random() * 4,
      colors[Math.floor(Math.random() * colors.length)],
      1.4 + Math.random() * 0.8,
      2.2,
      165,
      true,
      Math.random() * Math.PI * 2
    );
  }

  _updateParticles(dt) {
    const pool = this.particles;
    for (let i = 0; i < pool.length; i++) {
      const p = pool[i];
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += p.gravity * dt;
    }
  }

  getHudSnapshot() {
    const phys = this.car.physics;
    const snap = this._hudSnap;
    snap.timeLeft = Math.ceil(this.timeLeft);
    snap.score = Math.floor(this.score);
    snap.lapTimeSec = this.stageLapTime;
    snap.kmh = Math.round((this.speed / phys.maxSpeed) * phys.topKmh);
    snap.gear = this.gear;
    snap.draftCharge = this.draftBoostTimer > 0 ? this.draftBoostTimer / 2.2 : this.draftCharge;
    snap.draftActive = this.draftBoostTimer > 0;
    snap.isDrafting = this.isDrafting;
    snap.boostCharges = this.boostCharges;
    snap.boostCollected = this.boostCollected;
    snap.boostMax = MAX_BOOSTS_PER_RUN;
    snap.boostActive = this.boostActiveTimer > 0;
    snap.boostRatio = this.boostActiveTimer > 0 ? this.boostActiveTimer / BOOST_DURATION_SEC : 0;
    snap.rpm = this.rpm;
    snap.progress = this.stageData
      ? Math.max(0, Math.min(1, this.position / this.stageData.trackLength))
      : 0;
    snap.stageName = this.stageData ? this.stageData.stage.name : '';
    snap.stageIndex = this.stageIndex;
    snap.routeIds = this.routeIds;
    return snap;
  }

  _getPlayerCarScale() {
    const base = Math.min(this.width / 820, this.height / 500);
    return Math.max(0.68, Math.min(1.22, base * 1.05));
  }

  /* ========================================================================
     RENDERING PIPELINE
     ======================================================================== */

  render() {
    const ctx = this.ctx;
    const W = this.width;
    const H = this.height;
    const segs = this.stageData.segments;
    const rawTheme = this.stageData.stage.theme;
    const theme = this._getBlendedTheme(rawTheme);

    ctx.save();

    // Subtle screen shake on impact
    if (this.shakeTimer > 0) {
      const mag = this.shakeAmp * (this.shakeTimer / 0.32);
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    // Horizon line moves slightly with hills and portrait vs landscape aspect
    const baseHorizonY = Math.floor(H * (H > W ? 0.44 : 0.48) - this.hillOffset * 38);

    // 1. Sky, Sun/Moon, Stars, Parallax Mountains / Ocean / Skyline
    this._renderBackdrop(ctx, W, H, baseHorizonY, theme);

    // 2. Pseudo-3D Road Segments Projection (front-to-back clip pass)
    const safePos = Math.max(0, this.position);
    const baseIndex = Math.max(0, Math.min(segs.length - 1, Math.floor(safePos / SEGMENT_LENGTH)));
    const basePercent = (safePos % SEGMENT_LENGTH) / SEGMENT_LENGTH;
    const playerSegIdx = Math.max(0, Math.min(segs.length - 1, Math.floor((safePos + CAMERA_HEIGHT * CAMERA_DEPTH) / SEGMENT_LENGTH)));
    const playerPercent = ((safePos + CAMERA_HEIGHT * CAMERA_DEPTH) % SEGMENT_LENGTH) / SEGMENT_LENGTH;
    const playerSeg = segs[playerSegIdx] || segs[0];
    const playerY = playerSeg.p1.world.y + (playerSeg.p2.world.y - playerSeg.p1.world.y) * playerPercent;

    // Fill ground below horizon with stage base grass/sand color
    ctx.fillStyle = theme.grassDark;
    ctx.fillRect(0, baseHorizonY, W, H - baseHorizonY);

    let maxy = H;
    let x = 0;
    let dx = -(segs[baseIndex].curve * basePercent);

    // Dynamic subtle FOV stretch at high speed (extra kick during Nitro Boost!)
    const speedRatio = this.speed / this.car.physics.maxSpeed;
    const camDepth = CAMERA_DEPTH * (1 - speedRatio * 0.08 - (this.boostActiveTimer > 0 ? 0.065 : 0));
    const camX = this.playerX * ROAD_WIDTH;
    const camY = playerY + CAMERA_HEIGHT;

    const spriteSegments = [];
    const visibleRoadSegs = this._visibleRoadSegs;
    visibleRoadSegs.length = 0;

    for (let n = 0; n < DRAW_DISTANCE; n++) {
      const idx = baseIndex + n;
      if (idx >= segs.length) break;
      const seg = segs[idx];

      seg.clip = maxy;

      this._project(seg.p1, camX - x, camY, this.position, camDepth, W, H, baseHorizonY);
      this._project(seg.p2, camX - x - dx, camY, this.position, camDepth, W, H, baseHorizonY);

      x += dx;
      dx += seg.curve;

      if (seg.p1.camera.z <= camDepth) {
        continue;
      }

      // Always retain segment for sprite/traffic rendering (clipped by seg.clip = maxy)
      // so tall palm trees rise smoothly over hills and NEVER flicker when a road slice is < 1px!
      spriteSegments.push(seg);

      if (
        seg.p2.screen.y >= seg.p1.screen.y ||
        seg.p2.screen.y >= maxy
      ) {
        continue;
      }

      this._drawRoadSegment(ctx, W, seg, theme);
      visibleRoadSegs.push(seg);
      maxy = seg.p2.screen.y;
    }

    // Compute player chassis pose once so headlights (Pass 2b/3b) & car sprite (Pass 6) move in exact lockstep!
    const planeMetrics = this._getPlayerPlaneMetrics(W, H);
    const carScale = this._getPlayerCarScale();
    const carY = planeMetrics.carY;
    const offRoad = Math.abs(this.playerX) > (playerSeg.forkWidth || 1) + 0.04;
    const carBounce = speedRatio > 0.05
      ? Math.sin(this.elapsed * (offRoad ? 48 : 26)) * (offRoad ? 3.5 : 1.1) * speedRatio
      : 0;
    let wobbleSteer = 0;
    let wobbleX = 0;
    if (this.wobbleTimer > 0) {
      const t = this.wobbleTimer / Math.max(0.01, this.wobbleDuration);
      const osc = Math.sin((1 - t) * Math.PI * 3.5) * t;
      wobbleSteer = this.wobbleDir * this.wobbleAmp * osc;
      wobbleX = wobbleSteer * 18 * carScale;
    }
    const effectiveSteer = Math.max(-1.25, Math.min(1.25, this.steerVisual + wobbleSteer));
    const carPose = this._carPose;
    carPose.x = W * 0.5 + wobbleX;
    carPose.y = carY;
    carPose.scale = carScale;
    carPose.bounce = carBounce;
    carPose.steer = effectiveSteer;
    carPose.hill = this.hillOffset;

    // 2b. Perspective-projected player headlight beams flat on the road surface (under traffic & tunnel walls!)
    const hidePlayerForResetFlash = this._isResetFlashHidden();
    const isNightStage = rawTheme.backdropKey === 'tokyo';
    const headlightStrength = Math.max(this.tunnelDarkness, isNightStage ? 0.50 : 0);
    if (!hidePlayerForResetFlash && headlightStrength > 0.04) {
      this._renderHeadlightBeams(ctx, visibleRoadSegs, planeMetrics, carPose, baseHorizonY, headlightStrength, 1.0);
    }

    // 3. Back-to-front Sprites & Traffic Cars (continuous distance fade-in, zero flicker!)
    const animToggle = Math.floor(this.elapsed * 5.5) % 2 === 0;

    for (let i = spriteSegments.length - 1; i >= 0; i--) {
      const seg = spriteSegments[i];
      const distSegs = (seg.p1.world.z - safePos) / SEGMENT_LENGTH;
      // Smooth continuous fade-in over outer 45 segments so objects glide in gently from horizon
      const horizonFade = Math.max(0, Math.min(1, (DRAW_DISTANCE - distSegs) / 45));
      if (horizonFade <= 0.02) continue;

      const sx = seg.p1.screen.x;
      const sy = seg.p1.screen.y;
      const sw = seg.p1.screen.w;

      // Roadside scenery & arches (with live cheering crowd & flag marshal!)
      for (const sp of seg.sprites) {
        let spriteKey = sp.type;
        if (spriteKey === 'grandstand') {
          spriteKey = (animToggle ^ (seg.index % 2 === 0)) ? 'grandstand_a' : 'grandstand_b';
        } else if (spriteKey === 'flag_marshal') {
          spriteKey = animToggle ? 'flag_marshal_a' : 'flag_marshal_b';
        } else if (spriteKey === 'start_crowd') {
          spriteKey = (animToggle ^ (seg.index % 2 === 0)) ? 'start_crowd_a' : 'start_crowd_b';
        }
        const spriteObj = this.sprites[spriteKey];
        if (!spriteObj) continue;

        if (sp.type.endsWith('_arch')) {
          const archW = sw * 2.55 * (seg.forkWidth || 1);
          const archH = archW * (spriteObj.h / spriteObj.w);
          this._drawClippedSprite(ctx, spriteObj.canvas, sx - archW * 0.5, sy - archH, archW, archH, seg.clip, horizonFade);
        } else {
          const destW = sw * (spriteObj.w / 220) * sp.scale;
          const destH = destW * (spriteObj.h / spriteObj.w);
          const destX = sx + sp.offset * sw - destW * 0.5;
          const destY = sy - destH;
          this._drawClippedSprite(ctx, spriteObj.canvas, destX, destY, destW, destH, seg.clip, horizonFade);
        }
      }

      // Traffic vehicles in this segment (normalized proportionally against hero car width!)
      for (const car of seg.cars) {
        const spriteObj = this.sprites[car.sprite];
        if (!spriteObj) continue;
        const pct = (car.z % SEGMENT_LENGTH) / SEGMENT_LENGTH;
        const cX = seg.p1.screen.x + (seg.p2.screen.x - seg.p1.screen.x) * pct;
        const cY = seg.p1.screen.y + (seg.p2.screen.y - seg.p1.screen.y) * pct;
        const cW = seg.p1.screen.w + (seg.p2.screen.w - seg.p1.screen.w) * pct;

        const destW = (cW / planeMetrics.cWAtCar) * planeMetrics.heroW * (car.visualScale || 1.0);
        const destH = destW * (spriteObj.h / spriteObj.w);
        const jitterX = car.hitTimer > 0 ? Math.sin(this.elapsed * 48) * destW * 0.03 * Math.min(1, car.hitTimer) : 0;
        const drawX = cX + car.offset * cW - destW * 0.5 + jitterX;
        const drawY = cY - destH;
        this._drawClippedSprite(ctx, spriteObj.canvas, drawX, drawY, destW, destH, seg.clip, horizonFade);

        // Bumped traffic vehicle flashing brake & hazard lights reaction (or glowing taillights in tunnels/night!)
        if ((car.hitTimer > 0 || seg.isTunnel || this.tunnelDarkness > 0.35 || isNightStage) && destW > 14 && drawY + destH * 0.65 < seg.clip) {
          const isHit = car.hitTimer > 0;
          const pulse = Math.floor(this.elapsed * 14) % 2 === 0;
          ctx.save();
          ctx.globalAlpha = horizonFade * (isHit ? Math.min(1, car.hitTimer) * (pulse ? 0.92 : 0.5) : 0.72);
          ctx.fillStyle = isHit ? (pulse ? '#ff2438' : '#ffaa24') : '#ff2438';
          const lightY = drawY + destH * 0.64;
          const lightR = Math.max(2.5, destW * (isHit ? 0.085 : 0.06));
          ctx.beginPath();
          ctx.arc(drawX + destW * 0.20, lightY, lightR, 0, Math.PI * 2);
          ctx.arc(drawX + destW * 0.80, lightY, lightR, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // Highway Tunnel Vaults & Overhead Bridges/Overpasses (drawn over this slice's road & distant cars!)
      if (this.boostCollected < MAX_BOOSTS_PER_RUN && this.boostPickups.length) {
        for (const pickup of this.boostPickups) {
          if (!pickup.collected && pickup.segIdx === seg.index) {
            this._drawBoostPickup(ctx, seg, pickup, planeMetrics, horizonFade);
          }
        }
      }

      if (seg.isTunnel) {
        this._drawTunnelSegment(ctx, W, seg, rawTheme, horizonFade);
      } else if (seg.isOverpass) {
        this._drawOverpassSegment(ctx, W, seg, rawTheme, horizonFade);
      }
    }

    // 3b. Tunnel ambient darkening + subtle road-projected headlight punch cutting through tunnel gloom
    if (this.tunnelDarkness > 0.04) {
      const td = this.tunnelDarkness;
      ctx.save();
      ctx.fillStyle = `rgba(6, 10, 26, ${(0.32 * td).toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      if (!hidePlayerForResetFlash) {
        this._renderHeadlightBeams(ctx, visibleRoadSegs, planeMetrics, carPose, baseHorizonY, td, 0.32);
      }
    }

    // 4. Particles (tire smoke, beach sand, sparks, fireworks)
    this._renderParticles(ctx);

    // 5. High-speed wind lines above ~225 km/h OR vibrant cyan/gold slipstream/nitro wind streaks!
    if (this.mode === 'racing' && (speedRatio > 0.78 || this.boostActiveTimer > 0 || this.draftBoostTimer > 0 || this.isDrafting)) {
      const boostIntensity = (this.boostActiveTimer > 0 || this.draftBoostTimer > 0)
        ? 1.0
        : this.isDrafting
          ? 0.45 + this.draftCharge * 0.45
          : (speedRatio - 0.78) / 0.22;
      this._renderSpeedLines(ctx, W, H, boostIntensity, this.boostActiveTimer > 0 || this.draftBoostTimer > 0 || this.isDrafting);
    }

    // 6. Player Supercar! (Shares exact chassis pose with headlights; blinks cleanly 3x on off-track reset)
    if (!hidePlayerForResetFlash) {
      drawPlayerCar(ctx, {
        car: this.car,
        colorIndex: this.colorIndex,
        x: carPose.x,
        y: carPose.y,
        scale: carPose.scale,
        steer: carPose.steer,
        hill: carPose.hill,
        braking: (this.mode === 'racing' && this.input.brake) || ((this.mode === 'finished' || this.mode === 'timeout') && this.speed > 400),
        speedRatio,
        bounce: carPose.bounce,
        backfire: Math.max(this.backfireTimer / 0.22, this.boostActiveTimer > 0 ? 0.72 + 0.28 * Math.sin(this.elapsed * 42) : 0),
        time: this.elapsed,
      });
    }

    // 6b. Screen-edge impact vignette flash (red on heavy crash, amber on scrape)
    if (this.impactFlashTimer > 0) {
      const alpha = (this.impactFlashTimer / Math.max(0.01, this.impactFlashMax)) *
        (this.impactFlashSeverity === 'heavy' ? 0.48 : 0.30);
      const rgb = this.impactFlashSeverity === 'heavy' ? '255, 36, 56' : '255, 178, 42';
      const edgeGrad = ctx.createRadialGradient(
        W * 0.5, H * 0.5, Math.min(W, H) * 0.26,
        W * 0.5, H * 0.5, Math.max(W, H) * 0.72
      );
      edgeGrad.addColorStop(0, `rgba(${rgb}, 0)`);
      edgeGrad.addColorStop(1, `rgba(${rgb}, ${alpha.toFixed(3)})`);
      ctx.fillStyle = edgeGrad;
      ctx.fillRect(0, 0, W, H);
    }

    // 7. Animated waving F1 Checkered Flags during victory roll-out!
    if (this.mode === 'finished') {
      this._renderVictoryFlags(ctx, W, H);
    }

    ctx.restore();
  }

  _renderVictoryFlags(ctx, W, H) {
    const drawCornerFlag = (cx, cy, dir) => {
      ctx.save();
      ctx.translate(cx, cy);
      const wave = Math.sin(this.elapsed * 7.5) * 0.22;
      ctx.rotate(dir * (0.32 + wave));

      // Pole
      ctx.strokeStyle = '#eef2fa';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 48);
      ctx.lineTo(0, -64);
      ctx.stroke();

      // Waving checkered banner
      const cols = 6;
      const rows = 4;
      const sq = 13;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const flutter = Math.sin(this.elapsed * 10 - c * 0.7) * (c * 1.1);
          const x = dir > 0 ? c * sq : -(c + 1) * sq;
          const y = -62 + r * sq + flutter;
          ctx.fillStyle = (r + c) % 2 === 0 ? '#12131a' : '#ffffff';
          ctx.fillRect(x, y, sq + 0.5, sq + 0.5);
        }
      }
      ctx.restore();
    };

    const margin = Math.min(82, W * 0.14);
    const flagY = Math.min(180, H * 0.28);
    drawCornerFlag(margin, flagY, 1);
    drawCornerFlag(W - margin, flagY, -1);
  }

  _project(p, camX, camY, camZ, camDepth, width, height, horizonY) {
    p.camera.x = (p.world.x || 0) - camX;
    p.camera.y = (p.world.y || 0) - camY;
    p.camera.z = (p.world.z || 0) - camZ;
    const z = Math.max(1, p.camera.z);
    p.screen.scale = camDepth / z;
    // Keep floating-point precision so distant segments never quantize to 0px height and flicker sprites
    p.screen.x = width * 0.5 + p.screen.scale * p.camera.x * width * 0.5;
    p.screen.y = horizonY - p.screen.scale * p.camera.y * height * 0.5;
    p.screen.w = p.screen.scale * ROAD_WIDTH * width * 0.5;
  }

  _drawRoadSegment(ctx, width, seg, theme) {
    const x1 = seg.p1.screen.x;
    const y1 = Math.min(seg.p1.screen.y, seg.clip);
    const w1 = seg.p1.screen.w * (seg.forkWidth || 1);
    const x2 = seg.p2.screen.x;
    const y2 = seg.p2.screen.y;
    const w2 = seg.p2.screen.w * (seg.forkWidth || 1);

    if (y1 <= y2) return;

    const r1 = w1 * 0.14;
    const r2 = w2 * 0.14;
    const l1 = Math.max(1, w1 * 0.028);
    const l2 = Math.max(1, w2 * 0.028);

    // Grass / Sand strip strictly bounded by [y2, y1] so it never bleeds over closer asphalt
    ctx.fillStyle = seg.isDark ? theme.grassDark : theme.grassLight;
    ctx.fillRect(0, y2, width, y1 - y2);

    // Optional Synthwave Neon Horizon Grid lines on roadside terrain
    if (theme.neonGrid && !seg.isDark) {
      ctx.fillStyle = 'rgba(255, 59, 154, 0.22)';
      ctx.fillRect(0, y2, width, Math.max(1, (y1 - y2) * 0.18));
    }

    // Rumble strips (left & right kerbs)
    ctx.fillStyle = seg.isDark ? theme.rumbleDark : theme.rumbleLight;
    this._poly(ctx, x1 - w1 - r1, y1, x1 - w1, y1, x2 - w2, y2, x2 - w2 - r2, y2);
    this._poly(ctx, x1 + w1 + r1, y1, x1 + w1, y1, x2 + w2, y2, x2 + w2 + r2, y2);

    // Main asphalt road surface (darkened under tunnels & highway overpasses!)
    if (seg.isFinish || seg.isCheckpoint) {
      ctx.fillStyle = seg.isFinish ? '#ffffff' : '#3bf0ff';
    } else if (seg.isTunnel) {
      ctx.fillStyle = seg.isDark ? '#252938' : '#2d3244';
    } else if (seg.isOverpass) {
      ctx.fillStyle = seg.isDark ? '#323645' : '#3c4052';
    } else {
      ctx.fillStyle = seg.isDark ? theme.roadDark : theme.roadLight;
    }
    this._poly(ctx, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2);

    // Checkered finish stripe
    if (seg.isFinish) {
      const squares = 10;
      for (let i = 0; i < squares; i += 2) {
        const tA = i / squares;
        const tB = (i + 1) / squares;
        ctx.fillStyle = '#111218';
        this._poly(
          ctx,
          x1 - w1 + 2 * w1 * tA, y1,
          x1 - w1 + 2 * w1 * tB, y1,
          x2 - w2 + 2 * w2 * tB, y2,
          x2 - w2 + 2 * w2 * tA, y2
        );
      }
    }

    // Fork split center painted median island
    if (seg.isForkZone) {
      const m1 = w1 * 0.14;
      const m2 = w2 * 0.14;
      ctx.fillStyle = seg.isDark ? '#ffd447' : '#ff3b9a';
      this._poly(ctx, x1 - m1, y1, x1 + m1, y1, x2 + m2, y2, x2 - m2, y2);
    } else if (!seg.isDark && !seg.isFinish && !seg.isCheckpoint) {
      // Dashed lane markings (3 lanes -> 2 dividers)
      ctx.fillStyle = theme.laneColor;
      for (let lane = 1; lane < LANES; lane++) {
        const frac = -1 + (2 * lane) / LANES;
        const lx1 = x1 + w1 * frac;
        const lx2 = x2 + w2 * frac;
        this._poly(ctx, lx1 - l1 * 0.5, y1, lx1 + l1 * 0.5, y1, lx2 + l2 * 0.5, y2, lx2 - l2 * 0.5, y2);
      }
    }
  }

  _getBlendedTheme(theme) {
    if (!this.prevTheme || this.themeBlend >= 0.995) return theme;
    const t = this.themeBlend;
    const prev = this.prevTheme;
    const out = this._blendedTheme;
    Object.assign(out, theme);
    out.skyTop = lerpHex(prev.skyTop, theme.skyTop, t);
    out.skyMid = lerpHex(prev.skyMid, theme.skyMid, t);
    out.skyHorizon = lerpHex(prev.skyHorizon, theme.skyHorizon, t);
    out.roadLight = lerpHex(prev.roadLight, theme.roadLight, t);
    out.roadDark = lerpHex(prev.roadDark, theme.roadDark, t);
    out.grassLight = lerpHex(prev.grassLight, theme.grassLight, t);
    out.grassDark = lerpHex(prev.grassDark, theme.grassDark, t);
    return out;
  }

  _renderHeadlightBeams(ctx, roadSegs, planeMetrics, carPose, baseHorizonY, strength, alphaScale = 1) {
    if (strength <= 0.04 || roadSegs.length < 2) return;

    const carScale = carPose.scale;
    const pitch = Math.max(-5, Math.min(5, carPose.hill * 7));
    // Anchor behind the upper car body / front-bumper plane in lockstep with chassis bounce & pitch
    const beamStartY = carPose.y + carPose.bounce - (44 - pitch * 0.5) * carScale;
    const beamMaxZLen = SEGMENT_LENGTH * 34;

    const spine = this._beamSpine;
    let count = 0;
    let startZ = -1;
    let prevSegIndex = -1;

    for (let i = 0; i < roadSegs.length; i++) {
      const seg = roadSegs[i];
      const y1 = Math.min(seg.p1.screen.y, seg.clip);
      const y2 = seg.p2.screen.y;
      if (y2 >= y1) continue;

      const fw = seg.forkWidth || 1;
      const w1 = seg.p1.screen.w;
      const w2 = seg.p2.screen.w;
      const z1 = seg.p1.camera.z;
      const z2 = seg.p2.camera.z;
      const boundScale = seg.isTunnel ? 1.02 : 1.45;

      // Skip segments completely below the front bumper plane
      if (y2 > beamStartY) continue;

      if (count === 0) {
        if (y1 >= beamStartY) {
          const frac = (y1 - beamStartY) / Math.max(0.001, y1 - y2);
          startZ = z1 + (z2 - z1) * frac;
          const pt0 = spine[count] || (spine[count] = { x: 0, y: 0, w: 0, t: 0, limit: 1.02 });
          pt0.x = seg.p1.screen.x + (seg.p2.screen.x - seg.p1.screen.x) * frac;
          pt0.y = beamStartY;
          pt0.w = w1 + (w2 - w1) * frac;
          pt0.t = 0;
          pt0.limit = fw * boundScale;
          count++;
        } else {
          startZ = z1;
          const pt0 = spine[count] || (spine[count] = { x: 0, y: 0, w: 0, t: 0, limit: 1.02 });
          pt0.x = seg.p1.screen.x;
          pt0.y = y1;
          pt0.w = w1;
          pt0.t = 0;
          pt0.limit = fw * boundScale;
          count++;
        }
        prevSegIndex = seg.index;
      } else {
        // Stop cleanly at the first hill crest (non-contiguous segment index means the road dropped behind a crest)
        if (seg.index > prevSegIndex + 1) break;
        prevSegIndex = seg.index;
      }

      const dz = z2 - startZ;
      if (dz >= beamMaxZLen) {
        const segDz = Math.max(0.001, z2 - z1);
        const frac = Math.max(0, Math.min(1, (startZ + beamMaxZLen - z1) / segDz));
        const farY = Math.max(baseHorizonY + 2, y1 + (y2 - y1) * frac);
        const ptEnd = spine[count] || (spine[count] = { x: 0, y: 0, w: 0, t: 1, limit: 1.02 });
        ptEnd.x = seg.p1.screen.x + (seg.p2.screen.x - seg.p1.screen.x) * frac;
        ptEnd.y = farY;
        ptEnd.w = w1 + (w2 - w1) * frac;
        ptEnd.t = 1;
        ptEnd.limit = fw * boundScale;
        count++;
        break;
      }

      const clampedY = Math.max(baseHorizonY + 2, y2);
      const pt = spine[count] || (spine[count] = { x: 0, y: 0, w: 0, t: 0, limit: 1.02 });
      pt.x = seg.p2.screen.x;
      pt.y = clampedY;
      pt.w = w2;
      pt.t = Math.max(0, Math.min(1, dz / beamMaxZLen));
      pt.limit = fw * boundScale;
      count++;

      if (clampedY <= baseHorizonY + 2) break;
    }

    if (count < 2) return;

    const nearPt = spine[0];
    const farPt = spine[count - 1];
    if (nearPt.y - farPt.y < 6) return;

    // Derive lamp spacing in road-width units from actual hero car width so proportions hold across all aspect ratios
    const lampOffsetRoad = Math.max(0.055, Math.min(0.22, (0.26 * planeMetrics.heroW) / Math.max(40, nearPt.w)));
    // Pin t=0 directly to the car's actual screen-space front nose (matching wobbleX + steering yaw shift)
    // and smoothly blend into the curved road spine ahead as distance grows!
    const roadBaseX = nearPt.x + this.playerX * nearPt.w;
    const actualNoseX = carPose.x + carPose.steer * 11 * carScale;
    const anchorDeltaX = actualNoseX - roadBaseX;
    const steerAim = carPose.steer * 0.24;
    const effStrength = strength * alphaScale;

    // Tier 1: Soft wide golden-amber ambient road spill
    const haloGrad = ctx.createLinearGradient(0, nearPt.y, 0, farPt.y);
    haloGrad.addColorStop(0, 'rgba(255, 232, 168, 0)');
    haloGrad.addColorStop(0.06, `rgba(255, 232, 168, ${(0.14 * effStrength).toFixed(3)})`);
    haloGrad.addColorStop(0.45, `rgba(255, 224, 152, ${(0.085 * effStrength).toFixed(3)})`);
    haloGrad.addColorStop(0.80, `rgba(255, 218, 140, ${(0.025 * effStrength).toFixed(3)})`);
    haloGrad.addColorStop(1, 'rgba(255, 214, 130, 0)');

    // Tier 2: Main twin warm halogen conical beams projected along the asphalt
    let mainLastIdx = 1;
    for (let i = 1; i < count; i++) {
      mainLastIdx = i;
      if (spine[i].t >= 0.92) break;
    }
    const mainFarY = spine[mainLastIdx].y;
    const mainGrad = ctx.createLinearGradient(0, nearPt.y, 0, Math.min(nearPt.y - 4, mainFarY));
    mainGrad.addColorStop(0, `rgba(255, 242, 195, ${(0.26 * effStrength).toFixed(3)})`);
    mainGrad.addColorStop(0.38, `rgba(255, 236, 176, ${(0.15 * effStrength).toFixed(3)})`);
    mainGrad.addColorStop(0.75, `rgba(255, 228, 158, ${(0.045 * effStrength).toFixed(3)})`);
    mainGrad.addColorStop(1, 'rgba(255, 224, 150, 0)');

    // Tier 3: Focused warm-white inner core emerging tightly from each headlight housing
    let coreLastIdx = 1;
    for (let i = 1; i < count; i++) {
      coreLastIdx = i;
      if (spine[i].t >= 0.64) break;
    }
    const coreFarY = spine[coreLastIdx].y;
    const coreGrad = ctx.createLinearGradient(0, nearPt.y, 0, Math.min(nearPt.y - 4, coreFarY));
    coreGrad.addColorStop(0, `rgba(255, 252, 232, ${(0.28 * effStrength).toFixed(3)})`);
    coreGrad.addColorStop(0.45, `rgba(255, 246, 208, ${(0.11 * effStrength).toFixed(3)})`);
    coreGrad.addColorStop(1, 'rgba(255, 240, 190, 0)');

    const drawBeamPoly = (side, spreadFactor, nearHalfW, farGrowW, lastIdx, maxT, grad) => {
      if (lastIdx < 1) return;
      ctx.fillStyle = grad;
      ctx.beginPath();

      for (let i = 0; i <= lastIdx; i++) {
        const p = spine[i];
        const lt = Math.min(1, p.t / maxT);
        const coneT = Math.pow(lt, 0.85);
        const anchorBlend = Math.pow(1 - p.t, 2.2);
        const centerRoad = this.playerX + side * (lampOffsetRoad + spreadFactor * coneT) + steerAim * lt;
        const halfW = nearHalfW + farGrowW * coneT;
        const minX = p.x - p.limit * p.w;
        const maxX = p.x + p.limit * p.w;
        const px = Math.max(minX, Math.min(maxX, p.x + (centerRoad - halfW) * p.w + anchorDeltaX * anchorBlend));
        if (i === 0) ctx.moveTo(px, p.y);
        else ctx.lineTo(px, p.y);
      }

      for (let i = lastIdx; i >= 0; i--) {
        const p = spine[i];
        const lt = Math.min(1, p.t / maxT);
        const coneT = Math.pow(lt, 0.85);
        const anchorBlend = Math.pow(1 - p.t, 2.2);
        const centerRoad = this.playerX + side * (lampOffsetRoad + spreadFactor * coneT) + steerAim * lt;
        const halfW = nearHalfW + farGrowW * coneT;
        const minX = p.x - p.limit * p.w;
        const maxX = p.x + p.limit * p.w;
        const px = Math.max(minX, Math.min(maxX, p.x + (centerRoad + halfW) * p.w + anchorDeltaX * anchorBlend));
        ctx.lineTo(px, p.y);
      }

      ctx.closePath();
      ctx.fill();
    };

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const side of [-1, 1]) {
      drawBeamPoly(side, 0.075, lampOffsetRoad * 0.24, 0.42, count - 1, 1.0, haloGrad);
      drawBeamPoly(side, 0.045, lampOffsetRoad * 0.14, 0.27, mainLastIdx, 0.92, mainGrad);
      drawBeamPoly(side, 0.018, lampOffsetRoad * 0.07, 0.12, coreLastIdx, 0.64, coreGrad);
    }
    ctx.restore();
  }

  _drawTunnelSegment(ctx, W, seg, theme, alpha) {
    const x1 = seg.p1.screen.x;
    const y1 = Math.min(seg.p1.screen.y, seg.clip);
    const w1 = seg.p1.screen.w * (seg.forkWidth || 1);
    if (w1 < 10 || y1 <= 0) return;

    const archH = w1 * 1.18;
    const innerL = x1 - w1 * 1.08;
    const innerR = x1 + w1 * 1.08;
    const wallT = Math.max(4, w1 * 0.19);
    const ceilTop = y1 - archH;

    ctx.save();
    ctx.globalAlpha = alpha;

    // Outer mountain/cliff tunnel portal facade on entrance slice
    if (seg.tunnelStart) {
      ctx.fillStyle = '#2d3240';
      ctx.fillRect(innerL - wallT * 2.2, ceilTop - wallT * 1.4, (innerR - innerL) + wallT * 4.4, wallT * 1.6);
      ctx.fillStyle = '#ffd447';
      ctx.fillRect(innerL - wallT * 0.4, ceilTop - wallT * 0.35, (innerR - innerL) + wallT * 0.8, Math.max(2, wallT * 0.25));
    }

    // Left & right tunnel interior tiled concrete walls
    ctx.fillStyle = seg.isDark ? '#1c2030' : '#262b3d';
    ctx.fillRect(innerL - wallT, ceilTop, wallT, y1 - ceilTop);
    ctx.fillRect(innerR, ceilTop, wallT, y1 - ceilTop);

    // Overhead vaulted concrete tunnel ceiling beam
    ctx.fillStyle = seg.isDark ? '#141724' : '#1b2030';
    ctx.fillRect(innerL - wallT, ceilTop - wallT * 0.55, (innerR - innerL) + wallT * 2, wallT * 0.85);

    // Subtle reflective safety stripe along lower tunnel walls
    if (!seg.isDark) {
      ctx.fillStyle = 'rgba(255, 200, 70, 0.55)';
      const stripeY = y1 - archH * 0.24;
      const stripeH = Math.max(1.5, w1 * 0.03);
      ctx.fillRect(innerL - wallT * 0.65, stripeY, wallT * 0.65, stripeH);
      ctx.fillRect(innerR, stripeY, wallT * 0.65, stripeH);
    }

    // Glowing overhead sodium-amber / cyan ceiling light strips every 6 segments!
    if (seg.index % 6 === 0) {
      const lampColor = theme.tunnelLight || '#ffca66';
      const lampW = Math.max(6, w1 * 0.42);
      const lampH = Math.max(2, w1 * 0.045);
      ctx.fillStyle = lampColor;
      ctx.fillRect(x1 - lampW * 0.5, ceilTop + wallT * 0.05, lampW, lampH);
    }
    ctx.restore();
  }

  _drawOverpassSegment(ctx, W, seg, theme, alpha) {
    // Draw clean highway overpass piers + elevated bridge deck every 8 segments (or entrance)
    if (!seg.overpassStart && seg.index % 8 !== 0) return;
    const x1 = seg.p1.screen.x;
    const y1 = Math.min(seg.p1.screen.y, seg.clip);
    const w1 = seg.p1.screen.w * (seg.forkWidth || 1);
    if (w1 < 12 || y1 <= 0) return;

    const deckH = w1 * 1.05;
    const pierW = Math.max(4, w1 * 0.14);
    const beamH = Math.max(5, w1 * 0.20);
    const deckY = y1 - deckH;
    const spanL = x1 - w1 * 1.24;
    const spanR = x1 + w1 * 1.24;

    ctx.save();
    ctx.globalAlpha = alpha;
    // Left & right reinforced concrete bridge piers
    ctx.fillStyle = '#474f63';
    ctx.fillRect(spanL - pierW * 0.5, deckY, pierW, deckH);
    ctx.fillRect(spanR - pierW * 0.5, deckY, pierW, deckH);
    ctx.fillStyle = '#2c3140';
    ctx.fillRect(spanL + pierW * 0.1, deckY, pierW * 0.4, deckH);
    ctx.fillRect(spanR - pierW * 0.5, deckY, pierW * 0.4, deckH);

    // Overhead concrete/steel highway overpass deck spanning the full width
    ctx.fillStyle = '#5a637a';
    ctx.fillRect(0, deckY - beamH, W, beamH);
    ctx.fillStyle = '#2d3345';
    ctx.fillRect(0, deckY - Math.max(2, beamH * 0.28), W, Math.max(2, beamH * 0.28));
    // Crisp white/amber safety guardrail stripe along top of overpass
    ctx.fillStyle = theme.rumbleLight || '#ffd447';
    ctx.fillRect(0, deckY - beamH, W, Math.max(1.5, beamH * 0.16));
    ctx.restore();
  }

  _poly(ctx, x1, y1, x2, y2, x3, y3, x4, y4) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x3, y3);
    ctx.lineTo(x4, y4);
    ctx.closePath();
    ctx.fill();
  }

  _drawClippedSprite(ctx, img, x, y, w, h, clipY, alpha = 1) {
    if (w < 2 || h < 2 || alpha <= 0.02) return;
    const clipH = Math.max(0, y + h - clipY);
    if (clipH >= h) return;
    const srcH = img.height * (1 - clipH / h);
    const destH = h - clipH;
    if (alpha < 0.99) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.drawImage(img, 0, 0, img.width, srcH, x, y, w, destH);
      ctx.restore();
    } else {
      ctx.drawImage(img, 0, 0, img.width, srcH, x, y, w, destH);
    }
  }

  _renderBackdrop(ctx, W, H, horizonY, theme) {
    // Cached sky vertical gradient (only rebuilt when horizonY or sky palette changes!)
    const skyKey = `${theme.skyTop}|${theme.skyMid}|${theme.skyHorizon}|${horizonY}`;
    if (this._skyGradKey !== skyKey || !this._skyGrad) {
      const sky = ctx.createLinearGradient(0, 0, 0, horizonY + 8);
      sky.addColorStop(0, theme.skyTop);
      sky.addColorStop(0.6, theme.skyMid);
      sky.addColorStop(1, theme.skyHorizon);
      this._skyGrad = sky;
      this._skyGradKey = skyKey;
    }
    ctx.fillStyle = this._skyGrad;
    ctx.fillRect(0, 0, W, horizonY + 8);

    // Night / Dusk twinkling stars
    if (theme.stars) {
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 42; i++) {
        const sx = ((i * 173.7 - this.skyOffset * 0.4) % W + W) % W;
        const sy = ((i * 59.3) % Math.max(60, horizonY * 0.65));
        const alpha = 0.4 + 0.55 * Math.sin(this.elapsed * 2.5 + i);
        ctx.globalAlpha = alpha;
        ctx.fillRect(sx, sy, (i % 3 === 0) ? 2.2 : 1.4, (i % 3 === 0) ? 2.2 : 1.4);
      }
      ctx.globalAlpha = 1;
    }

    // Sun or Moon with lush glow
    const sunX = ((W * 0.55 - this.skyOffset * 1.1) % (W * 1.4) + W * 1.4) % (W * 1.4) - W * 0.2;
    const sunY = horizonY * (theme.sunY / 0.48);
    const sunR = Math.min(W, H) * (theme.neonGrid ? 0.145 : 0.085);

    const glow = ctx.createRadialGradient(sunX, sunY, sunR * 0.2, sunX, sunY, sunR * 2.6);
    glow.addColorStop(0, theme.sunGlow);
    glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR * 2.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
    ctx.clip();
    const sunFill = ctx.createLinearGradient(sunX, sunY - sunR, sunX, sunY + sunR);
    sunFill.addColorStop(0, '#fff7cc');
    sunFill.addColorStop(0.55, theme.sunColor);
    sunFill.addColorStop(1, theme.neonGrid ? '#ff1e8a' : theme.skyHorizon);
    ctx.fillStyle = sunFill;
    ctx.fillRect(sunX - sunR, sunY - sunR, sunR * 2, sunR * 2);

    // Classic OutRun horizontal sun stripes on Synthwave stage
    if (theme.neonGrid) {
      ctx.fillStyle = theme.skyMid;
      for (let sy = sunY + sunR * 0.1; sy < sunY + sunR; sy += 9) {
        ctx.fillRect(sunX - sunR, sy, sunR * 2, 3);
      }
    }
    ctx.restore();

    // Subtle distant clouds only on non-star stages (main cumulus banks live in city panoramas!)
    if (!theme.stars) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
      for (let c = 0; c < 4; c++) {
        const cx = ((c * 320 - this.skyOffset * 0.8 + this.elapsed * 3) % (W + 280) + (W + 280)) % (W + 280) - 140;
        const cy = horizonY * (0.16 + (c % 2) * 0.14);
        ctx.beginPath();
        ctx.arc(cx, cy, 20, 0, Math.PI * 2);
        ctx.arc(cx + 22, cy - 5, 24, 0, Math.PI * 2);
        ctx.arc(cx + 46, cy, 18, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Seamless Pre-rendered City & Coastal Parallax Panoramas (with smooth cross-fade on stage change!)
    const backdrop = this.backdrops[theme.backdropKey] || this.backdrops.miami;
    const panoScale = Math.max(0.75, Math.min(1.35, horizonY / 230));
    if (this.prevTheme && this.themeBlend < 0.995 && this.prevTheme.backdropKey !== theme.backdropKey) {
      const prevBackdrop = this.backdrops[this.prevTheme.backdropKey] || this.backdrops.miami;
      ctx.save();
      ctx.globalAlpha = 1 - this.themeBlend;
      this._drawTiledPanorama(ctx, prevBackdrop.far, W, horizonY + 3, this.skyOffset * 1.4, panoScale);
      this._drawTiledPanorama(ctx, prevBackdrop.near, W, horizonY + 4, this.skyOffset * 2.8, panoScale);
      ctx.globalAlpha = this.themeBlend;
      this._drawTiledPanorama(ctx, backdrop.far, W, horizonY + 3, this.skyOffset * 1.4, panoScale);
      this._drawTiledPanorama(ctx, backdrop.near, W, horizonY + 4, this.skyOffset * 2.8, panoScale);
      ctx.restore();
    } else {
      this._drawTiledPanorama(ctx, backdrop.far, W, horizonY + 3, this.skyOffset * 1.4, panoScale);
      this._drawTiledPanorama(ctx, backdrop.near, W, horizonY + 4, this.skyOffset * 2.8, panoScale);
    }
  }

  _drawTiledPanorama(ctx, img, W, bottomY, scrollPx, scale) {
    const drawW = Math.round(img.width * scale);
    const drawH = Math.round(img.height * scale);
    const y = Math.round(bottomY - drawH);
    const offset = ((scrollPx % drawW) + drawW) % drawW;
    let x = -offset;
    while (x < W) {
      ctx.drawImage(img, x, y, drawW, drawH);
      x += drawW;
    }
  }

  _renderParticles(ctx) {
    const pool = this.particles;
    for (let i = 0; i < pool.length; i++) {
      const p = pool[i];
      if (!p.active) continue;
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      if (p.isConfetti) {
        ctx.translate(p.x, p.y);
        ctx.rotate((p.spin || 0) + this.elapsed * 6);
        ctx.fillRect(-p.size * 0.6, -p.size * 0.35, p.size * 1.2, p.size * 0.7);
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.4 + 0.6 * alpha), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  _renderSpeedLines(ctx, W, H, intensity, isSlipstream = false) {
    ctx.save();
    ctx.strokeStyle = isSlipstream
      ? `rgba(59, 240, 255, ${(0.22 * intensity).toFixed(3)})`
      : `rgba(255, 255, 255, ${(0.14 * intensity).toFixed(3)})`;
    ctx.lineWidth = isSlipstream ? 2.5 : 2;
    const count = isSlipstream ? 14 : 10;
    for (let i = 0; i < count; i++) {
      const ang = ((i * (Math.PI * 2 / count)) + this.elapsed * (isSlipstream ? 3.2 : 2)) % (Math.PI * 2);
      const r1 = Math.min(W, H) * (isSlipstream ? 0.30 : 0.38);
      const r2 = Math.max(W, H) * 0.74;
      ctx.beginPath();
      ctx.moveTo(W * 0.5 + Math.cos(ang) * r1, H * 0.5 + Math.sin(ang) * r1);
      ctx.lineTo(W * 0.5 + Math.cos(ang) * r2, H * 0.5 + Math.sin(ang) * r2);
      ctx.stroke();
    }
    ctx.restore();
  }
}
