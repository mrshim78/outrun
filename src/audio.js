/**
 * COAST RUN '86 — Procedural Web Audio Synthesizer
 *
 * - 3 upbeat 1986 arcade FM/synthwave radio stations (zero external assets!)
 * - Distinct per-car engine harmonics (Flat-12, Twin-Turbo Flat-6, V12, Twin-Turbo V8, S14 Inline-4, Single-Turbo Flat-6, Turbo Inline-4, 1.6L DOHC Inline-4)
 * - Tire screech, turbo blow-off, near-miss chime, countdown, checkpoint, crash SFX
 */

export const RADIO_STATIONS = [
  { id: 'coastal', freq: '88.6 FM', name: 'COASTAL BREEZE', bpm: 126 },
  { id: 'pacific', freq: '94.2 FM', name: 'PACIFIC WAVE', bpm: 138 },
  { id: 'midnight', freq: '101.8 FM', name: 'MIDNIGHT HORIZON', bpm: 118 },
  { id: 'off', freq: 'OFF', name: 'ENGINE ONLY', bpm: 0 },
];

// Helper: MIDI note -> frequency (Hz)
function midiToFreq(m) {
  return 440 * Math.pow(2, (m - 69) / 12);
}

// 16-step musical patterns (32 steps = 2 bars, looping with chord progression)
const TRACKS = {
  // Bright, sunny jazz-fusion OutRun vibe (inspired by Magical Sound Shower)
  coastal: {
    bpm: 126,
    chords: [
      [53, 57, 60, 64], // Fmaj7
      [55, 59, 62, 67], // G6
      [52, 55, 59, 64], // Em7
      [57, 60, 64, 67], // Am7
    ],
    bass: [
      41, 0, 41, 48, 41, 0, 53, 48,
      43, 0, 43, 50, 43, 0, 55, 50,
      40, 0, 40, 47, 40, 0, 52, 47,
      45, 0, 45, 52, 45, 48, 50, 52,
    ],
    lead: [
      72, 0, 74, 76, 0, 79, 76, 74,
      71, 0, 74, 79, 0, 76, 74, 71,
      72, 0, 71, 67, 0, 71, 74, 76,
      72, 0, 69, 72, 74, 76, 79, 0,
    ],
    leadWave: 'triangle',
    bassWave: 'sawtooth',
  },

  // Energetic melodic driving synth-rock (inspired by Splash Wave)
  pacific: {
    bpm: 138,
    chords: [
      [57, 60, 64, 69], // Am
      [53, 57, 60, 65], // F
      [48, 52, 55, 60], // C
      [55, 59, 62, 67], // G
    ],
    bass: [
      45, 45, 57, 45, 45, 45, 55, 57,
      41, 41, 53, 41, 41, 41, 52, 53,
      36, 36, 48, 36, 36, 36, 47, 48,
      43, 43, 55, 43, 43, 47, 50, 55,
    ],
    lead: [
      81, 0, 79, 76, 79, 81, 0, 84,
      77, 0, 76, 72, 74, 76, 0, 77,
      79, 0, 76, 72, 76, 79, 0, 81,
      79, 76, 74, 71, 74, 76, 79, 0,
    ],
    leadWave: 'sawtooth',
    bassWave: 'square',
  },

  // Dreamy synthwave sunset cruiser (Passing Breeze meets 80s Outrun)
  midnight: {
    bpm: 118,
    chords: [
      [50, 53, 57, 62], // Dm
      [46, 50, 53, 58], // Bb
      [48, 52, 55, 60], // C
      [45, 48, 52, 57], // Am
    ],
    bass: [
      38, 38, 50, 38, 38, 38, 50, 38,
      34, 34, 46, 34, 34, 34, 46, 34,
      36, 36, 48, 36, 36, 36, 48, 36,
      33, 33, 45, 33, 36, 38, 40, 45,
    ],
    lead: [
      74, 0, 0, 77, 76, 0, 74, 72,
      70, 0, 0, 74, 72, 0, 70, 69,
      72, 0, 0, 76, 79, 0, 76, 74,
      72, 0, 69, 0, 72, 74, 0, 0,
    ],
    leadWave: 'sawtooth',
    bassWave: 'sawtooth',
  },
};

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.noiseBuffer = null;

    this.stationIndex = 0;
    this.isMusicPlaying = false;
    this.stepIndex = 0;
    this.nextNoteTime = 0;
    this.schedulerTimer = null;

    // Continuous engine & tire nodes
    this.engineRunning = false;
    this.engineOsc1 = null;
    this.engineOsc2 = null;
    this.engineSub = null;
    this.engineGain = null;
    this.engineFilter = null;
    this.turboOsc = null;
    this.turboGain = null;
    this.screechSource = null;
    this.screechGain = null;
    this.carAudioCfg = null;
  }

  ensureContext() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.52;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.42;
      this.musicGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.62;
      this.sfxGain.connect(this.masterGain);

      // Pre-build reusable white noise buffer for drums, screech & crashes
      const bufSize = this.ctx.sampleRate * 1.5;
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

  setStation(index) {
    this.stationIndex = ((index % RADIO_STATIONS.length) + RADIO_STATIONS.length) % RADIO_STATIONS.length;
    if (this.isMusicPlaying) {
      if (RADIO_STATIONS[this.stationIndex].id === 'off') {
        this.stopMusic();
      } else {
        this.stepIndex = 0;
        if (this.ctx) this.nextNoteTime = this.ctx.currentTime + 0.05;
      }
    } else if (RADIO_STATIONS[this.stationIndex].id !== 'off' && this.engineRunning) {
      this.startMusic();
    }
    return RADIO_STATIONS[this.stationIndex];
  }

  cycleStation() {
    return this.setStation(this.stationIndex + 1);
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
    if (this.isMusicPlaying) return;
    this.isMusicPlaying = true;
    this.stepIndex = 0;
    this.nextNoteTime = this.ctx.currentTime + 0.06;
    this.schedulerTimer = setInterval(() => this._scheduleMusic(), 35);
  }

  stopMusic() {
    this.isMusicPlaying = false;
    if (this.schedulerTimer) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
  }

  _scheduleMusic() {
    if (!this.ctx || !this.isMusicPlaying) return;
    const station = RADIO_STATIONS[this.stationIndex];
    const track = TRACKS[station.id];
    if (!track) return;

    const secondsPer16th = 60 / track.bpm / 4;
    while (this.nextNoteTime < this.ctx.currentTime + 0.14) {
      this._playStep(track, this.stepIndex, this.nextNoteTime, secondsPer16th);
      this.nextNoteTime += secondsPer16th;
      this.stepIndex = (this.stepIndex + 1) % 32;
    }
  }

  _playStep(track, step, t, stepDur) {
    const chordIdx = Math.floor(step / 8) % track.chords.length;

    // 1. Drums (80s punchy kick + crisp snare + 16th hi-hat)
    if (step % 4 === 0) {
      this._playKick(t);
    }
    if (step % 8 === 4) {
      this._playSnare(t);
    }
    if (step % 2 === 0) {
      this._playHat(t, step % 4 === 2 ? 0.11 : 0.055);
    }

    // 2. Driving Bassline
    const bassMidi = track.bass[step];
    if (bassMidi > 0) {
      this._playSynthNote(midiToFreq(bassMidi), t, stepDur * 0.85, track.bassWave, 0.16, 650);
    }

    // 3. Pad Chord on beat 1 of each bar
    if (step % 8 === 0) {
      const chord = track.chords[chordIdx];
      for (const note of chord) {
        this._playSynthNote(midiToFreq(note), t, stepDur * 7.2, 'triangle', 0.045, 1600, 0.04);
      }
    }

    // 4. Sparkling Arpeggio accent
    if (step % 2 === 1) {
      const chord = track.chords[chordIdx];
      const arpNote = chord[step % chord.length] + 12;
      this._playSynthNote(midiToFreq(arpNote), t, stepDur * 0.6, 'sine', 0.045, 2400);
    }

    // 5. Melodic Synth Lead
    const leadMidi = track.lead[step];
    if (leadMidi > 0) {
      this._playSynthNote(midiToFreq(leadMidi), t, stepDur * 1.45, track.leadWave, 0.11, 2200, 0.01);
    }
  }

  _playSynthNote(freq, t, dur, wave, peakGain, cutoff, attack = 0.008) {
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = wave;
    osc.frequency.setValueAtTime(freq, t);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff, t);
    filter.frequency.exponentialRampToValueAtTime(Math.max(220, cutoff * 0.35), t + dur);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(peakGain, t + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);

    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  _playKick(t) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.frequency.setValueAtTime(145, t);
    osc.frequency.exponentialRampToValueAtTime(38, t + 0.12);
    gain.gain.setValueAtTime(0.35, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start(t);
    osc.stop(t + 0.16);
  }

  _playSnare(t) {
    if (!this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1500, t);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.18, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    src.start(t);
    src.stop(t + 0.13);
  }

  _playHat(t, vol) {
    if (!this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(6500, t);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    src.start(t);
    src.stop(t + 0.05);
  }

  /* ========================================================================
     ENGINE & TIRE CONTINUOUS AUDIO
     ======================================================================== */

  startEngine(carAudioCfg) {
    if (!this.ensureContext()) return;
    this.stopEngine();
    this.carAudioCfg = carAudioCfg;
    this.engineRunning = true;

    const now = this.ctx.currentTime;
    this.engineOsc1 = this.ctx.createOscillator();
    this.engineOsc2 = this.ctx.createOscillator();
    this.engineSub = this.ctx.createOscillator();
    this.engineFilter = this.ctx.createBiquadFilter();
    this.engineGain = this.ctx.createGain();

    this.engineOsc1.type = carAudioCfg.osc1Wave || 'sawtooth';
    this.engineOsc2.type = carAudioCfg.osc2Wave || (carAudioCfg.type === 'flat12' ? 'triangle' : 'sawtooth');
    this.engineSub.type = 'sine';

    this.engineOsc1.frequency.setValueAtTime(carAudioCfg.baseFreq, now);
    this.engineOsc2.frequency.setValueAtTime(carAudioCfg.baseFreq * carAudioCfg.harmonicRatio, now);
    this.engineSub.frequency.setValueAtTime(carAudioCfg.baseFreq * 0.5, now);
    if (carAudioCfg.detune) {
      this.engineOsc2.detune.setValueAtTime(carAudioCfg.detune, now);
    }

    this.engineFilter.type = 'lowpass';
    this.engineFilter.frequency.setValueAtTime(360, now);
    this.engineFilter.Q.value = carAudioCfg.filterQ ?? 3.2;

    this.engineGain.gain.setValueAtTime(0.08, now);

    const osc2Gain = this.ctx.createGain();
    osc2Gain.gain.value = carAudioCfg.osc2Gain ?? 0.45;
    const subGain = this.ctx.createGain();
    subGain.gain.value = carAudioCfg.subGain ?? 0.4;

    this.engineOsc1.connect(this.engineFilter);
    this.engineOsc2.connect(osc2Gain);
    osc2Gain.connect(this.engineFilter);
    this.engineSub.connect(subGain);
    subGain.connect(this.engineFilter);
    this.engineFilter.connect(this.engineGain);
    this.engineGain.connect(this.sfxGain);

    this.engineOsc1.start(now);
    this.engineOsc2.start(now);
    this.engineSub.start(now);

    // Subtle continuous turbocharger spool whine for forced-induction supercars
    if (carAudioCfg.turbo) {
      this.turboOsc = this.ctx.createOscillator();
      this.turboOsc.type = 'sine';
      this.turboOsc.frequency.setValueAtTime((carAudioCfg.turboPitch || 3400) * 0.42, now);
      this.turboGain = this.ctx.createGain();
      this.turboGain.gain.setValueAtTime(0.0001, now);
      this.turboOsc.connect(this.turboGain);
      this.turboGain.connect(this.sfxGain);
      this.turboOsc.start(now);
    }

    // Tire screech loop
    if (this.noiseBuffer) {
      this.screechSource = this.ctx.createBufferSource();
      this.screechSource.buffer = this.noiseBuffer;
      this.screechSource.loop = true;

      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1450, now);
      bp.Q.value = 6.5;

      this.screechGain = this.ctx.createGain();
      this.screechGain.gain.setValueAtTime(0.0001, now);

      this.screechSource.connect(bp);
      bp.connect(this.screechGain);
      this.screechGain.connect(this.sfxGain);
      this.screechSource.start(now);
    }
  }

  updateEngine(rpmRatio, throttle, driftIntensity, isPaused = false) {
    if (!this.ctx || !this.engineRunning || !this.carAudioCfg) return;
    const now = this.ctx.currentTime;

    if (isPaused) {
      this.engineGain.gain.setTargetAtTime(0.0001, now, 0.05);
      if (this.turboGain) this.turboGain.gain.setTargetAtTime(0.0001, now, 0.04);
      if (this.screechGain) this.screechGain.gain.setTargetAtTime(0.0001, now, 0.04);
      return;
    }

    const cfg = this.carAudioCfg;
    const clampedRpm = Math.max(0, Math.min(1.08, rpmRatio));
    const freq = cfg.baseFreq + (cfg.maxFreq - cfg.baseFreq) * clampedRpm;
    this.engineOsc1.frequency.setTargetAtTime(freq, now, 0.035);
    this.engineOsc2.frequency.setTargetAtTime(freq * cfg.harmonicRatio, now, 0.035);
    this.engineSub.frequency.setTargetAtTime(freq * 0.5, now, 0.035);

    const cutoff = 280 + clampedRpm * 1350 + (throttle ? 320 : 0);
    this.engineFilter.frequency.setTargetAtTime(cutoff, now, 0.04);

    const vol = 0.075 + clampedRpm * 0.095 + (throttle ? 0.035 : 0);
    this.engineGain.gain.setTargetAtTime(vol, now, 0.04);

    if (this.turboOsc && this.turboGain) {
      const baseTurbo = cfg.turboPitch || 3400;
      const spoolPitch = baseTurbo * (0.38 + clampedRpm * 0.62);
      const boostActive = throttle && clampedRpm > 0.42;
      const spoolVol = boostActive ? Math.min(0.022, (clampedRpm - 0.42) * 0.036) : 0.0001;
      this.turboOsc.frequency.setTargetAtTime(spoolPitch, now, 0.06);
      this.turboGain.gain.setTargetAtTime(spoolVol, now, 0.08);
    }

    if (this.screechGain) {
      const screechVol = driftIntensity > 0.25 ? Math.min(0.14, (driftIntensity - 0.25) * 0.2) : 0.0001;
      this.screechGain.gain.setTargetAtTime(screechVol, now, 0.04);
    }
  }

  stopEngine() {
    this.engineRunning = false;
    const nodes = [this.engineOsc1, this.engineOsc2, this.engineSub, this.turboOsc, this.screechSource];
    for (const n of nodes) {
      if (n) {
        try { n.stop(); } catch (_) {}
        try { n.disconnect(); } catch (_) {}
      }
    }
    this.engineOsc1 = null;
    this.engineOsc2 = null;
    this.engineSub = null;
    this.turboOsc = null;
    this.turboGain = null;
    this.screechSource = null;
    this.engineGain = null;
    this.screechGain = null;
  }

  /* ========================================================================
     ARCADE ONE-SHOT SOUND EFFECTS
     ======================================================================== */

  playTurboBlowoff() {
    if (!this.ctx || !this.noiseBuffer) return;
    const t = this.ctx.currentTime;
    const startPitch = this.carAudioCfg?.turboPitch || 3400;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(startPitch, t);
    bp.frequency.exponentialRampToValueAtTime(Math.max(1100, startPitch * 0.42), t + 0.16);
    bp.Q.value = 4;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.12, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.17);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.sfxGain);
    src.start(t);
    src.stop(t + 0.18);
  }

  playCountdown(isGo = false) {
    if (!this.ensureContext()) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'square';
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
      g.gain.setValueAtTime(0.15, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + (i === melody.length - 1 ? 0.55 : 0.18));
      osc.connect(lp);
      lp.connect(g);
      g.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.58);
    });
    this.playCrowdApplause(4.2);
  }

  /**
   * Procedural F1 stadium crowd roar + layered clapping applause!
   */
  playCrowdApplause(durationSec = 4.0) {
    if (!this.ensureContext() || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;

    // 1. Warm roaring crowd swell (bandpass-filtered noise)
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

    // 2. Dense layered hand-claps across the grandstands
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
