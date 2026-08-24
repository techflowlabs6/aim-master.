/**
 * Aim Master - Modal & Overlay Manager
 */

import { AimSummaryStats } from '../game/AimScoreManager';
import { AimStats, UserSettings } from '../storage/StorageManager';
import { CONFIG } from '../config/Config';
import confetti from 'canvas-confetti';

export class ModalManager {
  private container: HTMLElement;
  private activeModal: HTMLElement | null = null;

  public onResumeClicked?: () => void;
  public onRestartClicked?: () => void;
  public onHomeClicked?: () => void;
  public onPlayAgainClicked?: () => void;
  public onSettingChanged?: (settings: Partial<UserSettings>) => void;

  constructor(container: HTMLElement) {
    this.container = container;
  }

  public closeAll(): void {
    if (this.activeModal && this.activeModal.parentElement) {
      this.activeModal.remove();
      this.activeModal = null;
    }
  }

  public showPause(score: number, tier: number): void {
    this.closeAll();

    const modal = document.createElement('div');
    modal.className = 'modal-backdrop';
    modal.innerHTML = `
      <div class="modal-box">
        <h2 class="modal-title">GAME PAUSED</h2>
        <p class="modal-subtitle">Take a breather, calibrate your focus</p>

        <div class="modal-stats-summary">
          <div class="summary-pill">
            <span class="pill-label">CURRENT SCORE</span>
            <span class="pill-val">${score.toLocaleString()}</span>
          </div>
          <div class="summary-pill">
            <span class="pill-label">CURRENT TIER</span>
            <span class="pill-val">${tier}</span>
          </div>
        </div>

        <div class="modal-actions-col">
          <button class="btn btn-primary" id="modal-resume-btn">RESUME GAME</button>
          <button class="btn btn-secondary" id="modal-restart-btn">RESTART ROUND</button>
          <button class="btn btn-ghost" id="modal-home-btn">MAIN MENU</button>
        </div>
      </div>
    `;

    this.container.appendChild(modal);
    this.activeModal = modal;

    modal.querySelector('#modal-resume-btn')!.addEventListener('click', () => {
      this.closeAll();
      if (this.onResumeClicked) this.onResumeClicked();
    });

    modal.querySelector('#modal-restart-btn')!.addEventListener('click', () => {
      this.closeAll();
      if (this.onRestartClicked) this.onRestartClicked();
    });

    modal.querySelector('#modal-home-btn')!.addEventListener('click', () => {
      this.closeAll();
      if (this.onHomeClicked) this.onHomeClicked();
    });
  }

