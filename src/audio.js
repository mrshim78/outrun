/**
 * COAST RUN '86 — Studio-Grade Engine Audio (#16) & GTA V-Style Car Radio (#17)
 *
 * Engine Audio (#16):
 * - Replaces harsh raw sawtooth drones with custom PeriodicWave cylinder-firing
 *   harmonic tables tailored to each car architecture (Flat-12, V12, Flat-Plane
 *   Twin-Turbo V8, Boxer Flat-6 Twin/Single Turbo, High-Revving S14 I4, Turbo I4).
 * - Routes cylinder oscillators + firing-modulated combustion rumble through
 *   warm soft-clip saturation (tanh) and dual parallel Exhaust Chest + Intake
 *   Formant resonators with strict warm high-end roll-off (zero mosquito buzz!).
 * - Adds live turbo spool whistle, crisp BOV flutter, gear-shift rev drop + exhaust
 *   burble/pop, and subtle high-speed wind rush.
 *
 * GTA V-Style Radio (#17):
 * - 5 genre-distinct stations (+ OFF) with multiple rotating multi-section songs
 *   advancing on a shared live broadcast clock.
 * - Warm stereo echo/delay send + bus compressor so synths, FM pianos, brass,
 *   slap bass, funk clavs, and rock guitars sound lush and mastered.
 * - Analog FM tuning static crackle when switching stations + music volume control.
 */

import { RADIO_STATIONS, getLiveBroadcastState } from './radioTracks.js';

export { RADIO_STATIONS };

function midiToFreq(m) {
  return 440 * Math.pow(2, (m - 69) / 12);
}

// Per-engine acoustic profile: custom cylinder harmonic weights + exhaust/intake formants
const ENGINE_PROFILES = {
  // 1986 Ferrari Testarossa — 4.9L 180° Flat-12 (silky operatic Italian scream)
  flat12: {
    baseFreq: 54,
    maxFreq: 215,
    harmonics: [0, 0.35, 0.25, 1.0, 0.18, 0.15, 0.78, 0.12, 0.10, 0.42, 0.08, 0.05, 0.22],
    subRatio: 0.5,
    subGain: 0.28,
    secondRatio: 1.5,
    secondGain: 0.34,
    chestHz: 195,
    chestQ: 2.2,
    intakeMinHz: 520,
    intakeMaxHz: 1450,
    lowpassMin: 720,
    lowpassMax: 2450,
    drive: 1.8,
    rumbleGain: 0.07,
    turbo: false,
  },
  // 1988 Lamborghini Countach 5000 QV — 5.2L 60° V12 (deep thunderous baritone roar)
  v12: {
    baseFreq: 46,
    maxFreq: 196,
    harmonics: [0, 0.48, 0.32, 1.0, 0.28, 0.20, 0.65, 0.16, 0.12, 0.30, 0.08, 0.04, 0.14],
    subRatio: 0.5,
    subGain: 0.44,
    secondRatio: 1.333,
    secondGain: 0.36,
    chestHz: 150,
    chestQ: 2.4,
    intakeMinHz: 420,
    intakeMaxHz: 1200,
    lowpassMin: 600,
    lowpassMax: 2100,
    drive: 2.3,
    rumbleGain: 0.11,
    turbo: false,
  },
  // 1987 Ferrari F40 — 2.9L Twin-Turbo Flat-Plane V8 (ferocious exotic bark + twin turbos)
  v8twin: {
    baseFreq: 52,
    maxFreq: 210,
    harmonics: [0, 0.42, 0.95, 0.35, 0.85, 0.40, 0.48, 0.22, 0.26, 0.12, 0.10],
    subRatio: 0.5,
    subGain: 0.40,
    secondRatio: 1.25,
    secondGain: 0.32,
    chestHz: 175,
    chestQ: 2.6,
    intakeMinHz: 540,
    intakeMaxHz: 1550,
    lowpassMin: 740,
    lowpassMax: 2550,
    drive: 2.6,
    rumbleGain: 0.10,
    turbo: true,
    turboFreqMin: 1600,
    turboFreqMax: 4400,
    turboVol: 0.055,
  },
  // 1987 Porsche 959 — 2.85L Twin-Turbo Flat-6 (cultured boxer growl + refined twin turbos)
  flat6turbo: {
    baseFreq: 45,
    maxFreq: 185,
    harmonics: [0, 0.60, 0.42, 0.95, 0.34, 0.45, 0.52, 0.18, 0.14, 0.22],
    subRatio: 0.5,
    subGain: 0.42,
    secondRatio: 1.5,
    secondGain: 0.44,
    chestHz: 160,
    chestQ: 2.3,
    intakeMinHz: 460,
    intakeMaxHz: 1320,
    lowpassMin: 640,
    lowpassMax: 2150,
    drive: 2.0,
    rumbleGain: 0.09,
    turbo: true,
    turboFreqMin: 1450,
    turboFreqMax: 3700,
    turboVol: 0.048,
  },
  // 1986 Porsche 911 Turbo 930 — 3.3L Air-Cooled Single-Turbo Flat-6 (raw thumpy boxer + heavy turbo)
  flat6single: {
    baseFreq: 40,
    maxFreq: 172,
    harmonics: [0, 0.72, 0.48, 0.92, 0.42, 0.50, 0.44, 0.20, 0.15],
    subRatio: 0.5,
    subGain: 0.52,
    secondRatio: 1.5,
    secondGain: 0.48,
    chestHz: 138,
    chestQ: 2.6,
    intakeMinHz: 390,
    intakeMaxHz: 1120,
    lowpassMin: 560,
    lowpassMax: 1920,
    drive: 2.5,
    rumbleGain: 0.12,
    turbo: true,
    turboFreqMin: 1150,
    turboFreqMax: 3100,
    turboVol: 0.058,
  },
  // 1986 BMW M3 E30 — 2.3L S14 Inline-4 (crisp high-revving DTM individual-throttle bark)
  s14i4: {
    baseFreq: 56,
    maxFreq: 230,
    harmonics: [0, 0.52, 1.0, 0.22, 0.74, 0.18, 0.46, 0.12, 0.22],
    subRatio: 0.5,
    subGain: 0.24,
    secondRatio: 2.0,
    secondGain: 0.28,
    chestHz: 210,
    chestQ: 2.0,
    intakeMinHz: 600,
    intakeMaxHz: 1650,
    lowpassMin: 760,
    lowpassMax: 2400,
    drive: 1.9,
    rumbleGain: 0.06,
    turbo: false,
  },
  // 1988 Lotus Esprit Turbo — 2.2L Turbo Inline-4 (zippy mid-engine whistle + crisp 4-cyl)
  inline4turbo: {
    baseFreq: 54,
    maxFreq: 220,
    harmonics: [0, 0.55, 0.95, 0.24, 0.68, 0.22, 0.40, 0.14, 0.18],
    subRatio: 0.5,
    subGain: 0.26,
    secondRatio: 2.0,
    secondGain: 0.26,
    chestHz: 190,
    chestQ: 2.1,
    intakeMinHz: 540,
    intakeMaxHz: 1480,
    lowpassMin: 700,
    lowpassMax: 2250,
    drive: 2.0,
    rumbleGain: 0.07,
    turbo: true,
    turboFreqMin: 1700,
    turboFreqMax: 4100,
    turboVol: 0.05,
  },
};

