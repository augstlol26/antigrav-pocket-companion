// src/main.js - Antigrav Pocket Companion Main App Controller

import { MascotController } from './mascot.js';
import { DecisionCenter } from './decisions.js';
import { PCChecklistManager } from './pcChecklist.js';
import { EmergencyHaltController } from './emergency.js';
import { TerminalFeed } from './terminal.js';
import { SettingsManager } from './settings.js';
import { sound } from './audio.js';

class AntigravCompanionApp {
  constructor() {
    this.ws = null;
    this.reconnectTimer = null;
    this.state = null;
    this.currentNav = 'monitor';

    this.initDom();
    this.initControllers();
    this.initNavigation();
    this.initServiceWorker();
    this.connectWebSocket();
  }

  initDom() {
    this.connectionDot = document.getElementById('connection-dot');
    this.connectionLabel = document.getElementById('connection-label');
    this.topPcBadge = document.getElementById('top-pc-badge');
    this.topPcBadgeText = document.getElementById('top-pc-badge-text');
    this.topSoundBtn = document.getElementById('top-sound-btn');
    this.mascotStatusText = document.getElementById('mascot-status-text');
    this.mascotThoughtText = document.getElementById('mascot-thought-text');

    this.viewMonitor = document.getElementById('view-monitor');
    this.viewPc = document.getElementById('view-pc');
    this.viewSettings = document.getElementById('view-settings');

    // Sound toggle in top app bar
    this.topSoundBtn.addEventListener('click', () => {
      sound.soundEnabled = !sound.soundEnabled;
      sound.playTap();
      this.topSoundBtn.style.opacity = sound.soundEnabled ? '1' : '0.4';
    });

    // Clicking PC badge navigates to PC tasks
    this.topPcBadge.addEventListener('click', () => {
      sound.playTap();
      this.switchTab('pc');
    });
  }

  initControllers() {
    // 1. Mascot
    this.mascot = new MascotController(document.getElementById('mascot-mount'), (newState) => {
      if (newState === 'completed') {
        sound.playCelebrationChime();
      }
    });

    // 2. Decision Center
    this.decisions = new DecisionCenter(document.getElementById('decision-mount'), (responsePayload) => {
      this.sendDecisionResponse(responsePayload);
    });

    // 3. PC Checklist
    this.pcChecklist = new PCChecklistManager(
      document.getElementById('pc-checklist-mount'),
      (id) => this.togglePcItem(id),
      (title, category) => this.addPcItem(title, category)
    );

    // 4. Emergency Kill-Switch
    this.emergency = new EmergencyHaltController(
      document.getElementById('emergency-mount'),
      () => this.triggerEmergencyHalt(),
      () => this.resumeAgent()
    );

    // 5. Terminal Feed & Quick Replies
    this.terminal = new TerminalFeed(
      document.getElementById('terminal-mount'),
      (text) => this.sendQuickReply(text)
    );

    // 6. Settings & Mascot Customizer
    this.settings = new SettingsManager(
      document.getElementById('settings-mount'),
      (mode, customUrl) => this.saveMascotSettings(mode, customUrl),
      (status) => this.simulateStatus(status)
    );
  }

