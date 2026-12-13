// src/emergency.js - Emergency Halt / Kill-Switch with 8-Second Safety Hold
// Designed to eliminate accidental presses with real-time countdown, progress bar, and haptics.

import { sound } from './audio.js';

export class EmergencyHaltController {
  constructor(containerEl, onHalt, onResume) {
    this.container = containerEl;
    this.onHalt = onHalt;
    this.onResume = onResume;
    this.isHalted = false;
    this.holdStartTime = 0;
    this.HOLD_DURATION = 8000; // 8 seconds (8000ms) safety duration
    this.animFrame = null;
    this.lastSecTicked = -1;

    this.render();
  }

  setHalted(halted) {
    this.isHalted = halted;
    this.render();
  }

  render() {
    if (this.isHalted) {
      this.container.innerHTML = `
        <div class="emergency-safety-card halted-state">
          <div class="halted-header-row">
            <div class="halted-badge-square">HALTED</div>
            <div class="halted-text-block">
              <strong class="halted-title">AGENT EMERGENCY PAUSED</strong>
              <span class="halted-subtitle">All active tools and execution loops stopped from phone</span>
            </div>
          </div>
          <button id="resume-agent-btn" class="resume-agent-btn">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
              <polygon points="5 3 19 12 5 21 5 3"/>
            </svg>
            <span>RESUME AGENT EXECUTION</span>
          </button>
        </div>
      `;

      const resumeBtn = this.container.querySelector('#resume-agent-btn');
      if (resumeBtn) {
        resumeBtn.addEventListener('click', () => {
          sound.playTap();
          this.onResume();
        });
      }
      return;
    }

    this.container.innerHTML = `
      <div class="emergency-safety-card">
        <div class="section-title-wrap">
          <h4 class="section-title">🛑 Emergency Safety Brake</h4>
          <p class="section-desc">Requires a deliberate 8-second continuous hold to prevent accidental triggering.</p>
        </div>

        <div class="emergency-bar active-bar">
          <button id="kill-switch-btn" class="kill-switch-trigger" aria-label="Hold 8 seconds to Emergency Pause Agent">
            <div class="kill-progress-fill" id="kill-progress-bar"></div>
            <div class="kill-btn-content">
              <div class="kill-icon-circle">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5">
                  <rect x="6" y="4" width="4" height="16"/>
                  <rect x="14" y="4" width="4" height="16"/>
                </svg>
              </div>
              <div class="kill-label-group">
                <span class="kill-title" id="kill-title-text">HOLD 8s TO EMERGENCY PAUSE</span>
                <span class="kill-subtitle" id="kill-sub-text">Continuous press required · Stops all tasks immediately</span>
              </div>
            </div>
          </button>
        </div>
      </div>
    `;

    const btn = this.container.querySelector('#kill-switch-btn');
    const fill = this.container.querySelector('#kill-progress-bar');
    const titleText = this.container.querySelector('#kill-title-text');
    const subText = this.container.querySelector('#kill-sub-text');
    if (!btn || !fill) return;

    const startHold = (e) => {
      e.preventDefault();
      this.holdStartTime = Date.now();
      this.lastSecTicked = -1;
      btn.classList.add('holding');
      sound.vibrate(60);

      const updateProgress = () => {
        const elapsed = Date.now() - this.holdStartTime;
        const progress = Math.min(100, (elapsed / this.HOLD_DURATION) * 100);
        fill.style.width = `${progress}%`;

        const remainingSec = Math.max(0, ((this.HOLD_DURATION - elapsed) / 1000)).toFixed(1);
        if (titleText) {
          titleText.textContent = `HOLDING TO PAUSE... ${remainingSec}s`;
        }
        if (subText) {
          subText.textContent = `Keep holding to engage emergency brake`;
        }

        // Haptic feedback every full second held
        const currentSec = Math.floor(elapsed / 1000);
        if (currentSec !== this.lastSecTicked && currentSec > 0) {
          this.lastSecTicked = currentSec;
          sound.vibrate(40);
        }

        if (elapsed >= this.HOLD_DURATION) {
          cancelHold();
          sound.playEmergencyHalt();
          sound.vibrate([100, 50, 100, 50, 200]);
          this.onHalt();
        } else {
          this.animFrame = requestAnimationFrame(updateProgress);
        }
      };

      this.animFrame = requestAnimationFrame(updateProgress);
    };

    const cancelHold = () => {
      btn.classList.remove('holding');
      if (this.animFrame) {
        cancelAnimationFrame(this.animFrame);
        this.animFrame = null;
      }
      fill.style.width = '0%';
      if (titleText) {
        titleText.textContent = 'HOLD 8s TO EMERGENCY PAUSE';
      }
      if (subText) {
        subText.textContent = 'Continuous press required · Stops all tasks immediately';
      }
    };

    btn.addEventListener('mousedown', startHold);
    btn.addEventListener('touchstart', startHold, { passive: false });
    window.addEventListener('mouseup', cancelHold);
    window.addEventListener('touchend', cancelHold);
    window.addEventListener('touchcancel', cancelHold);
  }
}
