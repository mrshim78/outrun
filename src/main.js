/**
 * MIATA RUN — Main Controller, Genesis Arcade HUD, Course Map, Garage & Controls
 */

import { CARS, drawGaragePreview } from './cars.js';
import { AudioEngine, RADIO_STATIONS } from './audio.js';
import { OutRunEngine, formatLapTime } from './engine.js';
import { HapticsController, TiltSteeringController, isMobileTouchDevice } from './mobile.js';

const STORAGE_KEY_BEST = 'outrun86_best_score_v1';
const STORAGE_KEY_HIGHSCORES = 'miatarun_highscores_v1';
const STORAGE_KEY_LAST_INITIALS = 'miatarun_last_initials_v1';
const STORAGE_KEY_UNIT = 'outrun86_speed_unit_v1';
const STORAGE_KEY_MUSIC_VOL = 'outrun86_music_vol_v1';
const STORAGE_KEY_ENGINE = 'outrun86_engine_audio_v1';
const STORAGE_KEY_DIFFICULTY = 'miatarun_difficulty_v1';
const MAX_HIGHSCORES = 10;
const INITIALS_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

const isCoarsePointer = () => isMobileTouchDevice() || window.innerWidth <= 900;

// DOM References
const shell = document.getElementById('game-shell');
const canvas = document.getElementById('game-canvas');
const previewCanvas = document.getElementById('car-preview-canvas');
const previewCtx = previewCanvas.getContext('2d');
const minimapCanvas = document.getElementById('hud-minimap');
const minimapCtx = minimapCanvas.getContext('2d');
const courseMapCanvas = document.getElementById('finish-course-map');
const courseMapCtx = courseMapCanvas.getContext('2d');

const screenTitle = document.getElementById('screen-title');
const screenSelect = document.getElementById('screen-select');
const screenPause = document.getElementById('screen-pause');
const screenFinish = document.getElementById('screen-finish');

const hud = document.getElementById('hud');
const hudTime = document.getElementById('hud-time');
const hudScore = document.getElementById('hud-score');
const hudLap = document.getElementById('hud-lap');
const hudStageNum = document.getElementById('hud-stage-num');
const hudStage = document.getElementById('hud-stage');
const hudProgressFill = document.getElementById('hud-progress-fill');
const hudGear = document.getElementById('hud-gear');
const hudDraftWrap = document.getElementById('hud-draft-wrap');
const hudDraftLbl = document.getElementById('hud-draft-lbl');
const hudDraftFill = document.getElementById('hud-draft-fill');
const btnHudBoost = document.getElementById('btn-hud-boost');
const hudBoostLabel = document.getElementById('hud-boost-label');
const hudBoostFill = document.getElementById('hud-boost-fill');
const hudSpeed = document.getElementById('hud-speed');
const btnHudUnit = document.getElementById('btn-hud-unit');
const hudRpmSegments = Array.from(document.querySelectorAll('#hud-rpm-bar span'));
const hudRadioLabel = document.getElementById('hud-radio-label');
const btnHudRadio = document.getElementById('btn-hud-radio');
const btnHudEngine = document.getElementById('btn-hud-engine');
const hudEngineIcon = document.getElementById('hud-engine-icon');
const btnHudAutogas = document.getElementById('btn-hud-autogas');
const btnHudPause = document.getElementById('btn-hud-pause');
const btnHudHome = document.getElementById('btn-hud-home');

const hudBanner = document.getElementById('hud-banner');
const hudBannerTitle = document.getElementById('hud-banner-title');
const hudBannerSub = document.getElementById('hud-banner-sub');
const f1StartLightsEl = document.getElementById('f1-start-lights');
const f1StartLamps = Array.from(document.querySelectorAll('#f1-start-lights .f1-lamp'));
const hudForkPrompt = document.getElementById('hud-fork-prompt');
const forkLeftPill = hudForkPrompt.querySelector('.fork-left');
const forkRightPill = hudForkPrompt.querySelector('.fork-right');
const forkLeftName = document.getElementById('fork-left-name');
const forkRightName = document.getElementById('fork-right-name');
const hudToast = document.getElementById('hud-toast');
const hudNowPlaying = document.getElementById('hud-now-playing');
const npIcon = document.getElementById('np-icon');
const npFreq = document.getElementById('np-freq');
const npStation = document.getElementById('np-station');
const npTrack = document.getElementById('np-track');

const radioWheelOverlay = document.getElementById('radio-wheel-overlay');
const ingameRetroStereoEl = document.getElementById('ingame-retro-stereo');
const btnWheelEngine = document.getElementById('btn-wheel-engine');
const btnWheelClose = document.getElementById('btn-wheel-close');

const touchControls = document.getElementById('touch-controls');
const touchSteerLeft = document.getElementById('touch-steer-left');
const touchSteerRight = document.getElementById('touch-steer-right');
const touchSteerPad = document.getElementById('touch-steer-pad');
const touchTiltHud = document.getElementById('touch-tilt-hud');
const tiltIndicatorDot = document.getElementById('tilt-indicator-dot');
const steerKnob = document.getElementById('steer-knob');
const steerIndLeft = document.getElementById('steer-ind-left');
const steerIndRight = document.getElementById('steer-ind-right');
const touchBoost = document.getElementById('touch-boost');
const touchBoostCount = document.getElementById('touch-boost-count');
const touchBrake = document.getElementById('touch-brake');
const touchGas = document.getElementById('touch-gas');
const touchGasSub = document.getElementById('touch-gas-sub');

// Select screen elements
const carTabsEl = document.getElementById('car-tabs');
const btnCarPrev = document.getElementById('btn-car-prev');
const btnCarNext = document.getElementById('btn-car-next');
const carCounterEl = document.getElementById('car-carousel-counter');
const carStatusEl = document.getElementById('car-carousel-status');
const colorSwatchesEl = document.getElementById('color-swatches');
const colorNameLabel = document.getElementById('color-name-label');
const carYearBadge = document.getElementById('car-year-badge');
const carNameEl = document.getElementById('car-name');
const carEngineSpecEl = document.getElementById('car-engine-spec');
const statSpeed = document.getElementById('stat-speed');
const statSpeedVal = document.getElementById('stat-speed-val');
const statAccel = document.getElementById('stat-accel');
const statAccelVal = document.getElementById('stat-accel-val');
const statHandling = document.getElementById('stat-handling');
const statHandlingVal = document.getElementById('stat-handling-val');
const statGrip = document.getElementById('stat-grip');
const statGripVal = document.getElementById('stat-grip-val');
const retroStereoEl = document.getElementById('retro-stereo');
const chkEngineAudio = document.getElementById('chk-engine-audio');
const chkAutogas = document.getElementById('chk-autogas');
const chkHaptics = document.getElementById('chk-haptics');
const btnSteerButtons = document.getElementById('btn-steer-buttons');
const btnSteerPad = document.getElementById('btn-steer-pad');
const btnSteerTilt = document.getElementById('btn-steer-tilt');
const selectTiltBar = document.getElementById('select-tilt-bar');
const selectTiltSens = document.getElementById('select-tilt-sens');
const selectTiltSensVal = document.getElementById('select-tilt-sens-val');
const btnSelectRecenter = document.getElementById('btn-select-recenter');
const selectTiltNotice = document.getElementById('select-tilt-notice');
const diffDescEl = document.getElementById('diff-desc');
const btnDiffEasy = document.getElementById('btn-diff-easy');
const btnDiffMedium = document.getElementById('btn-diff-medium');
const btnDiffHard = document.getElementById('btn-diff-hard');
const btnUnitKmh = document.getElementById('btn-unit-kmh');
const btnUnitMph = document.getElementById('btn-unit-mph');
const titleOpenMetaEl = document.getElementById('title-open-meta');
const titleTopScoresPanelEl = document.getElementById('title-top-scores');
const titleTopScoresBodyEl = document.getElementById('title-top-scores-body');
const btnOpenHighscores = document.getElementById('btn-open-highscores');
const screenHighscores = document.getElementById('screen-highscores');
const highscoresTableBody = document.getElementById('highscores-table-body');
const highscoresEmpty = document.getElementById('highscores-empty');
const btnHighscoresClose = document.getElementById('btn-highscores-close');

// Pause & Finish elements
const btnPauseRadio = document.getElementById('btn-pause-radio');
const btnPauseEngine = document.getElementById('btn-pause-engine');
const btnPauseSteerButtons = document.getElementById('btn-pause-steer-buttons');
const btnPauseSteerPad = document.getElementById('btn-pause-steer-pad');
const btnPauseSteerTilt = document.getElementById('btn-pause-steer-tilt');
const chkPauseHaptics = document.getElementById('chk-pause-haptics');
const pauseTiltBar = document.getElementById('pause-tilt-bar');
const pauseTiltSens = document.getElementById('pause-tilt-sens');
const pauseTiltSensVal = document.getElementById('pause-tilt-sens-val');
const btnPauseRecenter = document.getElementById('btn-pause-recenter');
const pauseTiltNotice = document.getElementById('pause-tilt-notice');
const finishTrophy = document.getElementById('finish-trophy');
const finishBadge = document.getElementById('finish-badge');
const finishTitle = document.getElementById('finish-title');
const finishSubtitle = document.getElementById('finish-subtitle');
const finishLapSplits = document.getElementById('finish-lap-splits');
const finishInitialsBox = document.getElementById('finish-initials-box');
const finishLeaderboardWrap = document.getElementById('finish-leaderboard-wrap');
const finishHighscoresBody = document.getElementById('finish-highscores-body');
const btnSaveInitials = document.getElementById('btn-save-initials');
const initialsSlots = Array.from(document.querySelectorAll('#finish-initials-box .initials-slot'));
const initialsArrows = Array.from(document.querySelectorAll('#finish-initials-box .initials-arrow'));
const resScore = document.getElementById('res-score');
const resBest = document.getElementById('res-best');
const resTotalTime = document.getElementById('res-total-time');
const resTimeBonus = document.getElementById('res-time-bonus');
const resNearMisses = document.getElementById('res-near-misses');
const resTopSpeed = document.getElementById('res-top-speed');

