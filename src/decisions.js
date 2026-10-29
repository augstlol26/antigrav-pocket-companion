// src/decisions.js - Interactive Mobile Decision Center

import { sound } from './audio.js';

export class DecisionCenter {
  constructor(containerEl, onRespond) {
    this.container = containerEl;
    this.onRespond = onRespond;
    this.pendingDecision = null;
    this.selectedOptionId = null;
    this.isSubmitting = false;
  }

  setDecision(decision) {
    const isNew = (!this.pendingDecision && decision) || (this.pendingDecision && decision && this.pendingDecision.id !== decision.id);
    this.pendingDecision = decision;
    if (isNew && decision && !decision.answered) {
      sound.playDecisionChime();
    }
    this.render();
  }

  render() {
    if (!this.pendingDecision || this.pendingDecision.answered) {
      this.container.innerHTML = `
        <div class="decision-card calm-state">
          <div class="calm-indicator-row">
            <div class="pulsing-orbit"></div>
            <div class="calm-text-group">
              <span class="calm-title">Agent Operating Autonomously</span>
              <span class="calm-subtitle">No decisions currently blocking the build</span>
            </div>
          </div>
          <div class="calm-footer">
            <span class="calm-tag">Safe to leave desk</span>
            <span class="calm-hint">You will hear a chime when input is needed</span>
          </div>
        </div>
      `;
      return;
    }

    const { id, question, options = [] } = this.pendingDecision;

    this.container.innerHTML = `
      <div class="decision-card active-decision-card">
        <div class="decision-badge-row">
          <span class="urgent-badge">INPUT REQUIRED</span>
          <span class="decision-timer">Waiting on your choice</span>
        </div>

        <h3 class="decision-question">${this.escapeHtml(question)}</h3>

        <div class="decision-options-list">
          ${options.map((opt) => `
            <button class="decision-option-btn ${opt.recommended ? 'is-recommended' : ''} ${this.selectedOptionId === opt.id ? 'is-selected' : ''}" 
                    data-opt-id="${opt.id}" 
                    data-opt-label="${this.escapeHtml(opt.label)}">
              <div class="opt-left">
                <span class="opt-radio"></span>
                <span class="opt-label">${this.escapeHtml(opt.label)}</span>
              </div>
              ${opt.recommended ? '<span class="recommended-tag">Recommended</span>' : ''}
            </button>
          `).join('')}
        </div>

        <!-- Custom response toggle -->
        <div class="custom-response-box">
          <div class="custom-input-row">
            <input type="text" id="custom-decision-input" class="custom-input" placeholder="Or type a custom instruction..." />
            <button id="custom-decision-submit" class="custom-send-btn" aria-label="Send custom response">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5">
                <path d="M5 12h14M12 5l7 7-7 7" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
          </div>
        </div>
      </div>
    `;

    // Attach listeners
    const optionBtns = this.container.querySelectorAll('.decision-option-btn');
    optionBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        sound.playTap();
        const optId = btn.getAttribute('data-opt-id');
        const optLabel = btn.getAttribute('data-opt-label');
        this.submitResponse(id, optId, optLabel);
      });
    });

    const customInput = this.container.querySelector('#custom-decision-input');
    const customSubmit = this.container.querySelector('#custom-decision-submit');
    if (customSubmit && customInput) {
      const handleCustom = () => {
        const text = customInput.value.trim();
        if (text) {
          sound.playTap();
          this.submitResponse(id, 'custom', text, text);
        }
      };
      customSubmit.addEventListener('click', handleCustom);
      customInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') handleCustom();
      });
    }
  }

  submitResponse(decisionId, optionId, optionLabel, customText = null) {
    if (this.isSubmitting) return;
    this.isSubmitting = true;

    // Visual optimistic lock
    const card = this.container.querySelector('.active-decision-card');
    if (card) {
      card.classList.add('submitting');
      card.innerHTML = `
        <div class="decision-submitting-view">
          <div class="submitting-spinner"></div>
          <div class="submitting-text">Sending choice to Antigravity...</div>
          <div class="submitting-chosen">"${optionLabel}"</div>
        </div>
      `;
    }

    this.onRespond({
      decisionId,
      optionId,
      optionLabel,
      customText
    });

    setTimeout(() => {
      this.isSubmitting = false;
    }, 1500);
  }

  escapeHtml(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
}

