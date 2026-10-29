// src/emergency.js - Emergency Halt / Kill-Switch with Hold-to-Confirm Gesture

import { sound } from './audio.js';

export class EmergencyHaltController {
  constructor(containerEl, onHalt, onResume) {
    this.container = containerEl;
    this.onHalt = onHalt;
    this.onResume = onResume;
    this.isHalted = false;
    this.holdTimer = null;
    this.holdStartTime = 0;
    this.HOLD_DURATION = 1100; // ms required to hold
    this.animFrame = null;

    this.render();
  }

  setHalted(halted) {
    this.isHalted = halted;
    this.render();
  }

  render() {
    if (this.isHalted) {
      this.container.innerHTML = `
        <div class="emergency-bar halted-state">
          <div class="emergency-warning-icon">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.5">
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="8" x2="12" y2="12"/>
              <line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
          </div>
          <div class="halted-text-block">
            <strong>AGENT PAUSED FROM PHONE</strong>
            <span>All background tools halted safely</span>
          </div>
          <button id="resume-agent-btn" class="resume-agent-btn">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
              <polygon points="5 3 19 12 5 21 5 3"/>
            </svg>
            <span>Resume</span>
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
      <div class="emergency-bar active-bar">
        <button id="kill-switch-btn" class="kill-switch-trigger" aria-label="Hold to Emergency Pause Agent">
          <div class="kill-progress-fill" id="kill-progress-bar"></div>
          <div class="kill-btn-content">
            <div class="kill-icon-circle">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5">
                <rect x="6" y="4" width="4" height="16" rx="1"/>
                <rect x="14" y="4" width="4" height="16" rx="1"/>
              </svg>
            </div>
            <div class="kill-label-group">
              <span class="kill-title">HOLD TO EMERGENCY PAUSE</span>
              <span class="kill-subtitle">Stops active tools & loops immediately</span>
            </div>
          </div>
        </button>
      </div>
    `;

    const btn = this.container.querySelector('#kill-switch-btn');
    const fill = this.container.querySelector('#kill-progress-bar');
    if (!btn || !fill) return;

    const startHold = (e) => {
      e.preventDefault();
      this.holdStartTime = Date.now();
      btn.classList.add('holding');
      sound.vibrate(50);

      const updateProgress = () => {
        const elapsed = Date.now() - this.holdStartTime;
        const progress = Math.min(100, (elapsed / this.HOLD_DURATION) * 100);
        fill.style.width = `${progress}%`;

        if (elapsed >= this.HOLD_DURATION) {
          // Completed hold!
          cancelHold();
          sound.playEmergencyHalt();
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
    };

    btn.addEventListener('mousedown', startHold);
    btn.addEventListener('touchstart', startHold, { passive: false });
    window.addEventListener('mouseup', cancelHold);
    window.addEventListener('touchend', cancelHold);
    window.addEventListener('touchcancel', cancelHold);
  }
}

