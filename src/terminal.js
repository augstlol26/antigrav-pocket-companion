// src/terminal.js - Live Agent Activity Stream, Quick-Replies, and Diff Inspector

import { sound } from './audio.js';

export class TerminalFeed {
  constructor(containerEl, onSendReply) {
    this.container = containerEl;
    this.onSendReply = onSendReply;
    this.events = [];
    this.currentThought = '';
    this.currentTool = '';
    this.activeTab = 'events'; // 'events' | 'thought'
    this.hasRenderedSkeleton = false;

    this.renderSkeleton();
  }

  update(thought, tool, events = []) {
    this.currentThought = thought || this.currentThought;
    this.currentTool = tool || this.currentTool;
    this.events = events;
    this.updateBody();
  }

  renderSkeleton() {
    this.container.innerHTML = `
      <div class="terminal-panel-card">
        <div class="terminal-header-row">
          <div class="terminal-tabs">
            <button class="terminal-tab-btn active" data-tab="events" id="tab-events-btn">
              Live Feed (0)
            </button>
            <button class="terminal-tab-btn" data-tab="thought" id="tab-thought-btn">
              Agent Thought Stream
            </button>
          </div>
          <div class="tool-tag" id="terminal-tool-tag">
            <span>TOOL: <strong>idle</strong></span>
          </div>
        </div>

        <div class="terminal-body" id="terminal-body-container">
          <!-- Populated by updateBody -->
        </div>

        <!-- Quick Reply Chips Bar -->
        <div class="quick-chips-bar">
          <span class="chips-label">Quick Replies</span>
          <div class="chips-scroll">
            <button class="reply-chip" data-text="Looks good, continue!">Continue</button>
            <button class="reply-chip" data-text="Explain what you are doing right now">Explain current step</button>
            <button class="reply-chip" data-text="Hold on, let me check something first">Hold on</button>
            <button class="reply-chip" data-text="Summarize the plan so far">Show plan</button>
            <button class="reply-chip" data-text="Skip to the next step">Skip step</button>
          </div>
        </div>

        <!-- Text input bar (persistent, never destroyed on updates) -->
        <div class="reply-input-bar">
          <input type="text" id="terminal-custom-reply" class="reply-text-field" placeholder="Send a message or instruction to agent..." autocomplete="off" />
          <button id="terminal-send-btn" class="reply-send-action" aria-label="Send message to agent">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5">
              <line x1="22" y1="2" x2="11" y2="13"/>
              <polygon points="22 2 15 22 11 13 2 9 22 2"/>
            </svg>
          </button>
        </div>
      </div>
    `;

    // Tab buttons
    this.container.querySelectorAll('.terminal-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        sound.playTap();
        this.activeTab = btn.getAttribute('data-tab');
        this.container.querySelectorAll('.terminal-tab-btn').forEach(b => {
          b.classList.toggle('active', b.getAttribute('data-tab') === this.activeTab);
        });
        this.updateBody();
      });
    });

    // Quick chips
    this.container.querySelectorAll('.reply-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        sound.playTap();
        const text = chip.getAttribute('data-text');
        this.onSendReply(text);
      });
    });

    // Send custom message
    const sendBtn = this.container.querySelector('#terminal-send-btn');
    const input = this.container.querySelector('#terminal-custom-reply');
    if (sendBtn && input) {
      const handleSend = () => {
        const text = input.value.trim();
        if (text) {
          sound.playTap();
          this.onSendReply(text);
          input.value = '';
        }
      };
      sendBtn.addEventListener('click', handleSend);
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleSend();
        }
      });
    }

    this.hasRenderedSkeleton = true;
    this.updateBody();
  }

  updateBody() {
    if (!this.hasRenderedSkeleton) return;

    // Update tab header badge
    const eventsTabBtn = this.container.querySelector('#tab-events-btn');
    if (eventsTabBtn) {
      eventsTabBtn.textContent = `Live Feed (${this.events.length})`;
    }

    // Update tool badge
    const toolTag = this.container.querySelector('#terminal-tool-tag');
    if (toolTag) {
      toolTag.innerHTML = `<span>TOOL: <strong>${this.escapeHtml(this.currentTool || 'idle')}</strong></span>`;
    }

    // Update body
    const bodyEl = this.container.querySelector('#terminal-body-container');
    if (bodyEl) {
      if (this.activeTab === 'events') {
        bodyEl.innerHTML = `
          <div class="events-scroll-list">
            ${this.events.length === 0 ? '<div class="empty-feed">No actions yet. Agent connected and standing by.</div>' : ''}
            ${this.events.map(ev => `
              <div class="event-item type-${ev.type}">
                <span class="event-time">${ev.time}</span>
                <span class="event-text">${this.escapeHtml(ev.text)}</span>
              </div>
            `).join('')}
          </div>
        `;
      } else {
        bodyEl.innerHTML = `
          <div class="thought-scroll-box">
            <div class="thought-bubble-inner">
              <span class="thought-quote">“</span>
              <p class="thought-text">${this.escapeHtml(this.currentThought || 'Reflecting on project plan...')}</p>
            </div>
          </div>
        `;
      }
    }
  }

  escapeHtml(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
}
