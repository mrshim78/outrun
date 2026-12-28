/**
 * COAST RUN '86 — Pseudo-3D "Super Scaler" Arcade Racing Engine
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
    this.car = getCarById('ferrari');
    this.colorIndex = 0;

    // Route & stage state
    this.stageData = null;
    this.stageHistory = [];
    this.stageIndex = 0; // 0, 1, 2 (3 stages per run)

    // Player state
    this.position = 0;      // z along current stage
    this.playerX = 0;       // -1..1 across normal road width
    this.speed = 0;         // z units/sec
    this.steerVisual = 0;   // smoothed -1..1
    this.gear = 1;
    this.prevGear = 1;
    this.rpm = 0.2;
    this.backfireTimer = 0;
    this.invulnTimer = 0;
    this.shakeTimer = 0;
    this.shakeAmp = 0;
    this.driftIntensity = 0;

    // Race scoring & timer
    this.timeLeft = 65;
    this.score = 0;
    this.stageLapTime = 0;
    this.lapSplits = [];
    this.routeIds = ['beach'];
    this.totalDistance = 0;
    this.topSpeedKmh = 0;
    this.nearMisses = 0;
    this.countdownTimer = 0;
    this.lastCountdownNum = 4;

    // Fork prompt tracking
    this.forkPromptActive = false;
    this.forkChoice = 'left';

    // Traffic & visual effects
    this.traffic = [];
    this.particles = [];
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

    // Load Coconut Beach for live attract-mode background
    this._loadStage('beach', false);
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

  enterAttractMode() {
    this.mode = 'attract';
    this.audio.stopEngine();
    this.audio.stopMusic();
    this._loadStage('beach', false);
    this.position = 0;
    this.playerX = 0;
    this.speed = 6800;
    this.particles = [];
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
    this._loadStage('beach', false);

    this.position = 0;
    this.playerX = 0;
    this.speed = 0;
    this.steerVisual = 0;
    this.gear = 1;
    this.prevGear = 1;
    this.rpm = 0.25;
    this.backfireTimer = 0;
    this.invulnTimer = 0;
    this.shakeTimer = 0;
    this.driftIntensity = 0;

    this.timeLeft = 65;
    this.score = 0;
    this.totalDistance = 0;
    this.topSpeedKmh = 0;
    this.nearMisses = 0;
    this.particles = [];
    this.forkPromptActive = false;

    this.mode = 'countdown';
    this.countdownTimer = 2.6;
    this.lastCountdownNum = 4;

    this.audio.startEngine(car.audio);
    this.audio.startMusic();

    this.callbacks.onStageChange?.(this.stageData.stage, this.stageIndex, [...this.routeIds]);
    this.callbacks.onBanner?.('GET READY', `${car.year} ${car.brand} ${car.shortModel}`, 1.1, 'countdown');
  }

  setPaused(paused) {
    if (paused && (this.mode === 'racing' || this.mode === 'countdown')) {
      this._prePauseMode = this.mode;
      this.mode = 'paused';
      this.audio.updateEngine(0.1, false, 0, true);
      this.audio.setMusicDucked(true);
    } else if (!paused && this.mode === 'paused') {
      this.mode = this._prePauseMode || 'racing';
      this.audio.setMusicDucked(false);
    }
  }

  _loadStage(stageId, isFinal) {
    this.stageData = buildStageRoad(stageId, isFinal);
    this.position = 0;
    this.forkPromptActive = false;
    this._spawnTraffic(this.stageData.stage.trafficDensity);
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
        targetOffset: lane,
        speed: spec.speed * 11500,
        sprite: spec.sprite,
        width: spec.width,
        nearMissAwarded: false,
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
      this.countdownTimer -= clampedDt;
      const num = Math.ceil(this.countdownTimer);
      if (num !== this.lastCountdownNum && num >= 1 && num <= 3) {
        this.lastCountdownNum = num;
        this.audio.playCountdown(false);
        this.callbacks.onBanner?.(`${num}`, 'WATCH THE LIGHTS', 0.8, 'countdown');
      }
      // Allow engine revving during countdown!
      const revving = this.input.gas || this.input.autoGas;
      this.rpm += ((revving ? 0.72 : 0.22) - this.rpm) * clampedDt * 7;
      this.audio.updateEngine(this.rpm, revving, 0, false);

      if (this.countdownTimer <= 0) {
        this.mode = 'racing';
        this.audio.playCountdown(true);
        this.callbacks.onBanner?.('GO!!', this.stageData.stage.name, 1.0, 'go');
      }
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

    // Timer & live stage LAP stopwatch
    this.timeLeft -= clampedDt;
    this.stageLapTime += clampedDt;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this.mode = 'timeout';
      this.audio.updateEngine(0.1, false, 0, false);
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

    // Smooth, planted steering with progressive ramp (no twitchy snapping or excessive drift)
    const steerInput = Math.max(-1, Math.min(1, this.input.steer));
    const steerEase = steerInput === 0 ? 14 : 9.5;
    this.steerVisual += (steerInput - this.steerVisual) * Math.min(1, clampedDt * steerEase);

    const dx = clampedDt * phys.handling * (0.30 + 0.70 * speedRatio);
    this.playerX += this.steerVisual * dx;

    // Gentle, controllable centrifugal corner pull (capped so it never overpowers steering)
    const rawCentrifugal = clampedDt * phys.handling * speedRatio * speedRatio * playerSeg.curve * phys.centrifugal;
    const maxCentrifugal = clampedDt * phys.handling * 0.42;
    const centrifugalPush = Math.max(-maxCentrifugal, Math.min(maxCentrifugal, rawCentrifugal));
    this.playerX -= centrifugalPush;

    // Allow wider lateral travel during fork zone!
    const roadLimit = (playerSeg.forkWidth || 1);
    const maxLateral = roadLimit + 1.05;
    this.playerX = Math.max(-maxLateral, Math.min(maxLateral, this.playerX));

    // Gas / Brake / Coasting / Off-road deceleration
    const isGas = (this.input.gas || this.input.autoGas) && !this.input.brake;
    const isBrake = this.input.brake;

    if (isGas) {
      // Slightly faster acceleration at low speed, smooth pull near top speed
      const torqueCurve = 1.25 - 0.52 * speedRatio;
      this.speed += phys.accel * torqueCurve * clampedDt;
    } else if (isBrake) {
      this.speed -= phys.braking * clampedDt;
    } else {
      this.speed -= phys.decel * clampedDt;
    }

    // Off-road slowdown & dust particles
    const offRoad = Math.abs(this.playerX) > roadLimit + 0.04;
    if (offRoad && this.speed > phys.maxSpeed * phys.offRoadLimit) {
      this.speed -= phys.offRoadDecel * clampedDt;
    }
    this.speed = Math.max(0, Math.min(phys.maxSpeed, this.speed));

    // Advance forward
    const dz = this.speed * clampedDt;
    this.position += dz;
    this.totalDistance += dz;

    // Score ticks up rapidly at high speed!
    const currentKmh = (this.speed / phys.maxSpeed) * phys.topKmh;
    if (currentKmh > this.topSpeedKmh) this.topSpeedKmh = currentKmh;
    this.score += (dz * 0.028) * (1 + speedRatio * 0.65);

    // Gear & RPM calculation (5-speed gearbox)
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

    // Drift detection (subtle tire squeal only on genuinely sharp corners or hard braking turns)
    const lateralStress = Math.abs(this.steerVisual) * speedRatio * (0.22 + Math.abs(playerSeg.curve) * 0.16 + (isBrake ? 0.48 : 0));
    this.driftIntensity = Math.min(1, lateralStress);

    // Emit tire smoke / off-road sand particles
    if (offRoad && speedRatio > 0.18) {
      this._spawnWheelParticle(this.stageData.stage.theme.grassLight, 2);
    } else if (this.driftIntensity > 0.62 && speedRatio > 0.55) {
      this._spawnWheelParticle('rgba(235, 240, 255, 0.68)', 1);
    }

    // Smooth parallax scrolling
    this.skyOffset += playerSeg.curve * speedRatio * clampedDt * 24;
    const slope = (playerSeg.p2.world.y - playerSeg.p1.world.y) / SEGMENT_LENGTH;
    this.hillOffset += (slope - this.hillOffset) * Math.min(1, clampedDt * 5);

    // Update timers
    if (this.backfireTimer > 0) this.backfireTimer = Math.max(0, this.backfireTimer - clampedDt);
    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - clampedDt);
    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - clampedDt);

    // Update audio (realistic per-car engine + turbo spool + high-speed wind rush)
    this.audio.updateEngine(this.rpm, isGas, offRoad ? 0.15 : this.driftIntensity, false, speedRatio);

    // Update Traffic AI + Collisions + Near Misses
    this._updateTraffic(clampedDt, playerSegIdx, speedRatio);

    // Roadside solid obstacle soft bump check (only when genuinely off in the sand/props)
    if (Math.abs(this.playerX) > roadLimit + 0.22 && this.invulnTimer <= 0) {
      for (const sp of playerSeg.sprites) {
        if (sp.type.endsWith('_arch') || sp.type === 'fork_post') continue;
        if (Math.abs(this.playerX - sp.offset) < 0.22) {
          this._triggerCrash(0.68, sp.offset > this.playerX ? -0.28 : 0.28);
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
    this._updateTraffic(dt, idx, 0.5, true);
  }

  _updateTraffic(dt, playerSegIdx, speedRatio, passive = false) {
    // Match visual car position slightly ahead of camera
    const playerZ = this.position + 1080;
    const trackLen = this.stageData.trackLength;

    for (const car of this.traffic) {
      car.z += car.speed * dt;
      if (car.z > trackLen + SEGMENT_LENGTH * 20) {
        car.z = SEGMENT_LENGTH * 28;
        car.nearMissAwarded = false;
      }

      if (passive) continue;

      const dz = car.z - playerZ;
      const dx = Math.abs(car.offset - this.playerX);

      // Fair, crisp collision box so clean lane passes never phantom-hit
      if (dz > -70 && dz < 135 && dx < (car.width * 0.36 + 0.14)) {
        if (this.invulnTimer <= 0) {
          const pushDir = this.playerX < car.offset ? -0.24 : 0.24;
          this._triggerCrash(0.72, pushDir);
          // Push traffic car cleanly past so you never chain-bump the same car
          car.z += 520;
        }
      } else if (
        !car.nearMissAwarded &&
        dz < -60 && dz > -340 &&
        dx < (car.width * 0.5 + 0.44) &&
        speedRatio > 0.50
      ) {
        // Close call bonus!
        car.nearMissAwarded = true;
        this.nearMisses += 1;
        this.score += 500;
        this.audio.playNearMiss();
        this.callbacks.onNearMiss?.();
        this.callbacks.onToast?.('CLOSE CALL! +500');
      }
    }

    this._rebuildSegmentCars();
  }

  _triggerCrash(speedKeepRatio, lateralKick) {
    this.speed *= speedKeepRatio;
    this.playerX += lateralKick;
    this.invulnTimer = 1.4;
    this.shakeTimer = 0.24;
    this.shakeAmp = 7;
    this.audio.playCrash();
    this.callbacks.onCollision?.();

    for (let i = 0; i < 16; i++) {
      this.particles.push({
        x: this.width * 0.5 + (Math.random() - 0.5) * 90,
        y: this.height * 0.80 + (Math.random() - 0.5) * 30,
        vx: (Math.random() - 0.5) * 380,
        vy: -120 - Math.random() * 240,
        size: 3 + Math.random() * 4,
        color: i % 2 === 0 ? '#ffd447' : '#ff4d2e',
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.7,
        gravity: 560,
      });
    }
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

      const bonus = stage.timeBonus || 28;
      this.timeLeft = Math.min(99, this.timeLeft + bonus);
      this.score += 2500;
      this.audio.playCheckpoint();
      this.callbacks.onCheckpoint?.(nextStage, bonus);

      const isFinal = this.stageIndex >= 2;
      this._loadStage(nextId, isFinal);
      // Smoothly bring car back toward center of new highway
      this.playerX = Math.max(-0.65, Math.min(0.65, this.playerX * 0.4));

      this.callbacks.onStageChange?.(nextStage, this.stageIndex, [...this.routeIds]);
      this.callbacks.onBanner?.('EXTENDED PLAY!', `LAP ${formatLapTime(completedLap)}  •  +${bonus}s  •  ${nextStage.name}`, 2.4, 'checkpoint');
    } else {
      // FINAL GOAL REACHED — F1 GRAND PRIX VICTORY CELEBRATION!
      this.mode = 'finished';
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

  _spawnWheelParticle(color, count) {
    const baseY = this.height * (this.height > this.width ? 0.80 : 0.87);
    const carScale = this._getPlayerCarScale();
    for (let i = 0; i < count; i++) {
      const side = Math.random() > 0.5 ? 1 : -1;
      this.particles.push({
        x: this.width * 0.5 + side * 66 * carScale + (Math.random() - 0.5) * 16,
        y: baseY - 6 + (Math.random() - 0.5) * 6,
        vx: side * (24 + Math.random() * 48) - this.steerVisual * 65,
        vy: -20 - Math.random() * 42,
        size: 5 + Math.random() * 7,
        color,
        life: 0.28 + Math.random() * 0.16,
        maxLife: 0.44,
        gravity: 35,
      });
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
      this.particles.push({
        x: fx,
        y: fy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 3 + Math.random() * 3,
        color: c,
        life: 0.8 + Math.random() * 0.4,
        maxLife: 1.2,
        gravity: 120,
      });
    }
  }

  _spawnConfetti() {
    const colors = ['#ffd447', '#ff3b9a', '#3bf0ff', '#4dffb8', '#ffffff', '#ff6b35'];
    const fromSide = Math.random() > 0.5;
    const x = fromSide
      ? (Math.random() > 0.5 ? this.width * (0.04 + Math.random() * 0.22) : this.width * (0.74 + Math.random() * 0.22))
      : this.width * Math.random();
    this.particles.push({
      x,
      y: fromSide ? this.height * (0.45 + Math.random() * 0.18) : -10,
      vx: (Math.random() - 0.5) * 140,
      vy: fromSide ? (-180 - Math.random() * 140) : (60 + Math.random() * 75),
      size: 4 + Math.random() * 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      life: 1.4 + Math.random() * 0.8,
      maxLife: 2.2,
      gravity: 165,
      isConfetti: true,
      spin: Math.random() * Math.PI * 2,
    });
  }

  _updateParticles(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += p.gravity * dt;
    }
  }

  getHudSnapshot() {
    const phys = this.car.physics;
    const kmh = Math.round((this.speed / phys.maxSpeed) * phys.topKmh);
    const progress = this.stageData
      ? Math.max(0, Math.min(1, this.position / this.stageData.trackLength))
      : 0;
    return {
      timeLeft: Math.ceil(this.timeLeft),
      score: Math.floor(this.score),
      lapTimeSec: this.stageLapTime,
      kmh,
      gear: this.gear,
      rpm: this.rpm,
      progress,
      stageName: this.stageData ? this.stageData.stage.name : '',
      stageIndex: this.stageIndex,
      routeIds: [...this.routeIds],
    };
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
    const theme = this.stageData.stage.theme;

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

    // Dynamic subtle FOV stretch at high speed
    const speedRatio = this.speed / this.car.physics.maxSpeed;
    const camDepth = CAMERA_DEPTH * (1 - speedRatio * 0.08);
    const camX = this.playerX * ROAD_WIDTH;
    const camY = playerY + CAMERA_HEIGHT;

    const spriteSegments = [];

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
      maxy = seg.p2.screen.y;
    }

    // 3. Back-to-front Sprites & Traffic Cars (continuous distance fade-in, zero flicker!)
    for (let i = spriteSegments.length - 1; i >= 0; i--) {
      const seg = spriteSegments[i];
      const distSegs = (seg.p1.world.z - safePos) / SEGMENT_LENGTH;
      // Smooth continuous fade-in over outer 45 segments so objects glide in gently from horizon
      const horizonFade = Math.max(0, Math.min(1, (DRAW_DISTANCE - distSegs) / 45));
      if (horizonFade <= 0.02) continue;

      const sx = seg.p1.screen.x;
      const sy = seg.p1.screen.y;
      const sw = seg.p1.screen.w;

      // Roadside scenery & arches (with live cheering crowd, flag marshal & 3-light start signal!)
      const animToggle = Math.floor(this.elapsed * 5.5) % 2 === 0;
      const signalPhase = this.mode === 'countdown'
        ? (this.countdownTimer > 1.7 ? 0 : this.countdownTimer > 0.85 ? 1 : 2)
        : 3;
      for (const sp of seg.sprites) {
        let spriteKey = sp.type;
        if (spriteKey === 'grandstand') {
          spriteKey = (animToggle ^ (seg.index % 2 === 0)) ? 'grandstand_a' : 'grandstand_b';
        } else if (spriteKey === 'flag_marshal') {
          spriteKey = animToggle ? 'flag_marshal_a' : 'flag_marshal_b';
        } else if (spriteKey === 'start_crowd') {
          spriteKey = (animToggle ^ (seg.index % 2 === 0)) ? 'start_crowd_a' : 'start_crowd_b';
        } else if (spriteKey === 'start_signal') {
          spriteKey = `start_signal_${signalPhase}`;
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

      // Traffic vehicles in this segment
      for (const car of seg.cars) {
        const spriteObj = this.sprites[car.sprite];
        if (!spriteObj) continue;
        const pct = (car.z % SEGMENT_LENGTH) / SEGMENT_LENGTH;
        const cX = seg.p1.screen.x + (seg.p2.screen.x - seg.p1.screen.x) * pct;
        const cY = seg.p1.screen.y + (seg.p2.screen.y - seg.p1.screen.y) * pct;
        const cW = seg.p1.screen.w + (seg.p2.screen.w - seg.p1.screen.w) * pct;

        const destW = cW * (spriteObj.w / 285);
        const destH = destW * (spriteObj.h / spriteObj.w);
        const drawX = cX + car.offset * cW - destW * 0.5;
        const drawY = cY - destH;
        this._drawClippedSprite(ctx, spriteObj.canvas, drawX, drawY, destW, destH, seg.clip, horizonFade);
      }
    }

    // 4. Particles (tire smoke, beach sand, sparks, fireworks)
    this._renderParticles(ctx);

    // 5. High-speed wind lines above ~225 km/h
    if (this.mode === 'racing' && speedRatio > 0.78) {
      this._renderSpeedLines(ctx, W, H, (speedRatio - 0.78) / 0.22);
    }

    // 6. Player Supercar! (Always solid & visible — never blinks/vanishes on bump)
    {
      const carScale = this._getPlayerCarScale();
      const carY = H * (H > W ? 0.80 : 0.88);
      const offRoad = Math.abs(this.playerX) > (playerSeg.forkWidth || 1) + 0.04;
      const bounce = speedRatio > 0.05
        ? Math.sin(this.elapsed * (offRoad ? 48 : 26)) * (offRoad ? 3.5 : 1.1) * speedRatio
        : 0;

      drawPlayerCar(ctx, {
        car: this.car,
        colorIndex: this.colorIndex,
        x: W * 0.5,
        y: carY,
        scale: carScale,
        steer: this.steerVisual,
        hill: this.hillOffset,
        braking: (this.mode === 'racing' && this.input.brake) || ((this.mode === 'finished' || this.mode === 'timeout') && this.speed > 400),
        speedRatio,
        bounce,
        backfire: this.backfireTimer / 0.22,
        time: this.elapsed,
      });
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

    // Main asphalt road surface
    if (seg.isFinish || seg.isCheckpoint) {
      ctx.fillStyle = seg.isFinish ? '#ffffff' : '#3bf0ff';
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
    // Sky vertical gradient
    const sky = ctx.createLinearGradient(0, 0, 0, horizonY + 8);
    sky.addColorStop(0, theme.skyTop);
    sky.addColorStop(0.6, theme.skyMid);
    sky.addColorStop(1, theme.skyHorizon);
    ctx.fillStyle = sky;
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

    // Seamless Pre-rendered City & Coastal Parallax Panoramas (zero jitter!)
    const backdrop = this.backdrops[theme.backdropKey] || this.backdrops.miami;
    const panoScale = Math.max(0.75, Math.min(1.35, horizonY / 230));
    this._drawTiledPanorama(ctx, backdrop.far, W, horizonY + 3, this.skyOffset * 1.4, panoScale);
    this._drawTiledPanorama(ctx, backdrop.near, W, horizonY + 4, this.skyOffset * 2.8, panoScale);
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
    for (const p of this.particles) {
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

  _renderSpeedLines(ctx, W, H, intensity) {
    ctx.save();
    ctx.strokeStyle = `rgba(255, 255, 255, ${0.14 * intensity})`;
    ctx.lineWidth = 2;
    for (let i = 0; i < 10; i++) {
      const ang = ((i * 0.628) + this.elapsed * 2) % (Math.PI * 2);
      const r1 = Math.min(W, H) * 0.38;
      const r2 = Math.max(W, H) * 0.72;
      ctx.beginPath();
      ctx.moveTo(W * 0.5 + Math.cos(ang) * r1, H * 0.5 + Math.sin(ang) * r1);
      ctx.lineTo(W * 0.5 + Math.cos(ang) * r2, H * 0.5 + Math.sin(ang) * r2);
      ctx.stroke();
    }
    ctx.restore();
  }
}