// App State
const audio = new AudioEngine();
const haptics = new HapticsController();
const tilt = new TiltSteeringController({
  onStateChange() {
    syncMobileControlUI();
  },
  onTiltUpdate(steerVal) {
    updateTiltHudIndicator(steerVal);
  },
});
let uiState = 'title'; // 'title' | 'select' | 'racing' | 'paused' | 'finish'
let selectedCarIndex = 0;
let selectedColorIndices = CARS.map(() => 0);
let autoGasEnabled = isCoarsePointer();
let useMph = loadSpeedUnit() === 'mph';
let timerDifficulty = loadTimerDifficulty();
let highScores = loadHighScores();
let bestScore = Math.max(loadBestScore(), highScores[0]?.score || 0);
let finishScoreSaved = false;
let pendingFinishScore = 0;
let activeInitialSlot = 0;
let initialsChars = loadLastInitials().split('');
let highscoresModalOpen = false;

let bannerTimeout = null;
let toastTimeout = null;
let nowPlayingTimeout = null;
let finishOverlayTimeout = null;
let tiltNoticeTimeout = null;
let radioWheelOpen = false;
let lastActiveRadioIdx = 0;
const stereoControllers = [];

// Restore saved music volume & engine audio toggle, and subscribe to live song transitions
let engineAudioEnabled = loadEngineAudioEnabled();
audio.setEngineEnabled(engineAudioEnabled);
audio.setMusicVolume(loadMusicVolume());
audio.onTrackChange = (station, track) => {
  refreshRadioUI();
  if (uiState === 'racing') {
    showNowPlaying(station, track);
  }
};

// Input states
const keys = { left: false, right: false, gas: false, brake: false };
const touchState = {
  steer: 0,
  steerPointerId: null,
  steerLeft: false,
  steerRight: false,
  gas: false,
  brake: false,
};

const engine = new OutRunEngine(canvas, audio, {
  onStageChange(stage, stageIdx, routeIds) {
    hudStageNum.textContent = String(stageIdx + 1);
    hudStage.textContent = stage.name;
    drawHudMiniPyramid(routeIds || ['beach']);
  },
  onBanner(title, sub, durationSec = 1.6, kind = 'checkpoint') {
    showBanner(title, sub, durationSec, kind);
  },
  onCountdownLights(stage) {
    updateF1StartLights(stage);
  },
  onToast(text) {
    showToast(text);
  },
  onGearShift() {
    haptics.gearShift();
  },
  onNearMiss() {
    haptics.nearMiss();
  },
  onCheckpoint() {
    haptics.checkpoint();
  },
  onCollision(severity) {
    haptics.collision(severity);
  },
  onBoostPickup(charges, _collected, max) {
    haptics.boostPickup();
    showToast(`⚡ BOOST READY! (${charges}/${max})`, { variant: 'boost-ready', durationMs: 1850 });
  },
  onBoostActivate() {
    haptics.boostActivate();
    showToast('⚡ NITRO BOOST!');
  },
  onForkPrompt(visible, leftLabel = '', rightLabel = '', selected = 'left') {
    if (!visible) {
      hudForkPrompt.classList.add('hidden');
      return;
    }
    hudForkPrompt.classList.remove('hidden');
    forkLeftName.textContent = leftLabel;
    forkRightName.textContent = rightLabel;
    forkLeftPill.classList.toggle('selected', selected === 'left');
    forkRightPill.classList.toggle('selected', selected === 'right');
  },
  onRaceEnd(summary) {
    if (summary.finished) {
      haptics.victory();
    }
    if (summary.score > bestScore) {
      bestScore = summary.score;
      saveBestScore(bestScore);
    }
    renderTitleTopScores();
    clearTimeout(finishOverlayTimeout);
    finishOverlayTimeout = setTimeout(() => {
      showFinishScreen(summary);
    }, summary.finished ? 3500 : 1800);
  },
});

function loadBestScore() {
  try {
    return Math.max(0, parseInt(localStorage.getItem(STORAGE_KEY_BEST) || '0', 10) || 0);
  } catch (_) {
    return 0;
  }
}

function saveBestScore(val) {
  try {
    localStorage.setItem(STORAGE_KEY_BEST, String(val));
  } catch (_) {}
}

function loadHighScores() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_HIGHSCORES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => item && typeof item.score === 'number' && Number.isFinite(item.score) && item.score > 0)
      .map((item) => ({
        initials: String(item.initials || 'AAA').toUpperCase().replace(/[^A-Z]/g, '').padEnd(3, 'A').slice(0, 3),
        score: Math.floor(item.score),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, MAX_HIGHSCORES);
  } catch (_) {
    return [];
  }
}

function saveHighScores(list) {
  try {
    localStorage.setItem(STORAGE_KEY_HIGHSCORES, JSON.stringify(list.slice(0, MAX_HIGHSCORES)));
  } catch (_) {}
}

function loadLastInitials() {
  try {
    const raw = (localStorage.getItem(STORAGE_KEY_LAST_INITIALS) || 'AAA').toUpperCase().replace(/[^A-Z]/g, '');
    return raw.padEnd(3, 'A').slice(0, 3);
  } catch (_) {
    return 'AAA';
  }
}

function saveLastInitials(str) {
  try {
    localStorage.setItem(STORAGE_KEY_LAST_INITIALS, str.slice(0, 3));
  } catch (_) {}
}

function isTopTenScore(score) {
  const s = Math.floor(score || 0);
  if (s <= 0) return false;
  if (highScores.length < MAX_HIGHSCORES) return true;
  return s > highScores[highScores.length - 1].score;
}

function addHighScore(initials, score) {
  const clean = String(initials || 'AAA').toUpperCase().replace(/[^A-Z]/g, '').padEnd(3, 'A').slice(0, 3);
  const entry = { initials: clean, score: Math.floor(score || 0) };
  highScores = [...highScores, entry].sort((a, b) => b.score - a.score).slice(0, MAX_HIGHSCORES);
  saveHighScores(highScores);
  saveLastInitials(clean);
  if (entry.score > bestScore) {
    bestScore = entry.score;
    saveBestScore(bestScore);
  }
  renderTitleTopScores();
  return highScores.indexOf(entry);
}

function renderHighScoresTable(tbodyEl, highlightIdx = -1) {
  if (!tbodyEl) return;
  tbodyEl.innerHTML = highScores
    .map((entry, idx) => {
      const rank = idx + 1;
      const cls = [
        rank <= 3 ? `rank-${rank}` : '',
        idx === highlightIdx ? 'is-new' : '',
      ].filter(Boolean).join(' ');
      return `<tr class="${cls}">
        <td>${rank}</td>
        <td class="hs-col-initials">${entry.initials}</td>
        <td class="hs-col-score">${String(entry.score).padStart(8, '0')}</td>
      </tr>`;
    })
    .join('');
}

function openHighScoresModal() {
  highscoresModalOpen = true;
  highScores = loadHighScores();
  renderHighScoresTable(highscoresTableBody, -1);
  if (highscoresEmpty) highscoresEmpty.classList.toggle('hidden', highScores.length > 0);
  if (screenHighscores) screenHighscores.classList.remove('hidden');
}

function closeHighScoresModal() {
  highscoresModalOpen = false;
  if (screenHighscores) screenHighscores.classList.add('hidden');
}

function renderInitialsPicker() {
  initialsSlots.forEach((slotEl, idx) => {
    slotEl.classList.toggle('active', idx === activeInitialSlot);
    const charEl = slotEl.querySelector('.initials-char');
    if (charEl) charEl.textContent = initialsChars[idx] || 'A';
  });
}

function cycleInitialSlot(slotIdx, dir) {
  const cur = INITIALS_ALPHABET.indexOf(initialsChars[slotIdx] || 'A');
  const next = ((cur === -1 ? 0 : cur) + dir + INITIALS_ALPHABET.length) % INITIALS_ALPHABET.length;
  initialsChars[slotIdx] = INITIALS_ALPHABET[next];
  activeInitialSlot = slotIdx;
  renderInitialsPicker();
}

function commitFinishInitials() {
  if (finishScoreSaved || pendingFinishScore <= 0) return;
  finishScoreSaved = true;
  const initials = initialsChars.join('');
  audio.playClick();
  haptics.tap();
  const savedIdx = addHighScore(initials, pendingFinishScore);
  resBest.textContent = String(bestScore).padStart(8, '0');
  if (finishInitialsBox) finishInitialsBox.classList.add('hidden');
  renderHighScoresTable(finishHighscoresBody, savedIdx);
  if (finishLeaderboardWrap) finishLeaderboardWrap.classList.remove('hidden');
}

function triggerPlayerBoost() {
  if (uiState !== 'racing' || radioWheelOpen) return false;
  const triggered = engine.triggerBoost();
  if (triggered) {
    resetHudCache();
    updateHud();
  }
  return triggered;
}

function loadSpeedUnit() {
  try {
    return localStorage.getItem(STORAGE_KEY_UNIT) || 'kmh';
  } catch (_) {
    return 'kmh';
  }
}

function saveSpeedUnit(unit) {
  try {
    localStorage.setItem(STORAGE_KEY_UNIT, unit);
  } catch (_) {}
}

function loadTimerDifficulty() {
  try {
    const val = localStorage.getItem(STORAGE_KEY_DIFFICULTY);
    return (val === 'easy' || val === 'hard') ? val : 'medium';
  } catch (_) {
    return 'medium';
  }
}

function saveTimerDifficulty(level) {
  try {
    localStorage.setItem(STORAGE_KEY_DIFFICULTY, level);
  } catch (_) {}
}

function loadMusicVolume() {
  try {
    const raw = parseFloat(localStorage.getItem(STORAGE_KEY_MUSIC_VOL));
    return Number.isFinite(raw) ? Math.max(0, Math.min(1, raw)) : 0.65;
  } catch (_) {
    return 0.65;
  }
}

function saveMusicVolume(vol) {
  try {
    localStorage.setItem(STORAGE_KEY_MUSIC_VOL, String(vol));
  } catch (_) {}
}

function loadEngineAudioEnabled() {
  try {
    return localStorage.getItem(STORAGE_KEY_ENGINE) !== 'off';
  } catch (_) {
    return true;
  }
}

function saveEngineAudioEnabled(enabled) {
  try {
    localStorage.setItem(STORAGE_KEY_ENGINE, enabled ? 'on' : 'off');
  } catch (_) {}
}

