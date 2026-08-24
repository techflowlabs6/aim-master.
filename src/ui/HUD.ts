/**
 * Aim Master - 2-Row Cyber Chrono HUD
 */

export interface HUDCallbacks {
  onPauseClicked?: () => void;
  onAudioClicked?: () => void;
}

export class HUD {
  private container: HTMLElement;
  private rootElement!: HTMLElement;

  // DOM Elements
  private scoreEl!: HTMLElement;
  private accuracyEl!: HTMLElement;
  private comboEl!: HTMLElement;
  private tierEl!: HTMLElement;
  private timeEl!: HTMLElement;
  private audioBtn!: HTMLElement;

  // Streak announcement overlay
  private streakOverlayEl!: HTMLElement;

  public onPauseClicked?: () => void;
  public onAudioClicked?: () => void;

  constructor(container: HTMLElement) {
    this.container = container;
    this.createDOM();
  }

  private createDOM(): void {
    this.rootElement = document.createElement('div');
    this.rootElement.className = 'hud-root';
    this.rootElement.style.display = 'none';

    this.rootElement.innerHTML = `
      <div class="hud-top-bar">
        <!-- Left Stats (Score & Accuracy) -->
        <div class="hud-left-stat">
          <div class="hud-stat-pill">
            <span class="hud-meta-label">SCORE</span>
            <span class="hud-score-val" id="hud-score-val">0</span>
          </div>
          <div class="hud-stat-pill hud-acc-pill">
            <span class="hud-meta-label">ACC</span>
            <span class="hud-acc-val" id="hud-acc-val">100%</span>
          </div>
        </div>

        <!-- Center Combo Streak -->
        <div class="hud-center-combo">
          <div class="hud-combo-badge" id="hud-combo-badge">
            <span class="hud-combo-multiplier" id="hud-combo-mult">1x</span>
            <span class="hud-combo-text" id="hud-combo-val">0 STREAK</span>
          </div>
        </div>

        <!-- Right Indicators (Tier, Clock/Lives, Controls) -->
        <div class="hud-right-stat">
          <div class="hud-stat-pill hud-tier-pill">
            <span class="hud-meta-label">TIER</span>
            <span class="hud-meta-val" id="hud-tier-val">1</span>
          </div>

          <div class="hud-stat-pill hud-time-pill">
            <span class="hud-meta-label" id="hud-time-label">TIME</span>
            <span class="hud-meta-val" id="hud-time-val">45s</span>
          </div>

          <div class="hud-controls-group">
            <button class="icon-btn" id="hud-audio-btn" title="Toggle Sound" aria-label="Toggle Sound">🔊</button>
            <button class="icon-btn" id="hud-pause-btn" title="Pause Game" aria-label="Pause Game">⏸</button>
          </div>
        </div>
      </div>

      <!-- Center Floating Popups Layer (zero layout shift) -->
      <div class="hud-streak-overlay" id="hud-streak-overlay"></div>
    `;

    this.container.appendChild(this.rootElement);

    // Bind DOM refs
    this.scoreEl = this.rootElement.querySelector('#hud-score-val')!;
    this.accuracyEl = this.rootElement.querySelector('#hud-acc-val')!;
    this.comboEl = this.rootElement.querySelector('#hud-combo-val')!;
    this.tierEl = this.rootElement.querySelector('#hud-tier-val')!;
    this.timeEl = this.rootElement.querySelector('#hud-time-val')!;
    this.audioBtn = this.rootElement.querySelector('#hud-audio-btn')!;
    this.streakOverlayEl = this.rootElement.querySelector('#hud-streak-overlay')!;

    // Bind Buttons
    this.rootElement.querySelector('#hud-pause-btn')!.addEventListener('click', (e) => {
      e.stopPropagation();
      if (this.onPauseClicked) this.onPauseClicked();
    });

    this.audioBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (this.onAudioClicked) this.onAudioClicked();
    });
  }

  public show(): void {
    this.rootElement.style.display = 'block';
  }

  public hide(): void {
    this.rootElement.style.display = 'none';
  }

  public updateStats(
    score: number,
    combo: number,
    accuracy: number,
    tier: number,
    timeRemaining: number,
    lives: number
  ): void {
    this.scoreEl.textContent = score.toLocaleString();
    this.accuracyEl.textContent = `${accuracy}%`;

    const comboBadge = this.rootElement.querySelector('#hud-combo-badge') as HTMLElement;
    const comboMult = this.rootElement.querySelector('#hud-combo-mult') as HTMLElement;
    const mult = Math.min(10, 1 + Math.floor(combo / 3));

    if (combo >= 2) {
      comboBadge.classList.add('active');
      comboMult.textContent = `${mult}x`;
      this.comboEl.textContent = `${combo} STREAK`;
    } else {
      comboBadge.classList.remove('active');
      comboMult.textContent = `1x`;
      this.comboEl.textContent = `${combo} STREAK`;
    }

    this.tierEl.textContent = `${tier}`;

    if (lives > 0 && timeRemaining > 1000) {
      // Survival Mode
      this.timeEl.innerHTML = '❤️'.repeat(lives);
      (this.rootElement.querySelector('#hud-time-label') as HTMLElement).textContent = 'LIVES';
    } else {
      this.timeEl.textContent = `${timeRemaining}s`;
      (this.rootElement.querySelector('#hud-time-label') as HTMLElement).textContent = 'TIME';
    }
  }

  public setAudioMuted(muted: boolean): void {
    this.audioBtn.textContent = muted ? '🔇' : '🔊';
  }

  public showRatingPopup(rating: string, points: number, color: string, combo: number): void {
    const popup = document.createElement('div');
    popup.className = 'floating-rating-pill';
    popup.style.borderColor = color;
    popup.style.boxShadow = `0 0 20px ${color}`;

    const pointsText = points > 0 ? `+${points}` : `${points}`;
    popup.innerHTML = `
      <span class="rating-badge" style="color: ${color}">${rating}</span>
      <span class="points-badge">${pointsText}</span>
      ${combo > 2 ? `<span class="combo-subtag">${combo}x</span>` : ''}
    `;

    this.streakOverlayEl.appendChild(popup);

    setTimeout(() => {
      if (popup.parentElement) {
        popup.remove();
      }
    }, 850);
  }

  public showAnnouncement(text: string): void {
    const ann = document.createElement('div');
    ann.className = 'hud-announcement-banner';
    ann.textContent = text;
    this.streakOverlayEl.appendChild(ann);

    setTimeout(() => {
      if (ann.parentElement) {
        ann.remove();
      }
    }, 1400);
  }
}
