// src/mascot.js - Multi-state animated mascot with SVG and Lottie engine

export class MascotController {
  constructor(containerEl, onStateChange = () => {}) {
    this.container = containerEl;
    this.currentState = 'working'; // 'working' | 'waiting_decision' | 'idle' | 'completed' | 'paused'
    this.mascotMode = 'bear'; // 'bear' | 'custom_lottie'
    this.customLottieUrl = '';
    this.lottieAnimation = null;
    this.onStateChange = onStateChange;

    this.render();
  }

  setMode(mode, customUrl = '') {
    this.mascotMode = mode;
    this.customLottieUrl = customUrl;
    this.render();
  }

  setState(newState) {
    if (this.currentState === newState) return;
    this.currentState = newState;
    this.updateVisualState();
    this.onStateChange(newState);
  }

  updateVisualState() {
    if (this.mascotMode === 'custom_lottie' && this.customLottieUrl) {
      this.loadLottie(this.customLottieUrl);
      return;
    }

    const bearSvg = this.container.querySelector('.bear-mascot-svg');
    if (!bearSvg) {
      this.render();
      return;
    }

    // Toggle active state classes on the SVG
    bearSvg.classList.remove('state-working', 'state-waiting', 'state-idle', 'state-celebrating', 'state-paused');
    
    switch (this.currentState) {
      case 'working':
        bearSvg.classList.add('state-working');
        break;
      case 'waiting_decision':
        bearSvg.classList.add('state-waiting');
        break;
      case 'completed':
        bearSvg.classList.add('state-celebrating');
        break;
      case 'paused':
        bearSvg.classList.add('state-paused');
        break;
      case 'idle':
      default:
        bearSvg.classList.add('state-idle');
        break;
    }
  }

  loadLottie(url) {
    if (!window.lottie) {
      console.warn('Lottie player script not loaded, falling back to SVG bear');
      this.mascotMode = 'bear';
      this.render();
      return;
    }

    this.container.innerHTML = `<div class="lottie-wrapper" id="lottie-container"></div>`;
    const lottieEl = document.getElementById('lottie-container');

    try {
      if (this.lottieAnimation) {
        this.lottieAnimation.destroy();
      }
      this.lottieAnimation = window.lottie.loadAnimation({
        container: lottieEl,
        renderer: 'svg',
        loop: true,
        autoplay: true,
        path: url
      });
    } catch (err) {
      console.error('Failed to load custom Lottie animation:', err);
      this.container.innerHTML += `<div class="lottie-error">Failed to load custom animation. Using Barnaby bear instead.</div>`;
      setTimeout(() => {
        this.mascotMode = 'bear';
        this.render();
      }, 2500);
    }
  }

  render() {
    if (this.mascotMode === 'custom_lottie' && this.customLottieUrl) {
      this.loadLottie(this.customLottieUrl);
      return;
    }

    // High-craft, multi-state SVG Barnaby Bear
    this.container.innerHTML = `
      <div class="mascot-stage-wrapper">
        <svg class="bear-mascot-svg state-${this.currentState === 'waiting_decision' ? 'waiting' : this.currentState}" viewBox="0 0 320 280" width="100%" height="100%">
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
    `;

    this.updateVisualState();
  }
}