function makeWarmSaturationCurve(amount = 2.0) {
  const n = 512;
  const curve = new Float32Array(n);
  const k = Math.max(0.5, amount);
  const norm = Math.tanh(k);
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / (n - 1) - 1;
    curve[i] = Math.tanh(x * k) / norm;
  }
  return curve;
}

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.musicBus = null;
    this.musicGain = null;
    this.delaySend = null;
    this.sfxGain = null;
    this.noiseBuffer = null;
    this.waveCache = new Map();

    // Shared GTA V-style continuous broadcast clock
    this.broadcastStartMs = performance.now();
    this.stationIndex = 0;
    this.isMusicPlaying = false;
    this.stepIndex = 0;
    this.currentTrackKey = '';
    this.nextNoteTime = 0;
    this.schedulerTimer = null;
    this.onTrackChange = null;

    // Volume preferences
    this.musicVolume = 0.58;
    this.engineVolume = 0.56;

    // Continuous realistic engine nodes
    this.engineRunning = false;
    this.engineProfile = null;
    this.engOscMain = null;
    this.engOscSecond = null;
    this.engOscSub = null;
    this.engRumbleSrc = null;
    this.engRumbleFilter = null;
    this.engRumbleGain = null;
    this.engChestFilter = null;
    this.engIntakeFilter = null;
    this.engLowpass = null;
    this.engMasterGain = null;

    // Turbo spool & wind rush & tire screech
    this.turboOsc = null;
    this.turboGain = null;
    this.windSrc = null;
    this.windGain = null;
    this.screechSource = null;
    this.screechGain = null;

    // Shift dip envelope & throttle history for exhaust lift-off burble
    this.shiftDip = 0;
    this.wasThrottle = false;
    this.lastBurbleTime = 0;
  }

  ensureContext() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();

      // Master bus with gentle glue compressor so music + engine never clip
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.knee.value = 18;
      comp.ratio.value = 3.5;
      comp.attack.value = 0.008;
      comp.release.value = 0.16;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.72;
      this.masterGain.connect(comp);
      comp.connect(this.ctx.destination);

      // Mastered Music Bus + lush warm echo/delay send
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicVolume * 0.62;
      this.musicGain.connect(this.masterGain);

      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = 1.0;
      this.musicBus.connect(this.musicGain);

      // Stereo-ish warm analog delay send for synthwave/city-pop depth
      const delay = this.ctx.createDelay(1.0);
      delay.delayTime.value = 0.24;
      const delayFb = this.ctx.createGain();
      delayFb.gain.value = 0.26;
      const delayLp = this.ctx.createBiquadFilter();
      delayLp.type = 'lowpass';
      delayLp.frequency.value = 2600;
      const delayWet = this.ctx.createGain();
      delayWet.gain.value = 0.28;

      this.delaySend = this.ctx.createGain();
      this.delaySend.gain.value = 1.0;
      this.delaySend.connect(delay);
      delay.connect(delayLp);
      delayLp.connect(delayFb);
      delayFb.connect(delay);
      delayLp.connect(delayWet);
      delayWet.connect(this.musicGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.68;
      this.sfxGain.connect(this.masterGain);

      // Pre-build white noise buffer
      const bufSize = this.ctx.sampleRate * 2.0;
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

  _getCylinderWave(profileKey, harmonics) {
    if (this.waveCache.has(profileKey)) return this.waveCache.get(profileKey);
    const real = new Float32Array(harmonics.length);
    const imag = new Float32Array(harmonics.length);
    for (let i = 1; i < harmonics.length; i++) {
      imag[i] = harmonics[i];
      // Slight phase variance adds warm mechanical body
      real[i] = harmonics[i] * ((i % 2 === 0) ? 0.14 : -0.1);
    }
    const wave = this.ctx.createPeriodicWave(real, imag, { disableNormalization: false });
    this.waveCache.set(profileKey, wave);
    return wave;
  }

  setMusicVolume(vol) {
    this.musicVolume = Math.max(0, Math.min(1, vol));
    if (this.ctx && this.musicGain) {
      this.musicGain.gain.setTargetAtTime(this.musicVolume * 0.62, this.ctx.currentTime, 0.04);
    }
  }

  setEngineVolume(vol) {
    this.engineVolume = Math.max(0, Math.min(1, vol));
  }

  getBroadcastTimeSec() {
    return (performance.now() - this.broadcastStartMs) / 1000;
  }

  getNowPlaying(stationIdx = this.stationIndex) {
    const station = RADIO_STATIONS[stationIdx] || RADIO_STATIONS[0];
    const live = getLiveBroadcastState(station, this.getBroadcastTimeSec());
    return {
      station,
      track: live ? live.track : null,
      live,
    };
  }

  setStation(index, { withStatic = false } = {}) {
    const nextIdx = ((index % RADIO_STATIONS.length) + RADIO_STATIONS.length) % RADIO_STATIONS.length;
    const changed = nextIdx !== this.stationIndex;
    this.stationIndex = nextIdx;
    const station = RADIO_STATIONS[this.stationIndex];

    if (withStatic && changed) {
      this.playRadioStatic();
    }

    if (station.id === 'off') {
      this.stopMusic();
      this.currentTrackKey = '';
      return this.getNowPlaying();
    }

    // Sync immediately to the live broadcast track & step!
    const live = getLiveBroadcastState(station, this.getBroadcastTimeSec());
    if (live) {
      this.stepIndex = live.totalSteps;
      this.currentTrackKey = `${station.id}:${live.trackIdx}`;
    }

    if (this.isMusicPlaying) {
      if (this.ctx) this.nextNoteTime = this.ctx.currentTime + (withStatic ? 0.12 : 0.04);
    } else if (this.engineRunning) {
      this.startMusic();
    }

    return this.getNowPlaying();
  }

  cycleStation({ withStatic = true } = {}) {
    return this.setStation(this.stationIndex + 1, { withStatic });
  }

  getCurrentStation() {
    return RADIO_STATIONS[this.stationIndex];
  }

  startMusic() {
    const station = RADIO_STATIONS[this.stationIndex];
    if (station.id === 'off') {
      this.stopMusic();
      return;
    }
    if (!this.ensureContext()) return;
    const live = getLiveBroadcastState(station, this.getBroadcastTimeSec());
    if (live) {
      this.stepIndex = live.totalSteps;
      this.currentTrackKey = `${station.id}:${live.trackIdx}`;
    }
    if (this.isMusicPlaying) return;
    this.isMusicPlaying = true;
    this.nextNoteTime = this.ctx.currentTime + 0.06;
    this.schedulerTimer = setInterval(() => this._scheduleMusic(), 32);
  }

  stopMusic() {
    this.isMusicPlaying = false;
    if (this.schedulerTimer) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
  }

  playRadioStatic() {
    if (!this.ensureContext() || !this.noiseBuffer) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2400, t);
    bp.frequency.exponentialRampToValueAtTime(1100, t + 0.16);
    bp.Q.value = 1.6;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.14, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.17);

    src.connect(bp);
    bp.connect(g);
    g.connect(this.sfxGain);
    src.start(t);
    src.stop(t + 0.18);
  }

  /* ========================================================================
     MULTI-SECTION MASTERED RADIO SEQUENCER (#17)
     ======================================================================== */

  _scheduleMusic() {
    if (!this.ctx || !this.isMusicPlaying) return;
    const station = RADIO_STATIONS[this.stationIndex];
    if (!station || !station.tracks || station.tracks.length === 0) return;

    const live = getLiveBroadcastState(station, this.getBroadcastTimeSec());
    if (!live) return;

    const trackKey = `${station.id}:${live.trackIdx}`;
    if (trackKey !== this.currentTrackKey) {
      this.currentTrackKey = trackKey;
      this.stepIndex = live.totalSteps;
      this.onTrackChange?.(station, live.track);
    }

    const track = live.track;
    const stepDur = 60 / track.bpm / 4;

    // Catch up cleanly if browser tab was backgrounded
    if (this.nextNoteTime < this.ctx.currentTime - 0.25) {
      this.nextNoteTime = this.ctx.currentTime + 0.04;
    }

    while (this.nextNoteTime < this.ctx.currentTime + 0.14) {
      const sectionIdx = Math.floor(this.stepIndex / 32) % track.sections.length;
      const stepInSec = this.stepIndex % 32;
      const section = track.sections[sectionIdx];
      this._playTrackStep(track, section, stepInSec, this.nextNoteTime, stepDur);
      this.nextNoteTime += stepDur;
      this.stepIndex += 1;
    }
  }

  _playTrackStep(track, section, step, t, stepDur) {
    const chordIdx = Math.floor(step / 8) % section.chords.length;
    const chord = section.chords[chordIdx];
    const style = track.style;

    // 1. Genre-Authentic Drum Kit + Bar-End Drum Fills
    const isFill = step >= 28;
    if (style === 'lofi') {
      if (step % 8 === 0 || step === 14 || step === 30) this._playKick(t, 0.24, 115);
      if (step % 8 === 4) this._playSnare(t, 0.11, 1100, false);
      if (step % 2 === 0) this._playHat(t, step % 4 === 2 ? 0.04 : 0.022);
    } else if (style === 'funk') {
      if (step % 4 === 0 || step === 10 || step === 26) this._playKick(t, 0.34, 145);
      if (step % 8 === 4) this._playClap(t, 0.17);
      if (step % 2 === 0) this._playHat(t, step % 4 === 2 ? 0.09 : 0.045);
      if (isFill && step === 30) this._playTom(t, 165, 0.16);
    } else if (style === 'rock') {
      if (step % 4 === 0 || step === 6 || step === 22) this._playKick(t, 0.36, 155);
      if (step % 8 === 4) this._playSnare(t, 0.21, 1850, true);
      if (step % 2 === 0) this._playHat(t, 0.075);
      if (isFill && (step === 29 || step === 30 || step === 31)) {
        this._playTom(t, 220 - (step - 29) * 42, 0.18);
      }
    } else if (style === 'synthwave') {
      if (step % 4 === 0) this._playKick(t, 0.36, 150);
      if (step % 8 === 4) this._playSnare(t, 0.22, 1650, true); // iconic gated 80s snare!
      if (step % 2 === 0) this._playHat(t, step % 4 === 2 ? 0.07 : 0.035);
      if (step === 30) this._playTom(t, 155, 0.16);
      if (step === 31) this._playTom(t, 118, 0.18);
    } else {
      // City-pop / OutRun jazz-fusion
      if (step % 4 === 0 || step === 14) this._playKick(t, 0.31, 138);
      if (step % 8 === 4) this._playSnare(t, 0.16, 1700, false);
      this._playHat(t, step % 2 === 0 ? 0.065 : 0.032);
      if (step === 31) this._playTom(t, 190, 0.14);
    }

    // 2. Bass Instrument
    const bassMidi = section.bass[step];
    if (bassMidi > 0) {
      const f = midiToFreq(bassMidi);
      if (track.bassInstr === 'slap') {
        this._playVoice(f, t, stepDur * 0.9, 'sawtooth', 0.17, 1350, 260, 0.005, 0.04);
        this._playVoice(f * 2, t, stepDur * 0.25, 'triangle', 0.07, 2200, 700, 0.003, 0);
      } else if (track.bassInstr === 'sub') {
        this._playVoice(f, t, stepDur * 2.2, 'sine', 0.22, 320, 180, 0.015, 0);
      } else if (track.bassInstr === 'rockbass') {
        this._playVoice(f, t, stepDur * 0.85, 'sawtooth', 0.18, 880, 260, 0.006, 0.02);
      } else {
        // Pulsing Juno synthwave bass
        this._playVoice(f, t, stepDur * 0.82, 'sawtooth', 0.17, 740, 220, 0.006, 0.06);
      }
    }

    // 3. Harmonic Chords / Pads / Funk Stabs
    if (style === 'funk' && (step % 8 === 2 || step % 8 === 6)) {
      for (const n of chord) {
        this._playVoice(midiToFreq(n), t, stepDur * 0.75, 'sawtooth', 0.055, 2100, 500, 0.005, 0.12);
      }
    } else if (step % 8 === 0) {
      const padDur = stepDur * 7.6;
      const padVol = style === 'lofi' ? 0.052 : 0.046;
      const padWave = track.padInstr === 'warmpad' ? 'sawtooth' : 'triangle';
      const padCut = style === 'lofi' ? 980 : 1650;
      for (const n of chord) {
        this._playVoice(midiToFreq(n), t, padDur, padWave, padVol, padCut, 450, 0.045, 0.16);
      }
    }

    // 4. Sparkling Arpeggio Layer (Synthwave & Fusion)
    if ((style === 'synthwave' || style === 'fusion') && step % 2 === 1) {
      const arpNote = chord[step % chord.length] + 12;
      this._playVoice(midiToFreq(arpNote), t, stepDur * 0.65, 'triangle', 0.042, 2600, 900, 0.005, 0.22);
    }

    // 5. Expressive Melodic Lead Instrument (with lush echo send!)
    const leadMidi = section.lead[step];
    if (leadMidi > 0) {
      const f = midiToFreq(leadMidi);
      if (track.leadInstr === 'epiano') {
        // Warm Yamaha DX7-style FM electric piano
        this._playVoice(f, t, stepDur * 1.9, 'sine', 0.13, 3200, 1400, 0.006, 0.28);
        this._playVoice(f * 2, t, stepDur * 0.55, 'sine', 0.055, 3600, 1600, 0.004, 0.22);
      } else if (track.leadInstr === 'bell') {
        this._playVoice(f, t, stepDur * 2.4, 'sine', 0.11, 3400, 1200, 0.008, 0.38);
        this._playVoice(f * 3, t, stepDur * 0.45, 'triangle', 0.032, 3400, 1000, 0.004, 0.30);
      } else if (track.leadInstr === 'clav') {
        this._playVoice(f, t, stepDur * 0.85, 'square', 0.095, 2500, 620, 0.004, 0.18);
      } else if (track.leadInstr === 'guitar') {
        // Singing 80s rock lead (detuned dual sawtooth + vibrato)
        this._playVoice(f, t, stepDur * 1.65, 'sawtooth', 0.095, 2700, 950, 0.01, 0.26, 5);
        this._playVoice(f, t, stepDur * 1.65, 'sawtooth', 0.075, 2300, 820, 0.01, 0.22, -6);
      } else if (track.leadInstr === 'brass') {
        this._playVoice(f, t, stepDur * 1.55, 'sawtooth', 0.09, 2100, 720, 0.022, 0.24, 4);
        this._playVoice(f, t, stepDur * 1.55, 'triangle', 0.08, 1900, 680, 0.022, 0.18, -4);
      } else {
        // Detuned Juno-106 synthwave lead
        this._playVoice(f, t, stepDur * 1.7, 'sawtooth', 0.085, 2200, 680, 0.014, 0.34, 7);
        this._playVoice(f, t, stepDur * 1.7, 'sawtooth', 0.075, 2000, 620, 0.014, 0.30, -7);
      }
    }
  }

  _playVoice(freq, t, dur, wave, peakGain, cutStart, cutEnd, attack = 0.008, delayAmt = 0.12, detuneCents = 0) {
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = wave;
    osc.frequency.setValueAtTime(freq, t);
    if (detuneCents) osc.detune.setValueAtTime(detuneCents, t);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutStart, t);
    filter.frequency.exponentialRampToValueAtTime(Math.max(160, cutEnd), t + dur);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(peakGain, t + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicBus);

    if (delayAmt > 0 && this.delaySend) {
      const send = this.ctx.createGain();
      send.gain.value = delayAmt;
      gain.connect(send);
      send.connect(this.delaySend);
    }

    osc.start(t);
    osc.stop(t + dur + 0.025);
  }

  _playKick(t, vol = 0.34, startHz = 148) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.frequency.setValueAtTime(startHz, t);
    osc.frequency.exponentialRampToValueAtTime(38, t + 0.12);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    osc.connect(gain);
    gain.connect(this.musicBus);
    osc.start(t);
    osc.stop(t + 0.17);
  }

  _playSnare(t, vol = 0.18, freq = 1600, gated = false) {
    if (!this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq, t);
    const dur = gated ? 0.21 : 0.12;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, t);
    if (gated) {
      gain.gain.setValueAtTime(vol * 0.72, t + 0.13);
      gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    } else {
      gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    }
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicBus);
    if (gated && this.delaySend) {
      const s = this.ctx.createGain();
      s.gain.value = 0.16;
      gain.connect(s);
      s.connect(this.delaySend);
    }
    src.start(t);
    src.stop(t + dur + 0.02);
  }

  _playClap(t, vol = 0.16) {
    if (!this.noiseBuffer) return;
    for (const offset of [0, 0.012, 0.024]) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1450, t + offset);
      bp.Q.value = 2.2;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(vol * (offset === 0.024 ? 1.0 : 0.6), t + offset);
      g.gain.exponentialRampToValueAtTime(0.001, t + offset + 0.09);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.musicBus);
      src.start(t + offset);
      src.stop(t + offset + 0.1);
    }
  }

  _playTom(t, startHz, vol = 0.16) {
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(startHz, t);
    osc.frequency.exponentialRampToValueAtTime(startHz * 0.45, t + 0.16);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    osc.connect(g);
    g.connect(this.musicBus);
    osc.start(t);
    osc.stop(t + 0.19);
  }

  _playHat(t, vol) {
    if (!this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(6800, t);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.042);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicBus);
    src.start(t);
    src.stop(t + 0.05);
  }

  /* ========================================================================
     REALISTIC MULTI-CYLINDER EXHAUST & TURBO ENGINE AUDIO (#16)
     ======================================================================== */

  _resolveEngineProfile(carAudioCfg) {
    const key = carAudioCfg?.type || 'flat12';
    return { key, ...(ENGINE_PROFILES[key] || ENGINE_PROFILES.s14i4) };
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
    const cylWave = this._getCylinderWave(p.key, p.harmonics);

    // 1. Custom cylinder firing-order oscillators (zero harsh raw sawtooth buzz!)
    this.engOscMain = this.ctx.createOscillator();
    this.engOscMain.setPeriodicWave(cylWave);
    this.engOscMain.frequency.setValueAtTime(p.baseFreq, now);

    this.engOscSecond = this.ctx.createOscillator();
    this.engOscSecond.setPeriodicWave(cylWave);
    this.engOscSecond.frequency.setValueAtTime(p.baseFreq * p.secondRatio, now);
    this.engOscSecond.detune.setValueAtTime(4, now);

    this.engOscSub = this.ctx.createOscillator();
    this.engOscSub.type = 'sine';
    this.engOscSub.frequency.setValueAtTime(p.baseFreq * p.subRatio, now);

    const mixIn = this.ctx.createGain();
    mixIn.gain.value = 0.85;

    const secondGain = this.ctx.createGain();
    secondGain.gain.value = p.secondGain;
    const subGain = this.ctx.createGain();
    subGain.gain.value = p.subGain;

    this.engOscMain.connect(mixIn);
    this.engOscSecond.connect(secondGain);
    secondGain.connect(mixIn);
    this.engOscSub.connect(subGain);
    subGain.connect(mixIn);

    // 2. Warm combustion rumble noise (bandpassed low exhaust texture)
    if (this.noiseBuffer) {
      this.engRumbleSrc = this.ctx.createBufferSource();
      this.engRumbleSrc.buffer = this.noiseBuffer;
      this.engRumbleSrc.loop = true;

      this.engRumbleFilter = this.ctx.createBiquadFilter();
      this.engRumbleFilter.type = 'bandpass';
      this.engRumbleFilter.frequency.setValueAtTime(p.chestHz * 1.15, now);
      this.engRumbleFilter.Q.value = 1.8;

      this.engRumbleGain = this.ctx.createGain();
      this.engRumbleGain.gain.setValueAtTime(p.rumbleGain, now);

      this.engRumbleSrc.connect(this.engRumbleFilter);
      this.engRumbleFilter.connect(this.engRumbleGain);
      this.engRumbleGain.connect(mixIn);
      this.engRumbleSrc.start(now);
    }

    // 3. Warm soft-clip tube/exhaust saturation
    const shaper = this.ctx.createWaveShaper();
    shaper.curve = makeWarmSaturationCurve(p.drive);
    shaper.oversample = '2x';
    mixIn.connect(shaper);

    // 4. Dual Formant Exhaust Body (warm chest + dynamic intake snarl) + warm roll-off
    this.engChestFilter = this.ctx.createBiquadFilter();
    this.engChestFilter.type = 'peaking';
    this.engChestFilter.frequency.setValueAtTime(p.chestHz, now);
    this.engChestFilter.Q.value = p.chestQ;
    this.engChestFilter.gain.value = 6.5;

    this.engIntakeFilter = this.ctx.createBiquadFilter();
    this.engIntakeFilter.type = 'peaking';
    this.engIntakeFilter.frequency.setValueAtTime(p.intakeMinHz, now);
    this.engIntakeFilter.Q.value = 1.9;
    this.engIntakeFilter.gain.value = 3.5;

    this.engLowpass = this.ctx.createBiquadFilter();
    this.engLowpass.type = 'lowpass';
    this.engLowpass.frequency.setValueAtTime(p.lowpassMin, now);
    this.engLowpass.Q.value = 0.85;

    this.engMasterGain = this.ctx.createGain();
    this.engMasterGain.gain.setValueAtTime(0.05, now);

    shaper.connect(this.engChestFilter);
    this.engChestFilter.connect(this.engIntakeFilter);
    this.engIntakeFilter.connect(this.engLowpass);
    this.engLowpass.connect(this.engMasterGain);
    this.engMasterGain.connect(this.sfxGain);

    this.engOscMain.start(now);
    this.engOscSecond.start(now);
    this.engOscSub.start(now);

    // 5. Live Turbo Spool Whistle (only on turbocharged legends!)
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

    // 6. Subtle Aerodynamic Wind Rush & Tire Screech
    if (this.noiseBuffer) {
      this.windSrc = this.ctx.createBufferSource();
      this.windSrc.buffer = this.noiseBuffer;
      this.windSrc.loop = true;
      const windLp = this.ctx.createBiquadFilter();
      windLp.type = 'bandpass';
      windLp.frequency.setValueAtTime(420, now);
      windLp.Q.value = 0.9;
      this.windGain = this.ctx.createGain();
      this.windGain.gain.setValueAtTime(0.0001, now);
      this.windSrc.connect(windLp);
      windLp.connect(this.windGain);
      this.windGain.connect(this.sfxGain);
      this.windSrc.start(now);

      this.screechSource = this.ctx.createBufferSource();
      this.screechSource.buffer = this.noiseBuffer;
      this.screechSource.loop = true;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1480, now);
      bp.Q.value = 7.0;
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

    if (isPaused || this.engineVolume <= 0.005) {
      this.engMasterGain.gain.setTargetAtTime(0.0001, now, 0.05);
      if (this.turboGain) this.turboGain.gain.setTargetAtTime(0.0001, now, 0.04);
      if (this.windGain) this.windGain.gain.setTargetAtTime(0.0001, now, 0.05);
      if (this.screechGain) this.screechGain.gain.setTargetAtTime(0.0001, now, 0.04);
      return;
    }

    // Subtle lift-off exhaust overrun burble when releasing gas at high RPM!
    if (this.wasThrottle && !throttle && rpmRatio > 0.62 && now - this.lastBurbleTime > 0.55) {
      this.lastBurbleTime = now;
      this._playExhaustPop(0.65);
    }
    this.wasThrottle = throttle;

    // Smooth decay of shift throttle-cut dip
    this.shiftDip *= 0.86;
    const clampedRpm = Math.max(0, Math.min(1.06, rpmRatio - this.shiftDip * 0.16));

    // Nonlinear realistic RPM pitch sweep
    const freq = p.baseFreq + (p.maxFreq - p.baseFreq) * Math.pow(clampedRpm, 1.08);
    this.engOscMain.frequency.setTargetAtTime(freq, now, 0.032);
    this.engOscSecond.frequency.setTargetAtTime(freq * p.secondRatio, now, 0.032);
    this.engOscSub.frequency.setTargetAtTime(freq * p.subRatio, now, 0.032);

    // Dynamic load filtering: intake opens wide under gas, warms & muffles on lift-off
    const loadBoost = throttle ? 1.0 : 0.45;
    const intakeHz = p.intakeMinHz + (p.intakeMaxHz - p.intakeMinHz) * clampedRpm;
    const lpHz = p.lowpassMin + (p.lowpassMax - p.lowpassMin) * clampedRpm * (0.68 + 0.32 * loadBoost);

    this.engIntakeFilter.frequency.setTargetAtTime(intakeHz, now, 0.045);
    this.engIntakeFilter.gain.setTargetAtTime(throttle ? 5.2 : 1.5, now, 0.05);
    this.engLowpass.frequency.setTargetAtTime(lpHz, now, 0.045);

    if (this.engRumbleFilter && this.engRumbleGain) {
      this.engRumbleFilter.frequency.setTargetAtTime(p.chestHz * (0.85 + clampedRpm * 1.1), now, 0.05);
      this.engRumbleGain.gain.setTargetAtTime(p.rumbleGain * (0.6 + clampedRpm * 0.9), now, 0.05);
    }

    // Balanced warm master engine level (never drowns out the radio!)
    const shiftCut = 1 - this.shiftDip * 0.42;
    const vol = (0.065 + clampedRpm * 0.095 + (throttle ? 0.032 : 0)) * shiftCut * this.engineVolume;
    this.engMasterGain.gain.setTargetAtTime(vol, now, 0.04);

    // Live Turbo Spool Whine under throttle
    if (this.turboOsc && this.turboGain) {
      const boost = throttle ? Math.max(0, (clampedRpm - 0.32) / 0.68) : 0;
      const tFreq = p.turboFreqMin + (p.turboFreqMax - p.turboFreqMin) * boost;
      this.turboOsc.frequency.setTargetAtTime(tFreq, now, 0.08);
      this.turboGain.gain.setTargetAtTime(boost * p.turboVol * this.engineVolume, now, 0.07);
    }

    // Subtle high-speed coastal wind rush
    if (this.windGain) {
      const wind = speedRatio > 0.55 ? (speedRatio - 0.55) * 0.075 : 0.0001;
      this.windGain.gain.setTargetAtTime(wind, now, 0.08);
    }

    // Tire screech on aggressive cornering
    if (this.screechGain) {
      const screechVol = driftIntensity > 0.32 ? Math.min(0.11, (driftIntensity - 0.32) * 0.17) : 0.0001;
      this.screechGain.gain.setTargetAtTime(screechVol, now, 0.04);
    }
  }

  /**
   * Brief authentic exhaust pop + rev-dip on gear upshift (plus turbo flutter on turbo cars!)
   */
  playGearShift(isTurbo = false) {
    if (!this.ctx || this.engineVolume <= 0.005) return;
    this.shiftDip = 0.85;
    this._playExhaustPop(0.85);
    if (isTurbo) {
      this.playTurboBlowoff();
    }
  }

  /**
   * Short signature exhaust blip when browsing supercars in the Garage!
   */
  playGarageRev(carAudioCfg) {
    if (!this.ctx || this.ctx.state !== 'running' || this.engineVolume <= 0.005) return;
    const p = this._resolveEngineProfile(carAudioCfg);
    const now = this.ctx.currentTime;
    const wave = this._getCylinderWave(p.key, p.harmonics);

    const osc = this.ctx.createOscillator();
    osc.setPeriodicWave(wave);
    osc.frequency.setValueAtTime(p.baseFreq * 1.15, now);
    osc.frequency.exponentialRampToValueAtTime(p.maxFreq * 0.72, now + 0.19);
    osc.frequency.exponentialRampToValueAtTime(p.baseFreq * 1.05, now + 0.48);

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(p.lowpassMin, now);
    lp.frequency.exponentialRampToValueAtTime(p.lowpassMax * 0.85, now + 0.19);
    lp.frequency.exponentialRampToValueAtTime(p.lowpassMin * 0.9, now + 0.48);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.11 * this.engineVolume, now + 0.06);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.50);

    osc.connect(lp);
    lp.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.52);

    if (p.turbo) {
      setTimeout(() => this.playTurboBlowoff(p.turboFreqMax * 0.8), 200);
    }
  }

  _playExhaustPop(intensity = 0.8) {
    if (!this.ctx || !this.noiseBuffer) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(420, t);
    lp.frequency.exponentialRampToValueAtTime(110, t + 0.09);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.12 * intensity * this.engineVolume, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.095);

    src.connect(lp);
    lp.connect(g);
    g.connect(this.sfxGain);
    src.start(t);
    src.stop(t + 0.1);
  }

  stopEngine() {
    this.engineRunning = false;
    const nodes = [
      this.engOscMain,
      this.engOscSecond,
      this.engOscSub,
      this.engRumbleSrc,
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
    this.engOscMain = null;
    this.engOscSecond = null;
    this.engOscSub = null;
    this.engRumbleSrc = null;
    this.turboOsc = null;
    this.turboGain = null;
    this.windSrc = null;
    this.windGain = null;
    this.screechSource = null;
    this.engMasterGain = null;
    this.screechGain = null;
  }

  /* ========================================================================
     ARCADE ONE-SHOT SOUND EFFECTS
     ======================================================================== */

  playTurboBlowoff(startFreq = 3200) {
    if (!this.ctx || !this.noiseBuffer || this.engineVolume <= 0.005) return;
    const now = this.ctx.currentTime;
    // Authentic 2-pulse wastegate flutter ("pssshh-tu-tu")
    [0, 0.07].forEach((offset, idx) => {
      const t = now + offset;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(startFreq * (idx === 0 ? 1 : 0.82), t);
      bp.frequency.exponentialRampToValueAtTime(1250, t + 0.085);
      bp.Q.value = 4.2;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime((idx === 0 ? 0.09 : 0.055) * this.engineVolume, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.sfxGain);
      src.start(t);
      src.stop(t + 0.1);
    });
  }

  playCountdown(isGo = false) {
    if (!this.ensureContext()) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(isGo ? 880 : 440, t);
    if (isGo) osc.frequency.setValueAtTime(1174.66, t + 0.1);
    g.gain.setValueAtTime(0.18, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + (isGo ? 0.36 : 0.16));
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + (isGo ? 0.38 : 0.18));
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

  playCrash() {
    if (!this.ensureContext() || !this.noiseBuffer) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(900, t);
    lp.frequency.exponentialRampToValueAtTime(140, t + 0.28);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.42, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.30);
    src.connect(lp);
    lp.connect(g);
    g.connect(this.sfxGain);
    src.start(t);
    src.stop(t + 0.31);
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

  playClick() {
    if (!this.ensureContext()) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(740, t);
    osc.frequency.exponentialRampToValueAtTime(980, t + 0.04);
    g.gain.setValueAtTime(0.1, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.06);
  }
}
