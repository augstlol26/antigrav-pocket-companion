// src/sessionTaskControl.js
// Clean Session Watcher & Task Dispatcher UI for Antigrav Pocket Companion
// Persistent DOM skeleton ensures mobile typing never loses focus on WebSocket updates.

import { sound } from './audio.js';

export class SessionTaskController {
  constructor(containerEl, handlers = {}) {
    this.container = containerEl;
    this.onWatchSession = handlers.onWatchSession;
    this.onIssueTask = handlers.onIssueTask;
    this.onUpdateTask = handlers.onUpdateTask;

    this.pickerOpen = false;
    this.selectedPriority = 'normal';
    this.watchedSessionId = null;
    this.autoFollowLatest = true;
    this.availableSessions = [];
    this.issuedTasks = [];

    this.renderSkeleton();
  }

  renderSkeleton() {
    if (!this.container) return;

    this.container.innerHTML = `
      <div class="session-command-stack">
        <!-- 1. SESSION WATCHER BAR -->
        <div class="session-watcher-card">
          <div class="session-watcher-top">
            <div class="session-watcher-info">
              <div class="session-title-row">
                <h2 class="session-card-heading">Active Session Stream</h2>
                <span id="session-follow-badge" class="session-mode-pill mode-auto">Auto-Follow</span>
              </div>
              <p id="session-active-prompt" class="session-prompt-preview">Scanning Antigravity brain directory...</p>
              <div class="session-meta-row">
                <code id="session-short-id" class="session-id-tag">--</code>
                <span id="session-step-count" class="session-meta-item">0 steps</span>
                <span id="session-last-active" class="session-meta-item">Just now</span>
              </div>
            </div>
          </div>

          <div class="session-actions-row">
            <button type="button" id="btn-toggle-session-picker" class="session-action-btn">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="4" width="18" height="16" rx="2"/>
                <line x1="7" y1="8" x2="17" y2="8"/>
                <line x1="7" y1="12" x2="17" y2="12"/>
                <line x1="7" y1="16" x2="13" y2="16"/>
              </svg>
              <span id="btn-picker-label">Switch Session</span>
            </button>
            <button type="button" id="btn-auto-follow" class="session-action-btn is-active" title="Automatically watch the most recently active conversation">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="9"/>
                <polyline points="12 7 12 12 15 15"/>
              </svg>
              <span>Auto-Follow Latest</span>
            </button>
          </div>

          <!-- Collapsible Session Picker Drawer -->
          <div id="session-picker-drawer" class="session-picker-drawer" style="display: none;">
            <div id="session-picker-list" class="session-picker-list"></div>
          </div>
        </div>

        <!-- 2. TASK DISPATCHER CARD -->
        <div class="task-dispatch-card">
          <div class="task-dispatch-header">
            <div class="task-header-text">
              <h2 class="session-card-heading">Issue Task to Agent</h2>
              <p class="task-card-subtitle">Queue an instruction or mission directly from your phone</p>
            </div>
            <span id="task-queue-count-badge" class="task-queue-pill">0 Queued</span>
          </div>

          <!-- Persistent Input Form (never destroyed on WebSocket tick) -->
          <div class="task-compose-box">
            <div class="task-input-row">
              <input
                type="text"
                id="issue-task-input"
                class="task-compose-input"
                placeholder="Describe a task or instruction for the agent..."
                autocomplete="off"
              />
              <button type="button" id="btn-task-priority" class="task-priority-btn" title="Toggle Priority">
                Normal
              </button>
            </div>

            <div class="task-Preset-and-send-row">
              <div class="task-presets-scroll">
                <button type="button" class="task-preset-chip" data-preset="Continue with the next step and verify">Continue</button>
                <button type="button" class="task-preset-chip" data-preset="Run build and fix any errors">Fix Build</button>
                <button type="button" class="task-preset-chip" data-preset="Summarize current progress and remaining items">Status Summary</button>
              </div>
              <button type="button" id="btn-submit-task" class="task-dispatch-submit-btn">
                <span>Dispatch</span>
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.5">
                  <line x1="22" y1="2" x2="11" y2="13"/>
                  <polygon points="22 2 15 22 11 13 2 9 22 2"/>
                </svg>
              </button>
            </div>
          </div>

          <!-- Dynamic Issued Tasks Queue -->
          <div id="issued-tasks-list" class="issued-tasks-list"></div>
        </div>
      </div>
    `;

    // Cache persistent DOM elements
    this.followBadgeEl = this.container.querySelector('#session-follow-badge');
    this.promptPreviewEl = this.container.querySelector('#session-active-prompt');
    this.shortIdEl = this.container.querySelector('#session-short-id');
    this.stepCountEl = this.container.querySelector('#session-step-count');
    this.lastActiveEl = this.container.querySelector('#session-last-active');

    this.togglePickerBtn = this.container.querySelector('#btn-toggle-session-picker');
    this.pickerLabelEl = this.container.querySelector('#btn-picker-label');
    this.autoFollowBtn = this.container.querySelector('#btn-auto-follow');
    this.pickerDrawerEl = this.container.querySelector('#session-picker-drawer');
    this.pickerListEl = this.container.querySelector('#session-picker-list');

    this.taskCountBadgeEl = this.container.querySelector('#task-queue-count-badge');
    this.taskInputEl = this.container.querySelector('#issue-task-input');
    this.priorityBtnEl = this.container.querySelector('#btn-task-priority');
    this.submitTaskBtnEl = this.container.querySelector('#btn-submit-task');
    this.tasksListEl = this.container.querySelector('#issued-tasks-list');

    // Bind events once
    this.togglePickerBtn.addEventListener('click', () => {
      sound.playTap();
      this.pickerOpen = !this.pickerOpen;
      this.pickerDrawerEl.style.display = this.pickerOpen ? 'block' : 'none';
      this.pickerLabelEl.textContent = this.pickerOpen ? 'Hide Sessions' : `Switch Session (${this.availableSessions.length})`;
      if (this.pickerOpen) {
        this.renderSessionPickerList();
      }
    });

    this.autoFollowBtn.addEventListener('click', () => {
      sound.playTap();
      if (this.onWatchSession) {
        this.onWatchSession({ autoFollowLatest: true });
      }
    });

    this.priorityBtnEl.addEventListener('click', () => {
      sound.playTap();
      this.selectedPriority = this.selectedPriority === 'normal' ? 'high' : 'normal';
      this.priorityBtnEl.textContent = this.selectedPriority === 'high' ? 'High Priority' : 'Normal';
      this.priorityBtnEl.classList.toggle('is-high', this.selectedPriority === 'high');
    });

    const handleTaskSubmit = () => {
      const val = this.taskInputEl.value.trim();
      if (!val) return;
      sound.playSuccessChime();
      if (this.onIssueTask) {
        this.onIssueTask(val, this.selectedPriority);
      }
      this.taskInputEl.value = '';
    };

    this.submitTaskBtnEl.addEventListener('click', handleTaskSubmit);
    this.taskInputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleTaskSubmit();
      }
    });

    const presetChips = this.container.querySelectorAll('.task-preset-chip');
    presetChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const text = chip.getAttribute('data-preset');
        if (!text) return;
        sound.playSuccessChime();
        if (this.onIssueTask) {
          this.onIssueTask(text, this.selectedPriority);
        }
      });
    });
  }

  update(state) {
    if (!state || !this.container) return;

    this.watchedSessionId = state.watchedSessionId;
    this.autoFollowLatest = Boolean(state.autoFollowLatest);
    this.availableSessions = Array.isArray(state.availableSessions) ? state.availableSessions : [];
    this.issuedTasks = Array.isArray(state.issuedTasks) ? state.issuedTasks : [];

    // Update Session Watcher Header
    const currentSession =
      this.availableSessions.find((s) => s.id === this.watchedSessionId) ||
      this.availableSessions[0] ||
      null;

    if (this.followBadgeEl) {
      this.followBadgeEl.textContent = this.autoFollowLatest ? 'Auto-Follow' : 'Pinned Session';
      this.followBadgeEl.className = `session-mode-pill ${this.autoFollowLatest ? 'mode-auto' : 'mode-pinned'}`;
    }

    if (this.autoFollowBtn) {
      this.autoFollowBtn.classList.toggle('is-active', this.autoFollowLatest);
    }

    if (!this.pickerOpen && this.pickerLabelEl) {
      this.pickerLabelEl.textContent = `Switch Session (${this.availableSessions.length})`;
    }

    if (currentSession) {
      if (this.promptPreviewEl) {
        this.promptPreviewEl.textContent = currentSession.title || 'Active Antigravity Conversation';
      }
      if (this.shortIdEl) {
        this.shortIdEl.textContent = `#${currentSession.shortId}`;
      }
      if (this.stepCountEl) {
        this.stepCountEl.textContent = `${currentSession.stepCount || 0} steps`;
      }
      if (this.lastActiveEl) {
        this.lastActiveEl.textContent = this.formatRelativeTime(currentSession.mtimeMs || currentSession.lastModified);
      }
    } else {
      if (this.promptPreviewEl) {
        this.promptPreviewEl.textContent = 'No active session transcripts detected yet';
      }
    }

    if (this.pickerOpen) {
      this.renderSessionPickerList();
    }

    this.renderIssuedTasksList();
  }

  renderSessionPickerList() {
    if (!this.pickerListEl) return;

    if (this.availableSessions.length === 0) {
      this.pickerListEl.innerHTML = `<div class="session-empty-note">No brain sessions found on host PC.</div>`;
      return;
    }

    this.pickerListEl.innerHTML = this.availableSessions
      .map((s) => {
        const isWatched = s.id === this.watchedSessionId;
        return `
          <button type="button" class="session-option-item ${isWatched ? 'is-watched' : ''}" data-session-id="${s.id}">
            <div class="session-option-top">
              <code class="session-option-id">#${s.shortId}</code>
              <span class="session-option-time">${this.formatRelativeTime(s.mtimeMs || s.lastModified)} · ${s.stepCount || 0} steps</span>
            </div>
            <div class="session-option-title">${this.escapeHtml(s.title || 'Untitled Session')}</div>
          </button>
        `;
      })
      .join('');

    const optionButtons = this.pickerListEl.querySelectorAll('.session-option-item');
    optionButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.playTap();
        const sessionId = btn.getAttribute('data-session-id');
        if (this.onWatchSession && sessionId) {
          this.onWatchSession({ sessionId, autoFollowLatest: false });
          this.pickerOpen = false;
          this.pickerDrawerEl.style.display = 'none';
          this.pickerLabelEl.textContent = `Switch Session (${this.availableSessions.length})`;
        }
      });
    });
  }

  renderIssuedTasksList() {
    if (!this.tasksListEl || !this.taskCountBadgeEl) return;

    const pendingCount = this.issuedTasks.filter((t) => t.status !== 'done').length;
    this.taskCountBadgeEl.textContent = pendingCount > 0 ? `${pendingCount} Active` : 'Queue Clear';
    this.taskCountBadgeEl.classList.toggle('has-active', pendingCount > 0);

    if (this.issuedTasks.length === 0) {
      this.tasksListEl.innerHTML = '';
      return;
    }

    this.tasksListEl.innerHTML = this.issuedTasks
      .slice(0, 6)
      .map((task) => {
        const isDone = task.status === 'done';
        const isHigh = task.priority === 'high';
        return `
          <div class="issued-task-item ${isDone ? 'is-done' : ''}" data-task-id="${task.id}">
            <button type="button" class="task-status-toggle" data-action="toggle" data-id="${task.id}" aria-label="Toggle task completion">
              <span class="task-check-box ${isDone ? 'checked' : ''}">
                ${
                  isDone
                    ? `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>`
                    : ''
                }
              </span>
            </button>
            <div class="issued-task-body">
              <span class="issued-task-title">${this.escapeHtml(task.title)}</span>
              <div class="issued-task-meta">
                ${isHigh ? `<span class="task-prio-tag">HIGH</span>` : ''}
                <span>#${this.escapeHtml(task.sessionId || 'auto')}</span>
                <span>· ${this.escapeHtml(task.createdAt || '')}</span>
              </div>
            </div>
            <button type="button" class="task-delete-btn" data-action="delete" data-id="${task.id}" aria-label="Remove task">
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
        `;
      })
      .join('');

    this.tasksListEl.querySelectorAll('[data-action="toggle"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.playTap();
        const id = btn.getAttribute('data-id');
        const task = this.issuedTasks.find((t) => t.id === id);
        if (task && this.onUpdateTask) {
          const nextStatus = task.status === 'done' ? 'queued' : 'done';
          this.onUpdateTask({ id, status: nextStatus });
        }
      });
    });

    this.tasksListEl.querySelectorAll('[data-action="delete"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.playTap();
        const id = btn.getAttribute('data-id');
        if (id && this.onUpdateTask) {
          this.onUpdateTask({ id, deleteTask: true });
        }
      });
    });
  }

  formatRelativeTime(ms) {
    if (!ms) return 'Active';
    const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
    if (diffSec < 15) return 'Live now';
    if (diffSec < 60) return `${diffSec}s ago`;
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr}h ago`;
    return `${Math.floor(diffHr / 24)}d ago`;
  }

  escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
}

