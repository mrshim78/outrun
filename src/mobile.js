/**
 * MIATA RUN — Mobile Tilt Steering (DeviceOrientation) & Haptic Feedback
 *
 * - Handles iOS 13+ DeviceOrientationEvent.requestPermission() gracefully
 * - Supports portrait & landscape orientations (0°, 90°, -90°/270°, 180°)
 * - Auto-calibrates neutral angle + supports manual re-centering & sensitivity tuning
 * - Provides subtle, safe navigator.vibrate haptic cues with user toggle
 */

const STORAGE_KEY_STEER_MODE = 'coastrun86_steer_mode_v1';
const STORAGE_KEY_TILT_SENS = 'coastrun86_tilt_sens_v1';
const STORAGE_KEY_HAPTICS = 'coastrun86_haptics_v1';

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

export function isMobileTouchDevice() {
  if (typeof window === 'undefined') return false;
  const coarse = Boolean(window.matchMedia?.('(pointer: coarse)')?.matches);
  const touchPoints = (navigator.maxTouchPoints || 0) > 0;
  const mobileUA = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '');
  return Boolean(coarse || (touchPoints && window.innerWidth <= 1024) || mobileUA);
}

/**
 * Subtle tactile feedback helper using the Vibration API where supported.
 */
export class HapticsController {
  constructor() {
    this.supported =
      typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
    this.enabled = this._loadEnabled();
    this._lastPulseAt = -Infinity;
  }

  _loadEnabled() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_HAPTICS);
      return saved === null ? true : saved === '1';
    } catch (_) {
      return true;
    }
  }

  setEnabled(flag) {
    this.enabled = Boolean(flag);
    try {
      localStorage.setItem(STORAGE_KEY_HAPTICS, this.enabled ? '1' : '0');
    } catch (_) {}
  }

  pulse(pattern, minGapMs = 35) {
    if (!this.enabled || !this.supported) return false;
    const now = performance.now();
    if (now - this._lastPulseAt < minGapMs) return false;
    this._lastPulseAt = now;
    try {
      return navigator.vibrate(pattern);
    } catch (_) {
      return false;
    }
  }

  gearShift() {
    this.pulse(12, 90);
  }

  nearMiss() {
    this.pulse([16, 28, 16], 180);
  }

  checkpoint() {
    this.pulse([22, 36, 42], 300);
  }

  collision(severity = 'heavy') {
    if (severity === 'scrape') {
      this.pulse([22, 20, 18], 180);
    } else {
      this.pulse([65, 24, 44], 250);
    }
  }

  victory() {
    this.pulse([28, 36, 28, 36, 65], 400);
  }

  boostPickup() {
    this.pulse([14, 24, 24], 150);
  }

  boostActivate() {
    this.pulse([45, 25, 70], 250);
  }

  tap() {
    this.pulse(8, 30);
  }
}

/**
 * Gyroscope / DeviceOrientation tilt steering controller.
 * Keeps Touch Pad as the default fallback and degrades cleanly whenever
 * sensors are unavailable or iOS permission is declined.
 */
export class TiltSteeringController {
  constructor(callbacks = {}) {
    this.callbacks = callbacks;
    this.mode = this._loadMode(); // 'buttons' | 'pad' | 'tilt'
    this.sensitivity = this._loadSensitivity(); // 0.5 .. 2.0 (1.0 default)
    this.permissionState = this._initialPermissionState(); // 'unknown' | 'prompt' | 'granted' | 'denied' | 'unsupported'

    this.listening = false;
    this.hasSensorData = false;
    this.rawTiltDeg = 0;
    this.zeroOffsetDeg = 0;
    this.needsAutoCenter = true;
    this.steerValue = 0; // smoothed -1 .. +1
    this.smoothedDeg = 0;

    this._onDeviceOrientation = this._handleDeviceOrientation.bind(this);
    this._onOrientationChange = this._handleScreenOrientationChange.bind(this);

    if (typeof window !== 'undefined') {
      window.addEventListener('orientationchange', this._onOrientationChange);
      if (screen?.orientation?.addEventListener) {
        screen.orientation.addEventListener('change', this._onOrientationChange);
      }
    }

    // If user previously chose 'tilt' on a device that does NOT require an explicit
    // iOS permission gesture, start listening lazily; on iOS we fall back to the
    // device default mode until user explicitly taps Tilt (since requestPermission
    // requires a user gesture).
    if (this.mode === 'tilt' && this.requiresPermissionPrompt()) {
      this.mode = this.getDefaultMode();
    } else if (this.mode === 'tilt' && this.isSupported()) {
      this.startListening();
    } else if (this.mode === 'tilt' && !this.isSupported()) {
      this.mode = this.getDefaultMode();
    }
  }

