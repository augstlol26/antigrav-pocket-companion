// src/pcChecklist.js - PC Remote Control, Task Execution & Presence Orchestrator
// Designed for instant clarity, readable buttons, and direct execution on PC.

import { sound } from './audio.js';

export class PCChecklistManager {
  constructor(containerEl, handlers = {}) {
    this.container = containerEl;
    this.onToggleItem = handlers.onToggleItem || (() => {});
    this.onAddItem = handlers.onAddItem || (() => {});
    this.onExecuteTask = handlers.onExecuteTask || (() => {});
    this.onQueueTask = handlers.onQueueTask || (() => {});
    this.onRunNextQueueItem = handlers.onRunNextQueueItem || (() => {});
    this.onDeleteTask = handlers.onDeleteTask || (() => {});
    this.onKillProcess = handlers.onKillProcess || (() => {});
    this.onRefreshSystem = handlers.onRefreshSystem || (() => {});

    this.items = [];
    this.issuedTasks = [];
    this.systemMetrics = null;
    this.activeProcesses = [];
    this.currentRunningTask = null;
    this.selectedPriority = 'normal';
    this.expandedTaskId = null;
    this.hasRenderedSkeleton = false;
  }

  setData(data = {}) {
    if (data.pcChecklist) this.items = data.pcChecklist;
    if (data.issuedTasks) this.issuedTasks = data.issuedTasks;
    if (data.pcSystemMetrics) this.systemMetrics = data.pcSystemMetrics;
    if (data.activeDevProcesses) this.activeProcesses = data.activeDevProcesses;
    if (data.currentRunningTask !== undefined) this.currentRunningTask = data.currentRunningTask;

    if (!this.hasRenderedSkeleton) {
      this.renderSkeleton();
      this.hasRenderedSkeleton = true;
    }
    this.updateContent();
  }

  // Backwards compatibility helper
  setItems(items) {
    this.setData({ pcChecklist: items });
  }

  getPendingCount() {
    const checklistCount = this.items.filter(i => !i.done).length;
    const queueCount = this.issuedTasks.filter(t => t.status === 'queued').length;
    return checklistCount + queueCount;
  }

