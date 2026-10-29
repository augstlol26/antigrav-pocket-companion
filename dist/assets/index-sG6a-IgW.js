(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))s(i);new MutationObserver(i=>{for(const n of i)if(n.type==="childList")for(const o of n.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&s(o)}).observe(document,{childList:!0,subtree:!0});function e(i){const n={};return i.integrity&&(n.integrity=i.integrity),i.referrerPolicy&&(n.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?n.credentials="include":i.crossOrigin==="anonymous"?n.credentials="omit":n.credentials="same-origin",n}function s(i){if(i.ep)return;i.ep=!0;const n=e(i);fetch(i.href,n)}})();class h{constructor(t,e=()=>{}){this.container=t,this.currentState="working",this.mascotMode="bear",this.customLottieUrl="",this.lottieAnimation=null,this.onStateChange=e,this.render()}setMode(t,e=""){this.mascotMode=t,this.customLottieUrl=e,this.render()}setState(t){this.currentState!==t&&(this.currentState=t,this.updateVisualState(),this.onStateChange(t))}updateVisualState(){if(this.mascotMode==="custom_lottie"&&this.customLottieUrl){this.loadLottie(this.customLottieUrl);return}const t=this.container.querySelector(".bear-mascot-svg");if(!t){this.render();return}switch(t.classList.remove("state-working","state-waiting","state-idle","state-celebrating","state-paused"),this.currentState){case"working":t.classList.add("state-working");break;case"waiting_decision":t.classList.add("state-waiting");break;case"completed":t.classList.add("state-celebrating");break;case"paused":t.classList.add("state-paused");break;case"idle":default:t.classList.add("state-idle");break}}loadLottie(t){if(!window.lottie){console.warn("Lottie player script not loaded, falling back to SVG bear"),this.mascotMode="bear",this.render();return}this.container.innerHTML='<div class="lottie-wrapper" id="lottie-container"></div>';const e=document.getElementById("lottie-container");try{this.lottieAnimation&&this.lottieAnimation.destroy(),this.lottieAnimation=window.lottie.loadAnimation({container:e,renderer:"svg",loop:!0,autoplay:!0,path:t})}catch(s){console.error("Failed to load custom Lottie animation:",s),this.container.innerHTML+='<div class="lottie-error">Failed to load custom animation. Using Barnaby bear instead.</div>',setTimeout(()=>{this.mascotMode="bear",this.render()},2500)}}render(){if(this.mascotMode==="custom_lottie"&&this.customLottieUrl){this.loadLottie(this.customLottieUrl);return}this.container.innerHTML=`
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
              <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.8"/>
              <stop offset="100%" stop-color="#0284C7" stop-opacity="0.2"/>
            </linearGradient>
            <linearGradient id="screenGlowFace" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.45"/>
              <stop offset="100%" stop-color="#38BDF8" stop-opacity="0"/>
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
            <circle class="spark spark-1" cx="110" cy="150" r="3" fill="#38BDF8"/>
            <circle class="spark spark-2" cx="210" cy="145" r="3.5" fill="#FFE5A3"/>
            <circle class="spark spark-3" cx="130" cy="115" r="2.5" fill="#38BDF8"/>
            <circle class="spark spark-4" cx="190" cy="120" r="3" fill="#38BDF8"/>
          </g>

          <!-- Confetti Layer (Active during Celebrating state) -->
          <g class="confetti-layer">
            <rect class="confetti c1" x="100" y="80" width="6" height="12" rx="2" fill="#38BDF8"/>
            <rect class="confetti c2" x="220" y="70" width="7" height="10" rx="2" fill="#F59E0B"/>
            <rect class="confetti c3" x="160" y="50" width="8" height="8" rx="2" fill="#38BDF8"/>
            <rect class="confetti c4" x="80" y="110" width="6" height="10" rx="2" fill="#F59E0B"/>
            <rect class="confetti c5" x="240" y="105" width="6" height="12" rx="2" fill="#38BDF8"/>
          </g>

          <!-- Sleeping Zzz Layer (Active during Idle state) -->
          <g class="zzz-layer">
            <text class="zzz z1" x="200" y="100" font-family="system-ui, sans-serif" font-weight="800" font-size="18" fill="#94A3B8">Z</text>
            <text class="zzz z2" x="220" y="80" font-family="system-ui, sans-serif" font-weight="800" font-size="24" fill="#64748B">Z</text>
            <text class="zzz z3" x="245" y="55" font-family="system-ui, sans-serif" font-weight="800" font-size="30" fill="#38BDF8">Z</text>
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

              <!-- Cyan Headband / Developer Visor -->
              <path d="M 116 118 Q 160 110 204 118" fill="none" stroke="#38BDF8" stroke-width="5" stroke-linecap="round"/>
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

              <!-- Glowing Antigravity Star Logo on back of lid (beaming toward viewer) -->
              <g class="laptop-lid-logo" filter="url(#glowFilter)">
                <path d="M 160 193 Q 160 199 166 199 Q 160 199 160 205 Q 160 199 154 199 Q 160 199 160 193 Z" fill="#38BDF8"/>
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
    `,this.updateVisualState()}}class p{constructor(){this.audioCtx=null,this.soundEnabled=!0,this.hapticsEnabled=!0}init(){if(!this.audioCtx){const t=window.AudioContext||window.webkitAudioContext;t&&(this.audioCtx=new t)}this.audioCtx&&this.audioCtx.state==="suspended"&&this.audioCtx.resume()}vibrate(t){if(this.hapticsEnabled&&"vibrate"in navigator)try{navigator.vibrate(t)}catch{}}playTap(){if(this.vibrate(25),!this.soundEnabled||(this.init(),!this.audioCtx))return;const t=this.audioCtx.createOscillator(),e=this.audioCtx.createGain();t.type="sine",t.frequency.setValueAtTime(440,this.audioCtx.currentTime),t.frequency.exponentialRampToValueAtTime(180,this.audioCtx.currentTime+.04),e.gain.setValueAtTime(.08,this.audioCtx.currentTime),e.gain.exponentialRampToValueAtTime(.001,this.audioCtx.currentTime+.04),t.connect(e),e.connect(this.audioCtx.destination),t.start(),t.stop(this.audioCtx.currentTime+.04)}playDecisionChime(){if(this.vibrate([120,60,180]),!this.soundEnabled||(this.init(),!this.audioCtx))return;const t=this.audioCtx.currentTime,e=this.audioCtx.createOscillator(),s=this.audioCtx.createGain();e.type="triangle",e.frequency.setValueAtTime(659.25,t),s.gain.setValueAtTime(.15,t),s.gain.exponentialRampToValueAtTime(.001,t+.35),e.connect(s),s.connect(this.audioCtx.destination),e.start(t),e.stop(t+.35);const i=this.audioCtx.createOscillator(),n=this.audioCtx.createGain();i.type="sine",i.frequency.setValueAtTime(880,t+.16),n.gain.setValueAtTime(.2,t+.16),n.gain.exponentialRampToValueAtTime(.001,t+.6),i.connect(n),n.connect(this.audioCtx.destination),i.start(t+.16),i.stop(t+.6)}playCelebrationChime(){if(this.vibrate([60,40,60,40,120]),!this.soundEnabled||(this.init(),!this.audioCtx))return;const t=this.audioCtx.currentTime;[523.25,659.25,783.99,1046.5].forEach((s,i)=>{const n=this.audioCtx.createOscillator(),o=this.audioCtx.createGain(),c=t+i*.1;n.type="sine",n.frequency.setValueAtTime(s,c),o.gain.setValueAtTime(.12,c),o.gain.exponentialRampToValueAtTime(.001,c+.4),n.connect(o),o.connect(this.audioCtx.destination),n.start(c),n.stop(c+.4)})}playEmergencyHalt(){if(this.vibrate([300,100,300]),!this.soundEnabled||(this.init(),!this.audioCtx))return;const t=this.audioCtx.currentTime,e=this.audioCtx.createOscillator(),s=this.audioCtx.createGain();e.type="sawtooth",e.frequency.setValueAtTime(150,t),e.frequency.exponentialRampToValueAtTime(40,t+.5),s.gain.setValueAtTime(.25,t),s.gain.exponentialRampToValueAtTime(.001,t+.5),e.connect(s),s.connect(this.audioCtx.destination),e.start(t),e.stop(t+.5)}}const a=new p;class u{constructor(t,e){this.container=t,this.onRespond=e,this.pendingDecision=null,this.selectedOptionId=null,this.isSubmitting=!1}setDecision(t){const e=!this.pendingDecision&&t||this.pendingDecision&&t&&this.pendingDecision.id!==t.id;this.pendingDecision=t,e&&t&&!t.answered&&a.playDecisionChime(),this.render()}render(){if(!this.pendingDecision||this.pendingDecision.answered){this.container.innerHTML=`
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
          ${s.map(c=>`
            <button class="decision-option-btn ${c.recommended?"is-recommended":""} ${this.selectedOptionId===c.id?"is-selected":""}" 
                    data-opt-id="${c.id}" 
                    data-opt-label="${this.escapeHtml(c.label)}">
              <div class="opt-left">
                <span class="opt-radio"></span>
                <span class="opt-label">${this.escapeHtml(c.label)}</span>
              </div>
              ${c.recommended?'<span class="recommended-tag">Recommended</span>':""}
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
    `,this.container.querySelectorAll(".decision-option-btn").forEach(c=>{c.addEventListener("click",()=>{a.playTap();const r=c.getAttribute("data-opt-id"),d=c.getAttribute("data-opt-label");this.submitResponse(t,r,d)})});const n=this.container.querySelector("#custom-decision-input"),o=this.container.querySelector("#custom-decision-submit");if(o&&n){const c=()=>{const r=n.value.trim();r&&(a.playTap(),this.submitResponse(t,"custom",r,r))};o.addEventListener("click",c),n.addEventListener("keydown",r=>{r.key==="Enter"&&c()})}}submitResponse(t,e,s,i=null){if(this.isSubmitting)return;this.isSubmitting=!0;const n=this.container.querySelector(".active-decision-card");n&&(n.classList.add("submitting"),n.innerHTML=`
        <div class="decision-submitting-view">
          <div class="submitting-spinner"></div>
          <div class="submitting-text">Sending choice to Antigravity...</div>
          <div class="submitting-chosen">"${s}"</div>
        </div>
      `),this.onRespond({decisionId:t,optionId:e,optionLabel:s,customText:i}),setTimeout(()=>{this.isSubmitting=!1},1500)}escapeHtml(t){return t?t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"):""}}class m{constructor(t,e,s){this.container=t,this.onToggleItem=e,this.onAddItem=s,this.items=[],this.hasRenderedSkeleton=!1}setItems(t){this.items=t||[],this.hasRenderedSkeleton||(this.renderSkeleton(),this.hasRenderedSkeleton=!0),this.updateContent()}getPendingCount(){return this.items.filter(t=>!t.done).length}renderSkeleton(){this.container.innerHTML=`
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
    `;const t=this.container.querySelector("#new-pc-item-input"),e=this.container.querySelector("#new-pc-item-btn");if(e&&t){const s=()=>{const i=t.value.trim();i&&(a.playTap(),this.onAddItem(i,"User Reminder"),t.value="")};e.addEventListener("click",s),t.addEventListener("keydown",i=>{i.key==="Enter"&&(i.preventDefault(),s())})}}updateContent(){const t=this.getPendingCount(),e=this.container.querySelector("#pc-status-icon-el");e&&(e.className=`pc-status-icon ${t>0?"needs-presence":"couch-mode"}`);const s=this.container.querySelector("#pc-card-subheading-el");s&&(s.innerHTML=t>0?`<strong>${t} item${t>1?"s":""}</strong> need your presence at the desk`:"No physical computer tasks pending — enjoy the couch!");const i=this.container.querySelector("#pc-status-pill-el");i&&(i.className=`pc-status-pill ${t>0?"pill-alert":"pill-relaxed"}`,i.textContent=t>0?"DESK NEEDED":"ALL CLEAR ☕");const n=this.container.querySelector("#pc-items-list-container");n&&(n.innerHTML=this.items.map(o=>`
        <div class="pc-checklist-item ${o.done?"is-completed":""}" data-item-id="${o.id}">
          <button class="pc-checkbox-btn" aria-label="Mark task done">
            <span class="pc-checkbox-inner ${o.done?"checked":""}">
              ${o.done?`
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3">
                  <polyline points="20 6 9 17 4 12" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              `:""}
            </span>
          </button>
          <div class="pc-item-content">
            <span class="pc-item-title">${this.escapeHtml(o.title)}</span>
            <span class="pc-item-category">${this.escapeHtml(o.category||"General")}</span>
          </div>
        </div>
      `).join(""),n.querySelectorAll(".pc-checklist-item").forEach(o=>{const c=o.getAttribute("data-item-id");o.querySelector(".pc-checkbox-btn").addEventListener("click",d=>{d.stopPropagation(),a.playTap(),this.onToggleItem(c)}),o.addEventListener("click",()=>{a.playTap(),this.onToggleItem(c)})}))}escapeHtml(t){return t?t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"):""}}class g{constructor(t,e,s){this.container=t,this.onHalt=e,this.onResume=s,this.isHalted=!1,this.holdTimer=null,this.holdStartTime=0,this.HOLD_DURATION=1100,this.animFrame=null,this.render()}setHalted(t){this.isHalted=t,this.render()}render(){if(this.isHalted){this.container.innerHTML=`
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
      `;const n=this.container.querySelector("#resume-agent-btn");n&&n.addEventListener("click",()=>{a.playTap(),this.onResume()});return}this.container.innerHTML=`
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
    `;const t=this.container.querySelector("#kill-switch-btn"),e=this.container.querySelector("#kill-progress-bar");if(!t||!e)return;const s=n=>{n.preventDefault(),this.holdStartTime=Date.now(),t.classList.add("holding"),a.vibrate(50);const o=()=>{const c=Date.now()-this.holdStartTime,r=Math.min(100,c/this.HOLD_DURATION*100);e.style.width=`${r}%`,c>=this.HOLD_DURATION?(i(),a.playEmergencyHalt(),this.onHalt()):this.animFrame=requestAnimationFrame(o)};this.animFrame=requestAnimationFrame(o)},i=()=>{t.classList.remove("holding"),this.animFrame&&(cancelAnimationFrame(this.animFrame),this.animFrame=null),e.style.width="0%"};t.addEventListener("mousedown",s),t.addEventListener("touchstart",s,{passive:!1}),window.addEventListener("mouseup",i),window.addEventListener("touchend",i),window.addEventListener("touchcancel",i)}}class y{constructor(t,e){this.container=t,this.onSendReply=e,this.events=[],this.currentThought="",this.currentTool="",this.activeTab="events",this.hasRenderedSkeleton=!1,this.renderSkeleton()}update(t,e,s=[]){this.currentThought=t||this.currentThought,this.currentTool=e||this.currentTool,this.events=s,this.updateBody()}renderSkeleton(){this.container.innerHTML=`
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
        `)}escapeHtml(t){return t?t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"):""}}class f{constructor(t,e,s){this.container=t,this.onSaveMascot=e,this.onSimulateStatus=s,this.mascotMode="bear",this.customLottieUrl=""}update(t,e){this.mascotMode=t,this.customLottieUrl=e||"",this.render()}render(){var s,i,n;this.container.innerHTML=`
      <div class="settings-modal-card">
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
              <svg viewBox="0 0 24 24" width="28" height="28" fill="#38BDF8">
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
    `,(s=this.container.querySelector("#select-bear-btn"))==null||s.addEventListener("click",()=>{a.playTap(),this.mascotMode="bear",this.onSaveMascot("bear",this.customLottieUrl),this.render()}),(i=this.container.querySelector("#select-lottie-btn"))==null||i.addEventListener("click",()=>{a.playTap(),this.mascotMode="custom_lottie",this.onSaveMascot("custom_lottie",this.customLottieUrl),this.render()}),(n=this.container.querySelector("#apply-lottie-btn"))==null||n.addEventListener("click",()=>{var c;const o=(c=this.container.querySelector("#lottie-url-input"))==null?void 0:c.value.trim();a.playTap(),this.customLottieUrl=o,this.onSaveMascot("custom_lottie",o)}),this.container.querySelectorAll(".sim-btn").forEach(o=>{o.addEventListener("click",()=>{a.playTap();const c=o.getAttribute("data-sim");this.onSimulateStatus(c)})});const t=this.container.querySelector("#toggle-sound");t==null||t.addEventListener("change",o=>{a.soundEnabled=o.target.checked,a.soundEnabled&&a.playTap()});const e=this.container.querySelector("#toggle-haptics");e==null||e.addEventListener("change",o=>{a.hapticsEnabled=o.target.checked,a.hapticsEnabled&&a.vibrate(50)})}escapeHtml(t){return t?t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"):""}}class b{constructor(){this.ws=null,this.reconnectTimer=null,this.state=null,this.currentNav="monitor",this.initDom(),this.initControllers(),this.initNavigation(),this.initServiceWorker(),this.connectWebSocket()}initDom(){this.connectionDot=document.getElementById("connection-dot"),this.connectionLabel=document.getElementById("connection-label"),this.topPcBadge=document.getElementById("top-pc-badge"),this.topPcBadgeText=document.getElementById("top-pc-badge-text"),this.topSoundBtn=document.getElementById("top-sound-btn"),this.mascotStatusText=document.getElementById("mascot-status-text"),this.mascotThoughtText=document.getElementById("mascot-thought-text"),this.viewMonitor=document.getElementById("view-monitor"),this.viewPc=document.getElementById("view-pc"),this.viewSettings=document.getElementById("view-settings"),this.topSoundBtn.addEventListener("click",()=>{a.soundEnabled=!a.soundEnabled,a.playTap(),this.topSoundBtn.style.opacity=a.soundEnabled?"1":"0.4"}),this.topPcBadge.addEventListener("click",()=>{a.playTap(),this.switchTab("pc")})}initControllers(){this.mascot=new h(document.getElementById("mascot-mount"),t=>{t==="completed"&&a.playCelebrationChime()}),this.decisions=new u(document.getElementById("decision-mount"),t=>{this.sendDecisionResponse(t)}),this.pcChecklist=new m(document.getElementById("pc-checklist-mount"),t=>this.togglePcItem(t),(t,e)=>this.addPcItem(t,e)),this.emergency=new g(document.getElementById("emergency-mount"),()=>this.triggerEmergencyHalt(),()=>this.resumeAgent()),this.terminal=new y(document.getElementById("terminal-mount"),t=>this.sendQuickReply(t)),this.settings=new f(document.getElementById("settings-mount"),(t,e)=>this.saveMascotSettings(t,e),t=>this.simulateStatus(t))}initNavigation(){document.querySelectorAll(".nav-item-btn").forEach(e=>{e.addEventListener("click",()=>{a.playTap();const s=e.getAttribute("data-nav");this.switchTab(s)})})}switchTab(t){this.currentNav=t,document.querySelectorAll(".nav-item-btn").forEach(e=>{e.classList.toggle("active",e.getAttribute("data-nav")===t)}),this.viewMonitor.style.display=t==="monitor"?"block":"none",this.viewPc.style.display=t==="pc"?"block":"none",this.viewSettings.style.display=t==="settings"?"block":"none"}connectWebSocket(){this.reconnectTimer&&clearTimeout(this.reconnectTimer);const e=`${window.location.protocol==="https:"?"wss:":"ws:"}//${window.location.host}`;try{this.ws=new WebSocket(e),this.ws.onopen=()=>{this.setConnected(!0)},this.ws.onmessage=s=>{try{const i=JSON.parse(s.data);(i.type==="STATE_UPDATE"||i.type==="INIT")&&this.handleStateUpdate(i.data)}catch(i){console.error("Failed to parse WebSocket message:",i)}},this.ws.onclose=()=>{this.setConnected(!1),this.scheduleReconnect()},this.ws.onerror=()=>{this.setConnected(!1)}}catch{this.setConnected(!1),this.scheduleReconnect()}}scheduleReconnect(){this.reconnectTimer&&clearTimeout(this.reconnectTimer),this.reconnectTimer=setTimeout(()=>{this.connectWebSocket()},2500)}setConnected(t){t?(this.connectionDot.classList.remove("offline"),this.connectionLabel.textContent="Connected to PC"):(this.connectionDot.classList.add("offline"),this.connectionLabel.textContent="Connecting...")}handleStateUpdate(t){this.state=t,this.mascot.setMode(t.mascotMode,t.customLottieUrl),this.mascot.setState(t.agentStatus),this.mascotStatusText&&(this.mascotStatusText.textContent=t.statusMessage||"Operating..."),this.mascotThoughtText&&(this.mascotThoughtText.textContent=t.currentThought||"Reflecting..."),this.decisions.setDecision(t.pendingDecision),this.pcChecklist.setItems(t.pcChecklist||[]);const e=this.pcChecklist.getPendingCount();this.topPcBadgeText&&(this.topPcBadgeText.textContent=e>0?`PC Tasks (${e})`:"Desk Clear ☕"),this.topPcBadge&&this.topPcBadge.classList.toggle("has-tasks",e>0),this.emergency.setHalted(t.emergencyHalted||t.agentStatus==="paused"),this.terminal.update(t.currentThought,t.currentTool,t.recentEvents||[]),this.settings.update(t.mascotMode,t.customLottieUrl)}async sendDecisionResponse(t){try{await fetch("/api/decisions/respond",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(t)})}catch(e){console.error("Failed to submit decision:",e)}}async togglePcItem(t){try{await fetch("/api/pc-checklist/toggle",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:t})})}catch(e){console.error("Failed to toggle PC checklist item:",e)}}async addPcItem(t,e){try{await fetch("/api/pc-checklist/add",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({title:t,category:e})})}catch(s){console.error("Failed to add PC task:",s)}}async triggerEmergencyHalt(){try{await fetch("/api/emergency-halt",{method:"POST"})}catch(t){console.error("Failed to halt:",t)}}async resumeAgent(){try{await fetch("/api/resume",{method:"POST"})}catch(t){console.error("Failed to resume:",t)}}async sendQuickReply(t){try{await fetch("/api/quick-reply",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text:t})})}catch(e){console.error("Failed to send reply:",e)}}async saveMascotSettings(t,e){try{await fetch("/api/mascot/settings",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mascotMode:t,customLottieUrl:e})})}catch(s){console.error("Failed to save mascot:",s)}}async simulateStatus(t){try{await fetch("/api/sim-status",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({status:t})})}catch(e){console.error("Failed to simulate:",e)}}initServiceWorker(){"serviceWorker"in navigator&&window.addEventListener("load",()=>{navigator.serviceWorker.register("/sw.js").catch(t=>{console.warn("SW registration skipped:",t)})})}}window.addEventListener("DOMContentLoaded",()=>{window.app=new b});
