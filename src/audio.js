/**
 * MIATA RUN — Engine Audio (#16), Engine Toggle (#15) & GTA V-Style Radio (#17)
 *
 * Radio (#17):
 * - 5 genre-distinct FM stations (+ OFF) playing real CC0-1.0 mastered MP3 tracks
 *   from ./audio/radio/ synced to a continuous live broadcast clock.
 * - Analog FM tuning static crackle when switching stations + smooth cross-fade
 *   & persistent volume control.
 *
 * Engine Audio (#16) & Toggle (#15):
 * - Dual-RPM crossfaded multi-cylinder combustion impulse AudioBuffer loops
 *   (organic cylinder-by-cylinder firing with subtle per-cylinder strength & timing
 *   variance — zero buzzy continuous oscillators!).
 * - Distinct acoustic profiles for all 8 icons: Flat-12, 60° V12, Flat-Plane
 *   Twin-Turbo V8, Twin-Turbo Flat-6, Single-Turbo Flat-6, S14 Inline-4,
 *   Turbo Inline-4, and 1.6L DOHC Inline-4 (Miata NA).
 * - Warm soft-clip saturation, exhaust pipe resonance, throttle-driven lowpass,
 *   live turbo spool & wastegate flutter, exhaust shift/overrun pops, and a clean
 *   Engine Audio ON/OFF toggle that silences engine sounds while keeping radio/SFX.
 */

import { RADIO_STATIONS, getLiveBroadcastState } from './radioTracks.js';

export { RADIO_STATIONS };

// Per-engine physical firing-impulse & acoustic tuning across all 8 icons
const ENGINE_PROFILES = {
  // 1986 Ferrari Testarossa — 4.9L 180° Flat-12 (silky high-revving Italian wail)
  flat12: {
    cylinders: 12,
    loopRpm: 2400,
    idleRpm: 1050,
    redlineRpm: 7200,
    strength: [1.0, 0.94, 0.98, 0.92, 0.99, 0.93, 1.0, 0.95, 0.97, 0.92, 0.98, 0.94],
    jitter: 0.018,
    lowThumpHz: 88,
    lowBarkHz: 265,
    lowRaspHz: 560,
    highBarkHz: 390,
    highScreamHz: 780,
    pipeHz: 185,
    pipeGain: 4.5,
    lpMin: 720,
    lpMax: 2950,
    drive: 1.7,
    gain: 0.34,
    turbo: false,
  },
  // 1988 Lamborghini Countach 5000 QV — 5.2L 60° V12 (deep thunderous baritone howl)
  v12: {
    cylinders: 12,
    loopRpm: 2100,
    idleRpm: 920,
    redlineRpm: 7400,
    strength: [1.0, 0.86, 0.95, 0.82, 0.98, 0.85, 1.0, 0.88, 0.94, 0.84, 0.97, 0.86],
    jitter: 0.028,
    lowThumpHz: 68,
    lowBarkHz: 205,
    lowRaspHz: 460,
    highBarkHz: 325,
    highScreamHz: 650,
    pipeHz: 145,
    pipeGain: 5.8,
    lpMin: 600,
    lpMax: 2550,
    drive: 2.25,
    gain: 0.37,
    turbo: false,
  },
  // 1987 Ferrari F40 — 2.9L Twin-Turbo Flat-Plane V8 (ferocious exotic bark + twin turbos)
  v8twin: {
    cylinders: 8,
    loopRpm: 2000,
    idleRpm: 980,
    redlineRpm: 7600,
    strength: [1.0, 0.78, 0.96, 0.74, 0.99, 0.77, 0.93, 0.75],
    jitter: 0.032,
    lowThumpHz: 74,
    lowBarkHz: 235,
    lowRaspHz: 520,
    highBarkHz: 365,
    highScreamHz: 730,
    pipeHz: 165,
    pipeGain: 5.2,
    lpMin: 700,
    lpMax: 2850,
    drive: 2.45,
    gain: 0.36,
    turbo: true,
    turboFreqMin: 1650,
    turboFreqMax: 4450,
    turboVol: 0.052,
  },
  // 1987 Porsche 959 — 2.85L Twin-Turbo Flat-6 (cultured boxer howl + twin turbos)
  flat6turbo: {
    cylinders: 6,
    loopRpm: 1850,
    idleRpm: 880,
    redlineRpm: 7500,
    strength: [1.0, 0.82, 0.95, 0.78, 0.92, 0.84],
    jitter: 0.036,
    lowThumpHz: 76,
    lowBarkHz: 220,
    lowRaspHz: 495,
    highBarkHz: 345,
    highScreamHz: 690,
    pipeHz: 158,
    pipeGain: 4.8,
    lpMin: 640,
    lpMax: 2500,
    drive: 1.95,
    gain: 0.35,
    turbo: true,
    turboFreqMin: 1500,
    turboFreqMax: 3750,
    turboVol: 0.044,
  },
  // 1986 Porsche 911 Turbo 930 — 3.3L Air-Cooled Single-Turbo Flat-6 (raw thumpy boxer + big boost)
  flat6single: {
    cylinders: 6,
    loopRpm: 1700,
    idleRpm: 820,
    redlineRpm: 6800,
    strength: [1.0, 0.72, 0.94, 0.69, 0.91, 0.76],
    jitter: 0.048,
    lowThumpHz: 66,
    lowBarkHz: 195,
    lowRaspHz: 445,
    highBarkHz: 305,
    highScreamHz: 605,
    pipeHz: 138,
    pipeGain: 5.5,
    lpMin: 560,
    lpMax: 2300,
    drive: 2.35,
    gain: 0.37,
    turbo: true,
    turboFreqMin: 1200,
    turboFreqMax: 3100,
    turboVol: 0.056,
  },
  // 1986 BMW M3 E30 — 2.3L S14 Inline-4 (raspy high-revving DTM intake bark)
  s14i4: {
    cylinders: 4,
    loopRpm: 1650,
    idleRpm: 920,
    redlineRpm: 7400,
    strength: [1.0, 0.80, 0.94, 0.76],
    jitter: 0.042,
    lowThumpHz: 86,
    lowBarkHz: 255,
    lowRaspHz: 565,
    highBarkHz: 380,
    highScreamHz: 750,
    pipeHz: 195,
    pipeGain: 4.6,
    lpMin: 720,
    lpMax: 2750,
    drive: 2.15,
    gain: 0.34,
    turbo: false,
  },
  // 1988 Lotus Esprit Turbo — 2.2L Turbo Inline-4 (agile British turbo-4 + spool)
  inline4turbo: {
    cylinders: 4,
    loopRpm: 1650,
    idleRpm: 900,
    redlineRpm: 7000,
    strength: [1.0, 0.84, 0.93, 0.81],
    jitter: 0.036,
    lowThumpHz: 82,
    lowBarkHz: 240,
    lowRaspHz: 520,
    highBarkHz: 350,
    highScreamHz: 685,
    pipeHz: 180,
    pipeGain: 4.4,
    lpMin: 680,
    lpMax: 2550,
    drive: 1.9,
    gain: 0.33,
    turbo: true,
    turboFreqMin: 1550,
    turboFreqMax: 3900,
    turboVol: 0.048,
  },
  // 1990 Mazda MX-5 Miata (NA) — 1.6L DOHC Inline-4 (eager, warm twin-cam roadster zip)
  miatai4: {
    cylinders: 4,
    loopRpm: 1700,
    idleRpm: 900,
    redlineRpm: 7200,
    strength: [1.0, 0.86, 0.95, 0.83],
    jitter: 0.034,
    lowThumpHz: 92,
    lowBarkHz: 250,
    lowRaspHz: 515,
    highBarkHz: 360,
    highScreamHz: 700,
    pipeHz: 192,
    pipeGain: 4.0,
    lpMin: 690,
    lpMax: 2500,
    drive: 1.65,
    gain: 0.32,
    turbo: false,
  },
};