  renderSkeleton() {
    this.container.innerHTML = `
      <div class="pc-orchestrator-stack">
        <!-- 1. LIVE PC STATUS & SYSTEM METRICS -->
        <div class="pc-control-card pc-sys-card">
          <div class="pc-card-header">
            <div class="pc-header-title-group">
              <div class="pc-status-icon pc-icon-active" id="pc-status-icon-el">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="2" y="3" width="20" height="14" rx="2"/>
                  <line x1="8" y1="21" x2="16" y2="21"/>
                  <line x1="12" y1="17" x2="12" y2="21"/>
                </svg>
              </div>
              <div>
                <h3 class="pc-card-heading">PC Connection & Control</h3>
                <p class="pc-card-subheading" id="pc-card-subheading-el">Connected to host computer</p>
              </div>
            </div>
            <button id="pc-refresh-btn" class="pc-icon-action-btn" title="Refresh PC metrics">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M23 4v6h-6"/>
                <path d="M1 20v-6h6"/>
                <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
              </svg>
            </button>
          </div>

          <!-- Real-Time Metrics Pills -->
          <div class="pc-metrics-row" id="pc-metrics-row-container">
            <div class="pc-metric-chip">
              <span class="metric-label">RAM Free</span>
              <span class="metric-value" id="metric-ram">Checking...</span>
            </div>
            <div class="pc-metric-chip">
              <span class="metric-label">CPU Cores</span>
              <span class="metric-value" id="metric-cpu">--</span>
            </div>
            <div class="pc-metric-chip">
              <span class="metric-label">PC Uptime</span>
              <span class="metric-value" id="metric-uptime">--</span>
            </div>
          </div>

          <!-- Active Running Banner (visible when task is executing) -->
          <div id="pc-running-banner" class="pc-running-alert" style="display: none;">
            <div class="spinner-mini"></div>
            <div class="running-info">
              <span class="running-title" id="running-task-title">Running task on PC...</span>
              <span class="running-sub">Live output streaming to terminal below</span>
            </div>
            <button id="pc-stop-task-btn" class="btn-stop-mini">⏹️ Stop</button>
          </div>
        </div>

        <!-- 2. QUICK 1-TAP PC CONTROLS -->
        <div class="pc-control-card">
          <div class="section-title-wrap">
            <h4 class="section-title">⚡ 1-Tap PC Controls</h4>
            <p class="section-desc">Tap any button to immediately carry it out on your computer.</p>
          </div>

          <div class="quick-pc-actions-grid">
            <button class="pc-quick-action-btn" data-action="build">
              <div class="action-btn-top">
                <span class="action-btn-icon">🔨</span>
                <span class="action-btn-title">Build Web App</span>
              </div>
              <span class="action-btn-desc">Runs "npm run build" on PC</span>
            </button>

            <button class="pc-quick-action-btn" data-action="git_status">
              <div class="action-btn-top">
                <span class="action-btn-icon">🔍</span>
                <span class="action-btn-title">Check Git Status</span>
              </div>
              <span class="action-btn-desc">Shows modified files on PC</span>
            </button>

            <button class="pc-quick-action-btn" data-action="diagnostics">
              <div class="action-btn-top">
                <span class="action-btn-icon">💻</span>
                <span class="action-btn-title">PC Diagnostics</span>
              </div>
              <span class="action-btn-desc">Checks memory, CPU & OS</span>
            </button>

            <button class="pc-quick-action-btn" data-action="list_files">
              <div class="action-btn-top">
                <span class="action-btn-icon">📂</span>
                <span class="action-btn-title">List Files</span>
              </div>
              <span class="action-btn-desc">Inspects project files</span>
            </button>
          </div>
        </div>

        <!-- 3. SEND NEW TASK TO PC -->
        <div class="pc-control-card">
          <div class="section-title-wrap">
            <h4 class="section-title">➕ Send New Task to PC</h4>
            <p class="section-desc">Type any command or instruction for your computer. Choose to execute immediately or queue for later.</p>
          </div>

          <div class="pc-task-input-stack">
            <input type="text" id="pc-new-task-input" class="pc-main-input" placeholder="e.g. npm run build, git status, clean cache..." autocomplete="off" />

            <!-- Preset Quick Chips -->
            <div class="pc-presets-scroll">
              <button class="pc-chip" data-preset="npm run build">🔨 --build</button>
              <button class="pc-chip" data-preset="git status -s">🔍 --git-status</button>
              <button class="pc-chip" data-preset="Get-ChildItem -Path . | Select-Object Name, Length">📁 --list-files</button>
              <button class="pc-chip" data-preset="Clean temp build caches">🧹 --clean-cache</button>
            </div>

            <!-- Priority & Action Buttons -->
            <div class="pc-action-buttons-row">
              <button id="btn-run-pc-now" class="btn-pc-execute">
                <span class="btn-icon">⚡</span>
                <div class="btn-label-group">
                  <span class="btn-main-label">Run on PC Now</span>
                  <span class="btn-sub-label">Executes immediately</span>
                </div>
              </button>

              <button id="btn-add-pc-queue" class="btn-pc-queue">
                <span class="btn-icon">📥</span>
                <div class="btn-label-group">
                  <span class="btn-main-label">Add to Queue</span>
                  <span class="btn-sub-label">Saves for later</span>
                </div>
              </button>
            </div>
          </div>
        </div>

        <!-- 4. PC TASK QUEUE & HISTORY -->
        <div class="pc-control-card">
          <div class="queue-header-row">
            <div>
              <h4 class="section-title">📋 PC Task Queue</h4>
              <p class="section-desc" id="queue-status-desc">Tasks waiting to be carried out on your computer.</p>
            </div>
            <button id="btn-run-next-queue" class="btn-run-next-pill">
              <span>▶️ Carry Out Next</span>
            </button>
          </div>

          <div id="pc-queue-list-container" class="pc-queue-items-list">
            <!-- Dynamically populated -->
          </div>
        </div>

        <!-- 5. ACTIVE BACKGROUND PROCESSES ON PC -->
        <div class="pc-control-card">
          <div class="section-title-wrap">
            <h4 class="section-title">⚙️ Active Background Tasks on PC</h4>
            <p class="section-desc">Development processes currently running on your computer.</p>
          </div>
          <div id="pc-dev-processes-list" class="pc-processes-list">
            <!-- Dynamically populated -->
          </div>
        </div>

        <!-- 6. DESK PRESENCE CHECKLIST -->
        <div class="pc-control-card">
          <div class="section-title-wrap">
            <h4 class="section-title">📝 Physical Desk Reminders</h4>
            <p class="section-desc">Reminders for when you walk back to your desk.</p>
          </div>

          <div class="pc-items-list" id="pc-items-list-container">
            <!-- Dynamically populated -->
          </div>

          <div class="pc-add-item-row">
            <input type="text" id="new-pc-item-input" class="pc-add-input" placeholder="Add desk reminder..." autocomplete="off" />
            <button id="new-pc-item-btn" class="pc-add-btn">
              <span>+ Add Reminder</span>
            </button>
          </div>
        </div>
      </div>
    `;

    this.bindSkeletonEvents();
  }

