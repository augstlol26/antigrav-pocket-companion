(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))s(i);new MutationObserver(i=>{for(const o of i)if(o.type==="childList")for(const l of o.addedNodes)l.tagName==="LINK"&&l.rel==="modulepreload"&&s(l)}).observe(document,{childList:!0,subtree:!0});function e(i){const o={};return i.integrity&&(o.integrity=i.integrity),i.referrerPolicy&&(o.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?o.credentials="include":i.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function s(i){if(i.ep)return;i.ep=!0;const o=e(i);fetch(i.href,o)}})();class b{constructor(t,e=()=>{}){this.container=t,this.currentState="working",this.mascotMode="bear",this.customLottieUrl="",this.lottieAnimation=null,this.onStateChange=e,this.render()}setMode(t,e=""){this.mascotMode=t,this.customLottieUrl=e,this.render()}setState(t){this.currentState!==t&&(this.currentState=t,this.updateVisualState(),this.onStateChange(t))}updateVisualState(){if(this.mascotMode==="custom_lottie"&&this.customLottieUrl){this.loadLottie(this.customLottieUrl);return}const t=this.container.querySelector(".bear-mascot-svg");if(!t){this.render();return}switch(t.classList.remove("state-working","state-waiting","state-idle","state-celebrating","state-paused"),this.currentState){case"working":t.classList.add("state-working");break;case"waiting_decision":t.classList.add("state-waiting");break;case"completed":t.classList.add("state-celebrating");break;case"paused":t.classList.add("state-paused");break;case"idle":default:t.classList.add("state-idle");break}}loadLottie(t){if(!window.lottie){console.warn("Lottie player script not loaded, falling back to SVG bear"),this.mascotMode="bear",this.render();return}this.container.innerHTML='<div class="lottie-wrapper" id="lottie-container"></div>';const e=document.getElementById("lottie-container");try{this.lottieAnimation&&this.lottieAnimation.destroy(),this.lottieAnimation=window.lottie.loadAnimation({container:e,renderer:"svg",loop:!0,autoplay:!0,path:t})}catch(s){console.error("Failed to load custom Lottie animation:",s),this.container.innerHTML+='<div class="lottie-error">Failed to load custom animation. Using Barnaby bear instead.</div>',setTimeout(()=>{this.mascotMode="bear",this.render()},2500)}}render(){if(this.mascotMode==="custom_lottie"&&this.customLottieUrl){this.loadLottie(this.customLottieUrl);return}this.container.innerHTML=`
      <div class="mascot-stage-wrapper">
        <svg class="bear-mascot-svg state-${this.currentState==="waiting_decision"?"waiting":this.currentState}" viewBox="0 0 320 280" width="100%" height="100%">
          <defs>
            <!-- Bear fur shading -->
            <linearGradient id="bearFur" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#E2B887"/>
              <stop offset="100%" stop-color="#C4935F"/>
            </linearGradient>
            <linearGradient id="bearBelly" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#FFF2D6"/>
              <stop offset="100%" stop-color="#F2DDAD"/>
            </linearGradient>
            <linearGradient id="screenGlow" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#D36846" stop-opacity="0.8"/>
              <stop offset="100%" stop-color="#A54526" stop-opacity="0.2"/>
            </linearGradient>
            <linearGradient id="screenGlowFace" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stop-color="#D36846" stop-opacity="0.3"/>
              <stop offset="100%" stop-color="#D36846" stop-opacity="0"/>
            </linearGradient>
            <linearGradient id="laptopLid" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#475569"/>
              <stop offset="50%" stop-color="#1E293B"/>
              <stop offset="100%" stop-color="#0F172A"/>
            </linearGradient>
            <linearGradient id="laptopBody" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#334155"/>
              <stop offset="100%" stop-color="#1E293B"/>
            </linearGradient>
            <filter id="glowFilter" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="8" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          <!-- Ambient Aura behind mascot -->
          <circle class="ambient-halo" cx="160" cy="140" r="100" />

          <!-- Sparks / Particles (Active during Working state) -->
          <g class="sparks-layer">
            <circle class="spark spark-1" cx="110" cy="150" r="3" fill="#D36846"/>
            <circle class="spark spark-2" cx="210" cy="145" r="3.5" fill="#FFE5A3"/>
            <circle class="spark spark-3" cx="130" cy="115" r="2.5" fill="#F59E0B"/>
            <circle class="spark spark-4" cx="190" cy="120" r="3" fill="#D36846"/>
          </g>

          <!-- Confetti Layer (Active during Celebrating state) -->
          <g class="confetti-layer">
            <rect class="confetti c1" x="100" y="80" width="6" height="12" rx="2" fill="#D36846"/>
            <rect class="confetti c2" x="220" y="70" width="7" height="10" rx="2" fill="#F59E0B"/>
            <rect class="confetti c3" x="160" y="50" width="8" height="8" rx="2" fill="#15803D"/>
            <rect class="confetti c4" x="80" y="110" width="6" height="10" rx="2" fill="#F59E0B"/>
            <rect class="confetti c5" x="240" y="105" width="6" height="12" rx="2" fill="#D36846"/>
          </g>

          <!-- Sleeping Zzz Layer (Active during Idle state) -->
          <g class="zzz-layer">
            <text class="zzz z1" x="200" y="100" font-family="system-ui, sans-serif" font-weight="800" font-size="18" fill="#B5A496">Z</text>
            <text class="zzz z2" x="220" y="80" font-family="system-ui, sans-serif" font-weight="800" font-size="24" fill="#8C7A6D">Z</text>
            <text class="zzz z3" x="245" y="55" font-family="system-ui, sans-serif" font-weight="800" font-size="30" fill="#D36846">Z</text>
          </g>

          <!-- Bear Main Group -->
          <g class="bear-character">
            <!-- Plushy Pillow (Idle state only) -->
            <ellipse class="plush-pillow" cx="160" cy="225" rx="90" ry="32" fill="#334155"/>

            <!-- Bear Body -->
            <ellipse cx="160" cy="180" rx="65" ry="55" fill="url(#bearFur)"/>
            <ellipse cx="160" cy="190" rx="42" ry="36" fill="url(#bearBelly)"/>

            <!-- Bear Head -->
            <g class="bear-head">
              <!-- Left Ear -->
              <g class="ear left-ear">
                <circle cx="112" cy="100" r="24" fill="url(#bearFur)"/>
                <circle cx="112" cy="100" r="13" fill="rgba(215, 175, 165, 0.7)"/>
              </g>
              <!-- Right Ear -->
              <g class="ear right-ear">
                <circle cx="208" cy="100" r="24" fill="url(#bearFur)"/>
                <circle cx="208" cy="100" r="13" fill="rgba(215, 175, 165, 0.7)"/>
              </g>

              <!-- Head Base -->
              <circle cx="160" cy="135" r="52" fill="url(#bearFur)"/>

              <!-- Snout -->
              <ellipse cx="160" cy="150" rx="26" ry="19" fill="url(#bearBelly)"/>
              <ellipse cx="160" cy="143" rx="8" ry="5.5" fill="#3D2918"/>
              <path d="M 160 148.5 L 160 156 M 153 156 Q 160 162 167 156" fill="none" stroke="#3D2918" stroke-width="2.5" stroke-linecap="round"/>

              <!-- Blush Cheeks -->
              <ellipse cx="128" cy="148" rx="8" ry="5" fill="rgba(215, 175, 165, 0.6)"/>
              <ellipse cx="192" cy="148" rx="8" ry="5" fill="rgba(215, 175, 165, 0.6)"/>

              <!-- Eyes - Normal Open (Working & Waiting & Celebrating) -->
              <g class="eyes eyes-open">
                <circle cx="138" cy="128" r="5" fill="#241408"/>
                <circle cx="140" cy="126" r="1.8" fill="#FFFFFF"/>
                <circle cx="182" cy="128" r="5" fill="#241408"/>
                <circle cx="184" cy="126" r="1.8" fill="#FFFFFF"/>
              </g>

              <!-- Eyes - Sleeping Slits (Idle) -->
              <g class="eyes eyes-sleeping">
                <path d="M 132 129 Q 138 134 144 129" fill="none" stroke="#241408" stroke-width="2.5" stroke-linecap="round"/>
                <path d="M 176 129 Q 182 134 188 129" fill="none" stroke="#241408" stroke-width="2.5" stroke-linecap="round"/>
              </g>

              <!-- Eyes - Inquisitive / Waiting (Tilted Brows) -->
              <g class="brows-waiting">
                <path d="M 133 118 Q 139 114 145 119" fill="none" stroke="rgba(100, 70, 40, 0.7)" stroke-width="2.5" stroke-linecap="round"/>
                <path d="M 175 119 Q 181 114 187 118" fill="none" stroke="rgba(100, 70, 40, 0.7)" stroke-width="2.5" stroke-linecap="round"/>
              </g>
            </g>

            <!-- Paws & Arms -->
            <g class="arms-layer">
              <!-- Left Paw typing at keyboard -->
              <ellipse class="paw left-paw" cx="114" cy="202" rx="14" ry="11" fill="url(#bearFur)" stroke="#A07242" stroke-width="1"/>
              <!-- Right Paw typing at keyboard -->
              <ellipse class="paw right-paw" cx="206" cy="202" rx="14" ry="11" fill="url(#bearFur)" stroke="#A07242" stroke-width="1"/>
            </g>

            <!-- Laptop Setup (Facing Barnaby Bear - back of screen lid faces viewer) -->
            <g class="laptop-group">
              <!-- Soft screen glow projecting backward onto Barnaby's snout and chest -->
              <polygon points="122,176 198,176 215,142 105,142" fill="url(#screenGlowFace)" pointer-events="none"/>

              <!-- Laptop Base Plate -->
              <ellipse cx="160" cy="226" rx="55" ry="6" fill="#0F172A" opacity="0.6"/>
              <path d="M 106 223 L 214 223 L 208 227 L 112 227 Z" fill="#1E293B" stroke="#334155" stroke-width="1"/>

              <!-- Back of Laptop Lid (Angled up facing Barnaby) -->
              <path d="M 122 176 L 198 176 Q 206 176 204 185 L 198 222 Q 197 225 191 225 L 129 225 Q 123 225 122 222 L 116 185 Q 114 176 122 176 Z" 
                    fill="url(#laptopLid)" stroke="#475569" stroke-width="1.5"/>

              <!-- Sleek metallic bevel on top edge of laptop lid -->
              <path d="M 125 178 L 195 178" stroke="#64748B" stroke-width="1.2" stroke-linecap="round"/>

              <!-- Antigravity Star Logo on back of lid -->
              <g class="laptop-lid-logo" filter="url(#glowFilter)">
                <path d="M 160 193 Q 160 199 166 199 Q 160 199 160 205 Q 160 199 154 199 Q 160 199 160 193 Z" fill="#D36846"/>
                <circle cx="160" cy="199" r="1.8" fill="#FFFFFF"/>
              </g>

              <!-- Laptop Hinge -->
              <rect x="138" y="223" width="44" height="2.5" rx="1.2" fill="#334155"/>
            </g>

            <!-- Signboard ("Decision Needed" - Waiting state) -->
            <g class="signboard-group">
              <rect x="110" y="180" width="100" height="46" rx="12" fill="#1E293B" stroke="#F59E0B" stroke-width="2.5"/>
              <text x="160" y="202" font-family="system-ui, sans-serif" font-weight="900" font-size="14" fill="#F59E0B" text-anchor="middle">DECISION</text>
              <text x="160" y="218" font-family="system-ui, sans-serif" font-weight="700" font-size="11" fill="#FFF2D6" text-anchor="middle">TAP BELOW ?</text>
            </g>

            <!-- Coffee Mug (Celebrating state) -->
            <g class="coffee-group">
              <rect x="145" y="175" width="30" height="34" rx="6" fill="#F59E0B"/>
              <path d="M 175 182 Q 186 188 175 198" fill="none" stroke="#F59E0B" stroke-width="4" stroke-linecap="round"/>
              <text x="160" y="196" font-family="system-ui, sans-serif" font-weight="900" font-size="13" fill="#FFFFFF" text-anchor="middle">100</text>
            </g>

            <!-- Pause Sign (Paused state) -->
            <g class="pause-group">
              <circle cx="160" cy="205" r="22" fill="#EF4444"/>
              <rect x="153" y="195" width="4.5" height="20" rx="2" fill="#FFFFFF"/>
              <rect x="163" y="195" width="4.5" height="20" rx="2" fill="#FFFFFF"/>
            </g>
          </g>
        </svg>
      </div>
    `,this.updateVisualState()}}class f{constructor(){this.audioCtx=null,this.soundEnabled=!0,this.hapticsEnabled=!0}init(){if(!this.audioCtx){const t=window.AudioContext||window.webkitAudioContext;t&&(this.audioCtx=new t)}this.audioCtx&&this.audioCtx.state==="suspended"&&this.audioCtx.resume()}vibrate(t){if(this.hapticsEnabled&&"vibrate"in navigator)try{navigator.vibrate(t)}catch{}}playTap(){if(this.vibrate(25),!this.soundEnabled||(this.init(),!this.audioCtx))return;const t=this.audioCtx.createOscillator(),e=this.audioCtx.createGain();t.type="sine",t.frequency.setValueAtTime(440,this.audioCtx.currentTime),t.frequency.exponentialRampToValueAtTime(180,this.audioCtx.currentTime+.04),e.gain.setValueAtTime(.08,this.audioCtx.currentTime),e.gain.exponentialRampToValueAtTime(.001,this.audioCtx.currentTime+.04),t.connect(e),e.connect(this.audioCtx.destination),t.start(),t.stop(this.audioCtx.currentTime+.04)}playDecisionChime(){if(this.vibrate([120,60,180]),!this.soundEnabled||(this.init(),!this.audioCtx))return;const t=this.audioCtx.currentTime,e=this.audioCtx.createOscillator(),s=this.audioCtx.createGain();e.type="triangle",e.frequency.setValueAtTime(659.25,t),s.gain.setValueAtTime(.15,t),s.gain.exponentialRampToValueAtTime(.001,t+.35),e.connect(s),s.connect(this.audioCtx.destination),e.start(t),e.stop(t+.35);const i=this.audioCtx.createOscillator(),o=this.audioCtx.createGain();i.type="sine",i.frequency.setValueAtTime(880,t+.16),o.gain.setValueAtTime(.2,t+.16),o.gain.exponentialRampToValueAtTime(.001,t+.6),i.connect(o),o.connect(this.audioCtx.destination),i.start(t+.16),i.stop(t+.6)}playCelebrationChime(){if(this.vibrate([60,40,60,40,120]),!this.soundEnabled||(this.init(),!this.audioCtx))return;const t=this.audioCtx.currentTime;[523.25,659.25,783.99,1046.5].forEach((s,i)=>{const o=this.audioCtx.createOscillator(),l=this.audioCtx.createGain(),n=t+i*.1;o.type="sine",o.frequency.setValueAtTime(s,n),l.gain.setValueAtTime(.12,n),l.gain.exponentialRampToValueAtTime(.001,n+.4),o.connect(l),l.connect(this.audioCtx.destination),o.start(n),o.stop(n+.4)})}playEmergencyHalt(){if(this.vibrate([300,100,300]),!this.soundEnabled||(this.init(),!this.audioCtx))return;const t=this.audioCtx.currentTime,e=this.audioCtx.createOscillator(),s=this.audioCtx.createGain();e.type="sawtooth",e.frequency.setValueAtTime(150,t),e.frequency.exponentialRampToValueAtTime(40,t+.5),s.gain.setValueAtTime(.25,t),s.gain.exponentialRampToValueAtTime(.001,t+.5),e.connect(s),s.connect(this.audioCtx.destination),e.start(t),e.stop(t+.5)}}const a=new f;class k{constructor(t,e={}){this.container=t,this.onWatchSession=e.onWatchSession,this.onIssueTask=e.onIssueTask,this.onUpdateTask=e.onUpdateTask,this.pickerOpen=!1,this.selectedPriority="normal",this.watchedSessionId=null,this.autoFollowLatest=!0,this.availableSessions=[],this.issuedTasks=[],this.renderSkeleton()}renderSkeleton(){if(!this.container)return;this.container.innerHTML=`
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
    `,this.followBadgeEl=this.container.querySelector("#session-follow-badge"),this.promptPreviewEl=this.container.querySelector("#session-active-prompt"),this.shortIdEl=this.container.querySelector("#session-short-id"),this.stepCountEl=this.container.querySelector("#session-step-count"),this.lastActiveEl=this.container.querySelector("#session-last-active"),this.togglePickerBtn=this.container.querySelector("#btn-toggle-session-picker"),this.pickerLabelEl=this.container.querySelector("#btn-picker-label"),this.autoFollowBtn=this.container.querySelector("#btn-auto-follow"),this.pickerDrawerEl=this.container.querySelector("#session-picker-drawer"),this.pickerListEl=this.container.querySelector("#session-picker-list"),this.taskCountBadgeEl=this.container.querySelector("#task-queue-count-badge"),this.taskInputEl=this.container.querySelector("#issue-task-input"),this.priorityBtnEl=this.container.querySelector("#btn-task-priority"),this.submitTaskBtnEl=this.container.querySelector("#btn-submit-task"),this.tasksListEl=this.container.querySelector("#issued-tasks-list"),this.togglePickerBtn.addEventListener("click",()=>{a.playTap(),this.pickerOpen=!this.pickerOpen,this.pickerDrawerEl.style.display=this.pickerOpen?"block":"none",this.pickerLabelEl.textContent=this.pickerOpen?"Hide Sessions":`Switch Session (${this.availableSessions.length})`,this.pickerOpen&&this.renderSessionPickerList()}),this.autoFollowBtn.addEventListener("click",()=>{a.playTap(),this.onWatchSession&&this.onWatchSession({autoFollowLatest:!0})}),this.priorityBtnEl.addEventListener("click",()=>{a.playTap(),this.selectedPriority=this.selectedPriority==="normal"?"high":"normal",this.priorityBtnEl.textContent=this.selectedPriority==="high"?"High Priority":"Normal",this.priorityBtnEl.classList.toggle("is-high",this.selectedPriority==="high")});const t=()=>{const s=this.taskInputEl.value.trim();s&&(a.playSuccessChime(),this.onIssueTask&&this.onIssueTask(s,this.selectedPriority),this.taskInputEl.value="")};this.submitTaskBtnEl.addEventListener("click",t),this.taskInputEl.addEventListener("keydown",s=>{s.key==="Enter"&&(s.preventDefault(),t())}),this.container.querySelectorAll(".task-preset-chip").forEach(s=>{s.addEventListener("click",()=>{const i=s.getAttribute("data-preset");i&&(a.playSuccessChime(),this.onIssueTask&&this.onIssueTask(i,this.selectedPriority))})})}update(t){if(!t||!this.container)return;this.watchedSessionId=t.watchedSessionId,this.autoFollowLatest=!!t.autoFollowLatest,this.availableSessions=Array.isArray(t.availableSessions)?t.availableSessions:[],this.issuedTasks=Array.isArray(t.issuedTasks)?t.issuedTasks:[];const e=this.availableSessions.find(s=>s.id===this.watchedSessionId)||this.availableSessions[0]||null;this.followBadgeEl&&(this.followBadgeEl.textContent=this.autoFollowLatest?"Auto-Follow":"Pinned Session",this.followBadgeEl.className=`session-mode-pill ${this.autoFollowLatest?"mode-auto":"mode-pinned"}`),this.autoFollowBtn&&this.autoFollowBtn.classList.toggle("is-active",this.autoFollowLatest),!this.pickerOpen&&this.pickerLabelEl&&(this.pickerLabelEl.textContent=`Switch Session (${this.availableSessions.length})`),e?(this.promptPreviewEl&&(this.promptPreviewEl.textContent=e.title||"Active Antigravity Conversation"),this.shortIdEl&&(this.shortIdEl.textContent=`#${e.shortId}`),this.stepCountEl&&(this.stepCountEl.textContent=`${e.stepCount||0} steps`),this.lastActiveEl&&(this.lastActiveEl.textContent=this.formatRelativeTime(e.mtimeMs||e.lastModified))):this.promptPreviewEl&&(this.promptPreviewEl.textContent="No active session transcripts detected yet"),this.pickerOpen&&this.renderSessionPickerList(),this.renderIssuedTasksList()}renderSessionPickerList(){if(!this.pickerListEl)return;if(this.availableSessions.length===0){this.pickerListEl.innerHTML='<div class="session-empty-note">No brain sessions found on host PC.</div>';return}this.pickerListEl.innerHTML=this.availableSessions.map(e=>`
          <button type="button" class="session-option-item ${e.id===this.watchedSessionId?"is-watched":""}" data-session-id="${e.id}">
            <div class="session-option-top">
              <code class="session-option-id">#${e.shortId}</code>
              <span class="session-option-time">${this.formatRelativeTime(e.mtimeMs||e.lastModified)} · ${e.stepCount||0} steps</span>
            </div>
            <div class="session-option-title">${this.escapeHtml(e.title||"Untitled Session")}</div>
          </button>
        `).join(""),this.pickerListEl.querySelectorAll(".session-option-item").forEach(e=>{e.addEventListener("click",()=>{a.playTap();const s=e.getAttribute("data-session-id");this.onWatchSession&&s&&(this.onWatchSession({sessionId:s,autoFollowLatest:!1}),this.pickerOpen=!1,this.pickerDrawerEl.style.display="none",this.pickerLabelEl.textContent=`Switch Session (${this.availableSessions.length})`)})})}renderIssuedTasksList(){if(!this.tasksListEl||!this.taskCountBadgeEl)return;const t=this.issuedTasks.filter(e=>e.status!=="done").length;if(this.taskCountBadgeEl.textContent=t>0?`${t} Active`:"Queue Clear",this.taskCountBadgeEl.classList.toggle("has-active",t>0),this.issuedTasks.length===0){this.tasksListEl.innerHTML="";return}this.tasksListEl.innerHTML=this.issuedTasks.slice(0,6).map(e=>{const s=e.status==="done",i=e.priority==="high";return`
          <div class="issued-task-item ${s?"is-done":""}" data-task-id="${e.id}">
            <button type="button" class="task-status-toggle" data-action="toggle" data-id="${e.id}" aria-label="Toggle task completion">
              <span class="task-check-box ${s?"checked":""}">
                ${s?'<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>':""}
              </span>
            </button>
            <div class="issued-task-body">
              <span class="issued-task-title">${this.escapeHtml(e.title)}</span>
              <div class="issued-task-meta">
                ${i?'<span class="task-prio-tag">HIGH</span>':""}
                <span>#${this.escapeHtml(e.sessionId||"auto")}</span>
                <span>· ${this.escapeHtml(e.createdAt||"")}</span>
              </div>
            </div>
            <button type="button" class="task-delete-btn" data-action="delete" data-id="${e.id}" aria-label="Remove task">
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
        `}).join(""),this.tasksListEl.querySelectorAll('[data-action="toggle"]').forEach(e=>{e.addEventListener("click",()=>{a.playTap();const s=e.getAttribute("data-id"),i=this.issuedTasks.find(o=>o.id===s);if(i&&this.onUpdateTask){const o=i.status==="done"?"queued":"done";this.onUpdateTask({id:s,status:o})}})}),this.tasksListEl.querySelectorAll('[data-action="delete"]').forEach(e=>{e.addEventListener("click",()=>{a.playTap();const s=e.getAttribute("data-id");s&&this.onUpdateTask&&this.onUpdateTask({id:s,deleteTask:!0})})})}formatRelativeTime(t){if(!t)return"Active";const e=Math.max(0,Math.floor((Date.now()-t)/1e3));if(e<15)return"Live now";if(e<60)return`${e}s ago`;const s=Math.floor(e/60);if(s<60)return`${s}m ago`;const i=Math.floor(s/60);return i<24?`${i}h ago`:`${Math.floor(i/24)}d ago`}escapeHtml(t){return String(t||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}}class S{constructor(t,e){this.container=t,this.onRespond=e,this.pendingDecision=null,this.selectedOptionId=null,this.isSubmitting=!1}setDecision(t){const e=!this.pendingDecision&&t||this.pendingDecision&&t&&this.pendingDecision.id!==t.id;this.pendingDecision=t,e&&t&&!t.answered&&a.playDecisionChime(),this.render()}render(){if(!this.pendingDecision||this.pendingDecision.answered){this.container.innerHTML=`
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
      `;return}const{id:t,question:e,options:s=[]}=this.pendingDecision;this.container.innerHTML=`
      <div class="decision-card active-decision-card">
        <div class="decision-badge-row">
          <span class="urgent-badge">INPUT REQUIRED</span>
          <span class="decision-timer">Waiting on your choice</span>
        </div>

        <h3 class="decision-question">${this.escapeHtml(e)}</h3>

        <div class="decision-options-list">
          ${s.map(n=>`
            <button class="decision-option-btn ${n.recommended?"is-recommended":""} ${this.selectedOptionId===n.id?"is-selected":""}" 
                    data-opt-id="${n.id}" 
                    data-opt-label="${this.escapeHtml(n.label)}">
              <div class="opt-left">
                <span class="opt-radio"></span>
                <span class="opt-label">${this.escapeHtml(n.label)}</span>
              </div>
              ${n.recommended?'<span class="recommended-tag">Recommended</span>':""}
            </button>
          `).join("")}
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
    `,this.container.querySelectorAll(".decision-option-btn").forEach(n=>{n.addEventListener("click",()=>{a.playTap();const c=n.getAttribute("data-opt-id"),r=n.getAttribute("data-opt-label");this.submitResponse(t,c,r)})});const o=this.container.querySelector("#custom-decision-input"),l=this.container.querySelector("#custom-decision-submit");if(l&&o){const n=()=>{const c=o.value.trim();c&&(a.playTap(),this.submitResponse(t,"custom",c,c))};l.addEventListener("click",n),o.addEventListener("keydown",c=>{c.key==="Enter"&&n()})}}submitResponse(t,e,s,i=null){if(this.isSubmitting)return;this.isSubmitting=!0;const o=this.container.querySelector(".active-decision-card");o&&(o.classList.add("submitting"),o.innerHTML=`
        <div class="decision-submitting-view">
          <div class="submitting-spinner"></div>
          <div class="submitting-text">Sending choice to Antigravity...</div>
          <div class="submitting-chosen">"${s}"</div>
        </div>
      `),this.onRespond({decisionId:t,optionId:e,optionLabel:s,customText:i}),setTimeout(()=>{this.isSubmitting=!1},1500)}escapeHtml(t){return t?t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"):""}}class w{constructor(t,e={}){this.container=t,this.onToggleItem=e.onToggleItem||(()=>{}),this.onAddItem=e.onAddItem||(()=>{}),this.onExecuteTask=e.onExecuteTask||(()=>{}),this.onQueueTask=e.onQueueTask||(()=>{}),this.onRunNextQueueItem=e.onRunNextQueueItem||(()=>{}),this.onDeleteTask=e.onDeleteTask||(()=>{}),this.onKillProcess=e.onKillProcess||(()=>{}),this.onRefreshSystem=e.onRefreshSystem||(()=>{}),this.items=[],this.issuedTasks=[],this.systemMetrics=null,this.activeProcesses=[],this.currentRunningTask=null,this.selectedPriority="normal",this.expandedTaskId=null,this.hasRenderedSkeleton=!1}setData(t={}){t.pcChecklist&&(this.items=t.pcChecklist),t.issuedTasks&&(this.issuedTasks=t.issuedTasks),t.pcSystemMetrics&&(this.systemMetrics=t.pcSystemMetrics),t.activeDevProcesses&&(this.activeProcesses=t.activeDevProcesses),t.currentRunningTask!==void 0&&(this.currentRunningTask=t.currentRunningTask),this.hasRenderedSkeleton||(this.renderSkeleton(),this.hasRenderedSkeleton=!0),this.updateContent()}setItems(t){this.setData({pcChecklist:t})}getPendingCount(){const t=this.items.filter(s=>!s.done).length,e=this.issuedTasks.filter(s=>s.status==="queued").length;return t+e}renderSkeleton(){this.container.innerHTML=`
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
    `,this.bindSkeletonEvents()}bindSkeletonEvents(){const t=this.container.querySelector("#pc-new-task-input"),e=this.container.querySelector("#btn-run-pc-now"),s=this.container.querySelector("#btn-add-pc-queue"),i=this.container.querySelector("#btn-run-next-queue"),o=this.container.querySelector("#pc-refresh-btn"),l=this.container.querySelector("#pc-stop-task-btn");this.container.querySelectorAll(".pc-quick-action-btn").forEach(r=>{r.addEventListener("click",()=>{const d=r.getAttribute("data-action");a.playTap();let p="",u="";d==="build"?(p="npm run build",u="Build Web App"):d==="git_status"?(p="git status -s",u="Check Git Status"):d==="diagnostics"?(p="Get-ComputerInfo | Select-Object WindowsProductName, CsProcessors, OsTotalVisibleMemorySize, OsFreePhysicalMemory | Out-String",u="PC Diagnostics"):d==="list_files"&&(p="Get-ChildItem -Path . | Select-Object Name, LastWriteTime, Length | Out-String",u="List Project Files"),p&&this.onExecuteTask(null,p,u)})}),this.container.querySelectorAll(".pc-chip").forEach(r=>{r.addEventListener("click",()=>{a.playTap(),t&&(t.value=r.getAttribute("data-preset"),t.focus())})}),e&&t&&e.addEventListener("click",()=>{const r=t.value.trim();r&&(a.playTap(),this.onExecuteTask(null,r,r),t.value="")}),s&&t&&s.addEventListener("click",()=>{const r=t.value.trim();r&&(a.playTap(),this.onQueueTask(r,r,"normal"),t.value="")}),i&&i.addEventListener("click",()=>{a.playTap(),this.onRunNextQueueItem()}),o&&o.addEventListener("click",()=>{a.playTap(),this.onRefreshSystem()}),l&&l.addEventListener("click",()=>{a.playTap(),this.onKillProcess(null)});const n=this.container.querySelector("#new-pc-item-input"),c=this.container.querySelector("#new-pc-item-btn");if(c&&n){const r=()=>{const d=n.value.trim();d&&(a.playTap(),this.onAddItem(d,"Desk Task"),n.value="")};c.addEventListener("click",r),n.addEventListener("keydown",d=>{d.key==="Enter"&&(d.preventDefault(),r())})}}updateContent(){if(this.systemMetrics){const n=this.container.querySelector("#metric-ram"),c=this.container.querySelector("#metric-cpu"),r=this.container.querySelector("#metric-uptime");n&&(n.textContent=`${this.systemMetrics.freeMemGb} GB free`),c&&(c.textContent=`${this.systemMetrics.cpuCount} Cores`),r&&(r.textContent=`${this.systemMetrics.uptimeHours} hrs`)}const t=this.container.querySelector("#pc-running-banner"),e=this.container.querySelector("#running-task-title");t&&(this.currentRunningTask?(t.style.display="flex",e&&(e.textContent=`Running on PC: ${this.currentRunningTask.title||this.currentRunningTask.prompt}`)):t.style.display="none");const s=this.container.querySelector("#pc-queue-list-container"),i=this.container.querySelector("#queue-status-desc");if(s){const n=this.issuedTasks.filter(c=>c.status==="queued").length;i&&(i.textContent=n>0?`${n} task${n>1?"s":""} waiting in queue to run on PC.`:"No queued tasks. Add a task above or pick a 1-tap action!"),this.issuedTasks.length===0?s.innerHTML=`
          <div class="empty-queue-note">
            <span>✨ No active or queued PC tasks. Type a task above to execute!</span>
          </div>
        `:(s.innerHTML=this.issuedTasks.map(c=>{const r=c.status==="queued",d=c.status==="running",p=c.status==="completed",u=c.status==="failed",m=!!(c.output&&c.output.trim()),v=this.expandedTaskId===c.id;let g="status-queued",y="QUEUED";return d?(g="status-running",y="RUNNING ON PC"):p?(g="status-completed",y="COMPLETED"):u&&(g="status-failed",y="FAILED"),`
            <div class="pc-queue-item ${d?"is-running":""}" data-task-id="${c.id}">
              <div class="queue-item-top">
                <span class="queue-badge ${g}">${y}</span>
                <span class="queue-time">${c.createdAt||""}</span>
              </div>
              <div class="queue-item-body">
                <div class="queue-task-title">${this.escapeHtml(c.prompt||c.title)}</div>
                ${c.command?`<code class="queue-task-cmd">${this.escapeHtml(c.command)}</code>`:""}
              </div>
              <div class="queue-item-actions">
                ${r?`
                  <button class="btn-item-run" data-action="run" title="Execute this task on PC now">
                    ▶ RUN
                  </button>
                `:""}
                ${m?`
                  <button class="btn-item-log" data-action="toggle-log" title="View terminal output">
                    ${v?"▲ HIDE OUTPUT":"▼ VIEW OUTPUT"}
                  </button>
                `:""}
                <button class="btn-item-del" data-action="delete" title="Remove from queue">
                  ✕ DEL
                </button>
              </div>
              ${m&&v?`
                <div class="queue-output-viewer">
                  <pre class="task-output-code">${this.escapeHtml(c.output)}</pre>
                </div>
              `:""}
            </div>
          `}).join(""),s.querySelectorAll(".pc-queue-item").forEach(c=>{const r=c.getAttribute("data-task-id"),d=c.querySelector('[data-action="run"]'),p=c.querySelector('[data-action="toggle-log"]'),u=c.querySelector('[data-action="delete"]');d&&d.addEventListener("click",m=>{m.stopPropagation(),a.playTap(),this.onExecuteTask(r)}),p&&p.addEventListener("click",m=>{m.stopPropagation(),a.playTap(),this.expandedTaskId=this.expandedTaskId===r?null:r,this.updateContent()}),u&&u.addEventListener("click",m=>{m.stopPropagation(),a.playTap(),this.onDeleteTask(r)})}))}const o=this.container.querySelector("#pc-dev-processes-list");o&&(!this.activeProcesses||this.activeProcesses.length===0?o.innerHTML=`
          <div class="empty-queue-note">
            <span>No background development processes running.</span>
          </div>
        `:(o.innerHTML=this.activeProcesses.map(n=>`
          <div class="pc-proc-item">
            <div class="proc-info">
              <span class="proc-name">${this.escapeHtml(n.name)}</span>
              <span class="proc-meta">PID: ${n.pid} | Mem: ${n.mem}</span>
            </div>
            <button class="btn-kill-proc" data-pid="${n.pid}" title="Stop process on PC">
              ⏹ KILL
            </button>
          </div>
        `).join(""),o.querySelectorAll(".btn-kill-proc").forEach(n=>{n.addEventListener("click",()=>{const c=n.getAttribute("data-pid");a.playTap(),confirm(`Stop process PID ${c} on your PC?`)&&this.onKillProcess(c)})})));const l=this.container.querySelector("#pc-items-list-container");l&&(l.innerHTML=this.items.map(n=>`
        <div class="pc-checklist-item ${n.done?"is-completed":""}" data-item-id="${n.id}">
          <button class="pc-checkbox-btn" aria-label="Mark task done">
            <span class="pc-checkbox-inner ${n.done?"checked":""}">
              ${n.done?`
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3">
                  <polyline points="20 6 9 17 4 12" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              `:""}
            </span>
          </button>
          <div class="pc-item-content">
            <span class="pc-item-title">${this.escapeHtml(n.title)}</span>
            <span class="pc-item-category">${this.escapeHtml(n.category||"Desk")}</span>
          </div>
        </div>
      `).join(""),l.querySelectorAll(".pc-checklist-item").forEach(n=>{const c=n.getAttribute("data-item-id");n.addEventListener("click",()=>{a.playTap(),this.onToggleItem(c)})}))}escapeHtml(t){return t?t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"):""}}class T{constructor(t,e,s){this.container=t,this.onHalt=e,this.onResume=s,this.isHalted=!1,this.holdStartTime=0,this.HOLD_DURATION=8e3,this.animFrame=null,this.lastSecTicked=-1,this.render()}setHalted(t){this.isHalted=t,this.render()}render(){if(this.isHalted){this.container.innerHTML=`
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
      `;const n=this.container.querySelector("#resume-agent-btn");n&&n.addEventListener("click",()=>{a.playTap(),this.onResume()});return}this.container.innerHTML=`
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
    `;const t=this.container.querySelector("#kill-switch-btn"),e=this.container.querySelector("#kill-progress-bar"),s=this.container.querySelector("#kill-title-text"),i=this.container.querySelector("#kill-sub-text");if(!t||!e)return;const o=n=>{n.preventDefault(),this.holdStartTime=Date.now(),this.lastSecTicked=-1,t.classList.add("holding"),a.vibrate(60);const c=()=>{const r=Date.now()-this.holdStartTime,d=Math.min(100,r/this.HOLD_DURATION*100);e.style.width=`${d}%`;const p=Math.max(0,(this.HOLD_DURATION-r)/1e3).toFixed(1);s&&(s.textContent=`HOLDING TO PAUSE... ${p}s`),i&&(i.textContent="Keep holding to engage emergency brake");const u=Math.floor(r/1e3);u!==this.lastSecTicked&&u>0&&(this.lastSecTicked=u,a.vibrate(40)),r>=this.HOLD_DURATION?(l(),a.playEmergencyHalt(),a.vibrate([100,50,100,50,200]),this.onHalt()):this.animFrame=requestAnimationFrame(c)};this.animFrame=requestAnimationFrame(c)},l=()=>{t.classList.remove("holding"),this.animFrame&&(cancelAnimationFrame(this.animFrame),this.animFrame=null),e.style.width="0%",s&&(s.textContent="HOLD 8s TO EMERGENCY PAUSE"),i&&(i.textContent="Continuous press required · Stops all tasks immediately")};t.addEventListener("mousedown",o),t.addEventListener("touchstart",o,{passive:!1}),window.addEventListener("mouseup",l),window.addEventListener("touchend",l),window.addEventListener("touchcancel",l)}}class x{constructor(t,e){this.container=t,this.onSendReply=e,this.events=[],this.currentThought="",this.currentTool="",this.activeTab="events",this.hasRenderedSkeleton=!1,this.renderSkeleton()}update(t,e,s=[]){this.currentThought=t||this.currentThought,this.currentTool=e||this.currentTool,this.events=s,this.updateBody()}renderSkeleton(){this.container.innerHTML=`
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
    `,this.container.querySelectorAll(".terminal-tab-btn").forEach(s=>{s.addEventListener("click",()=>{a.playTap(),this.activeTab=s.getAttribute("data-tab"),this.container.querySelectorAll(".terminal-tab-btn").forEach(i=>{i.classList.toggle("active",i.getAttribute("data-tab")===this.activeTab)}),this.updateBody()})}),this.container.querySelectorAll(".reply-chip").forEach(s=>{s.addEventListener("click",()=>{a.playTap();const i=s.getAttribute("data-text");this.onSendReply(i)})});const t=this.container.querySelector("#terminal-send-btn"),e=this.container.querySelector("#terminal-custom-reply");if(t&&e){const s=()=>{const i=e.value.trim();i&&(a.playTap(),this.onSendReply(i),e.value="")};t.addEventListener("click",s),e.addEventListener("keydown",i=>{i.key==="Enter"&&(i.preventDefault(),s())})}this.hasRenderedSkeleton=!0,this.updateBody()}updateBody(){if(!this.hasRenderedSkeleton)return;const t=this.container.querySelector("#tab-events-btn");t&&(t.textContent=`Live Feed (${this.events.length})`);const e=this.container.querySelector("#terminal-tool-tag");e&&(e.innerHTML=`<span>TOOL: <strong>${this.escapeHtml(this.currentTool||"idle")}</strong></span>`);const s=this.container.querySelector("#terminal-body-container");s&&(this.activeTab==="events"?s.innerHTML=`
          <div class="events-scroll-list">
            ${this.events.length===0?'<div class="empty-feed">No actions yet. Agent connected and standing by.</div>':""}
            ${this.events.map(i=>`
              <div class="event-item type-${i.type}">
                <span class="event-time">${i.time}</span>
                <span class="event-text">${this.escapeHtml(i.text)}</span>
              </div>
            `).join("")}
          </div>
        `:s.innerHTML=`
          <div class="thought-scroll-box">
            <div class="thought-bubble-inner">
              <span class="thought-quote">“</span>
              <p class="thought-text">${this.escapeHtml(this.currentThought||"Reflecting on project plan...")}</p>
            </div>
          </div>
        `)}escapeHtml(t){return t?t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"):""}}class C{constructor(t,e,s){this.container=t,this.onSaveMascot=e,this.onSimulateStatus=s,this.mascotMode="bear",this.customLottieUrl=""}update(t,e){this.mascotMode=t,this.customLottieUrl=e||"",this.render()}render(){var s,i,o;this.container.innerHTML=`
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
            <button class="choice-card ${this.mascotMode==="bear"?"active":""}" id="select-bear-btn">
              <span class="choice-name">Barnaby Bear</span>
              <span class="choice-sub">Vector 4-State Mascot</span>
            </button>
            <button class="choice-card ${this.mascotMode==="custom_lottie"?"active":""}" id="select-lottie-btn">
              <span class="choice-name">Custom Lottie</span>
              <span class="choice-sub">Online Animation URL</span>
            </button>
          </div>

          <div class="custom-lottie-box ${this.mascotMode==="custom_lottie"?"visible":"hidden"}">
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
            <input type="checkbox" id="toggle-sound" ${a.soundEnabled?"checked":""} />
          </div>
          <div class="toggle-row">
            <span>Haptic Vibrations</span>
            <input type="checkbox" id="toggle-haptics" ${a.hapticsEnabled?"checked":""} />
          </div>
        </div>
      </div>
    `,(s=this.container.querySelector("#select-bear-btn"))==null||s.addEventListener("click",()=>{a.playTap(),this.mascotMode="bear",this.onSaveMascot("bear",this.customLottieUrl),this.render()}),(i=this.container.querySelector("#select-lottie-btn"))==null||i.addEventListener("click",()=>{a.playTap(),this.mascotMode="custom_lottie",this.onSaveMascot("custom_lottie",this.customLottieUrl),this.render()}),(o=this.container.querySelector("#apply-lottie-btn"))==null||o.addEventListener("click",()=>{var n;const l=(n=this.container.querySelector("#lottie-url-input"))==null?void 0:n.value.trim();a.playTap(),this.customLottieUrl=l,this.onSaveMascot("custom_lottie",l)}),this.container.querySelectorAll(".sim-btn").forEach(l=>{l.addEventListener("click",()=>{a.playTap();const n=l.getAttribute("data-sim");this.onSimulateStatus(n)})});const t=this.container.querySelector("#toggle-sound");t==null||t.addEventListener("change",l=>{a.soundEnabled=l.target.checked,a.soundEnabled&&a.playTap()});const e=this.container.querySelector("#toggle-haptics");e==null||e.addEventListener("change",l=>{a.hapticsEnabled=l.target.checked,a.hapticsEnabled&&a.vibrate(50)})}escapeHtml(t){return t?t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"):""}}class E{constructor(){this.ws=null,this.reconnectTimer=null,this.state=null,this.currentNav="monitor",this.initDom(),this.initControllers(),this.initNavigation(),this.initServiceWorker(),this.connectWebSocket()}initDom(){this.connectionDot=document.getElementById("connection-dot"),this.connectionLabel=document.getElementById("connection-label"),this.topPcBadge=document.getElementById("top-pc-badge"),this.topPcBadgeText=document.getElementById("top-pc-badge-text"),this.topSoundBtn=document.getElementById("top-sound-btn"),this.mascotStatusText=document.getElementById("mascot-status-text"),this.mascotThoughtText=document.getElementById("mascot-thought-text"),this.viewMonitor=document.getElementById("view-monitor"),this.viewPc=document.getElementById("view-pc"),this.viewSettings=document.getElementById("view-settings"),this.topSoundBtn.addEventListener("click",()=>{a.soundEnabled=!a.soundEnabled,a.playTap(),this.topSoundBtn.style.opacity=a.soundEnabled?"1":"0.4"}),this.topPcBadge.addEventListener("click",()=>{a.playTap(),this.switchTab("pc")})}initControllers(){this.mascot=new b(document.getElementById("mascot-mount"),t=>{t==="completed"&&a.playCelebrationChime()}),this.sessionTask=new k(document.getElementById("session-task-mount"),{onWatchSession:t=>this.watchSession(t),onIssueTask:(t,e)=>this.issueTask(t,e),onUpdateTask:t=>this.updateIssuedTask(t)}),this.decisions=new S(document.getElementById("decision-mount"),t=>{this.sendDecisionResponse(t)}),this.pcChecklist=new w(document.getElementById("pc-checklist-mount"),{onToggleItem:t=>this.togglePcItem(t),onAddItem:(t,e)=>this.addPcItem(t,e),onExecuteTask:(t,e,s)=>this.executePcTask(t,e,s),onQueueTask:(t,e,s)=>this.queuePcTask(t,e,s),onRunNextQueueItem:()=>this.runNextQueueItem(),onDeleteTask:t=>this.deleteQueueTask(t),onKillProcess:t=>this.killPcProcess(t),onRefreshSystem:()=>this.fetchSystemMetrics()}),this.emergency=new T(document.getElementById("emergency-mount"),()=>this.triggerEmergencyHalt(),()=>this.resumeAgent()),this.terminal=new x(document.getElementById("terminal-mount"),t=>this.sendQuickReply(t)),this.settings=new C(document.getElementById("settings-mount"),(t,e)=>this.saveMascotSettings(t,e),t=>this.simulateStatus(t))}initNavigation(){document.querySelectorAll(".nav-item-btn").forEach(e=>{e.addEventListener("click",()=>{a.playTap();const s=e.getAttribute("data-nav");this.switchTab(s)})})}switchTab(t){this.currentNav=t,document.querySelectorAll(".nav-item-btn").forEach(e=>{e.classList.toggle("active",e.getAttribute("data-nav")===t)}),this.viewMonitor.style.display=t==="monitor"?"block":"none",this.viewPc.style.display=t==="pc"?"block":"none",this.viewSettings.style.display=t==="settings"?"block":"none"}connectWebSocket(){this.reconnectTimer&&clearTimeout(this.reconnectTimer);const e=`${window.location.protocol==="https:"?"wss:":"ws:"}//${window.location.host}`;try{this.ws=new WebSocket(e),this.ws.onopen=()=>{this.setConnected(!0)},this.ws.onmessage=s=>{try{const i=JSON.parse(s.data);(i.type==="STATE_UPDATE"||i.type==="INIT")&&this.handleStateUpdate(i.data)}catch(i){console.error("Failed to parse WebSocket message:",i)}},this.ws.onclose=()=>{this.setConnected(!1),this.scheduleReconnect()},this.ws.onerror=()=>{this.setConnected(!1)}}catch{this.setConnected(!1),this.scheduleReconnect()}}scheduleReconnect(){this.reconnectTimer&&clearTimeout(this.reconnectTimer),this.reconnectTimer=setTimeout(()=>{this.connectWebSocket()},2500)}setConnected(t){t?(this.connectionDot.classList.remove("offline"),this.connectionLabel.textContent="ONLINE"):(this.connectionDot.classList.add("offline"),this.connectionLabel.textContent="CONNECTING")}handleStateUpdate(t){this.state=t,this.mascot.setMode(t.mascotMode,t.customLottieUrl),this.mascot.setState(t.agentStatus),this.mascotStatusText&&(this.mascotStatusText.textContent=t.statusMessage||"Operating..."),this.mascotThoughtText&&(this.mascotThoughtText.textContent=t.currentThought||"Reflecting..."),this.sessionTask&&this.sessionTask.update(t),this.decisions.setDecision(t.pendingDecision),this.pcChecklist.setData(t);const e=this.pcChecklist.getPendingCount();this.topPcBadgeText&&(this.topPcBadgeText.textContent=e>0?`PC Control (${e})`:"PC Ready ✨"),this.topPcBadge&&this.topPcBadge.classList.toggle("has-tasks",e>0),this.emergency.setHalted(t.emergencyHalted||t.agentStatus==="paused"),this.terminal.update(t.currentThought,t.currentTool,t.recentEvents||[]),this.settings.update(t.mascotMode,t.customLottieUrl)}async sendDecisionResponse(t){try{await fetch("/api/decisions/respond",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(t)})}catch(e){console.error("Failed to submit decision:",e)}}async watchSession(t){try{await fetch("/api/sessions/watch",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(t)})}catch(e){console.error("Failed to switch watched session:",e)}}async issueTask(t,e="normal"){try{await fetch("/api/tasks/issue",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({title:t,priority:e})})}catch(s){console.error("Failed to issue task:",s)}}async updateIssuedTask(t){try{await fetch("/api/tasks/update",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(t)})}catch(e){console.error("Failed to update task:",e)}}async togglePcItem(t){try{await fetch("/api/pc-checklist/toggle",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:t})})}catch(e){console.error("Failed to toggle PC checklist item:",e)}}async addPcItem(t,e){try{await fetch("/api/pc-checklist/add",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({title:t,category:e})})}catch(s){console.error("Failed to add PC task:",s)}}async executePcTask(t,e,s){try{await fetch("/api/pc/execute",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({taskId:t,command:e,title:s})})}catch(i){console.error("Failed to execute PC task:",i)}}async queuePcTask(t,e,s="normal"){try{await fetch("/api/pc/queue/add",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({title:t,command:e,priority:s})})}catch(i){console.error("Failed to queue PC task:",i)}}async runNextQueueItem(){try{await fetch("/api/pc/queue/run-next",{method:"POST"})}catch(t){console.error("Failed to run next queue item:",t)}}async deleteQueueTask(t){try{await fetch("/api/pc/queue/delete",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:t})})}catch(e){console.error("Failed to delete queue task:",e)}}async killPcProcess(t){try{await fetch("/api/pc/kill",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({pid:t})})}catch(e){console.error("Failed to kill PC process:",e)}}async fetchSystemMetrics(){try{const e=await(await fetch("/api/pc/system")).json();e.success&&this.pcChecklist&&this.pcChecklist.setData({pcSystemMetrics:e.metrics,activeDevProcesses:e.processes,currentRunningTask:e.currentRunning})}catch(t){console.error("Failed to fetch PC system metrics:",t)}}async triggerEmergencyHalt(){try{await fetch("/api/emergency-halt",{method:"POST"})}catch(t){console.error("Failed to halt:",t)}}async resumeAgent(){try{await fetch("/api/resume",{method:"POST"})}catch(t){console.error("Failed to resume:",t)}}async sendQuickReply(t){try{await fetch("/api/quick-reply",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text:t})})}catch(e){console.error("Failed to send reply:",e)}}async saveMascotSettings(t,e){try{await fetch("/api/mascot/settings",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mascotMode:t,customLottieUrl:e})})}catch(s){console.error("Failed to save mascot:",s)}}async simulateStatus(t){try{await fetch("/api/sim-status",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({status:t})})}catch(e){console.error("Failed to simulate:",e)}}initServiceWorker(){"serviceWorker"in navigator&&window.addEventListener("load",()=>{navigator.serviceWorker.register("/sw.js").catch(t=>{console.warn("SW registration skipped:",t)})})}}window.addEventListener("DOMContentLoaded",()=>{window.app=new E});