function setEngineAudioEnabled(enabled, { toast = false } = {}) {
  engineAudioEnabled = Boolean(enabled);
  audio.setEngineEnabled(engineAudioEnabled);
  saveEngineAudioEnabled(engineAudioEnabled);
  syncEngineAudioUI();
  if (toast && uiState === 'racing') {
    showToast(engineAudioEnabled ? '🔊 ENGINE AUDIO: ON' : '🔇 ENGINE AUDIO: OFF');
  }
}

function syncEngineAudioUI() {
  const on = engineAudioEnabled;
  if (chkEngineAudio) chkEngineAudio.checked = on;
  if (btnHudEngine) {
    btnHudEngine.classList.toggle('active', on);
    btnHudEngine.classList.toggle('muted', !on);
    btnHudEngine.setAttribute('aria-pressed', String(on));
  }
  if (hudEngineIcon) hudEngineIcon.textContent = on ? '🔊' : '🔇';
  if (btnWheelEngine) {
    btnWheelEngine.classList.toggle('active', on);
    btnWheelEngine.classList.toggle('muted', !on);
    btnWheelEngine.setAttribute('aria-pressed', String(on));
    btnWheelEngine.textContent = on ? '🔊 ENG: ON' : '🔇 ENG: OFF';
  }
  if (btnPauseEngine) {
    btnPauseEngine.textContent = on ? '🔊 ENGINE AUDIO: ON' : '🔇 ENGINE AUDIO: OFF';
  }
}

function showNowPlaying(station, track) {
  clearTimeout(nowPlayingTimeout);
  hudNowPlaying.style.setProperty('--station-color', station.color || '#3bf0ff');
  npIcon.textContent = station.icon || '📻';
  npFreq.textContent = station.freq;
  npStation.textContent = station.name;
  npTrack.textContent = track ? `${track.title} — ${track.artist}` : station.genre;
  hudNowPlaying.classList.remove('hidden');
  nowPlayingTimeout = setTimeout(() => {
    hudNowPlaying.classList.add('hidden');
  }, 2600);
}

function openRadioWheel() {
  if (uiState !== 'racing' || radioWheelOpen) return;
  radioWheelOpen = true;
  radioWheelOverlay.classList.remove('hidden');
  refreshRadioUI();
  // Slow-motion while adjusting the retro FM-860 head unit mid-race!
  engine.setTimeScale(0.22);
}

function closeRadioWheel() {
  if (!radioWheelOpen) return;
  radioWheelOpen = false;
  radioWheelOverlay.classList.add('hidden');
  engine.setTimeScale(1.0);
}

function formatSpeed(kmh) {
  return useMph ? Math.round(kmh * 0.621371) : Math.round(kmh);
}

function speedUnitLabel() {
  return useMph ? 'MPH' : 'KM/H';
}

function renderTitleTopScores() {
  const count = highScores.length;
  const showPanel = count >= 3;
  const showMoreBtn = count > 3;
  const showBasicBtn = count >= 1 && count < 3;

  if (titleOpenMetaEl) {
    titleOpenMetaEl.classList.toggle('hidden', count === 0);
  }
  if (titleTopScoresPanelEl) {
    titleTopScoresPanelEl.classList.toggle('hidden', !showPanel);
  }
  if (titleTopScoresBodyEl) {
    if (showPanel) {
      titleTopScoresBodyEl.innerHTML = highScores
        .slice(0, 3)
        .map((entry, idx) => {
          const rank = idx + 1;
          return (
            `<tr class="rank-${rank}">` +
              `<td>${rank}</td>` +
              `<td class="hs-col-initials">${entry.initials}</td>` +
              `<td class="hs-col-score">${String(entry.score).padStart(8, '0')}</td>` +
            `</tr>`
          );
        })
        .join('');
    } else {
      titleTopScoresBodyEl.innerHTML = '';
    }
  }
  if (btnOpenHighscores) {
    btnOpenHighscores.classList.toggle('hidden', !showBasicBtn && !showMoreBtn);
    if (showMoreBtn) {
      btnOpenHighscores.textContent = '🏆 MORE HIGH SCORES';
    } else if (showBasicBtn) {
      btnOpenHighscores.textContent = '🏆 HIGH SCORES';
    }
  }
}

let f1LightsTimeout = null;

function hideF1StartLights() {
  clearTimeout(f1LightsTimeout);
  if (f1StartLightsEl) f1StartLightsEl.classList.add('hidden');
  f1StartLamps.forEach((lamp) => lamp.classList.remove('lit'));
}

function updateF1StartLights(stage) {
  clearTimeout(f1LightsTimeout);
  if (stage < 0) {
    hideF1StartLights();
    return;
  }
  if (f1StartLightsEl) f1StartLightsEl.classList.remove('hidden');
  f1StartLamps.forEach((lamp, idx) => {
    const isLit = idx < 3
      ? (stage >= idx + 1 && stage <= 3)
      : (stage === 4);
    lamp.classList.toggle('lit', isLit);
  });
  if (stage === 4) {
    f1LightsTimeout = setTimeout(() => {
      hideF1StartLights();
    }, 1100);
  }
}

function showBanner(title, sub, durationSec = 1.6, kind = 'checkpoint') {
  clearTimeout(bannerTimeout);
  hudBanner.className = `hud-banner banner-${kind}`;
  hudBannerTitle.textContent = title;
  hudBannerSub.textContent = sub || '';
  // Restart pop animation cleanly on rapid consecutive ticks (e.g. 10..1 low-time countdown)
  hudBanner.style.animation = 'none';
  void hudBanner.offsetWidth;
  hudBanner.style.animation = '';
  hudBanner.classList.remove('hidden');
  bannerTimeout = setTimeout(() => {
    hudBanner.classList.add('hidden');
  }, durationSec * 1000);
}

function showToast(text, { variant = '', durationMs = 1150 } = {}) {
  clearTimeout(toastTimeout);
  hudToast.className = variant ? `hud-toast hud-toast-${variant}` : 'hud-toast';
  hudToast.textContent = text;
  // Restart CSS animation cleanly if triggered consecutively
  hudToast.style.animation = 'none';
  void hudToast.offsetWidth;
  hudToast.style.animation = '';
  hudToast.classList.remove('hidden');
  toastTimeout = setTimeout(() => {
    hudToast.className = 'hud-toast hidden';
  }, durationMs);
}

/* ==========================================================================
   LIVE TOP-RIGHT BRANCHING ROUTE-PYRAMID MINI-MAP & FINISH COURSE MAP
   ========================================================================== */

const PYRAMID_NODES = {
  beach:   { x: 0.12, y: 0.50, label: 'MIAMI', goal: null },
  valley:  { x: 0.35, y: 0.34, label: 'SANTA MONICA', goal: null },
  canyon:  { x: 0.35, y: 0.68, label: 'LAS VEGAS', goal: null },
  amalfi:  { x: 0.59, y: 0.22, label: 'AMALFI', goal: null },
  swiss:   { x: 0.59, y: 0.50, label: 'SWISS ALPS', goal: null },
  route66: { x: 0.59, y: 0.78, label: 'ROUTE 66', goal: null },
  pier:    { x: 0.84, y: 0.14, label: 'SAN FRAN', goal: 'A' },
  riviera: { x: 0.84, y: 0.38, label: 'MONACO', goal: 'B' },
  rio:     { x: 0.84, y: 0.62, label: 'RIO BEACH', goal: 'C' },
  alpine:  { x: 0.84, y: 0.86, label: 'TOKYO BAY', goal: 'D' },
};

const PYRAMID_EDGES = [
  ['beach', 'valley'],
  ['beach', 'canyon'],
  ['valley', 'amalfi'],
  ['valley', 'swiss'],
  ['canyon', 'swiss'],
  ['canyon', 'route66'],
  ['amalfi', 'pier'],
  ['amalfi', 'riviera'],
  ['swiss', 'riviera'],
  ['swiss', 'rio'],
  ['route66', 'rio'],
  ['route66', 'alpine'],
];

function drawHudMiniPyramid(routeIds) {
  const c = minimapCtx;
  const W = minimapCanvas.width;
  const H = minimapCanvas.height;
  c.clearRect(0, 0, W, H);
  c.fillStyle = '#f8fbff';
  c.fillRect(0, 0, W, H);

  // Subtle blue unvisited pyramid connections
  c.strokeStyle = '#93c5fd';
  c.lineWidth = 2.5;
  for (const [a, b] of PYRAMID_EDGES) {
    const na = PYRAMID_NODES[a], nb = PYRAMID_NODES[b];
    c.beginPath();
    c.moveTo(na.x * W, na.y * H);
    c.lineTo(nb.x * W, nb.y * H);
    c.stroke();
  }

  // Visited path highlighted in classic Genesis arcade red!
  if (routeIds.length > 1) {
    c.strokeStyle = '#e62230';
    c.lineWidth = 3.2;
    for (let i = 0; i < routeIds.length - 1; i++) {
      const na = PYRAMID_NODES[routeIds[i]], nb = PYRAMID_NODES[routeIds[i + 1]];
      if (!na || !nb) continue;
      c.beginPath();
      c.moveTo(na.x * W, na.y * H);
      c.lineTo(nb.x * W, nb.y * H);
      c.stroke();
    }
  }

  const activeId = routeIds[routeIds.length - 1] || 'beach';
  for (const [id, n] of Object.entries(PYRAMID_NODES)) {
    const visited = routeIds.includes(id);
    const isCurrent = id === activeId;
    c.fillStyle = isCurrent ? '#e62230' : visited ? '#f59e0b' : '#1d4ed8';
    const sz = isCurrent ? 9 : 7;
    c.fillRect(n.x * W - sz * 0.5, n.y * H - sz * 0.5, sz, sz);
    if (isCurrent) {
      c.strokeStyle = '#0c1438';
      c.lineWidth = 1.5;
      c.strokeRect(n.x * W - sz * 0.5, n.y * H - sz * 0.5, sz, sz);
    }
  }
}

