/**
 * OUTRUN '86 — Main Controller, Garage UI, Mobile Touch & Keyboard Input
 */

import { CARS, drawGaragePreview } from './cars.js';
import { AudioEngine, RADIO_STATIONS } from './audio.js';
import { OutRunEngine } from './engine.js';

const STORAGE_KEY_BEST = 'outrun86_best_score_v1';

// Detect touch/mobile devices for sensible defaults
const isCoarsePointer = () =>
  window.matchMedia('(pointer: coarse)').matches ||
  navigator.maxTouchPoints > 0 ||
  window.innerWidth <= 900;

// DOM References
const shell = document.getElementById('game-shell');
const canvas = document.getElementById('game-canvas');
const previewCanvas = document.getElementById('car-preview-canvas');
const previewCtx = previewCanvas.getContext('2d');

const screenTitle = document.getElementById('screen-title');
const screenSelect = document.getElementById('screen-select');
const screenPause = document.getElementById('screen-pause');
const screenFinish = document.getElementById('screen-finish');

const hud = document.getElementById('hud');
const hudTime = document.getElementById('hud-time');
const hudScore = document.getElementById('hud-score');
const hudStage = document.getElementById('hud-stage');
const hudProgressFill = document.getElementById('hud-progress-fill');
const hudRouteDots = Array.from(document.querySelectorAll('#hud-route-dots .route-dot'));
const hudGear = document.getElementById('hud-gear');
const hudSpeed = document.getElementById('hud-speed');
const hudRpmSegments = Array.from(document.querySelectorAll('#hud-rpm-bar span'));
const hudRadioLabel = document.getElementById('hud-radio-label');
const btnHudRadio = document.getElementById('btn-hud-radio');
const btnHudAutogas = document.getElementById('btn-hud-autogas');
const btnHudPause = document.getElementById('btn-hud-pause');

const hudBanner = document.getElementById('hud-banner');
const hudBannerTitle = document.getElementById('hud-banner-title');
const hudBannerSub = document.getElementById('hud-banner-sub');
const hudForkPrompt = document.getElementById('hud-fork-prompt');
const forkLeftPill = hudForkPrompt.querySelector('.fork-left');
const forkRightPill = hudForkPrompt.querySelector('.fork-right');
const forkLeftName = document.getElementById('fork-left-name');
const forkRightName = document.getElementById('fork-right-name');
const hudToast = document.getElementById('hud-toast');

const touchControls = document.getElementById('touch-controls');
const touchSteerPad = document.getElementById('touch-steer-pad');
const steerKnob = document.getElementById('steer-knob');
const steerIndLeft = document.getElementById('steer-ind-left');
const steerIndRight = document.getElementById('steer-ind-right');
const touchBrake = document.getElementById('touch-brake');
const touchGas = document.getElementById('touch-gas');
const touchGasSub = document.getElementById('touch-gas-sub');

// Select screen elements
const carTabsEl = document.getElementById('car-tabs');
const btnCarPrev = document.getElementById('btn-car-prev');
const btnCarNext = document.getElementById('btn-car-next');
const carMarkersEl = document.getElementById('car-carousel-markers');
const carCounterEl = document.getElementById('car-carousel-counter');
const carStatusEl = document.getElementById('car-carousel-status');
const colorSwatchesEl = document.getElementById('color-swatches');
const colorNameLabel = document.getElementById('color-name-label');
const carYearBadge = document.getElementById('car-year-badge');
const carNameEl = document.getElementById('car-name');
const carEngineSpecEl = document.getElementById('car-engine-spec');
const carBlurbEl = document.getElementById('car-blurb');
const statSpeed = document.getElementById('stat-speed');
const statSpeedVal = document.getElementById('stat-speed-val');
const statAccel = document.getElementById('stat-accel');
const statAccelVal = document.getElementById('stat-accel-val');
const statHandling = document.getElementById('stat-handling');
const statHandlingVal = document.getElementById('stat-handling-val');
const statGrip = document.getElementById('stat-grip');
const statGripVal = document.getElementById('stat-grip-val');
const radioOptionsEl = document.getElementById('radio-options');
const chkAutogas = document.getElementById('chk-autogas');
const titleHighscoreEl = document.getElementById('title-highscore');