function makeWarmSaturationCurve(drive = 2.0) {
  const n = 1025;
  const curve = new Float32Array(n);
  const norm = Math.tanh(drive);
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / (n - 1) - 1;
    curve[i] = Math.tanh(x * drive) / norm;
  }
  return curve;
}

// Deterministic pseudo-random so engine buffers sound clean and repeatable per car
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.sfxGain = null;
    this.noiseBuffer = null;
    this.engineBufferCache = new Map();

    // Radio state (real HTMLAudioElement playing CC0-1.0 MP3 tracks)
    this.stationIndex = 0;
    this.isMusicPlaying = false;
    this.musicVolume = 0.65;
    this.musicDucked = false;
    this.activeTrackIdx = 0;
    this.radioEl = null;
    this.radioFadeTimer = null;
    this.radioCurrentGain = 0;
    this.radioTargetGain = 0;
    this._radioLoadSeq = 0;
    this._radioCleanupListeners = null;
    this._radioPendingRetry = false;
    this._radioActiveTrack = null;
    this._radioActiveStationIdx = -1;
    this.onTrackChange = null;

    // Engine state (#16 + #15 ON/OFF toggle)
    this.engineEnabled = true;
    this.engineRunning = false;
    this.engineProfile = null;
    this.engLowSrc = null;
    this.engHighSrc = null;
    this.engLowGain = null;
    this.engHighGain = null;
    this.engFilter = null;
    this.engMasterGain = null;
    this.turboOsc = null;
    this.turboGain = null;
    this.windSrc = null;
    this.windGain = null;
    this.screechSource = null;
    this.screechGain = null;
    this.shiftDip = 0;
    this.wasThrottle = false;
    this.lastBurbleTime = 0;
  }

  ensureContext() {
    if (typeof navigator !== 'undefined' && navigator.audioSession) {
      try {
        navigator.audioSession.type = 'playback';
      } catch (_) {}
    }

    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.72;
      this.masterGain.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.72;
      this.sfxGain.connect(this.masterGain);

      // Reusable 2s white noise buffer for FM static, tires, exhaust pops, applause
      const bufSize = Math.floor(this.ctx.sampleRate * 2.0);
      this.noiseBuffer = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return true;
  }

  _clearRadioPendingListeners() {
    if (this._radioCleanupListeners) {
      this._radioCleanupListeners();
      this._radioCleanupListeners = null;
    }
  }

  _ensureRadioElement() {
    if (this.radioEl) return this.radioEl;
    const el = new Audio();
    el.preload = 'auto';
    el.loop = false;
    el.playsInline = true;
    el.setAttribute?.('playsinline', '');
    el.volume = 0;
    el.addEventListener('playing', () => {
      this._radioPendingRetry = false;
      if (this.isMusicPlaying) {
        const targetVol = this._effectiveRadioVolume();
        if (el.volume < 0.02 && targetVol > 0.02) {
          this._fadeRadioTo(targetVol, 180, false);
        }
      }
    });
    el.addEventListener('error', () => {
      if (this.isMusicPlaying) {
        this._radioPendingRetry = true;
      }
    });
    el.addEventListener('ended', () => {
      if (!this.isMusicPlaying) return;
      const station = RADIO_STATIONS[this.stationIndex];
      if (!station || !station.tracks.length) return;
      this.activeTrackIdx = (this.activeTrackIdx + 1) % station.tracks.length;
      const nextTrack = station.tracks[this.activeTrackIdx];
      this._loadAndPlayTrack(nextTrack, 0, true);
      if (this.onTrackChange) {
        this.onTrackChange(station, nextTrack);
      }
    });
    this.radioEl = el;
    return el;
  }

  preloadCurrentStation() {
    const station = RADIO_STATIONS[this.stationIndex];
    if (!station || station.id === 'off' || !station.tracks || station.tracks.length === 0) return;
    const live = getLiveBroadcastState(this.stationIndex);
    if (!live.track || !live.track.src) return;
    const el = this._ensureRadioElement();
    if (!this.isMusicPlaying && !el.src) {
      el.preload = 'metadata';
      el.src = live.track.src;
    }
  }

  _effectiveRadioVolume(track = null) {
    const tr = track || this.getNowPlaying().track;
    const trim = tr && typeof tr.gain === 'number' ? tr.gain : 1.0;
    const duck = this.musicDucked ? 0.45 : 1.0;
    return Math.max(0, Math.min(1, this.musicVolume * trim * duck));
  }

  _fadeRadioTo(targetVol, durationMs = 200, pauseAtZero = false) {
    const el = this.radioEl;
    if (!el) return;
    if (this.radioFadeTimer) {
      clearInterval(this.radioFadeTimer);
      this.radioFadeTimer = null;
    }
    const startVol = el.volume;
    const clampedTarget = Math.max(0, Math.min(1, targetVol));
    if (durationMs <= 16) {
      el.volume = clampedTarget;
      if (pauseAtZero && clampedTarget <= 0.001 && !this.isMusicPlaying) {
        try { el.pause(); } catch (_) {}
      }
      return;
    }
    const steps = Math.max(1, Math.round(durationMs / 16));
    let step = 0;
    this.radioFadeTimer = setInterval(() => {
      step++;
      const frac = Math.min(1, step / steps);
      el.volume = Math.max(0, Math.min(1, startVol + (clampedTarget - startVol) * frac));
      if (frac >= 1) {
        clearInterval(this.radioFadeTimer);
        this.radioFadeTimer = null;
        if (pauseAtZero && clampedTarget <= 0.001 && !this.isMusicPlaying) {
          try { el.pause(); } catch (_) {}
        }
      }
    }, 16);
  }

  _loadAndPlayTrack(track, seekOffsetSec = 0, smoothFadeIn = true, { preserveIfPlaying = false } = {}) {
    if (!track || !track.src) return;
    const el = this._ensureRadioElement();
    const seq = ++this._radioLoadSeq;
    this._clearRadioPendingListeners();
    if (this.radioFadeTimer) {
      clearInterval(this.radioFadeTimer);
      this.radioFadeTimer = null;
    }
    this._radioActiveTrack = track;
    this._radioActiveStationIdx = this.stationIndex;

    const resolvedSrc = new URL(track.src, window.location.href).href;
    const sameTrack = el.src === resolvedSrc;

    // Seamless carry-over (e.g., Garage -> Race) without re-seeking or dipping volume
    if (preserveIfPlaying && sameTrack && !el.paused && !el.ended && el.readyState >= 2) {
      this._radioPendingRetry = false;
      this._fadeRadioTo(this._effectiveRadioVolume(track), 120, false);
      return;
    }

    let seekApplied = false;
    const applySafeSeek = () => {
      if (seekApplied) return;
      seekApplied = true;
      const dur = Number.isFinite(el.duration) && el.duration > 1 ? el.duration : track.durationSec;
      const safeOffset = dur > 1 ? (seekOffsetSec % dur) : 0;
      if (!sameTrack || Math.abs((el.currentTime || 0) - safeOffset) > 2.5) {
        try {
          el.currentTime = safeOffset;
        } catch (_) {}
      }
    };

    const attemptPlay = (fadeIn) => {
      if (seq !== this._radioLoadSeq || !this.isMusicPlaying) return;
      el.muted = false;
      const liveTarget = this._effectiveRadioVolume(track);
      if (fadeIn && el.volume < 0.01) {
        el.volume = Math.min(liveTarget, 0.01);
      } else if (!fadeIn) {
        el.volume = liveTarget;
      }
      const p = el.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          if (!this.isMusicPlaying) {
            try { el.pause(); } catch (_) {}
            return;
          }
          if (seq !== this._radioLoadSeq) return;
          this._radioPendingRetry = false;
          this._fadeRadioTo(this._effectiveRadioVolume(track), fadeIn ? 220 : 60, false);
        }).catch(() => {
          if (seq !== this._radioLoadSeq || !this.isMusicPlaying) return;
          this._radioPendingRetry = true;
        });
        if (!el.paused) {
          this._fadeRadioTo(liveTarget, fadeIn ? 220 : 60, false);
        }
      } else {
        this._radioPendingRetry = false;
        this._fadeRadioTo(liveTarget, fadeIn ? 220 : 60, false);
      }
    };

    if (!sameTrack) {
      el.pause();
      el.preload = 'auto';
      const initialVol = this._effectiveRadioVolume(track);
      el.volume = smoothFadeIn ? Math.min(initialVol, 0.01) : initialVol;
      el.src = track.src;
      el.load();
    } else {
      el.preload = 'auto';
    }

    if (el.readyState >= 1) {
      applySafeSeek();
      attemptPlay(smoothFadeIn);
    } else {
      const cleanup = () => {
        el.removeEventListener('loadedmetadata', onMeta);
        el.removeEventListener('canplay', onCanPlay);
      };
      const onMeta = () => {
        el.removeEventListener('loadedmetadata', onMeta);
        if (seq !== this._radioLoadSeq || !this.isMusicPlaying) {
          cleanup();
          return;
        }
        applySafeSeek();
        if (el.paused) {
          attemptPlay(smoothFadeIn);
        } else {
          this._fadeRadioTo(this._effectiveRadioVolume(track), smoothFadeIn ? 220 : 60, false);
          cleanup();
        }
      };
      const onCanPlay = () => {
        el.removeEventListener('canplay', onCanPlay);
        if (seq !== this._radioLoadSeq || !this.isMusicPlaying) return;
        if (this._radioPendingRetry && el.paused) {
          attemptPlay(smoothFadeIn);
        }
      };
      el.addEventListener('loadedmetadata', onMeta);
      el.addEventListener('canplay', onCanPlay);
      this._radioCleanupListeners = cleanup;
      // Kick off play immediately so desktop/mobile Safari & Chrome honor the user gesture token
      attemptPlay(smoothFadeIn);
    }
  }

  /* ========================================================================
     GTA V-STYLE CAR RADIO CONTROLS (#17)
     ======================================================================== */

  setMusicVolume(vol) {
    this.musicVolume = Math.max(0, Math.min(1, vol));
    if (this.radioEl && this.isMusicPlaying) {
      this._fadeRadioTo(this._effectiveRadioVolume(), 40, false);
    }
  }

  setMusicDucked(ducked) {
    this.musicDucked = Boolean(ducked);
    if (this.radioEl && this.isMusicPlaying) {
      this._fadeRadioTo(this._effectiveRadioVolume(), 150, false);
    }
  }

  getNowPlaying(stationIdx = this.stationIndex) {
    const live = getLiveBroadcastState(stationIdx);
    // If querying active playing station, return currently loaded track for accurate HUD
    if (
      stationIdx === this.stationIndex &&
      this.isMusicPlaying &&
      live.station.tracks &&
      live.station.tracks[this.activeTrackIdx]
    ) {
      return {
        station: live.station,
        track: live.station.tracks[this.activeTrackIdx],
        trackIdx: this.activeTrackIdx,
        offsetSec: this.radioEl ? (this.radioEl.currentTime || 0) : live.offsetSec,
      };
    }
    return live;
  }

  getCurrentStation() {
    return RADIO_STATIONS[this.stationIndex];
  }

  setStation(index, { withStatic = true, autoStart = false } = {}) {
    const nextIdx = ((index % RADIO_STATIONS.length) + RADIO_STATIONS.length) % RADIO_STATIONS.length;
    const changed = nextIdx !== this.stationIndex;
    this.stationIndex = nextIdx;
    const station = RADIO_STATIONS[this.stationIndex];

    if (withStatic && changed) {
      this.playRadioStatic();
    }

    if (station.id === 'off') {
      this.stopMusic();
      return this.getNowPlaying();
    }

    const live = getLiveBroadcastState(this.stationIndex);
    this.activeTrackIdx = live.trackIdx;

    if (autoStart || this.isMusicPlaying || this.engineRunning) {
      this.ensureContext();
      this.isMusicPlaying = true;
      this._loadAndPlayTrack(live.track, live.offsetSec, true);
    }

    return {
      station: live.station,
      track: live.track,
      trackIdx: live.trackIdx,
      offsetSec: live.offsetSec,
    };
  }

  cycleStation(opts = { withStatic: true }) {
    return this.setStation(this.stationIndex + 1, opts);
  }

  nextTrack() {
    const station = RADIO_STATIONS[this.stationIndex];
    if (!station || !station.tracks || station.tracks.length === 0) {
      return this.getNowPlaying();
    }
    this.ensureContext();
    this.playClick();
    this.activeTrackIdx = (this.activeTrackIdx + 1) % station.tracks.length;
    const track = station.tracks[this.activeTrackIdx];
    this.isMusicPlaying = true;
    this._loadAndPlayTrack(track, 0, true);
    this.onTrackChange?.(station, track);
    return {
      station,
      track,
      trackIdx: this.activeTrackIdx,
      offsetSec: 0,
    };
  }

  startMusic({ preserveIfPlaying = false } = {}) {
    const station = RADIO_STATIONS[this.stationIndex];
    if (!station || station.id === 'off') {
      this.stopMusic();
      return;
    }
    this.ensureContext();
    if (
      preserveIfPlaying &&
      this.isMusicPlaying &&
      this._radioActiveStationIdx === this.stationIndex &&
      this.radioEl &&
      !this.radioEl.ended
    ) {
      if (!this.radioEl.paused && !this._radioPendingRetry) {
        this._fadeRadioTo(this._effectiveRadioVolume(), 120, false);
        return;
      }
      if (this._radioPendingRetry || this.radioEl.paused) {
        this.resumeMusicIfNeeded();
        return;
      }
    }
    const live = getLiveBroadcastState(this.stationIndex);
    this.activeTrackIdx = live.trackIdx;
    this.isMusicPlaying = true;
    this._loadAndPlayTrack(live.track, live.offsetSec, true, { preserveIfPlaying });
  }

  stopMusic() {
    this._radioLoadSeq += 1;
    this._clearRadioPendingListeners();
    this._radioPendingRetry = false;
    this.isMusicPlaying = false;
    if (this.radioEl) {
      this._fadeRadioTo(0, 140, true);
    }
  }

  needsMusicResume() {
    const station = RADIO_STATIONS[this.stationIndex];
    return Boolean(
      this.isMusicPlaying &&
      station &&
      station.id !== 'off' &&
      (this._radioPendingRetry || !this.radioEl || this.radioEl.paused)
    );
  }

  resumeMusicIfNeeded() {
    if (!this.needsMusicResume()) return false;
    this.ensureContext();
    if (!this.radioEl || !this.radioEl.src) {
      this.startMusic();
      return true;
    }
    const el = this.radioEl;
    const seq = this._radioLoadSeq;
    el.muted = false;
    const liveTarget = this._effectiveRadioVolume(this._radioActiveTrack);
    if (el.volume < 0.01) {
      el.volume = Math.min(liveTarget, 0.01);
    }
    const p = el.play();
    if (p && typeof p.then === 'function') {
      p.then(() => {
        if (!this.isMusicPlaying) {
          try { el.pause(); } catch (_) {}
          return;
        }
        if (seq !== this._radioLoadSeq) return;
        this._radioPendingRetry = false;
        this._fadeRadioTo(this._effectiveRadioVolume(this._radioActiveTrack), 180, false);
      }).catch(() => {
        if (seq !== this._radioLoadSeq || !this.isMusicPlaying) return;
        this._radioPendingRetry = true;
      });
    } else {
      this._radioPendingRetry = false;
      this._fadeRadioTo(liveTarget, 180, false);
    }
    return true;
  }

  /**
   * Brief authentic analog FM tuning static crackle when switching stations
   */
  playRadioStatic() {
    if (!this.ensureContext() || !this.noiseBuffer) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2100, t);
    bp.frequency.exponentialRampToValueAtTime(1150, t + 0.12);
    bp.Q.value = 1.4;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.11, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.13);

    src.connect(bp);
    bp.connect(g);
    g.connect(this.sfxGain);
    src.start(t);
    src.stop(t + 0.14);
  }

  /* ========================================================================
     ENGINE AUDIO ON/OFF TOGGLE (#15) & MULTI-CYLINDER IMPULSE SYNTH (#16)
     ======================================================================== */

  setEngineEnabled(enabled) {
    this.engineEnabled = Boolean(enabled);
    if (!this.engineEnabled && this.ctx) {
      const now = this.ctx.currentTime;
      if (this.engMasterGain) this.engMasterGain.gain.setTargetAtTime(0.0001, now, 0.04);
      if (this.turboGain) this.turboGain.gain.setTargetAtTime(0.0001, now, 0.03);
      if (this.windGain) this.windGain.gain.setTargetAtTime(0.0001, now, 0.04);
    }
    return this.engineEnabled;
  }

  toggleEngineEnabled() {
    return this.setEngineEnabled(!this.engineEnabled);
  }

  _resolveEngineProfile(carAudioCfg) {
    const key = (carAudioCfg && carAudioCfg.type) || 'flat12';
    const profile = ENGINE_PROFILES[key] || ENGINE_PROFILES.flat12;
    return { key, ...profile };
  }

  /**
   * Generates a seamless pair of multi-cylinder combustion impulse loops
   * (low/mid RPM throaty growl + high-RPM screaming exhaust/intake howl)
   * cached per engine profile so starting a race is instantaneous!
   */
  _getEngineBuffers(profile) {
    if (this.engineBufferCache.has(profile.key)) {
      return this.engineBufferCache.get(profile.key);
    }

    const rate = this.ctx.sampleRate;
    const cyls = profile.cylinders;
    const rand = mulberry32(profile.cylinders * 9973 + Math.round(profile.lowBarkHz * 31));

    // In a 4-stroke engine, all cylinders fire once every 2 revolutions
    // Firings/sec = (RPM / 60) * (cyls / 2)
    const buildBand = (isHighBand) => {
      const refRpm = isHighBand ? profile.loopRpm * 1.9 : profile.loopRpm;
      const firingsPerSec = (refRpm / 60) * (cyls / 2);
      const spacing = rate / firingsPerSec;
      // Multiple full engine cycles so per-cylinder variation stays organic without robotic periodicity
      const cycles = cyls >= 8 ? 6 : 10;
      const totalFirings = cyls * cycles;
      const len = Math.max(2048, Math.round(totalFirings * spacing));
      const buffer = this.ctx.createBuffer(1, len, rate);
      const data = buffer.getChannelData(0);

      const pulseDur = isHighBand ? 0.045 : 0.085;
      const pulseSamples = Math.min(len, Math.floor(rate * pulseDur));

      for (let i = 0; i < totalFirings; i++) {
        const cIdx = i % cyls;
        const jitterOffset = (rand() - 0.5) * 2 * profile.jitter;
        const start = Math.round((i + jitterOffset) * spacing);
        const level =
          (profile.strength[cIdx] || 0.9) * (0.9 + rand() * 0.2);

        for (let j = 0; j < pulseSamples; j++) {
          const t = j / rate;
          const attack = Math.min(1, t / (isHighBand ? 0.0009 : 0.0016));
          let sample;
          if (!isHighBand) {
            // Warm exhaust chest thump + throaty bark + mechanical rasp + subtle combustion air
            const thump = Math.sin(2 * Math.PI * profile.lowThumpHz * t) * Math.exp(-t * 34) * 0.68;
            const bark = Math.sin(2 * Math.PI * profile.lowBarkHz * t) * Math.exp(-t * 54) * 0.72;
            const rasp = Math.sin(2 * Math.PI * profile.lowRaspHz * t) * Math.exp(-t * 82) * 0.40;
            const air = (rand() * 2 - 1) * Math.exp(-t * 95) * 0.28;
            sample = attack * level * (thump + bark + rasp + air);
          } else {
            // High-RPM motorsport howl: tighter exhaust bark + upper induction scream + crisp harmonic
            const body = Math.sin(2 * Math.PI * (profile.lowBarkHz * 1.15) * t) * Math.exp(-t * 48) * 0.50;
            const howl = Math.sin(2 * Math.PI * profile.highBarkHz * t) * Math.exp(-t * 62) * 0.74;
            const scream = Math.sin(2 * Math.PI * profile.highScreamHz * t) * Math.exp(-t * 90) * 0.44;
            const air = (rand() * 2 - 1) * Math.exp(-t * 120) * 0.22;
            sample = attack * level * (body + howl + scream + air);
          }
          data[(start + j + len) % len] += sample;
        }
      }

      // Normalize buffer cleanly to -3 dB peak so all 8 cars sit at balanced loudness
      let peak = 0.001;
      for (let i = 0; i < len; i++) {
        const a = Math.abs(data[i]);
        if (a > peak) peak = a;
      }
      const norm = 0.72 / peak;
      for (let i = 0; i < len; i++) {
        data[i] *= norm;
      }
      return buffer;
    };

    const pair = {
      low: buildBand(false),
      high: buildBand(true),
      lowRefRpm: profile.loopRpm,
      highRefRpm: profile.loopRpm * 1.9,
    };
    this.engineBufferCache.set(profile.key, pair);
    return pair;
  }

  startEngine(carAudioCfg) {
    if (!this.ensureContext()) return;
    this.stopEngine();

    const p = this._resolveEngineProfile(carAudioCfg);
    this.engineProfile = p;
    this.engineRunning = true;
    this.shiftDip = 0;
    this.wasThrottle = false;
    const now = this.ctx.currentTime;

    const bufs = this._getEngineBuffers(p);

    // 1. Dual-RPM Crossfaded Combustion Loops (low/mid growl + high-RPM scream)
    this.engLowSrc = this.ctx.createBufferSource();
    this.engLowSrc.buffer = bufs.low;
    this.engLowSrc.loop = true;
    this.engLowSrc.playbackRate.setValueAtTime(p.idleRpm / bufs.lowRefRpm, now);

    this.engHighSrc = this.ctx.createBufferSource();
    this.engHighSrc.buffer = bufs.high;
    this.engHighSrc.loop = true;
    this.engHighSrc.playbackRate.setValueAtTime(p.idleRpm / bufs.highRefRpm, now);

    this.engLowGain = this.ctx.createGain();
    this.engLowGain.gain.setValueAtTime(1.0, now);
    this.engHighGain = this.ctx.createGain();
    this.engHighGain.gain.setValueAtTime(0.0, now);

    const mixIn = this.ctx.createGain();
    mixIn.gain.value = 1.0;

    this.engLowSrc.connect(this.engLowGain);
    this.engLowGain.connect(mixIn);
    this.engHighSrc.connect(this.engHighGain);
    this.engHighGain.connect(mixIn);

    // 2. Warm Soft-Clip Exhaust Saturation
    const shaper = this.ctx.createWaveShaper();
    shaper.curve = makeWarmSaturationCurve(p.drive);
    shaper.oversample = '2x';

    // 3. Exhaust Pipe Body Resonance + Throttle-Controlled Lowpass
    const pipe = this.ctx.createBiquadFilter();
    pipe.type = 'peaking';
    pipe.frequency.setValueAtTime(p.pipeHz, now);
    pipe.Q.value = 1.3;
    pipe.gain.value = p.pipeGain;

    this.engFilter = this.ctx.createBiquadFilter();
    this.engFilter.type = 'lowpass';
    this.engFilter.frequency.setValueAtTime(p.lpMin, now);
    this.engFilter.Q.value = 0.75;

    this.engMasterGain = this.ctx.createGain();
    this.engMasterGain.gain.setValueAtTime(this.engineEnabled ? 0.08 : 0.0001, now);

    mixIn.connect(shaper);
    shaper.connect(pipe);
    pipe.connect(this.engFilter);
    this.engFilter.connect(this.engMasterGain);
    this.engMasterGain.connect(this.sfxGain);

    this.engLowSrc.start(now);
    this.engHighSrc.start(now);

    // 4. Live Turbo Spool Whistle (turbocharged legends only)
    if (p.turbo) {
      this.turboOsc = this.ctx.createOscillator();
      this.turboOsc.type = 'sine';
      this.turboOsc.frequency.setValueAtTime(p.turboFreqMin, now);

      this.turboGain = this.ctx.createGain();
      this.turboGain.gain.setValueAtTime(0.0001, now);

      this.turboOsc.connect(this.turboGain);
      this.turboGain.connect(this.sfxGain);
      this.turboOsc.start(now);
    }

    // 5. Subtle Aerodynamic Wind Rush & Cornering Tire Screech
    if (this.noiseBuffer) {
      this.windSrc = this.ctx.createBufferSource();
      this.windSrc.buffer = this.noiseBuffer;
      this.windSrc.loop = true;
      const windBp = this.ctx.createBiquadFilter();
      windBp.type = 'bandpass';
      windBp.frequency.setValueAtTime(380, now);
      windBp.Q.value = 0.8;
      this.windGain = this.ctx.createGain();
      this.windGain.gain.setValueAtTime(0.0001, now);
      this.windSrc.connect(windBp);
      windBp.connect(this.windGain);
      this.windGain.connect(this.sfxGain);
      this.windSrc.start(now);

      this.screechSource = this.ctx.createBufferSource();
      this.screechSource.buffer = this.noiseBuffer;
      this.screechSource.loop = true;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1480, now);
      bp.Q.value = 6.8;
      this.screechGain = this.ctx.createGain();
      this.screechGain.gain.setValueAtTime(0.0001, now);
      this.screechSource.connect(bp);
      bp.connect(this.screechGain);
      this.screechGain.connect(this.sfxGain);
      this.screechSource.start(now);
    }
  }

  updateEngine(rpmRatio, throttle, driftIntensity, isPaused = false, speedRatio = 0) {
    if (!this.ctx || !this.engineRunning || !this.engineProfile) return;
    const now = this.ctx.currentTime;
    const p = this.engineProfile;
    const bufs = this._getEngineBuffers(p);

    if (isPaused) {
      this.engMasterGain.gain.setTargetAtTime(0.0001, now, 0.05);
      if (this.turboGain) this.turboGain.gain.setTargetAtTime(0.0001, now, 0.04);
      if (this.windGain) this.windGain.gain.setTargetAtTime(0.0001, now, 0.05);
      if (this.screechGain) this.screechGain.gain.setTargetAtTime(0.0001, now, 0.04);
      return;
    }

    // Tire screech still plays during hard drifts even if engine audio is muted
    if (this.screechGain) {
      const screechVol = driftIntensity > 0.32 ? Math.min(0.10, (driftIntensity - 0.32) * 0.16) : 0.0001;
      this.screechGain.gain.setTargetAtTime(screechVol, now, 0.04);
    }

    if (!this.engineEnabled) {
      this.engMasterGain.gain.setTargetAtTime(0.0001, now, 0.04);
      if (this.turboGain) this.turboGain.gain.setTargetAtTime(0.0001, now, 0.03);
      if (this.windGain) this.windGain.gain.setTargetAtTime(0.0001, now, 0.04);
      return;
    }

    // Off-throttle exhaust overrun pop when lifting off at high RPM
    if (this.wasThrottle && !throttle && rpmRatio > 0.62 && now - this.lastBurbleTime > 0.55) {
      this.lastBurbleTime = now;
      this._playExhaustPop(0.6);
    }
    this.wasThrottle = throttle;

    // Smooth rev dip during gear shift
    this.shiftDip *= 0.84;
    const clampedRpm = Math.max(0, Math.min(1.05, rpmRatio - this.shiftDip * 0.16));
    const rpm = p.idleRpm + (p.redlineRpm - p.idleRpm) * clampedRpm;

    // Playback rates mapped cleanly to physical RPM
    const lowRate = Math.max(0.35, Math.min(3.6, rpm / bufs.lowRefRpm));
    const highRate = Math.max(0.28, Math.min(2.6, rpm / bufs.highRefRpm));
    this.engLowSrc.playbackRate.setTargetAtTime(lowRate, now, 0.03);
    this.engHighSrc.playbackRate.setTargetAtTime(highRate, now, 0.03);

    // Equal-power crossfade from throaty low/mid combustion loop to screaming high-RPM loop
    const xf = Math.max(0, Math.min(1, (clampedRpm - 0.30) / 0.45));
    this.engLowGain.gain.setTargetAtTime(Math.cos(xf * Math.PI * 0.5), now, 0.04);
    this.engHighGain.gain.setTargetAtTime(Math.sin(xf * Math.PI * 0.5), now, 0.04);

    // Throttle opens the exhaust/intake filter; coasting warms and muffles it
    const loadMult = throttle ? 1.0 : 0.56;
    const cutoff = (p.lpMin + (p.lpMax - p.lpMin) * clampedRpm) * loadMult;
    this.engFilter.frequency.setTargetAtTime(cutoff, now, 0.05);

    // Balanced cabin volume that blends naturally underneath the FM radio
    const shiftCut = 1 - this.shiftDip * 0.40;
    const targetGain = p.gain * (0.42 + clampedRpm * 0.40 + (throttle ? 0.18 : 0)) * shiftCut;
    this.engMasterGain.gain.setTargetAtTime(targetGain, now, 0.045);

    // Live turbo spool whistle
    if (this.turboOsc && this.turboGain) {
      const boost = throttle ? Math.max(0, (clampedRpm - 0.34) / 0.66) : 0;
      const tFreq = p.turboFreqMin + (p.turboFreqMax - p.turboFreqMin) * boost;
      this.turboOsc.frequency.setTargetAtTime(tFreq, now, 0.08);
      this.turboGain.gain.setTargetAtTime(boost * p.turboVol, now, 0.07);
    }

    // Gentle high-speed coastal wind rush
    if (this.windGain) {
      const wind = speedRatio > 0.55 ? (speedRatio - 0.55) * 0.06 : 0.0001;
      this.windGain.gain.setTargetAtTime(wind, now, 0.08);
    }
  }

  playGearShift(isTurbo = false) {
    if (!this.ctx || !this.engineEnabled) return;
    this.shiftDip = 0.85;
    this._playExhaustPop(0.8);
    if (isTurbo) {
      this.playTurboBlowoff();
    }
  }

  /**
   * Authentic signature engine rev blip when switching supercars in the Garage!
   */
  playGarageRev(carAudioCfg) {
    if (!this.engineEnabled || !this.ensureContext() || this.ctx.state !== 'running') return;
    const p = this._resolveEngineProfile(carAudioCfg);
    const bufs = this._getEngineBuffers(p);
    const now = this.ctx.currentTime;

    const src = this.ctx.createBufferSource();
    src.buffer = bufs.low;
    src.loop = true;
    const idleRate = p.idleRpm / bufs.lowRefRpm;
    const blipRate = (p.redlineRpm * 0.64) / bufs.lowRefRpm;
    src.playbackRate.setValueAtTime(idleRate * 1.1, now);
    src.playbackRate.exponentialRampToValueAtTime(blipRate, now + 0.19);
    src.playbackRate.exponentialRampToValueAtTime(idleRate * 1.05, now + 0.52);

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(p.lpMin, now);
    lp.frequency.exponentialRampToValueAtTime(p.lpMax * 0.85, now + 0.19);
    lp.frequency.exponentialRampToValueAtTime(p.lpMin * 0.85, now + 0.52);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(p.gain * 0.72, now + 0.05);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.54);

    src.connect(lp);
    lp.connect(g);
    g.connect(this.sfxGain);
    src.start(now);
    src.stop(now + 0.56);

    if (p.turbo) {
      setTimeout(() => this.playTurboBlowoff(p.turboFreqMax * 0.82), 210);
    }
  }

  _playExhaustPop(intensity = 0.8) {
    if (!this.ctx || !this.noiseBuffer || !this.engineEnabled) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(420, t);
    lp.frequency.exponentialRampToValueAtTime(110, t + 0.085);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.11 * intensity, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);

    src.connect(lp);
    lp.connect(g);
    g.connect(this.sfxGain);
    src.start(t);
    src.stop(t + 0.095);
  }

  stopEngine() {
    this.engineRunning = false;
    const nodes = [
      this.engLowSrc,
      this.engHighSrc,
      this.turboOsc,
      this.windSrc,
      this.screechSource,
    ];
    for (const n of nodes) {
      if (n) {
        try { n.stop(); } catch (_) {}
        try { n.disconnect(); } catch (_) {}
      }
    }
    this.engLowSrc = null;
    this.engHighSrc = null;
    this.engLowGain = null;
    this.engHighGain = null;
    this.engFilter = null;
    this.engMasterGain = null;
    this.turboOsc = null;
    this.turboGain = null;
    this.windSrc = null;
    this.windGain = null;
    this.screechSource = null;
    this.screechGain = null;
  }

  /* ========================================================================
     ARCADE ONE-SHOT SOUND EFFECTS
     ======================================================================== */

  playTurboBlowoff(startFreq = 3200) {
    if (!this.ctx || !this.noiseBuffer || !this.engineEnabled) return;
    const now = this.ctx.currentTime;
    [0, 0.068].forEach((offset, idx) => {
      const t = now + offset;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(startFreq * (idx === 0 ? 1 : 0.82), t);
      bp.frequency.exponentialRampToValueAtTime(1250, t + 0.08);
      bp.Q.value = 4.2;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(idx === 0 ? 0.085 : 0.05, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.085);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.sfxGain);
      src.start(t);
      src.stop(t + 0.095);
    });
  }

  /**
   * F1-style starting clock audio:
   *  - Steps 1, 2, 3 (Red lights): loud, crisp metallic F1 "DING!" chime (~784 Hz G5 + bell partials)
   *  - Step 4 / true (Green / GO): resonant harmonic "DONG!!" launch bell resolving to C major
   */
  playCountdown(stepOrIsGo = false) {
    if (!this.ensureContext()) return;
    const isGo = stepOrIsGo === true || stepOrIsGo === 4;
    const t = this.ctx.currentTime;

    if (!isGo) {
      // Crisp F1 starting clock + metallic bell "DING" (G5 = 783.99 Hz)
      const partials = [
        { type: 'sine', freq: 783.99, peak: 0.58, dur: 0.28 },     // Punchy F1 clock fundamental
        { type: 'triangle', freq: 1567.98, peak: 0.24, dur: 0.18 }, // 2x bright bell overtone
        { type: 'sine', freq: 2349.32, peak: 0.14, dur: 0.13 },     // 3x glassy metallic ring
        { type: 'sine', freq: 3135.96, peak: 0.10, dur: 0.035 },    // Crisp strike transient
      ];

      for (const p of partials) {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = p.type;
        osc.frequency.setValueAtTime(p.freq, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(p.peak, t + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0008, t + p.dur);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + p.dur + 0.02);
      }
      return;
    }

    // Triumphant resonant Green / GO "DONG!!" (V -> I cadence resolving to full C bell chord)
    const dongPartials = [
      { type: 'triangle', freq: 261.63, peak: 0.42, dur: 0.84 }, // C4 deep resonant body
      { type: 'sine', freq: 523.25, peak: 0.62, dur: 0.78 },     // C5 main bell fundamental
      { type: 'sine', freq: 525.10, peak: 0.24, dur: 0.66 },     // Subtle detuned bell shimmer
      { type: 'triangle', freq: 783.99, peak: 0.22, dur: 0.52 }, // G5 harmonic fifth
      { type: 'sine', freq: 1046.50, peak: 0.18, dur: 0.44 },    // C6 octave chime
      { type: 'sine', freq: 1318.51, peak: 0.12, dur: 0.36 },    // E6 bright major-third ring
    ];

    for (const p of dongPartials) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = p.type;
      osc.frequency.setValueAtTime(p.freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(p.peak, t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0008, t + p.dur);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + p.dur + 0.03);
    }
  }

  playCheckpoint() {
    if (!this.ensureContext()) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    const now = this.ctx.currentTime;
    notes.forEach((f, idx) => {
      const t = now + idx * 0.075;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.22, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.26);
    });
  }

  playNearMiss() {
    if (!this.ensureContext()) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, t);
    osc.frequency.exponentialRampToValueAtTime(1320, t + 0.12);
    g.gain.setValueAtTime(0.14, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.17);
  }

  playDraftBoost() {
    if (!this.ensureContext()) return;
    const t = this.ctx.currentTime;
    // Airy slipstream wind whoosh
    if (this.noiseBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(420, t);
      bp.frequency.exponentialRampToValueAtTime(2200, t + 0.24);
      bp.frequency.exponentialRampToValueAtTime(700, t + 0.55);
      bp.Q.value = 2.2;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.001, t);
      ng.gain.linearRampToValueAtTime(0.22, t + 0.08);
      ng.gain.exponentialRampToValueAtTime(0.001, t + 0.58);
      src.connect(bp);
      bp.connect(ng);
      ng.connect(this.sfxGain);
      src.start(t);
      src.stop(t + 0.60);
    }
    // Subtle rising synth boost chime
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(380, t);
    osc.frequency.exponentialRampToValueAtTime(920, t + 0.22);
    g.gain.setValueAtTime(0.09, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.28);
  }

  playCrash(severity = 'heavy') {
    if (!this.ensureContext() || !this.noiseBuffer) return;
    const t = this.ctx.currentTime;
    const isHeavy = severity === 'heavy';

    // 1. Metallic crunch / scrape noise burst
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = isHeavy ? 'lowpass' : 'bandpass';
    filter.frequency.setValueAtTime(isHeavy ? 1150 : 2100, t);
    filter.frequency.exponentialRampToValueAtTime(isHeavy ? 130 : 620, t + (isHeavy ? 0.36 : 0.2));
    if (!isHeavy) filter.Q.value = 2.4;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(isHeavy ? 0.52 : 0.28, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + (isHeavy ? 0.38 : 0.22));
    src.connect(filter);
    filter.connect(g);
    g.connect(this.sfxGain);
    src.start(t);
    src.stop(t + (isHeavy ? 0.4 : 0.24));

    // 2. Low-end impact thump on heavy rear-end / obstacle crashes
    if (isHeavy) {
      const thump = this.ctx.createOscillator();
      const thumpGain = this.ctx.createGain();
      thump.type = 'triangle';
      thump.frequency.setValueAtTime(135, t);
      thump.frequency.exponentialRampToValueAtTime(34, t + 0.18);
      thumpGain.gain.setValueAtTime(0.45, t);
      thumpGain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
      thump.connect(thumpGain);
      thumpGain.connect(this.sfxGain);
      thump.start(t);
      thump.stop(t + 0.22);
    }

    // 3. Brief tire chirp / skid squeal
    const chirp = this.ctx.createOscillator();
    const chirpGain = this.ctx.createGain();
    chirp.type = 'sawtooth';
    chirp.frequency.setValueAtTime(isHeavy ? 880 : 1120, t + 0.02);
    chirp.frequency.exponentialRampToValueAtTime(isHeavy ? 420 : 720, t + (isHeavy ? 0.26 : 0.14));
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1350;
    bp.Q.value = 4.5;
    chirpGain.gain.setValueAtTime(0.001, t);
    chirpGain.gain.linearRampToValueAtTime(isHeavy ? 0.12 : 0.08, t + 0.03);
    chirpGain.gain.exponentialRampToValueAtTime(0.001, t + (isHeavy ? 0.28 : 0.16));
    chirp.connect(bp);
    bp.connect(chirpGain);
    chirpGain.connect(this.sfxGain);
    chirp.start(t + 0.01);
    chirp.stop(t + (isHeavy ? 0.30 : 0.18));
  }

  playTrafficHorn(vehicleClass = 'sedan') {
    if (!this.ensureContext()) return;
    const t = this.ctx.currentTime + 0.03;
    const pitches = {
      compact: [520, 650],
      sedan: [395, 498],
      van: [330, 415],
      truck: [205, 258],
    };
    const [f1, f2] = pitches[vehicleClass] || pitches.sedan;
    const dur = vehicleClass === 'truck' ? 0.38 : 0.26;

    for (const freq of [f1, f2]) {
      const osc = this.ctx.createOscillator();
      const lp = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(vehicleClass === 'truck' ? 950 : 1450, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.085, t + 0.02);
      g.gain.setValueAtTime(0.075, t + dur - 0.05);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(lp);
      lp.connect(g);
      g.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    }
  }

  playVictory() {
    if (!this.ensureContext()) return;
    const melody = [523.25, 659.25, 783.99, 659.25, 783.99, 1046.5];
    const now = this.ctx.currentTime;
    melody.forEach((f, i) => {
      const t = now + i * 0.11;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, t);
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 2200;
      g.gain.setValueAtTime(0.14, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + (i === melody.length - 1 ? 0.55 : 0.18));
      osc.connect(lp);
      lp.connect(g);
      g.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.58);
    });
    this.playCrowdApplause(4.2);
  }

  playCrowdApplause(durationSec = 4.0) {
    if (!this.ensureContext() || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;

    const roarSrc = this.ctx.createBufferSource();
    roarSrc.buffer = this.noiseBuffer;
    roarSrc.loop = true;

    const roarFilter = this.ctx.createBiquadFilter();
    roarFilter.type = 'bandpass';
    roarFilter.frequency.setValueAtTime(750, now);
    roarFilter.frequency.linearRampToValueAtTime(1150, now + 0.9);
    roarFilter.frequency.linearRampToValueAtTime(850, now + durationSec);
    roarFilter.Q.value = 1.1;

    const roarGain = this.ctx.createGain();
    roarGain.gain.setValueAtTime(0.001, now);
    roarGain.gain.linearRampToValueAtTime(0.24, now + 0.45);
    roarGain.gain.setValueAtTime(0.22, now + durationSec - 1.0);
    roarGain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);

    roarSrc.connect(roarFilter);
    roarFilter.connect(roarGain);
    roarGain.connect(this.sfxGain);
    roarSrc.start(now);
    roarSrc.stop(now + durationSec + 0.05);

    const clapCount = Math.floor(durationSec * 22);
    for (let i = 0; i < clapCount; i++) {
      const t = now + 0.15 + (i / clapCount) * (durationSec - 0.5) + (Math.random() - 0.5) * 0.04;
      const fade = i > clapCount * 0.72 ? 1 - (i - clapCount * 0.72) / (clapCount * 0.28) : 1;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1250 + Math.random() * 950, t);
      bp.Q.value = 3.2;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime((0.06 + Math.random() * 0.07) * fade, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.055);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.sfxGain);
      src.start(t);
      src.stop(t + 0.065);
    }
  }

  playBoostPickup() {
    if (!this.ensureContext()) return;
    const now = this.ctx.currentTime;
    const notes = [1046.5, 1318.5, 1568.0, 2093.0];
    notes.forEach((freq, i) => {
      const t = now + i * 0.055;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.14, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.15);
    });
  }

  playNitroBoost() {
    if (!this.ensureContext()) return;
    const t = this.ctx.currentTime;

    // 1. Filtered noise whoosh sweeping up into high-speed rush
    if (this.noiseBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(420, t);
      bp.frequency.exponentialRampToValueAtTime(3200, t + 0.28);
      bp.frequency.exponentialRampToValueAtTime(1400, t + 0.65);
      bp.Q.value = 1.6;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.26, t + 0.06);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.66);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.sfxGain);
      src.start(t);
      src.stop(t + 0.68);
    }

    // 2. Low triangle ignition sub-punch
    const punch = this.ctx.createOscillator();
    const punchGain = this.ctx.createGain();
    punch.type = 'triangle';
    punch.frequency.setValueAtTime(160, t);
    punch.frequency.exponentialRampToValueAtTime(52, t + 0.24);
    punchGain.gain.setValueAtTime(0.32, t);
    punchGain.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
    punch.connect(punchGain);
    punchGain.connect(this.sfxGain);
    punch.start(t);
    punch.stop(t + 0.28);

    // 3. Rising turbine whine through warm lowpass
    const whine = this.ctx.createOscillator();
    const lp = this.ctx.createBiquadFilter();
    const whineGain = this.ctx.createGain();
    whine.type = 'sawtooth';
    whine.frequency.setValueAtTime(260, t);
    whine.frequency.exponentialRampToValueAtTime(980, t + 0.55);
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(2400, t);
    whineGain.gain.setValueAtTime(0.001, t);
    whineGain.gain.linearRampToValueAtTime(0.11, t + 0.08);
    whineGain.gain.exponentialRampToValueAtTime(0.001, t + 0.62);
    whine.connect(lp);
    lp.connect(whineGain);
    whineGain.connect(this.sfxGain);
    whine.start(t);
    whine.stop(t + 0.64);
  }

  playLowTimeBeep(secLeft = 10) {
    if (!this.ensureContext()) return;
    const t = this.ctx.currentTime;
    const urgent = secLeft <= 3;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'square';
    const baseFreq = urgent ? 1180 : 880;
    osc.frequency.setValueAtTime(baseFreq, t);
    osc.frequency.setValueAtTime(baseFreq * 1.18, t + 0.045);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(urgent ? 0.11 : 0.075, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.12);
  }

  playTrackReset() {
    if (!this.ensureContext()) return;
    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, i) => {
      const t = now + i * 0.09;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.14, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.12);
    });
  }

  playClick() {
    if (!this.ensureContext()) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(740, t);
    osc.frequency.exponentialRampToValueAtTime(980, t + 0.04);
    g.gain.setValueAtTime(0.09, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.06);
  }
}