  bindSkeletonEvents() {
    const input = this.container.querySelector('#pc-new-task-input');
    const runNowBtn = this.container.querySelector('#btn-run-pc-now');
    const addQueueBtn = this.container.querySelector('#btn-add-pc-queue');
    const runNextBtn = this.container.querySelector('#btn-run-next-queue');
    const refreshBtn = this.container.querySelector('#pc-refresh-btn');
    const stopTaskBtn = this.container.querySelector('#pc-stop-task-btn');

    // 1-Tap Quick Action Buttons
    this.container.querySelectorAll('.pc-quick-action-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const action = btn.getAttribute('data-action');
        sound.playTap();
        let cmd = '';
        let title = '';
        if (action === 'build') {
          cmd = 'npm run build';
          title = 'Build Web App';
        } else if (action === 'git_status') {
          cmd = 'git status -s';
          title = 'Check Git Status';
        } else if (action === 'diagnostics') {
          cmd = 'Get-ComputerInfo | Select-Object WindowsProductName, CsProcessors, OsTotalVisibleMemorySize, OsFreePhysicalMemory | Out-String';
          title = 'PC Diagnostics';
        } else if (action === 'list_files') {
          cmd = 'Get-ChildItem -Path . | Select-Object Name, LastWriteTime, Length | Out-String';
          title = 'List Project Files';
        }
        if (cmd) {
          this.onExecuteTask(null, cmd, title);
        }
      });
    });

    // Preset Chips
    this.container.querySelectorAll('.pc-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        sound.playTap();
        if (input) {
          input.value = chip.getAttribute('data-preset');
          input.focus();
        }
      });
    });

    // Run on PC Now button
    if (runNowBtn && input) {
      runNowBtn.addEventListener('click', () => {
        const val = input.value.trim();
        if (val) {
          sound.playTap();
          this.onExecuteTask(null, val, val);
          input.value = '';
        }
      });
    }

    // Add to Queue button
    if (addQueueBtn && input) {
      addQueueBtn.addEventListener('click', () => {
        const val = input.value.trim();
        if (val) {
          sound.playTap();
          this.onQueueTask(val, val, 'normal');
          input.value = '';
        }
      });
    }

    // Run Next Queued Task
    if (runNextBtn) {
      runNextBtn.addEventListener('click', () => {
        sound.playTap();
        this.onRunNextQueueItem();
      });
    }

    // Refresh System Metrics
    if (refreshBtn) {
      refreshBtn.addEventListener('click', () => {
        sound.playTap();
        this.onRefreshSystem();
      });
    }

    // Stop Running Task
    if (stopTaskBtn) {
      stopTaskBtn.addEventListener('click', () => {
        sound.playTap();
        this.onKillProcess(null);
      });
    }

    // Desk Reminder Add Form
    const deskInput = this.container.querySelector('#new-pc-item-input');
    const deskAddBtn = this.container.querySelector('#new-pc-item-btn');
    if (deskAddBtn && deskInput) {
      const handleDeskAdd = () => {
        const title = deskInput.value.trim();
        if (title) {
          sound.playTap();
          this.onAddItem(title, 'Desk Task');
          deskInput.value = '';
        }
      };
      deskAddBtn.addEventListener('click', handleDeskAdd);
      deskInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleDeskAdd();
        }
      });
    }
  }

  updateContent() {
    // 1. Update Metrics
    if (this.systemMetrics) {
      const ramEl = this.container.querySelector('#metric-ram');
      const cpuEl = this.container.querySelector('#metric-cpu');
      const uptimeEl = this.container.querySelector('#metric-uptime');
      if (ramEl) ramEl.textContent = `${this.systemMetrics.freeMemGb} GB free`;
      if (cpuEl) cpuEl.textContent = `${this.systemMetrics.cpuCount} Cores`;
      if (uptimeEl) uptimeEl.textContent = `${this.systemMetrics.uptimeHours} hrs`;
    }

    // 2. Update Running Banner
    const bannerEl = this.container.querySelector('#pc-running-banner');
    const runningTitleEl = this.container.querySelector('#running-task-title');
    if (bannerEl) {
      if (this.currentRunningTask) {
        bannerEl.style.display = 'flex';
        if (runningTitleEl) runningTitleEl.textContent = `Running on PC: ${this.currentRunningTask.title || this.currentRunningTask.prompt}`;
      } else {
        bannerEl.style.display = 'none';
      }
    }

    // 3. Update Task Queue List
    const queueContainer = this.container.querySelector('#pc-queue-list-container');
    const queueDesc = this.container.querySelector('#queue-status-desc');
    if (queueContainer) {
      const queuedCount = this.issuedTasks.filter(t => t.status === 'queued').length;
      if (queueDesc) {
        queueDesc.textContent = queuedCount > 0 
          ? `${queuedCount} task${queuedCount > 1 ? 's' : ''} waiting in queue to run on PC.`
          : 'No queued tasks. Add a task above or pick a 1-tap action!';
      }

      if (this.issuedTasks.length === 0) {
        queueContainer.innerHTML = `
          <div class="empty-queue-note">
            <span>✨ No active or queued PC tasks. Type a task above to execute!</span>
          </div>
        `;
      } else {
        queueContainer.innerHTML = this.issuedTasks.map(task => {
          const isQueued = task.status === 'queued';
          const isRunning = task.status === 'running';
          const isCompleted = task.status === 'completed';
          const isFailed = task.status === 'failed';
          const hasOutput = Boolean(task.output && task.output.trim());
          const isExpanded = this.expandedTaskId === task.id;

          let badgeClass = 'status-queued';
          let badgeText = 'QUEUED';
          if (isRunning) { badgeClass = 'status-running'; badgeText = 'RUNNING ON PC'; }
          else if (isCompleted) { badgeClass = 'status-completed'; badgeText = 'COMPLETED'; }
          else if (isFailed) { badgeClass = 'status-failed'; badgeText = 'FAILED'; }

          return `
            <div class="pc-queue-item ${isRunning ? 'is-running' : ''}" data-task-id="${task.id}">
              <div class="queue-item-top">
                <span class="queue-badge ${badgeClass}">${badgeText}</span>
                <span class="queue-time">${task.createdAt || ''}</span>
              </div>
              <div class="queue-item-body">
                <div class="queue-task-title">${this.escapeHtml(task.prompt || task.title)}</div>
                ${task.command ? `<code class="queue-task-cmd">${this.escapeHtml(task.command)}</code>` : ''}
              </div>
              <div class="queue-item-actions">
                ${isQueued ? `
                  <button class="btn-item-run" data-action="run" title="Execute this task on PC now">
                    ▶ RUN
                  </button>
                ` : ''}
                ${hasOutput ? `
                  <button class="btn-item-log" data-action="toggle-log" title="View terminal output">
                    ${isExpanded ? '▲ HIDE OUTPUT' : '▼ VIEW OUTPUT'}
                  </button>
                ` : ''}
                <button class="btn-item-del" data-action="delete" title="Remove from queue">
                  ✕ DEL
                </button>
              </div>
              ${(hasOutput && isExpanded) ? `
                <div class="queue-output-viewer">
                  <pre class="task-output-code">${this.escapeHtml(task.output)}</pre>
                </div>
              ` : ''}
            </div>
          `;
        }).join('');

        // Attach action listeners for queue items
        queueContainer.querySelectorAll('.pc-queue-item').forEach(itemEl => {
          const taskId = itemEl.getAttribute('data-task-id');
          const runBtn = itemEl.querySelector('[data-action="run"]');
          const logBtn = itemEl.querySelector('[data-action="toggle-log"]');
          const delBtn = itemEl.querySelector('[data-action="delete"]');

          if (runBtn) {
            runBtn.addEventListener('click', (e) => {
              e.stopPropagation();
              sound.playTap();
              this.onExecuteTask(taskId);
            });
          }
          if (logBtn) {
            logBtn.addEventListener('click', (e) => {
              e.stopPropagation();
              sound.playTap();
              this.expandedTaskId = this.expandedTaskId === taskId ? null : taskId;
              this.updateContent();
            });
          }
          if (delBtn) {
            delBtn.addEventListener('click', (e) => {
              e.stopPropagation();
              sound.playTap();
              this.onDeleteTask(taskId);
            });
          }
        });
      }
    }

    // 4. Update Dev Processes
    const procContainer = this.container.querySelector('#pc-dev-processes-list');
    if (procContainer) {
      if (!this.activeProcesses || this.activeProcesses.length === 0) {
        procContainer.innerHTML = `
          <div class="empty-queue-note">
            <span>No background development processes running.</span>
          </div>
        `;
      } else {
        procContainer.innerHTML = this.activeProcesses.map(proc => `
          <div class="pc-proc-item">
            <div class="proc-info">
              <span class="proc-name">${this.escapeHtml(proc.name)}</span>
              <span class="proc-meta">PID: ${proc.pid} | Mem: ${proc.mem}</span>
            </div>
            <button class="btn-kill-proc" data-pid="${proc.pid}" title="Stop process on PC">
              ⏹ KILL
            </button>
          </div>
        `).join('');

        procContainer.querySelectorAll('.btn-kill-proc').forEach(btn => {
          btn.addEventListener('click', () => {
            const pid = btn.getAttribute('data-pid');
            sound.playTap();
            if (confirm(`Stop process PID ${pid} on your PC?`)) {
              this.onKillProcess(pid);
            }
          });
        });
      }
    }

    // 5. Update Desk Presence Checklist
    const deskContainer = this.container.querySelector('#pc-items-list-container');
    if (deskContainer) {
      deskContainer.innerHTML = this.items.map(item => `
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
            <span class="pc-item-category">${this.escapeHtml(item.category || 'Desk')}</span>
          </div>
        </div>
      `).join('');

      deskContainer.querySelectorAll('.pc-checklist-item').forEach(row => {
        const id = row.getAttribute('data-item-id');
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