function drawFinishCourseMap(routeIds, finished) {
  const c = courseMapCtx;
  const W = courseMapCanvas.width;
  const H = courseMapCanvas.height;
  c.clearRect(0, 0, W, H);

  // Sunny blue coastal sea background
  const sea = c.createLinearGradient(0, 0, 0, H);
  sea.addColorStop(0, '#1675d1');
  sea.addColorStop(1, '#26a5d6');
  c.fillStyle = sea;
  c.fillRect(0, 0, W, H);

  // Wave shimmer lines
  c.fillStyle = 'rgba(255,255,255,0.22)';
  for (let i = 0; i < 18; i++) {
    c.fillRect((i * 41) % W, (i * 23) % H, 22, 2);
  }

  // Isometric sandy coastal peninsula landmass (Genesis Course Map tribute!)
  c.fillStyle = '#e3c076';
  c.beginPath();
  c.moveTo(26, H * 0.56);
  c.quadraticCurveTo(115, H * 0.14, W - 26, H * 0.08);
  c.lineTo(W - 14, H * 0.92);
  c.quadraticCurveTo(120, H * 0.88, 26, H * 0.56);
  c.closePath();
  c.fill();

  c.fillStyle = '#f5dc9d';
  c.beginPath();
  c.moveTo(32, H * 0.54);
  c.quadraticCurveTo(120, H * 0.18, W - 32, H * 0.12);
  c.lineTo(W - 22, H * 0.87);
  c.quadraticCurveTo(125, H * 0.83, 32, H * 0.54);
  c.closePath();
  c.fill();

  // Map coordinates padded cleanly for city labels + Goal badges
  const mapX = (nx) => 46 + nx * (W - 118);
  const mapY = (ny) => 18 + ny * (H - 42);

  // Unvisited dashed roads
  c.save();
  c.strokeStyle = 'rgba(30, 58, 138, 0.45)';
  c.lineWidth = 3;
  c.setLineDash([5, 4]);
  for (const [a, b] of PYRAMID_EDGES) {
    const na = PYRAMID_NODES[a], nb = PYRAMID_NODES[b];
    c.beginPath();
    c.moveTo(mapX(na.x), mapY(na.y));
    c.lineTo(mapX(nb.x), mapY(nb.y));
    c.stroke();
  }
  c.restore();

  // Driven route in bold Genesis arcade red
  if (routeIds.length > 1) {
    c.strokeStyle = '#e62230';
    c.lineWidth = 5;
    c.lineCap = 'round';
    for (let i = 0; i < routeIds.length - 1; i++) {
      const na = PYRAMID_NODES[routeIds[i]], nb = PYRAMID_NODES[routeIds[i + 1]];
      if (!na || !nb) continue;
      c.beginPath();
      c.moveTo(mapX(na.x), mapY(na.y));
      c.lineTo(mapX(nb.x), mapY(nb.y));
      c.stroke();
    }
  }

  // City checkpoint squares, Goal A/B/C badges, and labels
  const lastId = routeIds[routeIds.length - 1];
  for (const [id, n] of Object.entries(PYRAMID_NODES)) {
    const x = mapX(n.x);
    const y = mapY(n.y);
    const taken = routeIds.includes(id);

    c.fillStyle = taken ? '#e62230' : '#1d4ed8';
    c.strokeStyle = '#ffffff';
    c.lineWidth = 2;
    c.fillRect(x - 6, y - 6, 12, 12);
    c.strokeRect(x - 6, y - 6, 12, 12);

    if (n.goal) {
      const reachedGoal = finished && id === lastId;
      c.fillStyle = reachedGoal ? '#ffe047' : '#f1f5f9';
      c.strokeStyle = '#0c1438';
      c.lineWidth = 2;
      c.fillRect(x + 14, y - 9, 20, 18);
      c.strokeRect(x + 14, y - 9, 20, 18);
      c.fillStyle = '#0c1438';
      c.font = '900 11px monospace';
      c.textAlign = 'center';
      c.fillText(n.goal, x + 24, y + 4);
    }

    c.font = '800 10px monospace';
    c.textAlign = 'center';
    c.lineWidth = 3;
    c.strokeStyle = '#0c1438';
    c.strokeText(n.label, x, y + 18);
    c.fillStyle = taken ? '#ffe047' : '#ffffff';
    c.fillText(n.label, x, y + 18);
  }

  // Classic gold "COURSE MAP" watermark bottom-left
  c.font = 'italic 900 15px Impact, sans-serif';
  c.textAlign = 'left';
  c.lineWidth = 3.5;
  c.strokeStyle = '#0c1438';
  c.strokeText('COURSE MAP', 12, H - 10);
  c.fillStyle = '#ffe047';
  c.fillText('COURSE MAP', 12, H - 10);
}

/* ==========================================================================
   GARAGE / CAR & RADIO SELECTION UI
   ========================================================================== */

function scrollSelectedTabIntoTrack(instant = false) {
  const activeTab = carTabsEl.children[selectedCarIndex];
  if (!activeTab) return;
  const targetLeft =
    activeTab.offsetLeft - (carTabsEl.clientWidth - activeTab.offsetWidth) / 2;
  const maxScroll = Math.max(0, carTabsEl.scrollWidth - carTabsEl.clientWidth);
  const clampedLeft = Math.max(0, Math.min(maxScroll, targetLeft));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  carTabsEl.scrollTo({
    left: clampedLeft,
    behavior: instant || reduceMotion ? 'auto' : 'smooth',
  });
}

function selectCar(index, { announce = true, scroll = true, playSound = true } = {}) {
  const nextIndex = ((index % CARS.length) + CARS.length) % CARS.length;
  if (playSound) {
    audio.playClick();
    audio.playGarageRev(CARS[nextIndex].audio);
  }
  selectedCarIndex = nextIndex;
  refreshCarSelectUI();
  if (scroll) scrollSelectedTabIntoTrack(false);
  if (announce && carStatusEl) {
    const car = CARS[selectedCarIndex];
    carStatusEl.textContent = `${car.year} ${car.name}, car ${selectedCarIndex + 1} of ${CARS.length}`;
  }
}