// Pause & Finish buttons/fields
const btnPauseRadio = document.getElementById('btn-pause-radio');
const finishBadge = document.getElementById('finish-badge');
const finishTitle = document.getElementById('finish-title');
const finishSubtitle = document.getElementById('finish-subtitle');
const finishRouteChain = document.getElementById('finish-route-chain');
const resScore = document.getElementById('res-score');
const resBest = document.getElementById('res-best');
const resTimeBonus = document.getElementById('res-time-bonus');
const resNearMisses = document.getElementById('res-near-misses');
const resTopSpeed = document.getElementById('res-top-speed');
const resDistance = document.getElementById('res-distance');

// App State
const audio = new AudioEngine();
let uiState = 'title'; // 'title' | 'select' | 'racing' | 'paused' | 'finish'
let selectedCarIndex = 0;
let selectedColorIndices = CARS.map(() => 0);
let autoGasEnabled = isCoarsePointer();
let bestScore = loadBestScore();

let bannerTimeout = null;
let toastTimeout = null;
let finishOverlayTimeout = null;

// Input states (combined cleanly between keyboard & touch)
const keys = { left: false, right: false, gas: false, brake: false };
const touchState = { steer: 0, steerPointerId: null, gas: false, brake: false };

const engine = new OutRunEngine(canvas, audio, {
  onStageChange(stage, stageIdx) {
    hudStage.textContent = `STAGE ${stageIdx + 1} • ${stage.name}`;
    hudRouteDots.forEach((dot, i) => {
      dot.classList.toggle('done', i < stageIdx);
      dot.classList.toggle('active', i === stageIdx);
    });
  },
  onBanner(title, sub, durationSec = 1.6) {
    showBanner(title, sub, durationSec);
  },
  onToast(text) {
    showToast(text);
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
    if (summary.score > bestScore) {
      bestScore = summary.score;
      saveBestScore(bestScore);
      updateTitleHighScore();
    }
    clearTimeout(finishOverlayTimeout);
    // Let the player enjoy the F1 crowd celebration & graceful car slowdown before showing results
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

function updateTitleHighScore() {
  titleHighscoreEl.textContent = `BEST SCORE: ${String(bestScore).padStart(6, '0')}`;
}

function showBanner(title, sub, durationSec = 1.6) {
  clearTimeout(bannerTimeout);
  hudBannerTitle.textContent = title;
  hudBannerSub.textContent = sub || '';
  hudBanner.classList.remove('hidden');
  bannerTimeout = setTimeout(() => {
    hudBanner.classList.add('hidden');
  }, durationSec * 1000);
}

function showToast(text) {
  clearTimeout(toastTimeout);
  hudToast.textContent = text;
  hudToast.classList.remove('hidden');
  toastTimeout = setTimeout(() => {
    hudToast.classList.add('hidden');
  }, 1150);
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
  if (playSound) audio.playClick();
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
  carMarkersEl.innerHTML = '';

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

    const marker = document.createElement('button');
    marker.type = 'button';
    marker.className = 'carousel-marker';
    marker.setAttribute('aria-label', `Select ${car.year} ${car.brand} ${car.shortModel} (${idx + 1} of ${CARS.length})`);
    marker.innerHTML = '<span class="marker-dot" aria-hidden="true"></span>';
    marker.addEventListener('click', () => {
      selectCar(idx);
    });
    carMarkersEl.appendChild(marker);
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

  radioOptionsEl.innerHTML = '';
  RADIO_STATIONS.forEach((st, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'radio-btn';
    btn.setAttribute('role', 'radio');
    btn.innerHTML = `
      <span class="freq">${st.freq}</span>
      <span class="track">${st.name}</span>
    `;
    btn.addEventListener('click', () => {
      audio.playClick();
      audio.setStation(idx);
      if (st.id !== 'off') {
        audio.startMusic();
      } else {
        audio.stopMusic();
      }
      refreshRadioUI();
    });
    radioOptionsEl.appendChild(btn);
  });

  chkAutogas.checked = autoGasEnabled;
  chkAutogas.addEventListener('change', () => {
    autoGasEnabled = chkAutogas.checked;
    syncAutoGasUI();
  });

  refreshCarSelectUI();
  refreshRadioUI();
  syncAutoGasUI();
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

  Array.from(carMarkersEl.children).forEach((el, idx) => {
    const isSel = idx === selectedCarIndex;
    el.setAttribute('aria-current', isSel ? 'true' : 'false');
  });

  carCounterEl.textContent = `${selectedCarIndex + 1} / ${CARS.length}`;
  carYearBadge.textContent = String(car.year);
  carNameEl.textContent = car.name;
  carEngineSpecEl.textContent = car.engineSpec;
  carBlurbEl.textContent = car.blurb;
  if (colorNameLabel) colorNameLabel.textContent = activeSwatch.name;

  statSpeed.style.width = `${car.stats.speedBar}%`;
  statSpeedVal.textContent = `${car.stats.topSpeedDisplay}`;
  statAccel.style.width = `${car.stats.accelBar}%`;
  statAccelVal.textContent = `${car.stats.accelBar}`;
  statHandling.style.width = `${car.stats.handlingBar}%`;
  statHandlingVal.textContent = `${car.stats.handlingBar}`;
  statGrip.style.width = `${car.stats.offroadBar}%`;
  statGripVal.textContent = `${car.stats.offroadBar}`;

  // Paint color swatches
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

  // Also preview this car live in the background highway!
  engine.setSelectedCar(car, colorIdx);
}

function refreshRadioUI() {
  const st = audio.getCurrentStation();
  Array.from(radioOptionsEl.children).forEach((el, idx) => {
    const sel = idx === audio.stationIndex;
    el.classList.toggle('selected', sel);
    el.setAttribute('aria-checked', String(sel));
  });
  hudRadioLabel.textContent = st.freq.replace(' FM', '');
  btnPauseRadio.textContent = `${st.freq} — ${st.name}`;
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
  uiState = next;
  screenTitle.classList.toggle('hidden', next !== 'title');
  screenSelect.classList.toggle('hidden', next !== 'select');
  screenPause.classList.toggle('hidden', next !== 'paused');
  screenFinish.classList.toggle('hidden', next !== 'finish');

  const inHud = next === 'racing' || next === 'paused';
  hud.classList.toggle('hidden', !inHud);

  const showTouch = next === 'racing' && isCoarsePointer();
  touchControls.classList.toggle('hidden', !showTouch);
  shell.classList.toggle('has-touch-controls', showTouch);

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
  setScreen('racing');
  syncAutoGasUI();
  refreshRadioUI();
  engine.startNewRun(car, colorIdx, autoGasEnabled);
}

function showFinishScreen(summary) {
  const car = CARS[selectedCarIndex];
  setScreen('finish');

  finishBadge.textContent = summary.finished ? 'GOAL REACHED!' : 'TIME OVER';
  finishBadge.classList.toggle('timeout', !summary.finished);
  finishTitle.textContent = summary.finished ? 'CHECKERED FLAG!' : 'OUT OF TIME';
  finishSubtitle.textContent = summary.finished
    ? `You crossed ${summary.stageName} in the ${car.year} ${car.name}!`
    : `Stopped on ${summary.stageName} in the ${car.year} ${car.name}. Try another run!`;

  finishRouteChain.innerHTML = summary.route
    .map((name, i) => `<span class="route-chip">${name}</span>${i < summary.route.length - 1 ? '<span class="route-sep">▶</span>' : ''}`)
    .join('');

  resScore.textContent = String(summary.score).padStart(6, '0');
  resBest.textContent = String(bestScore).padStart(6, '0');
  resTimeBonus.textContent = `+${summary.timeBonus}`;
  resNearMisses.textContent = String(summary.nearMisses);
  resTopSpeed.textContent = `${summary.topSpeedKmh} KM/H`;
  resDistance.textContent = `${summary.distanceKm} KM`;
}

/* ==========================================================================
   BUTTON LISTENERS
   ========================================================================== */

document.getElementById('btn-start-select').addEventListener('click', () => {
  audio.playClick();
  setScreen('select');
});

document.getElementById('btn-select-back').addEventListener('click', () => {
  audio.playClick();
  audio.stopMusic();
  setScreen('title');
});

document.getElementById('btn-launch-race').addEventListener('click', launchRace);

btnHudRadio.addEventListener('click', () => {
  const st = audio.cycleStation();
  refreshRadioUI();
  showToast(`📻 ${st.freq} ${st.name}`);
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

btnPauseRadio.addEventListener('click', () => {
  audio.cycleStation();
  refreshRadioUI();
});

document.getElementById('btn-resume').addEventListener('click', () => {
  audio.playClick();
  engine.setPaused(false);
  setScreen('racing');
});

document.getElementById('btn-restart').addEventListener('click', () => {
  launchRace();
});

document.getElementById('btn-change-car').addEventListener('click', () => {
  audio.playClick();
  engine.enterAttractMode();
  setScreen('select');
});

document.getElementById('btn-race-again').addEventListener('click', () => {
  launchRace();
});

document.getElementById('btn-finish-garage').addEventListener('click', () => {
  audio.playClick();
  engine.enterAttractMode();
  setScreen('select');
});

/* ==========================================================================
   KEYBOARD CONTROLS
   ========================================================================== */

window.addEventListener('keydown', (e) => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
    if (uiState === 'racing' || uiState === 'paused') e.preventDefault();
  }

  if (uiState === 'select' && (e.code === 'ArrowLeft' || e.code === 'ArrowRight')) {
    const active = document.activeElement;
    const tag = active?.tagName;
    if (
      tag !== 'INPUT' &&
      tag !== 'TEXTAREA' &&
      tag !== 'SELECT' &&
      !active?.closest('.radio-options, .swatch-row')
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

  if (e.code === 'KeyM' && (uiState === 'racing' || uiState === 'paused')) {
    const st = audio.cycleStation();
    refreshRadioUI();
    if (uiState === 'racing') showToast(`📻 ${st.freq} ${st.name}`);
  }

  if ((e.code === 'KeyP' || e.code === 'Escape') && (uiState === 'racing' || uiState === 'paused')) {
    if (uiState === 'racing') {
      engine.setPaused(true);
      setScreen('paused');
    } else {
      engine.setPaused(false);
      setScreen('racing');
    }
  }

  if (e.code === 'KeyR' && (uiState === 'paused' || uiState === 'finish')) {
    launchRace();
  }

  if (e.code === 'Enter') {
    if (uiState === 'title') {
      audio.playClick();
      setScreen('select');
    } else if (uiState === 'select') {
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

// Clear stuck keys on tab switch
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
  const norm = ((clientX - rect.left) / rect.width) * 2 - 1; // -1..+1
  const clamped = Math.max(-1, Math.min(1, norm * 1.08));
  // Smooth nonlinear response curve: precise small adjustments near center, full turn at edges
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
  steerKnob.style.left = '50%';
  steerIndLeft.classList.remove('active');
  steerIndRight.classList.remove('active');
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

/* ==========================================================================
   RESIZE & MAIN 60FPS ANIMATION LOOP
   ========================================================================== */

function handleResize() {
  engine.resize(window.innerWidth, window.innerHeight);
  if (uiState === 'racing') {
    const showTouch = isCoarsePointer();
    touchControls.classList.toggle('hidden', !showTouch);
    shell.classList.toggle('has-touch-controls', showTouch);
  }
}

window.addEventListener('resize', handleResize);
window.addEventListener('orientationchange', () => setTimeout(handleResize, 80));

function syncInputs() {
  const keySteer = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
  const steer = touchState.steerPointerId !== null ? touchState.steer : keySteer;
  engine.setInput({
    steer,
    gas: keys.gas || touchState.gas,
    brake: keys.brake || touchState.brake,
    autoGas: autoGasEnabled,
  });
}

function updateHud() {
  if (uiState !== 'racing') return;
  const snap = engine.getHudSnapshot();

  hudTime.textContent = String(snap.timeLeft).padStart(2, '0');
  hudTime.classList.toggle('low-time', snap.timeLeft <= 10);
  hudScore.textContent = String(snap.score).padStart(6, '0');
  hudSpeed.textContent = String(snap.kmh);
  hudGear.textContent = String(snap.gear);
  hudProgressFill.style.width = `${(snap.progress * 100).toFixed(1)}%`;

  const litCount = Math.round(snap.rpm * hudRpmSegments.length);
  hudRpmSegments.forEach((seg, idx) => {
    seg.className = '';
    if (idx < litCount) {
      if (idx >= 9) seg.classList.add('lit-red');
      else if (idx >= 5) seg.classList.add('lit-mid');
      else seg.classList.add('lit-low');
    }
  });
}

let lastTime = null;

function frame(now) {
  requestAnimationFrame(frame);
  if (lastTime === null) lastTime = now;
  const dt = Math.max(0, Math.min(0.05, (now - lastTime) / 1000));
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
}

// Initialize!
updateTitleHighScore();
buildSelectUI();
handleResize();
setScreen('title');
requestAnimationFrame(frame);