  initNavigation() {
    const navButtons = document.querySelectorAll('.nav-item-btn');
    navButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        sound.playTap();
        const targetNav = btn.getAttribute('data-nav');
        this.switchTab(targetNav);
      });
    });
  }

  switchTab(tabId) {
    this.currentNav = tabId;

    // Update bottom nav active state
    document.querySelectorAll('.nav-item-btn').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-nav') === tabId);
    });

    // Update views
    this.viewMonitor.style.display = tabId === 'monitor' ? 'block' : 'none';
    this.viewPc.style.display = tabId === 'pc' ? 'block' : 'none';
    this.viewSettings.style.display = tabId === 'settings' ? 'block' : 'none';
  }

  connectWebSocket() {
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}`;

    try {
      this.ws = new WebSocket(wsUrl);

      this.ws.onopen = () => {
        this.setConnected(true);
      };

      this.ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          if (message.type === 'STATE_UPDATE' || message.type === 'INIT') {
            this.handleStateUpdate(message.data);
          }
        } catch (e) {
          console.error('Failed to parse WebSocket message:', e);
        }
      };

      this.ws.onclose = () => {
        this.setConnected(false);
        this.scheduleReconnect();
      };

      this.ws.onerror = () => {
        this.setConnected(false);
      };
    } catch (e) {
      this.setConnected(false);
      this.scheduleReconnect();
    }
  }

  scheduleReconnect() {
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    this.reconnectTimer = setTimeout(() => {
      this.connectWebSocket();
    }, 2500);
  }

  setConnected(isConnected) {
    if (isConnected) {
      this.connectionDot.classList.remove('offline');
      this.connectionLabel.textContent = 'Connected to PC';
    } else {
      this.connectionDot.classList.add('offline');
      this.connectionLabel.textContent = 'Connecting...';
    }
  }

  handleStateUpdate(state) {
    this.state = state;

    // 1. Mascot update
    this.mascot.setMode(state.mascotMode, state.customLottieUrl);
    this.mascot.setState(state.agentStatus);
    if (this.mascotStatusText) this.mascotStatusText.textContent = state.statusMessage || 'Operating...';
    if (this.mascotThoughtText) this.mascotThoughtText.textContent = state.currentThought || 'Reflecting...';

    // 2. Decision update
    this.decisions.setDecision(state.pendingDecision);

    // 3. PC checklist update
    this.pcChecklist.setItems(state.pcChecklist || []);
    const pendingCount = this.pcChecklist.getPendingCount();
    if (this.topPcBadgeText) {
      this.topPcBadgeText.textContent = pendingCount > 0 ? `PC Tasks (${pendingCount})` : 'Desk Clear ☕';
    }
    if (this.topPcBadge) {
      this.topPcBadge.classList.toggle('has-tasks', pendingCount > 0);
    }

    // 4. Emergency halt update
    this.emergency.setHalted(state.emergencyHalted || state.agentStatus === 'paused');

    // 5. Terminal update
    this.terminal.update(state.currentThought, state.currentTool, state.recentEvents || []);

    // 6. Settings update
    this.settings.update(state.mascotMode, state.customLottieUrl);
  }

  async sendDecisionResponse(payload) {
    try {
      await fetch('/api/decisions/respond', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    } catch (e) {
      console.error('Failed to submit decision:', e);
    }
  }

  async togglePcItem(id) {
    try {
      await fetch('/api/pc-checklist/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
    } catch (e) {
      console.error('Failed to toggle PC checklist item:', e);
    }
  }

  async addPcItem(title, category) {
    try {
      await fetch('/api/pc-checklist/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, category })
      });
    } catch (e) {
      console.error('Failed to add PC task:', e);
    }
  }

  async triggerEmergencyHalt() {
    try {
      await fetch('/api/emergency-halt', { method: 'POST' });
    } catch (e) {
      console.error('Failed to halt:', e);
    }
  }

  async resumeAgent() {
    try {
      await fetch('/api/resume', { method: 'POST' });
    } catch (e) {
      console.error('Failed to resume:', e);
    }
  }

  async sendQuickReply(text) {
    try {
      await fetch('/api/quick-reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text })
      });
    } catch (e) {
      console.error('Failed to send reply:', e);
    }
  }

  async saveMascotSettings(mascotMode, customLottieUrl) {
    try {
      await fetch('/api/mascot/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mascotMode, customLottieUrl })
      });
    } catch (e) {
      console.error('Failed to save mascot:', e);
    }
  }

  async simulateStatus(status) {
    try {
      await fetch('/api/sim-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
    } catch (e) {
      console.error('Failed to simulate:', e);
    }
  }

  initServiceWorker() {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').catch((err) => {
          console.warn('SW registration skipped:', err);
        });
      });
    }
  }
}

// Boot application
window.addEventListener('DOMContentLoaded', () => {
  window.app = new AntigravCompanionApp();
});