function buildSelectUI() {
  carTabsEl.innerHTML = '';

  CARS.forEach((car, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'car-tab';
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-label', `${car.year} ${car.name} (${idx + 1} of ${CARS.length})`);
    btn.innerHTML = `
      <span class="tab-brand">${car.brand}</span>
      <span class="tab-model">${car.year} ${car.shortModel}</span>
    `;
    btn.addEventListener('click', () => {
      selectCar(idx);
    });
    carTabsEl.appendChild(btn);
  });

  btnCarPrev.addEventListener('click', () => {
    selectCar(selectedCarIndex - 1);
  });
  btnCarNext.addEventListener('click', () => {
    selectCar(selectedCarIndex + 1);
  });

  // Allow swiping left/right on the showroom preview canvas on touch devices
  let previewSwipeStartX = null;
  previewCanvas.addEventListener('pointerdown', (e) => {
    previewSwipeStartX = e.clientX;
  });
  previewCanvas.addEventListener('pointerup', (e) => {
    if (previewSwipeStartX === null) return;
    const dx = e.clientX - previewSwipeStartX;
    previewSwipeStartX = null;
    if (Math.abs(dx) > 36) {
      selectCar(selectedCarIndex + (dx < 0 ? 1 : -1));
    }
  });
  previewCanvas.addEventListener('pointercancel', () => {
    previewSwipeStartX = null;
  });

  const fmStations = RADIO_STATIONS.filter((s) => s.id !== 'off');
  const offStationIdx = RADIO_STATIONS.findIndex((s) => s.id === 'off');

  const selectStationFromStereo = (idx, { closeAfter = false, showTicker = false } = {}) => {
    const st = RADIO_STATIONS[idx];
    if (!st) return;
    if (st.id !== 'off') lastActiveRadioIdx = idx;
    const info = audio.setStation(idx, { withStatic: true, autoStart: true });
    refreshRadioUI();
    if (closeAfter) closeRadioWheel();
    if (showTicker) showNowPlaying(info.station, info.track);
  };

  const syncAllStereoVolumes = (vol) => {
    const pct = Math.round(vol * 100);
    const deg = Math.round(-135 + vol * 270);
    for (const ctrl of stereoControllers) {
      ctrl.setVolume(pct, deg);
    }
  };

  // Shared 80s/90s FM-860 Retro Head Unit binder (used identically in Garage + In-Game!)
  const bindRetroStereo = (rootEl, { isInGame = false } = {}) => {
    if (!rootEl) return null;
    const presetsEl = rootEl.querySelector('[data-stereo="presets"]');
    const pwrBtn = rootEl.querySelector('[data-stereo="power"]');
    const knobEl = rootEl.querySelector('[data-stereo="knob"]');
    const volSlider = rootEl.querySelector('[data-stereo="vol"]');
    const prevBtn = rootEl.querySelector('[data-stereo="prev"]');
    const nextBtn = rootEl.querySelector('[data-stereo="next"]');
    const cassetteBtn = rootEl.querySelector('[data-stereo="cassette"]');
    const flagFm = rootEl.querySelector('[data-stereo="flag-fm"]');
    const flagSt = rootEl.querySelector('[data-stereo="flag-st"]');
    const flagCh = rootEl.querySelector('[data-stereo="flag-ch"]');
    const vfdFreq = rootEl.querySelector('[data-stereo="freq"]');
    const vfdUnit = rootEl.querySelector('[data-stereo="unit"]');
    const vfdStation = rootEl.querySelector('[data-stereo="station"]');
    const vfdTrack = rootEl.querySelector('[data-stereo="track"]');
    const needleEl = rootEl.querySelector('[data-stereo="needle"]');

    presetsEl.innerHTML = '';
    RADIO_STATIONS.forEach((st, idx) => {
      if (st.id === 'off') return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'stereo-preset-btn';
      btn.dataset.stationIdx = String(idx);
      btn.style.setProperty('--station-color', st.color);
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-label', `Preset ${idx + 1}: ${st.freq} ${st.name}`);
      btn.title = `${st.freq} — ${st.name}`;
      btn.innerHTML = `
        <span class="preset-pip" aria-hidden="true"></span>
        <span class="preset-num">${idx + 1}</span>
      `;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        selectStationFromStereo(idx, { closeAfter: isInGame, showTicker: isInGame });
      });
      presetsEl.appendChild(btn);
    });

    pwrBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isCurrentlyOff = RADIO_STATIONS[audio.stationIndex]?.id === 'off';
      if (isCurrentlyOff) {
        selectStationFromStereo(lastActiveRadioIdx, { showTicker: isInGame });
      } else if (offStationIdx >= 0) {
        selectStationFromStereo(offStationIdx, { showTicker: isInGame });
      }
    });

    prevBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const cur = RADIO_STATIONS[audio.stationIndex]?.id === 'off' ? lastActiveRadioIdx : audio.stationIndex;
      const prevIdx = (cur - 1 + fmStations.length) % fmStations.length;
      selectStationFromStereo(prevIdx, { showTicker: isInGame });
    });

    nextBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const cur = RADIO_STATIONS[audio.stationIndex]?.id === 'off' ? lastActiveRadioIdx : audio.stationIndex;
      const nextIdx = (cur + 1) % fmStations.length;
      selectStationFromStereo(nextIdx, { showTicker: isInGame });
    });

    if (cassetteBtn) {
      cassetteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (RADIO_STATIONS[audio.stationIndex]?.id === 'off') {
          selectStationFromStereo(lastActiveRadioIdx, { showTicker: isInGame });
          return;
        }
        const info = audio.nextTrack();
        refreshRadioUI();
        if (isInGame) showNowPlaying(info.station, info.track);
      });
    }

    volSlider.addEventListener('input', (e) => {
      e.stopPropagation();
      const v = parseInt(volSlider.value, 10) / 100;
      audio.setMusicVolume(v);
      saveMusicVolume(v);
      syncAllStereoVolumes(v);
    });

    const controller = {
      sync(info) {
        const st = info.station;
        const isOff = st.id === 'off';
        Array.from(presetsEl.children).forEach((el) => {
          const idx = parseInt(el.dataset.stationIdx || '-1', 10);
          const sel = !isOff && idx === audio.stationIndex;
          el.classList.toggle('selected', sel);
          el.setAttribute('aria-checked', String(sel));
        });
        rootEl.classList.toggle('is-off', isOff);
        rootEl.style.setProperty('--station-color', st.color || '#2dd4bf');
        pwrBtn.classList.toggle('on', !isOff);
        pwrBtn.setAttribute('aria-pressed', String(!isOff));
        if (flagFm) flagFm.classList.toggle('lit', !isOff);
        if (flagSt) flagSt.classList.toggle('lit', !isOff);
        if (flagCh) flagCh.textContent = isOff ? 'MUTE' : `CH ${audio.stationIndex + 1}`;
        if (vfdFreq) vfdFreq.textContent = isOff ? 'OFF' : st.shortFreq;
        if (vfdUnit) vfdUnit.textContent = isOff ? '' : 'MHz';
        if (vfdStation) vfdStation.textContent = st.name;
        if (vfdTrack) {
          vfdTrack.textContent = info.track
            ? `♫ ${info.track.title} — ${info.track.artist}`
            : 'Engine & Road Audio Only';
        }
        if (needleEl && !isOff) {
          const freqNum = parseFloat(st.shortFreq);
          const pct = Number.isFinite(freqNum)
            ? Math.max(3, Math.min(97, ((freqNum - 86.0) / (106.4 - 86.0)) * 92 + 4))
            : 4;
          needleEl.style.left = `${pct.toFixed(1)}%`;
        }
      },
      setVolume(pct, deg) {
        if (volSlider) volSlider.value = String(pct);
        if (knobEl) knobEl.style.setProperty('--knob-deg', `${deg}deg`);
      },
    };
    stereoControllers.push(controller);
    return controller;
  };

  stereoControllers.length = 0;
  bindRetroStereo(retroStereoEl, { isInGame: false });
  bindRetroStereo(ingameRetroStereoEl, { isInGame: true });
  syncAllStereoVolumes(audio.musicVolume);

  btnWheelEngine.addEventListener('click', (e) => {
    e.stopPropagation();
    audio.playClick();
    setEngineAudioEnabled(!engineAudioEnabled, { toast: false });
  });
  btnWheelClose.addEventListener('click', (e) => {
    e.stopPropagation();
    closeRadioWheel();
  });
  radioWheelOverlay.addEventListener('click', (e) => {
    if (e.target === radioWheelOverlay) closeRadioWheel();
  });

  chkEngineAudio.checked = engineAudioEnabled;
  chkEngineAudio.addEventListener('change', () => {
    audio.playClick();
    setEngineAudioEnabled(chkEngineAudio.checked);
  });

  chkAutogas.checked = autoGasEnabled;
  chkAutogas.addEventListener('change', () => {
    autoGasEnabled = chkAutogas.checked;
    syncAutoGasUI();
  });

  // Steering Mode (L/R | PAD | TILT), Sensitivity, Re-center & Haptics (Garage + Pause)
  btnSteerButtons.addEventListener('click', () => switchToButtonSteering());
  btnPauseSteerButtons.addEventListener('click', () => switchToButtonSteering());
  btnSteerPad.addEventListener('click', () => switchToPadSteering());
  btnPauseSteerPad.addEventListener('click', () => switchToPadSteering());
  btnSteerTilt.addEventListener('click', () => requestTiltSteering());
  btnPauseSteerTilt.addEventListener('click', () => requestTiltSteering());

  const onSensChange = (e) => {
    tilt.setSensitivity(parseFloat(e.target.value));
    syncMobileControlUI();
  };
  selectTiltSens.addEventListener('input', onSensChange);
  pauseTiltSens.addEventListener('input', onSensChange);

  const onRecenter = () => {
    audio.playClick();
    haptics.tap();
    tilt.calibrateCenter();
    updateTiltHudIndicator(0);
    showTiltNotice('Tilt center calibrated!', 'ok');
    if (uiState === 'racing') showToast('◎ TILT CENTERED');
  };
  btnSelectRecenter.addEventListener('click', onRecenter);
  btnPauseRecenter.addEventListener('click', onRecenter);
  touchTiltHud.addEventListener('click', onRecenter);

  const onHapticsChange = (e) => {
    haptics.setEnabled(e.target.checked);
    if (haptics.enabled) haptics.tap();
    syncMobileControlUI();
  };
  chkHaptics.addEventListener('change', onHapticsChange);
  chkPauseHaptics.addEventListener('change', onHapticsChange);

  btnDiffEasy.addEventListener('click', () => setTimerDifficulty('easy'));
  btnDiffMedium.addEventListener('click', () => setTimerDifficulty('medium'));
  btnDiffHard.addEventListener('click', () => setTimerDifficulty('hard'));

  btnUnitKmh.addEventListener('click', () => setSpeedUnit(false));
  btnUnitMph.addEventListener('click', () => setSpeedUnit(true));
  btnHudUnit.addEventListener('click', () => {
    setSpeedUnit(!useMph);
    showToast(`SPEED: ${speedUnitLabel()}`);
  });

  refreshCarSelectUI();
  refreshRadioUI();
  syncEngineAudioUI();
  syncAutoGasUI();
  syncDifficultyUI();
  syncSpeedUnitUI();
  syncMobileControlUI();
}

function setTimerDifficulty(level) {
  audio.playClick();
  haptics.tap();
  timerDifficulty = (level === 'easy' || level === 'hard') ? level : 'medium';
  saveTimerDifficulty(timerDifficulty);
  syncDifficultyUI();
}

function syncDifficultyUI() {
  engine.setDifficulty(timerDifficulty);
  const map = [
    [btnDiffEasy, 'easy'],
    [btnDiffMedium, 'medium'],
    [btnDiffHard, 'hard'],
  ];
  for (const [btn, lvl] of map) {
    if (!btn) continue;
    const active = timerDifficulty === lvl;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', String(active));
  }
  if (diffDescEl) {
    const copy = {
      easy: '50s start • Relaxed',
      medium: '42s start • Classic',
      hard: '36s start • Pro',
    };
    diffDescEl.textContent = copy[timerDifficulty] || copy.medium;
  }
}

function showTiltNotice(message, tone = 'warn') {
  clearTimeout(tiltNoticeTimeout);
  for (const el of [selectTiltNotice, pauseTiltNotice]) {
    if (!el) continue;
    el.textContent = message;
    el.classList.remove('hidden', 'is-ok', 'is-warn');
    el.classList.add(tone === 'ok' ? 'is-ok' : 'is-warn');
  }
  tiltNoticeTimeout = setTimeout(() => {
    selectTiltNotice?.classList.add('hidden');
    pauseTiltNotice?.classList.add('hidden');
  }, 3800);
}

function hideTiltNotice() {
  clearTimeout(tiltNoticeTimeout);
  selectTiltNotice?.classList.add('hidden');
  pauseTiltNotice?.classList.add('hidden');
}

function switchToButtonSteering() {
  audio.playClick();
  haptics.tap();
  tilt.enableButtons();
  hideTiltNotice();
  syncMobileControlUI();
}

function switchToPadSteering() {
  audio.playClick();
  haptics.tap();
  tilt.enablePad();
  hideTiltNotice();
  syncMobileControlUI();
}

async function requestTiltSteering() {
  audio.playClick();
  const res = await tilt.enableTilt();
  syncMobileControlUI();
  if (res.ok) {
    haptics.tap();
    showTiltNotice('Tilt steering ready — hold comfortably & steer!', 'ok');
  } else {
    showTiltNotice(res.message, 'warn');
  }
}

function updateTiltHudIndicator(steerVal) {
  if (!tiltIndicatorDot) return;
  const pct = 50 + Math.max(-1, Math.min(1, steerVal)) * 44;
  tiltIndicatorDot.style.left = `${pct}%`;
  touchTiltHud?.classList.toggle('tilting', Math.abs(steerVal) > 0.14);
}

