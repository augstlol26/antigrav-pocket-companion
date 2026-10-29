// src/pcChecklist.js - "Computer Required" (Desktop Presence Checklist)

import { sound } from './audio.js';

export class PCChecklistManager {
  constructor(containerEl, onToggleItem, onAddItem) {
    this.container = containerEl;
    this.onToggleItem = onToggleItem;
    this.onAddItem = onAddItem;
    this.items = [];
    this.hasRenderedSkeleton = false;
  }

  setItems(items) {
    this.items = items || [];
    if (!this.hasRenderedSkeleton) {
      this.renderSkeleton();
      this.hasRenderedSkeleton = true;
    }
    this.updateContent();
  }

  getPendingCount() {
    return this.items.filter(i => !i.done).length;
  }

  renderSkeleton() {
    this.container.innerHTML = `
      <div class="pc-checklist-card">
        <div class="pc-card-header">
          <div class="pc-header-title-group">
            <div class="pc-status-icon couch-mode" id="pc-status-icon-el">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="2" y="3" width="20" height="14" rx="2"/>
                <line x1="8" y1="21" x2="16" y2="21"/>
                <line x1="12" y1="17" x2="12" y2="21"/>
              </svg>
            </div>
            <div>
              <h3 class="pc-card-heading">Computer Required Tasks</h3>
              <p class="pc-card-subheading" id="pc-card-subheading-el">Checking desk tasks...</p>
            </div>
          </div>
          <span class="pc-status-pill pill-relaxed" id="pc-status-pill-el">ALL CLEAR ☕</span>
        </div>

        <div class="pc-items-list" id="pc-items-list-container">
          <!-- Dynamically populated without touching input -->
        </div>

        <!-- Add new item form: persistent DOM node so mobile keyboard never dismisses -->
        <div class="pc-add-item-row">
          <input type="text" id="new-pc-item-input" class="pc-add-input" placeholder="Remember something for when you return to PC..." autocomplete="off" autocorrect="on" />
          <button id="new-pc-item-btn" class="pc-add-btn">
            <span>+ Add Task</span>
          </button>
        </div>
      </div>
    `;

    // Attach permanent listeners to add button & input
    const addInput = this.container.querySelector('#new-pc-item-input');
    const addBtn = this.container.querySelector('#new-pc-item-btn');
    if (addBtn && addInput) {
      const handleAdd = () => {
        const title = addInput.value.trim();
        if (title) {
          sound.playTap();
          this.onAddItem(title, 'User Reminder');
          addInput.value = '';
          // Keep input focused on mobile for convenience if desired, or allow natural blur
        }
      };
      addBtn.addEventListener('click', handleAdd);
      addInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleAdd();
        }
      });
    }
  }

  updateContent() {
    const pendingCount = this.getPendingCount();

    // 1. Update status icon
    const iconEl = this.container.querySelector('#pc-status-icon-el');
    if (iconEl) {
      iconEl.className = `pc-status-icon ${pendingCount > 0 ? 'needs-presence' : 'couch-mode'}`;
    }

    // 2. Update subheading text
    const subheadEl = this.container.querySelector('#pc-card-subheading-el');
    if (subheadEl) {
      subheadEl.innerHTML = pendingCount > 0 
        ? `<strong>${pendingCount} item${pendingCount > 1 ? 's' : ''}</strong> need your presence at the desk`
        : 'No physical computer tasks pending — enjoy the couch!';
    }

    // 3. Update pill badge
    const pillEl = this.container.querySelector('#pc-status-pill-el');
    if (pillEl) {
      pillEl.className = `pc-status-pill ${pendingCount > 0 ? 'pill-alert' : 'pill-relaxed'}`;
      pillEl.textContent = pendingCount > 0 ? 'DESK NEEDED' : 'ALL CLEAR ☕';
    }

    // 4. Update items list only - leaves the input completely untouched!
    const listEl = this.container.querySelector('#pc-items-list-container');
    if (listEl) {
      listEl.innerHTML = this.items.map(item => `
        <div class="pc-checklist-item ${item.done ? 'is-completed' : ''}" data-item-id="${item.id}">
          <button class="pc-checkbox-btn" aria-label="Mark task done">
            <span class="pc-checkbox-inner ${item.done ? 'checked' : ''}">
              ${item.done ? `
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3">
                  <polyline points="20 6 9 17 4 12" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              ` : ''}
            </span>
          </button>
          <div class="pc-item-content">
            <span class="pc-item-title">${this.escapeHtml(item.title)}</span>
            <span class="pc-item-category">${this.escapeHtml(item.category || 'General')}</span>
          </div>
        </div>
      `).join('');

      // Attach toggle listeners
      listEl.querySelectorAll('.pc-checklist-item').forEach(row => {
        const id = row.getAttribute('data-item-id');
        const checkBtn = row.querySelector('.pc-checkbox-btn');
        checkBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          sound.playTap();
          this.onToggleItem(id);
        });
        row.addEventListener('click', () => {
          sound.playTap();
          this.onToggleItem(id);
        });
      });
    }
  }

  escapeHtml(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
}