  getDefaultMode() {
    return isMobileTouchDevice() ? 'buttons' : 'pad';
  }

  isSupported() {
    return typeof window !== 'undefined' && 'DeviceOrientationEvent' in window;
  }

  requiresPermissionPrompt() {
    return (
      this.isSupported() &&
      typeof window.DeviceOrientationEvent.requestPermission === 'function'
    );
  }

  _initialPermissionState() {
    if (!this.isSupported()) return 'unsupported';
    if (this.requiresPermissionPrompt()) return 'prompt';
    return 'granted';
  }

  _loadMode() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_STEER_MODE);
      if (saved === 'buttons' || saved === 'pad' || saved === 'tilt') return saved;
      return this.getDefaultMode();
    } catch (_) {
      return this.getDefaultMode();
    }
  }

  _saveMode() {
    try {
      localStorage.setItem(STORAGE_KEY_STEER_MODE, this.mode);
    } catch (_) {}
  }

  _loadSensitivity() {
    try {
      const raw = parseFloat(localStorage.getItem(STORAGE_KEY_TILT_SENS) || '1');
      return Number.isFinite(raw) ? clamp(raw, 0.5, 2.0) : 1.0;
    } catch (_) {
      return 1.0;
    }
  }

  setSensitivity(value) {
    this.sensitivity = clamp(Number(value) || 1.0, 0.5, 2.0);
    try {
      localStorage.setItem(STORAGE_KEY_TILT_SENS, this.sensitivity.toFixed(2));
    } catch (_) {}
    this.callbacks.onStateChange?.(this.getState());
  }

  getScreenAngle() {
    if (typeof screen !== 'undefined' && screen.orientation && typeof screen.orientation.angle === 'number') {
      return ((screen.orientation.angle % 360) + 360) % 360;
    }
    if (typeof window !== 'undefined' && typeof window.orientation === 'number') {
      return ((window.orientation % 360) + 360) % 360;
    }
    return window.innerWidth > window.innerHeight ? 90 : 0;
  }

  /**
   * Must be called inside a user click/tap handler so iOS Safari allows
   * DeviceOrientationEvent.requestPermission().
   */
  async enableTilt() {
    const fallbackMode = this.mode === 'tilt' ? this.getDefaultMode() : this.mode;
    const fallbackLabel = fallbackMode === 'buttons' ? 'Left/Right buttons' : 'Touch Pad';
    if (!this.isSupported()) {
      this.mode = fallbackMode;
      this.permissionState = 'unsupported';
      this._saveMode();
      this.callbacks.onStateChange?.(this.getState());
      return { ok: false, reason: 'unsupported', message: `Tilt sensor unavailable — using ${fallbackLabel}` };
    }

    if (this.requiresPermissionPrompt() && this.permissionState !== 'granted') {
      try {
        const result = await window.DeviceOrientationEvent.requestPermission();
        if (result !== 'granted') {
          this.mode = fallbackMode;
          this.permissionState = 'denied';
          this._saveMode();
          this.callbacks.onStateChange?.(this.getState());
          return {
            ok: false,
            reason: 'denied',
            message: `Motion permission declined — using ${fallbackLabel}`,
          };
        }
        this.permissionState = 'granted';
      } catch (err) {
        this.mode = fallbackMode;
        this.permissionState = 'denied';
        this._saveMode();
        this.callbacks.onStateChange?.(this.getState());
        return {
          ok: false,
          reason: 'error',
          message: `Motion access blocked — using ${fallbackLabel}`,
        };
      }
    }

    this.mode = 'tilt';
    this.needsAutoCenter = true;
    this.steerValue = 0;
    this._saveMode();
    this.startListening();
    this.callbacks.onStateChange?.(this.getState());
    return { ok: true, reason: 'granted', message: 'Tilt steering enabled' };
  }

  enableButtons() {
    this.mode = 'buttons';
    this.steerValue = 0;
    this._saveMode();
    this.stopListening();
    this.callbacks.onStateChange?.(this.getState());
  }

  enablePad() {
    this.mode = 'pad';
    this.steerValue = 0;
    this._saveMode();
    this.stopListening();
    this.callbacks.onStateChange?.(this.getState());
  }

  calibrateCenter() {
    if (this.hasSensorData) {
      this.zeroOffsetDeg = this.rawTiltDeg;
      this.smoothedDeg = 0;
      this.steerValue = 0;
      this.needsAutoCenter = false;
    } else {
      this.needsAutoCenter = true;
    }
    this.callbacks.onStateChange?.(this.getState());
  }

  startListening() {
    if (this.listening || !this.isSupported()) return;
    this.listening = true;
    this.needsAutoCenter = true;
    window.addEventListener('deviceorientation', this._onDeviceOrientation, true);
  }

  stopListening() {
    if (!this.listening) return;
    this.listening = false;
    this.steerValue = 0;
    window.removeEventListener('deviceorientation', this._onDeviceOrientation, true);
  }

  _handleScreenOrientationChange() {
    // Re-zero on portrait <-> landscape flips so steering never jumps
    if (this.mode === 'tilt') {
      this.needsAutoCenter = true;
      this.steerValue = 0;
      this.smoothedDeg = 0;
    }
  }

  _handleDeviceOrientation(event) {
    const beta = typeof event.beta === 'number' ? event.beta : null;
    const gamma = typeof event.gamma === 'number' ? event.gamma : null;
    if (beta === null || gamma === null) return;

    const angle = this.getScreenAngle();
    let tiltDeg = 0;

    // Map steering axis consistently to left (-1) / right (+1) across all 4 orientations
    if (angle === 90) {
      // Landscape-left (home button / charger on right): tilting wheel right increases beta
      tiltDeg = beta;
    } else if (angle === 270) {
      // Landscape-right (home button / charger on left): tilting wheel right decreases beta
      tiltDeg = -beta;
    } else if (angle === 180) {
      // Upside-down portrait
      tiltDeg = -gamma;
    } else {
      // Standard portrait (0°): tilting wheel right increases gamma
      tiltDeg = gamma;
    }

    // Clamp extreme flip readings to avoid sudden wrap spikes near vertical
    tiltDeg = clamp(tiltDeg, -65, 65);
    this.rawTiltDeg = tiltDeg;
    this.hasSensorData = true;

    if (this.needsAutoCenter) {
      // Keep neutral center within reasonable natural holding range (±18°)
      this.zeroOffsetDeg = clamp(tiltDeg, -18, 18);
      this.smoothedDeg = 0;
      this.needsAutoCenter = false;
    }

    const relativeDeg = tiltDeg - this.zeroOffsetDeg;
    // Low-pass filter for buttery-smooth arcade steering without jitter
    this.smoothedDeg += (relativeDeg - this.smoothedDeg) * 0.34;

    const deadzoneDeg = 2.4;
    const maxAngleDeg = 25 / this.sensitivity; // 1.0x -> 25°, 2.0x -> 12.5°, 0.5x -> 50°
    const absDeg = Math.abs(this.smoothedDeg);

    if (absDeg <= deadzoneDeg) {
      this.steerValue = 0;
    } else {
      const norm = clamp((absDeg - deadzoneDeg) / Math.max(6, maxAngleDeg - deadzoneDeg), 0, 1);
      // Gentle nonlinear curve: precise micro-adjustments on straights, decisive apex turn-in
      this.steerValue = Math.sign(this.smoothedDeg) * Math.pow(norm, 1.18);
    }

    this.callbacks.onTiltUpdate?.(this.steerValue, this.smoothedDeg);
  }

  getSteer() {
    return this.mode === 'tilt' ? this.steerValue : 0;
  }

  getState() {
    return {
      mode: this.mode,
      sensitivity: this.sensitivity,
      supported: this.isSupported(),
      requiresPermission: this.requiresPermissionPrompt(),
      permissionState: this.permissionState,
      hasSensorData: this.hasSensorData,
      steerValue: this.steerValue,
    };
  }
}