function syncMobileControlUI() {
  const mode = tilt.mode; // 'buttons' | 'pad' | 'tilt'
  const isButtons = mode === 'buttons';
  const isPad = mode === 'pad';
  const isTilt = mode === 'tilt';
  const sensStr = tilt.sensitivity.toFixed(1);

  for (const btn of [btnSteerButtons, btnPauseSteerButtons]) {
    if (!btn) continue;
    btn.classList.toggle('active', isButtons);
    btn.setAttribute('aria-pressed', String(isButtons));
  }
  for (const btn of [btnSteerPad, btnPauseSteerPad]) {
    btn.classList.toggle('active', isPad);
    btn.setAttribute('aria-pressed', String(isPad));
  }
  for (const btn of [btnSteerTilt, btnPauseSteerTilt]) {
    btn.classList.toggle('active', isTilt);
    btn.setAttribute('aria-pressed', String(isTilt));
  }

  selectTiltBar.classList.toggle('hidden', !isTilt);
  pauseTiltBar.classList.toggle('hidden', !isTilt);

  selectTiltSens.value = sensStr;
  pauseTiltSens.value = sensStr;
  selectTiltSensVal.textContent = `${sensStr}×`;
  pauseTiltSensVal.textContent = `${sensStr}×`;

  chkHaptics.checked = haptics.enabled;
  chkPauseHaptics.checked = haptics.enabled;

  // Swap steering widgets between Side L/R Buttons, Touch Pad, and Tilt Horizon Indicator
  touchSteerLeft.classList.toggle('hidden', !isButtons);
  touchSteerRight.classList.toggle('hidden', !isButtons);
  touchSteerPad.classList.toggle('hidden', !isPad);
  touchTiltHud.classList.toggle('hidden', !isTilt);
  shell.classList.toggle('steer-mode-buttons', isButtons);
  shell.classList.toggle('steer-mode-pad', isPad);
  shell.classList.toggle('steer-mode-tilt', isTilt);
  shell.classList.toggle('tilt-mode-active', isTilt);
  if (!isTilt) {
    updateTiltHudIndicator(0);
  }
  if (!isButtons) {
    touchState.steerLeft = false;
    touchState.steerRight = false;
    touchSteerLeft.classList.remove('pressed');
    touchSteerRight.classList.remove('pressed');
  }
}

function setSpeedUnit(mph) {
  audio.playClick();
  useMph = mph;
  saveSpeedUnit(useMph ? 'mph' : 'kmh');
  syncSpeedUnitUI();
  refreshCarSelectUI();
}

function syncSpeedUnitUI() {
  btnUnitKmh.classList.toggle('active', !useMph);
  btnUnitMph.classList.toggle('active', useMph);
  btnHudUnit.textContent = speedUnitLabel();
}

function refreshCarSelectUI() {
  const car = CARS[selectedCarIndex];
  const colorIdx = selectedColorIndices[selectedCarIndex];
  const activeSwatch = car.colors[colorIdx] || car.colors[0];

  Array.from(carTabsEl.children).forEach((el, idx) => {
    const isSel = idx === selectedCarIndex;
    el.classList.toggle('selected', isSel);
    el.setAttribute('aria-selected', String(isSel));
    el.tabIndex = isSel ? 0 : -1;
  });

  carCounterEl.textContent = `${selectedCarIndex + 1} / ${CARS.length}`;
  carYearBadge.textContent = String(car.year);
  carNameEl.textContent = car.name;
  carEngineSpecEl.textContent = car.engineSpec;
  if (colorNameLabel) colorNameLabel.textContent = activeSwatch.name;

  statSpeed.style.width = `${car.stats.speedBar}%`;
  statSpeedVal.textContent = `${formatSpeed(car.stats.topSpeedDisplay)}`;
  statAccel.style.width = `${car.stats.accelBar}%`;
  statAccelVal.textContent = `${car.stats.accelBar}`;
  statHandling.style.width = `${car.stats.handlingBar}%`;
  statHandlingVal.textContent = `${car.stats.handlingBar}`;
  statGrip.style.width = `${car.stats.offroadBar}%`;
  statGripVal.textContent = `${car.stats.offroadBar}`;

  colorSwatchesEl.innerHTML = '';
  car.colors.forEach((swatch, cIdx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'swatch-btn' + (cIdx === colorIdx ? ' selected' : '');
    btn.style.background = `radial-gradient(circle at 35% 30%, ${swatch.highlight}, ${swatch.primary} 62%, ${swatch.shade})`;
    btn.title = swatch.name;
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-label', swatch.name);
    btn.setAttribute('aria-checked', String(cIdx === colorIdx));
    btn.addEventListener('click', () => {
      audio.playClick();
      selectedColorIndices[selectedCarIndex] = cIdx;
      refreshCarSelectUI();
    });
    colorSwatchesEl.appendChild(btn);
  });

  engine.setSelectedCar(car, colorIdx);
}

function refreshRadioUI() {
  const info = audio.getNowPlaying();
  const st = info.station;
  if (st.id !== 'off') lastActiveRadioIdx = audio.stationIndex;

  for (const ctrl of stereoControllers) {
    ctrl.sync(info);
  }

  hudRadioLabel.textContent = st.shortFreq;
  btnPauseRadio.textContent = `${st.icon} ${st.freq} — ${st.name}`;
}

function syncAutoGasUI() {
  chkAutogas.checked = autoGasEnabled;
  btnHudAutogas.classList.toggle('active', autoGasEnabled);
  touchGas.classList.toggle('auto-active', autoGasEnabled);
  touchGasSub.textContent = autoGasEnabled ? 'AUTO ON' : 'HOLD';
  engine.setInput({ autoGas: autoGasEnabled });
}

/* ==========================================================================
   SCREEN TRANSITIONS
   ========================================================================== */

function setScreen(next) {
  closeRadioWheel();
  uiState = next;
  screenTitle.classList.toggle('hidden', next !== 'title');
  screenSelect.classList.toggle('hidden', next !== 'select');
  screenPause.classList.toggle('hidden', next !== 'paused');
  screenFinish.classList.toggle('hidden', next !== 'finish');

  const inHud = next === 'racing' || next === 'paused';
  hud.classList.toggle('hidden', !inHud);
  if (!inHud) {
    hideF1StartLights();
  }

  const showTouch = next === 'racing' && (isCoarsePointer() || tilt.mode === 'tilt');
  touchControls.classList.toggle('hidden', !showTouch);
  shell.classList.toggle('has-touch-controls', showTouch);

  if (next === 'racing' && tilt.mode === 'tilt') {
    tilt.calibrateCenter();
    updateTiltHudIndicator(0);
  }

  if (next === 'title') {
    highScores = loadHighScores();
    renderTitleTopScores();
  }

  if (next === 'select') {
    requestAnimationFrame(() => scrollSelectedTabIntoTrack(true));
  }
}

function launchRace() {
  clearTimeout(finishOverlayTimeout);
  if (document.activeElement && typeof document.activeElement.blur === 'function') {
    document.activeElement.blur();
  }
  audio.playClick();
  const car = CARS[selectedCarIndex];
  const colorIdx = selectedColorIndices[selectedCarIndex];
  hudForkPrompt.classList.add('hidden');
  hudToast.classList.add('hidden');
  resetHudCache();
  setScreen('racing');
  syncAutoGasUI();
  syncSpeedUnitUI();
  refreshRadioUI();
  drawHudMiniPyramid(['beach']);
  engine.startNewRun(car, colorIdx, autoGasEnabled);
  const info = audio.getNowPlaying();
  if (info.station.id !== 'off') {
    showNowPlaying(info.station, info.track);
  }
}

function returnToTitle() {
  clearTimeout(finishOverlayTimeout);
  clearTimeout(bannerTimeout);
  clearTimeout(toastTimeout);
  clearTimeout(nowPlayingTimeout);

  hudBanner.classList.add('hidden');
  hudToast.classList.add('hidden');
  hudNowPlaying.classList.add('hidden');
  hudForkPrompt.classList.add('hidden');
  hideF1StartLights();
  hideTiltNotice();
  closeRadioWheel();
  closeHighScoresModal();

  keys.left = keys.right = keys.gas = keys.brake = false;
  resetTouchSteer();
  touchState.gas = false;
  touchState.brake = false;
  touchGas.classList.remove('pressed');
  touchBrake.classList.remove('pressed');

  if (document.activeElement && typeof document.activeElement.blur === 'function') {
    document.activeElement.blur();
  }

  audio.playClick();
  engine.enterAttractMode();
  resetHudCache();
  setScreen('title');
}

function showFinishScreen(summary) {
  const car = CARS[selectedCarIndex];
  setScreen('finish');

  finishTrophy.textContent = summary.finished ? '🏆' : '⏱️';
  finishBadge.textContent = summary.finished ? 'GOAL REACHED!' : 'TIME OVER';
  finishBadge.classList.toggle('timeout', !summary.finished);
  finishTitle.textContent = summary.finished ? 'CONGRATULATIONS!' : 'OUT OF TIME';
  finishSubtitle.textContent = summary.finished
    ? `You conquered ${summary.stageName} in the ${car.year} ${car.name}!`
    : `Stopped on ${summary.stageName} in the ${car.year} ${car.name}. Try another run!`;

  drawFinishCourseMap(summary.routeIds || ['beach'], summary.finished);

  const splits = summary.lapSplits || [];
  finishLapSplits.innerHTML = splits
    .map((s, idx) => `<span class="lap-chip">STG ${idx + 1} ${s.stage}: <strong>${formatLapTime(s.time)}</strong></span>`)
    .join('');

  resScore.textContent = String(summary.score).padStart(8, '0');
  resBest.textContent = String(bestScore).padStart(8, '0');
  resTotalTime.textContent = formatLapTime(summary.totalTimeSec || 0);
  resTimeBonus.textContent = `+${summary.timeBonus}`;
  resNearMisses.textContent = String(summary.nearMisses);
  resTopSpeed.textContent = `${formatSpeed(summary.topSpeedKmh)} ${speedUnitLabel()}`;

  finishScoreSaved = false;
  pendingFinishScore = Math.floor(summary.score || 0);
  highScores = loadHighScores();
  if (isTopTenScore(pendingFinishScore)) {
    activeInitialSlot = 0;
    initialsChars = loadLastInitials().split('');
    renderInitialsPicker();
    if (finishInitialsBox) finishInitialsBox.classList.remove('hidden');
    if (finishLeaderboardWrap) finishLeaderboardWrap.classList.add('hidden');
  } else {
    if (finishInitialsBox) finishInitialsBox.classList.add('hidden');
    if (highScores.length > 0 && finishLeaderboardWrap) {
      renderHighScoresTable(finishHighscoresBody, -1);
      finishLeaderboardWrap.classList.remove('hidden');
    } else if (finishLeaderboardWrap) {
      finishLeaderboardWrap.classList.add('hidden');
    }
  }
}

/* ==========================================================================
   BUTTON LISTENERS
   ========================================================================== */

function openGarageFromTitle() {
  if (uiState !== 'title' || highscoresModalOpen) return;
  audio.playClick();
  audio.startMusic();
  refreshRadioUI();
  setScreen('select');
}

document.getElementById('btn-start-select').addEventListener('click', (e) => {
  e.stopPropagation();
  openGarageFromTitle();
});

btnOpenHighscores.addEventListener('click', (e) => {
  e.stopPropagation();
  audio.playClick();
  openHighScoresModal();
});

