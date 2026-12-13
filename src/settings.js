// src/settings.js - Mascot Customization, Simulation Controls, and APK Downloads

import { sound } from './audio.js';

export class SettingsManager {
  constructor(containerEl, onSaveMascot, onSimulateStatus) {
    this.container = containerEl;
    this.onSaveMascot = onSaveMascot;
    this.onSimulateStatus = onSimulateStatus;
    this.mascotMode = 'bear';
    this.customLottieUrl = '';
  }

  update(mascotMode, customLottieUrl) {
    this.mascotMode = mascotMode;
    this.customLottieUrl = customLottieUrl || '';
    this.render();
  }

  render() {
    this.container.innerHTML = `
      <div class="settings-modal-card">
        <!-- App Identity & Standout Mission -->
        <div class="settings-identity-card">
          <div class="identity-badge-row">
            <span class="identity-tag">ANTIGRAV COMPANION</span>
            <span class="identity-ver">v1.2</span>
          </div>
          <h2 class="identity-strapline">Autonomous on Desktop.<br>Supervised in Your Pocket.</h2>
          <p class="identity-sub">
            Real-time pair programming telemetry, 1-tap decision approvals, and direct PC command execution from anywhere in your home.
          </p>
        </div>

        <div class="settings-header">
          <h2 class="settings-title">Preferences & Mascot Setup</h2>
          <p class="settings-desc">Customize your working mascot and simulation triggers</p>
        </div>

        <!-- Mascot Selection & Custom Online Animation -->
        <div class="settings-section">
          <h3 class="settings-section-title">Mascot Indicator Mode</h3>
          <div class="mascot-choice-row">
            <button class="choice-card ${this.mascotMode === 'bear' ? 'active' : ''}" id="select-bear-btn">
              <span class="choice-name">Barnaby Bear</span>
              <span class="choice-sub">Vector 4-State Mascot</span>
            </button>
            <button class="choice-card ${this.mascotMode === 'custom_lottie' ? 'active' : ''}" id="select-lottie-btn">
              <span class="choice-name">Custom Lottie</span>
              <span class="choice-sub">Online Animation URL</span>
            </button>
          </div>

          <div class="custom-lottie-box ${this.mascotMode === 'custom_lottie' ? 'visible' : 'hidden'}">
            <label class="input-sublabel" for="lottie-url-input">Online Lottie JSON URL (from LottieFiles or web):</label>
            <div class="lottie-input-group">
              <input type="url" id="lottie-url-input" class="settings-input" 
                     placeholder="https://assets2.lottiefiles.com/.../bear.json" 
                     value="${this.escapeHtml(this.customLottieUrl)}" />
              <button id="apply-lottie-btn" class="apply-btn">Apply</button>
            </div>
            <span class="lottie-hint">Tip: Find any cute bear or plushy animation on LottieFiles.com, copy the JSON URL and paste it here!</span>
          </div>
        </div>

        <!-- Test Animation States -->
        <div class="settings-section">
          <h3 class="settings-section-title">Test Mascot & Companion States</h3>
          <p class="section-hint">Simulate different agent states to test sound, haptics, and mascot animations:</p>
          <div class="sim-grid">
            <button class="sim-btn" data-sim="working">Working / Typing</button>
            <button class="sim-btn" data-sim="waiting_decision">Waiting Decision</button>
            <button class="sim-btn" data-sim="completed">Task Finished</button>
            <button class="sim-btn" data-sim="idle">Sleeping / Idle</button>
            <button class="sim-btn" data-sim="paused">Paused</button>
          </div>
        </div>

        <!-- Standalone Android APK Download Card -->
        <div class="settings-section apk-download-section">
          <div class="apk-card">
            <div class="apk-icon-box">
              <svg viewBox="0 0 24 24" width="28" height="28" fill="#D36846">
                <path d="M17.523 15.3414c-.5511 0-.9993-.4486-.9993-.9997s.4482-.9993.9993-.9993c.551 0 .9993.4482.9993.9993s-.4483.9997-.9993.9997m-11.046 0c-.5511 0-.9993-.4486-.9993-.9997s.4482-.9993.9993-.9993c.5511 0 .9993.4482.9993.9993s-.4482.9997-.9993.9997m11.4045-6.02l1.996-3.4572c.1068-.1853.0433-.4225-.142-.5293-.1854-.1068-.4226-.0434-.5294.142l-2.0238 3.5054C15.6888 8.4418 13.9103 8.01 12 8.01c-1.9103 0-3.6888.4418-5.1823 1.2226L4.7939 5.7272c-.1068-.1854-.344-.2488-.5294-.142-.1853.1068-.2488.344-.142.5293l1.996 3.4572C2.6974 11.4939 0 15.1145 0 19.3409h24c0-4.2264-2.6974-7.847-6.1185-9.7695"/>
              </svg>
            </div>
            <div class="apk-info">
              <span class="apk-name">Standalone Android APK</span>
              <span class="apk-desc">Install directly on your Android phone without PC cables</span>
            </div>
            <a href="/download/antigrav-companion.apk" download="antigrav-pocket-companion.apk" class="apk-download-btn">
              <span>Download APK</span>
            </a>
          </div>
        </div>

        <!-- Sensory Options -->
        <div class="settings-section">
          <h3 class="settings-section-title">Sound & Haptics</h3>
          <div class="toggle-row">
            <span>Audio Chimes</span>
            <input type="checkbox" id="toggle-sound" ${sound.soundEnabled ? 'checked' : ''} />
          </div>
          <div class="toggle-row">
            <span>Haptic Vibrations</span>
            <input type="checkbox" id="toggle-haptics" ${sound.hapticsEnabled ? 'checked' : ''} />
          </div>
        </div>
      </div>
    `;

    // Bear button
    this.container.querySelector('#select-bear-btn')?.addEventListener('click', () => {
      sound.playTap();
      this.mascotMode = 'bear';
      this.onSaveMascot('bear', this.customLottieUrl);
      this.render();
    });

    // Lottie button
    this.container.querySelector('#select-lottie-btn')?.addEventListener('click', () => {
      sound.playTap();
      this.mascotMode = 'custom_lottie';
      this.onSaveMascot('custom_lottie', this.customLottieUrl);
      this.render();
    });

    // Apply custom Lottie
    this.container.querySelector('#apply-lottie-btn')?.addEventListener('click', () => {
      const url = this.container.querySelector('#lottie-url-input')?.value.trim();
      sound.playTap();
      this.customLottieUrl = url;
      this.onSaveMascot('custom_lottie', url);
    });

    // Simulation triggers
    this.container.querySelectorAll('.sim-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        sound.playTap();
        const sim = btn.getAttribute('data-sim');
        this.onSimulateStatus(sim);
      });
    });

    // Toggles
    const soundToggle = this.container.querySelector('#toggle-sound');
    soundToggle?.addEventListener('change', (e) => {
      sound.soundEnabled = e.target.checked;
      if (sound.soundEnabled) sound.playTap();
    });

    const hapticsToggle = this.container.querySelector('#toggle-haptics');
    hapticsToggle?.addEventListener('change', (e) => {
      sound.hapticsEnabled = e.target.checked;
      if (sound.hapticsEnabled) sound.vibrate(50);
    });
  }

  escapeHtml(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
}