  public showGameOver(stats: AimSummaryStats): void {
    this.closeAll();

    const isTopGrade = stats.grade === 'S+' || stats.grade === 'S';
    if (isTopGrade) {
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#facc15', '#00f0ff', '#ffffff', '#a855f7'],
        });
      } catch {
        // Confetti optional
      }
    }

    const modal = document.createElement('div');
    modal.className = 'modal-backdrop';
    modal.innerHTML = `
      <div class="modal-box modal-gameover">
        <div class="gameover-header">
          <span class="badge ${stats.isNewBest ? 'badge-gold' : 'badge-cyan'}">
            ${stats.isNewBest ? '⭐ NEW BEST RECORD!' : 'ROUND FINISHED'}
          </span>
          <h2 class="hero-score-val text-gold-glow">${stats.score.toLocaleString()}</h2>
          <span class="score-sublabel">FINAL TARGET SCORE</span>
        </div>

        <!-- Competitive Grade Badge -->
        <div class="grade-banner grade-${stats.grade.replace('+', '-plus')}">
          <span class="grade-label">PERFORMANCE GRADE</span>
          <span class="grade-letter">${stats.grade}</span>
        </div>

        <div class="gameover-metrics-grid">
          <div class="metric-card">
            <span class="metric-label">ACCURACY</span>
            <span class="metric-val highlight-gold">${stats.accuracy}%</span>
          </div>
          <div class="metric-card">
            <span class="metric-label">MAX STREAK</span>
            <span class="metric-val highlight-cyan">${stats.maxCombo}x</span>
          </div>
          <div class="metric-card">
            <span class="metric-label">BULLSEYES</span>
            <span class="metric-val highlight-gold">${stats.bullseyes}</span>
          </div>
          <div class="metric-card">
            <span class="metric-label">AVG REACTION</span>
            <span class="metric-val highlight-white">${stats.avgReactionMs > 0 ? `${stats.avgReactionMs}ms` : '--'}</span>
          </div>
        </div>

        <div class="modal-actions-col">
          <button class="btn btn-gold-hero" id="modal-playagain-btn">PLAY AGAIN</button>
          <button class="btn btn-ghost" id="modal-gameover-home-btn">MAIN MENU</button>
        </div>
      </div>
    `;

    this.container.appendChild(modal);
    this.activeModal = modal;

    modal.querySelector('#modal-playagain-btn')!.addEventListener('click', () => {
      this.closeAll();
      if (this.onPlayAgainClicked) this.onPlayAgainClicked();
    });

    modal.querySelector('#modal-gameover-home-btn')!.addEventListener('click', () => {
      this.closeAll();
      if (this.onHomeClicked) this.onHomeClicked();
    });
  }

  public showStats(stats: AimStats): void {
    this.closeAll();

    const modal = document.createElement('div');
    modal.className = 'modal-backdrop';
    modal.innerHTML = `
      <div class="modal-box modal-wide">
        <h2 class="modal-title">CAREER STATISTICS</h2>
        <p class="modal-subtitle">Lifetime Precision Performance</p>

        <div class="gameover-metrics-grid" style="margin-bottom: 20px;">
          <div class="metric-card">
            <span class="metric-label">TOTAL GAMES</span>
            <span class="metric-val">${stats.totalGames}</span>
          </div>
          <div class="metric-card">
            <span class="metric-label">ALL-TIME BEST</span>
            <span class="metric-val highlight-gold">${stats.bestScore.toLocaleString()}</span>
          </div>
          <div class="metric-card">
            <span class="metric-label">PEAK ACCURACY</span>
            <span class="metric-val highlight-cyan">${stats.bestAccuracy}%</span>
          </div>
          <div class="metric-card">
            <span class="metric-label">MAX STREAK</span>
            <span class="metric-val highlight-gold">${stats.bestCombo}x</span>
          </div>
        </div>

        <div class="modal-actions-col">
          <button class="btn btn-primary" id="modal-stats-close-btn">CLOSE</button>
        </div>
      </div>
    `;

    this.container.appendChild(modal);
    this.activeModal = modal;

    modal.querySelector('#modal-stats-close-btn')!.addEventListener('click', () => {
      this.closeAll();
    });
  }

  public showSettings(settings: UserSettings): void {
    this.closeAll();

    const modal = document.createElement('div');
    modal.className = 'modal-backdrop';
    modal.innerHTML = `
      <div class="modal-box">
        <h2 class="modal-title">SETTINGS</h2>
        <p class="modal-subtitle">Configure Audio & Visual Preferences</p>

        <div class="settings-list">
          <div class="setting-row">
            <div class="setting-text">
              <span class="setting-name">Synthesizer Audio</span>
              <span class="setting-desc">Procedural sound effects & feedback</span>
            </div>
            <label class="toggle-switch">
              <input type="checkbox" id="setting-sound-toggle" ${settings.soundEnabled ? 'checked' : ''} />
              <span class="toggle-slider"></span>
            </label>
          </div>

          <div class="setting-row">
            <div class="setting-text">
              <span class="setting-name">Visual Theme</span>
              <span class="setting-desc">Arena color palette</span>
            </div>
            <select class="custom-select" id="setting-theme-select">
              ${CONFIG.THEMES.map(
                (t) => `<option value="${t.id}" ${t.id === settings.theme ? 'selected' : ''}>${t.name}</option>`
              ).join('')}
            </select>
          </div>
        </div>

        <div class="modal-actions-col">
          <button class="btn btn-primary" id="modal-settings-save-btn">SAVE & CLOSE</button>
        </div>
      </div>
    `;

    this.container.appendChild(modal);
    this.activeModal = modal;

    const soundToggle = modal.querySelector('#setting-sound-toggle') as HTMLInputElement;
    const themeSelect = modal.querySelector('#setting-theme-select') as HTMLSelectElement;

    modal.querySelector('#modal-settings-save-btn')!.addEventListener('click', () => {
      if (this.onSettingChanged) {
        this.onSettingChanged({
          soundEnabled: soundToggle.checked,
          theme: themeSelect.value,
        });
      }
      this.closeAll();
    });
  }

  public showHowToPlay(): void {
    this.closeAll();

    const modal = document.createElement('div');
    modal.className = 'modal-backdrop';
    modal.innerHTML = `
      <div class="modal-box modal-wide">
        <h2 class="modal-title">HOW TO PLAY AIM MASTER</h2>
        <p class="modal-subtitle">Kinetic Concentric Precision Rules</p>

        <div class="howtoplay-list">
          <div class="howtoplay-item">
            <span class="howtoplay-icon">🎯</span>
            <div class="howtoplay-text">
              <strong>Strike Dead Center for Bullseye</strong>
              <p>Hit the center pin for +100 Bullseye bonus and +50 Inner Ring bonuses.</p>
            </div>
          </div>
          <div class="howtoplay-item">
            <span class="howtoplay-icon">⚡</span>
            <div class="howtoplay-text">
              <strong>Build & Sustain 10x Combos</strong>
              <p>Consecutive hits boost your score multiplier up to 10x. Missing resets the combo.</p>
            </div>
          </div>
          <div class="howtoplay-item">
            <span class="howtoplay-icon">🚫</span>
            <div class="howtoplay-text">
              <strong>Evade Hazard Decoys (✕)</strong>
              <p>Do NOT tap red decoy nodes. They inflict -150 point penalties and break combo streaks.</p>
            </div>
          </div>
          <div class="howtoplay-item">
            <span class="howtoplay-icon">🏆</span>
            <div class="howtoplay-text">
              <strong>Conquer 8 Difficulty Tiers</strong>
              <p>Targets shrink from 96px down to 44px, speed up, and bounce across arena boundaries.</p>
            </div>
          </div>
        </div>

        <div class="modal-actions-col">
          <button class="btn btn-gold-accent" id="modal-rules-close-btn">GOT IT, LET'S AIM!</button>
        </div>
      </div>
    `;

    this.container.appendChild(modal);
    this.activeModal = modal;

    modal.querySelector('#modal-rules-close-btn')!.addEventListener('click', () => {
      this.closeAll();
    });
  }
}