btnHighscoresClose.addEventListener('click', (e) => {
  e.stopPropagation();
  audio.playClick();
  closeHighScoresModal();
});

screenHighscores.addEventListener('click', (e) => {
  if (e.target === screenHighscores) closeHighScoresModal();
});

initialsSlots.forEach((slotEl, idx) => {
  slotEl.addEventListener('click', (e) => {
    if (e.target.closest('.initials-arrow')) return;
    activeInitialSlot = idx;
    renderInitialsPicker();
  });
});

initialsArrows.forEach((btn) => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    audio.playClick();
    haptics.tap();
    const slotIdx = parseInt(btn.dataset.slot || '0', 10);
    const dir = parseInt(btn.dataset.dir || '1', 10);
    cycleInitialSlot(slotIdx, dir);
  });
});

btnSaveInitials.addEventListener('click', () => {
  commitFinishInitials();
});

btnHudBoost.addEventListener('click', (e) => {
  e.stopPropagation();
  triggerPlayerBoost();
});

// Tapping inside the Top 3 High Scores panel shouldn't accidentally enter the Garage
if (titleTopScoresPanelEl) {
  titleTopScoresPanelEl.addEventListener('click', (e) => e.stopPropagation());
}

// Tapping anywhere on the open-sky Title Screen enters the Car Selection garage!
screenTitle.addEventListener('click', openGarageFromTitle);

document.getElementById('btn-select-back').addEventListener('click', () => {
  returnToTitle();
});

document.getElementById('btn-launch-race').addEventListener('click', launchRace);

btnHudRadio.addEventListener('click', () => {
  if (uiState === 'racing') {
    if (radioWheelOpen) closeRadioWheel();
    else openRadioWheel();
  }
});

btnHudEngine.addEventListener('click', () => {
  audio.playClick();
  setEngineAudioEnabled(!engineAudioEnabled, { toast: true });
});

btnHudAutogas.addEventListener('click', () => {
  audio.playClick();
  autoGasEnabled = !autoGasEnabled;
  syncAutoGasUI();
  showToast(autoGasEnabled ? 'AUTO-GAS: ON' : 'AUTO-GAS: OFF');
});

btnHudPause.addEventListener('click', () => {
  if (uiState === 'racing') {
    audio.playClick();
    engine.setPaused(true);
    setScreen('paused');
  }
});

btnHudHome.addEventListener('click', (e) => {
  e.stopPropagation();
  returnToTitle();
});

btnPauseRadio.addEventListener('click', () => {
  audio.cycleStation({ withStatic: true });
  refreshRadioUI();
});

btnPauseEngine.addEventListener('click', () => {
  audio.playClick();
  setEngineAudioEnabled(!engineAudioEnabled);
});

document.getElementById('btn-resume').addEventListener('click', () => {
  audio.playClick();
  engine.setPaused(false);
  setScreen('racing');
});

document.getElementById('btn-restart').addEventListener('click', launchRace);

document.getElementById('btn-change-car').addEventListener('click', () => {
  audio.playClick();
  engine.enterAttractMode({ keepMusic: true });
  setScreen('select');
});

document.getElementById('btn-pause-home').addEventListener('click', () => {
  returnToTitle();
});

document.getElementById('btn-race-again').addEventListener('click', launchRace);

document.getElementById('btn-finish-garage').addEventListener('click', () => {
  audio.playClick();
  engine.enterAttractMode({ keepMusic: true });
  setScreen('select');
});

document.getElementById('btn-finish-home').addEventListener('click', () => {
  returnToTitle();
});

/* ==========================================================================
   KEYBOARD CONTROLS
   ========================================================================== */

window.addEventListener('keydown', (e) => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
    if (uiState === 'racing' || uiState === 'paused' || uiState === 'title') e.preventDefault();
  }

  if (uiState === 'select' && (e.code === 'ArrowLeft' || e.code === 'ArrowRight')) {
    const active = document.activeElement;
    const tag = active?.tagName;
    if (
      tag !== 'INPUT' &&
      tag !== 'TEXTAREA' &&
      tag !== 'SELECT' &&
      !active?.closest('.stereo-presets, .swatch-row')
    ) {
      e.preventDefault();
      const focusWasInTabs = Boolean(active?.closest('#car-tabs'));
      selectCar(selectedCarIndex + (e.code === 'ArrowRight' ? 1 : -1));
      if (focusWasInTabs) {
        carTabsEl.children[selectedCarIndex]?.focus({ preventScroll: true });
      }
      return;
    }
  }

  if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = true;
  if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = true;
  if (e.code === 'ArrowUp' || e.code === 'KeyW') keys.gas = true;
  if (e.code === 'ArrowDown' || e.code === 'KeyS' || e.code === 'Space') keys.brake = true;

  if (e.code === 'KeyQ' && uiState === 'racing') {
    e.preventDefault();
    if (radioWheelOpen) closeRadioWheel();
    else openRadioWheel();
    return;
  }

  if (e.code === 'KeyM' && (uiState === 'racing' || uiState === 'paused')) {
    const info = audio.cycleStation({ withStatic: true });
    refreshRadioUI();
    if (uiState === 'racing') showNowPlaying(info.station, info.track);
  }

  if (e.code === 'KeyE' && (uiState === 'racing' || uiState === 'paused')) {
    audio.playClick();
    setEngineAudioEnabled(!engineAudioEnabled, { toast: true });
  }

  if ((e.code === 'KeyP' || e.code === 'Escape') && (uiState === 'racing' || uiState === 'paused')) {
    if (radioWheelOpen) {
      closeRadioWheel();
      return;
    }
    if (uiState === 'racing') {
      engine.setPaused(true);
      setScreen('paused');
    } else {
      engine.setPaused(false);
      setScreen('racing');
    }
  }

  // Handle Escape to close standalone High Scores overlay
  if (e.code === 'Escape' && highscoresModalOpen) {
    closeHighScoresModal();
    return;
  }

  // Handle classic 3-letter arcade initials keyboard typing on Finish screen (before KeyR shortcut!)
  const enteringInitials =
    uiState === 'finish' &&
    !finishScoreSaved &&
    finishInitialsBox &&
    !finishInitialsBox.classList.contains('hidden');
  if (enteringInitials) {
    if (/^Key[A-Z]$/.test(e.code)) {
      e.preventDefault();
      initialsChars[activeInitialSlot] = e.code.slice(3);
      activeInitialSlot = Math.min(2, activeInitialSlot + 1);
      renderInitialsPicker();
      return;
    }
    if (e.code === 'Backspace') {
      e.preventDefault();
      activeInitialSlot = Math.max(0, activeInitialSlot - 1);
      renderInitialsPicker();
      return;
    }
    if (e.code === 'ArrowLeft') {
      e.preventDefault();
      activeInitialSlot = (activeInitialSlot + 2) % 3;
      renderInitialsPicker();
      return;
    }
    if (e.code === 'ArrowRight') {
      e.preventDefault();
      activeInitialSlot = (activeInitialSlot + 1) % 3;
      renderInitialsPicker();
      return;
    }
    if (e.code === 'ArrowUp') {
      e.preventDefault();
      cycleInitialSlot(activeInitialSlot, 1);
      return;
    }
    if (e.code === 'ArrowDown') {
      e.preventDefault();
      cycleInitialSlot(activeInitialSlot, -1);
      return;
    }
    if (e.code === 'Enter') {
      e.preventDefault();
      commitFinishInitials();
      return;
    }
  }

  if (e.code === 'KeyB' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
    if (uiState === 'racing' && !radioWheelOpen) {
      e.preventDefault();
      triggerPlayerBoost();
    }
  }

  if (e.code === 'KeyR' && (uiState === 'paused' || uiState === 'finish')) {
    launchRace();
  }

  if (e.code === 'Enter' || (e.code === 'Space' && uiState === 'title')) {
    if (uiState === 'title') {
      openGarageFromTitle();
    } else if (uiState === 'select' && e.code === 'Enter') {
      launchRace();
    }
  }
});

window.addEventListener('keyup', (e) => {
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = false;
  if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = false;
  if (e.code === 'ArrowUp' || e.code === 'KeyW') keys.gas = false;
  if (e.code === 'ArrowDown' || e.code === 'KeyS' || e.code === 'Space') keys.brake = false;
});

window.addEventListener('blur', () => {
  keys.left = keys.right = keys.gas = keys.brake = false;
  resetTouchSteer();
  touchState.gas = false;
  touchState.brake = false;
});

/* ==========================================================================
   MULTI-TOUCH ANALOG SLIDE STEERING & PEDALS
   ========================================================================== */

function updateSteerFromPointer(clientX) {
  const rect = touchSteerPad.getBoundingClientRect();
  const norm = ((clientX - rect.left) / rect.width) * 2 - 1;
  const clamped = Math.max(-1, Math.min(1, norm * 1.08));
  if (Math.abs(clamped) < 0.1) {
    touchState.steer = 0;
  } else {
    const sign = Math.sign(clamped);
    const mag = (Math.abs(clamped) - 0.1) / 0.9;
    touchState.steer = sign * Math.pow(mag, 1.35);
  }

  const pct = 50 + touchState.steer * 46;
  steerKnob.style.left = `${pct}%`;
  steerIndLeft.classList.toggle('active', touchState.steer < -0.15);
  steerIndRight.classList.toggle('active', touchState.steer > 0.15);
}

function resetTouchSteer() {
  touchState.steer = 0;
  touchState.steerPointerId = null;
  touchState.steerLeft = false;
  touchState.steerRight = false;
  steerKnob.style.left = '50%';
  steerIndLeft.classList.remove('active');
  steerIndRight.classList.remove('active');
  touchSteerLeft.classList.remove('pressed');
  touchSteerRight.classList.remove('pressed');
}

touchSteerPad.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  touchSteerPad.setPointerCapture(e.pointerId);
  touchState.steerPointerId = e.pointerId;
  updateSteerFromPointer(e.clientX);
});

touchSteerPad.addEventListener('pointermove', (e) => {
  if (e.pointerId !== touchState.steerPointerId) return;
  e.preventDefault();
  updateSteerFromPointer(e.clientX);
});

touchSteerPad.addEventListener('pointerup', (e) => {
  if (e.pointerId === touchState.steerPointerId) resetTouchSteer();
});
touchSteerPad.addEventListener('pointercancel', (e) => {
  if (e.pointerId === touchState.steerPointerId) resetTouchSteer();
});

function bindPedal(el, prop) {
  let activeId = null;
  el.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    el.setPointerCapture(e.pointerId);
    activeId = e.pointerId;
    touchState[prop] = true;
    el.classList.add('pressed');
  });
  const release = (e) => {
    if (e.pointerId !== activeId) return;
    activeId = null;
    touchState[prop] = false;
    el.classList.remove('pressed');
  };
  el.addEventListener('pointerup', release);
  el.addEventListener('pointercancel', release);
}

bindPedal(touchGas, 'gas');
bindPedal(touchBrake, 'brake');
bindPedal(touchSteerLeft, 'steerLeft');
bindPedal(touchSteerRight, 'steerRight');

touchBoost.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  e.stopPropagation();
  triggerPlayerBoost();
});

/* ==========================================================================
   RESIZE & MAIN 60FPS ANIMATION LOOP
   ========================================================================== */

function handleResize() {
  engine.resize(window.innerWidth, window.innerHeight);
  if (uiState === 'racing') {
    const showTouch = isCoarsePointer() || tilt.mode === 'tilt';
    touchControls.classList.toggle('hidden', !showTouch);
    shell.classList.toggle('has-touch-controls', showTouch);
  }
}

window.addEventListener('resize', handleResize);
window.addEventListener('orientationchange', () => setTimeout(handleResize, 80));

function syncInputs() {
  const keySteer = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
  let steer = keySteer;
  if (keySteer === 0) {
    if (tilt.mode === 'tilt') {
      steer = tilt.getSteer();
    } else if (tilt.mode === 'buttons') {
      steer = (touchState.steerRight ? 1 : 0) - (touchState.steerLeft ? 1 : 0);
    } else if (touchState.steerPointerId !== null) {
      steer = touchState.steer;
    }
  }
  engine.setInput({
    steer,
    gas: keys.gas || touchState.gas,
    brake: keys.brake || touchState.brake,
    autoGas: autoGasEnabled,
  });
}

// Dirty-checked HUD cache so we only touch DOM nodes when rendered values actually change
const hudCache = {};
function resetHudCache() {
  for (const k of Object.keys(hudCache)) delete hudCache[k];
}

function updateHud() {
  if (uiState !== 'racing') return;
  const snap = engine.getHudSnapshot();

  const timeStr = String(snap.timeLeft).padStart(2, '0');
  if (hudCache.timeStr !== timeStr) {
    hudCache.timeStr = timeStr;
    hudTime.textContent = timeStr;
  }
  const lowTime = snap.timeLeft <= 10;
  if (hudCache.lowTime !== lowTime) {
    hudCache.lowTime = lowTime;
    hudTime.classList.toggle('low-time', lowTime);
  }

  const scoreStr = String(snap.score).padStart(8, '0');
  if (hudCache.scoreStr !== scoreStr) {
    hudCache.scoreStr = scoreStr;
    hudScore.textContent = scoreStr;
  }

  const lapStr = formatLapTime(snap.lapTimeSec);
  if (hudCache.lapStr !== lapStr) {
    hudCache.lapStr = lapStr;
    hudLap.textContent = lapStr;
  }

  const speedStr = String(formatSpeed(snap.kmh)).padStart(3, '0');
  if (hudCache.speedStr !== speedStr) {
    hudCache.speedStr = speedStr;
    hudSpeed.textContent = speedStr;
  }

  const gearStr = String(snap.gear);
  if (hudCache.gearStr !== gearStr) {
    hudCache.gearStr = gearStr;
    hudGear.textContent = gearStr;
  }

  // Collectible Nitro Boost button & mobile trigger (dirty-checked)
  const boostStateKey = `${snap.boostCharges}:${snap.boostMax}:${snap.boostActive ? 1 : 0}`;
  if (hudCache.boostStateKey !== boostStateKey) {
    hudCache.boostStateKey = boostStateKey;
    const canFire = !snap.boostActive && snap.boostCharges > 0;
    const countText = `${snap.boostCharges}/${snap.boostMax}`;
    btnHudBoost.disabled = !canFire;
    btnHudBoost.classList.toggle('ready', canFire);
    btnHudBoost.classList.toggle('boosting', snap.boostActive);
    btnHudBoost.setAttribute('aria-label', snap.boostActive ? 'Nitro Boost Active' : `Nitro Boost ${snap.boostCharges} of ${snap.boostMax}`);
    hudBoostLabel.textContent = snap.boostActive ? 'BOOST!' : `BOOST ${countText}`;

    touchBoost.disabled = !canFire;
    touchBoost.classList.toggle('ready', canFire);
    touchBoost.classList.toggle('boosting', snap.boostActive);
    touchBoost.setAttribute('aria-label', snap.boostActive ? 'Nitro Boost Active' : `Nitro Boost ${snap.boostCharges} of ${snap.boostMax}`);
    touchBoostCount.textContent = snap.boostActive ? 'GO!' : countText;
  }
  if (snap.boostActive) {
    const boostPct = Math.round(snap.boostRatio * 100);
    if (hudCache.boostPct !== boostPct) {
      hudCache.boostPct = boostPct;
      hudBoostFill.style.width = `${boostPct}%`;
    }
  }

  // Slipstream / Draft meter on HUD (dirty-checked)
  const showDraft = snap.draftActive || snap.isDrafting || snap.draftCharge > 0.04;
  if (hudCache.showDraft !== showDraft) {
    hudCache.showDraft = showDraft;
    hudDraftWrap.classList.toggle('hidden', !showDraft);
  }
  if (showDraft) {
    if (hudCache.draftActive !== snap.draftActive) {
      hudCache.draftActive = snap.draftActive;
      hudDraftWrap.classList.toggle('boost-active', snap.draftActive);
      hudDraftLbl.textContent = snap.draftActive ? 'BOOST!' : 'DRAFT';
    }
    const draftPct = Math.round(snap.draftCharge * 100);
    if (hudCache.draftPct !== draftPct) {
      hudCache.draftPct = draftPct;
      hudDraftFill.style.width = `${draftPct}%`;
    }
  }

  const progPct = (snap.progress * 100).toFixed(1);
  if (hudCache.progPct !== progPct) {
    hudCache.progPct = progPct;
    hudProgressFill.style.width = `${progPct}%`;
  }

  // Classic Genesis 15-segment RPM bar: only update DOM when lit segment count changes!
  const litCount = Math.round(snap.rpm * hudRpmSegments.length);
  if (hudCache.litCount !== litCount) {
    hudCache.litCount = litCount;
    for (let idx = 0; idx < hudRpmSegments.length; idx++) {
      const cls = idx < litCount
        ? (idx >= 12 ? 'lit-red' : idx >= 8 ? 'lit-green' : 'lit-blue')
        : '';
      if (hudRpmSegments[idx].className !== cls) {
        hudRpmSegments[idx].className = cls;
      }
    }
  }
}

// Lightweight FPS / frame-time telemetry (exposed on window.__miataRunPerf; visual badge via ?fps=1)
const showPerfBadge = new URLSearchParams(window.location.search).get('fps') === '1';
let perfBadgeEl = null;
if (showPerfBadge) {
  perfBadgeEl = document.createElement('div');
  perfBadgeEl.id = 'perf-badge';
  perfBadgeEl.style.cssText =
    'position:fixed;left:50%;bottom:6px;transform:translateX(-50%);z-index:9999;padding:3px 7px;border-radius:5px;' +
    'background:rgba(10,14,28,0.82);border:1px solid rgba(59,240,255,0.45);color:#7df9ff;' +
    'font:700 11px/1.2 monospace;pointer-events:none;letter-spacing:0.04em;';
  perfBadgeEl.textContent = '-- FPS';
  document.body.appendChild(perfBadgeEl);
}

const perfTracker = {
  sampleStart: 0,
  sampleFrames: 0,
  maxFrameMs: 0,
  fps: 60,
  avgFrameMs: 16.7,
  frames: 0,
};
window.__miataRunPerf = perfTracker;

let lastTime = null;

function frame(now) {
  requestAnimationFrame(frame);
  if (lastTime === null) {
    lastTime = now;
    perfTracker.sampleStart = now;
  }
  const rawMs = now - lastTime;
  const dt = Math.max(0, Math.min(0.05, rawMs / 1000));
  lastTime = now;

  syncInputs();
  engine.update(dt);
  engine.render();

  if (uiState === 'racing') {
    updateHud();
  } else if (uiState === 'select') {
    const car = CARS[selectedCarIndex];
    const colorIdx = selectedColorIndices[selectedCarIndex];
    drawGaragePreview(previewCtx, previewCanvas.width, previewCanvas.height, car, colorIdx, now / 1000);
  }

  perfTracker.frames += 1;
  perfTracker.sampleFrames += 1;
  if (rawMs > perfTracker.maxFrameMs) perfTracker.maxFrameMs = rawMs;
  const sampleElapsed = now - perfTracker.sampleStart;
  if (sampleElapsed >= 250) {
    perfTracker.fps = Math.round((perfTracker.sampleFrames * 1000) / sampleElapsed);
    perfTracker.avgFrameMs = Number((sampleElapsed / perfTracker.sampleFrames).toFixed(1));
    if (perfBadgeEl) {
      perfBadgeEl.textContent = `${perfTracker.fps} FPS • ${perfTracker.avgFrameMs}ms`;
    }
    perfTracker.sampleStart = now;
    perfTracker.sampleFrames = 0;
    perfTracker.maxFrameMs = 0;
  }
}

// Retry blocked autoplay cleanly on next user gesture (cold GitHub Pages / Safari / mobile)
const retryBlockedRadioOnGesture = () => {
  if (audio.needsMusicResume()) {
    audio.resumeMusicIfNeeded();
  }
};
window.addEventListener('pointerdown', retryBlockedRadioOnGesture, { capture: true, passive: true });
window.addEventListener('keydown', retryBlockedRadioOnGesture, { capture: true, passive: true });
window.addEventListener('touchend', retryBlockedRadioOnGesture, { capture: true, passive: true });

// Initialize!
renderTitleTopScores();
buildSelectUI();
audio.preloadCurrentStation();
drawHudMiniPyramid(['beach']);
handleResize();
setScreen('title');
requestAnimationFrame(frame);
