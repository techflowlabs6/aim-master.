/**
 * Aim Master - UI Manager & Screen Flow Coordinator
 */

import { HUD } from './HUD';
import { ModalManager } from './ModalManager';
import { StorageManager } from '../storage/StorageManager';
import { AimGameMode } from '../game/AimMaster';
import { SoundManager } from '../audio/SoundManager';

export class UIManager {
  private container: HTMLElement;
  public hud: HUD;
  public modalManager: ModalManager;
  private storageManager: StorageManager;
  private soundManager: SoundManager;

  private menuContainer!: HTMLElement;
  private countdownOverlay!: HTMLElement;

  public onStartGameClicked?: (mode: AimGameMode) => void;

  constructor(container: HTMLElement) {
    this.container = container;
    this.storageManager = StorageManager.getInstance();
    this.soundManager = SoundManager.getInstance();

    this.hud = new HUD(this.container);
    this.modalManager = new ModalManager(this.container);

    this.createMenu();
    this.createCountdownOverlay();
  }

  private createMenu(): void {
    this.menuContainer = document.createElement('div');
    this.menuContainer.className = 'menu-root';

    const stats = this.storageManager.getStats();

    this.menuContainer.innerHTML = `
      <div class="menu-hero-card">
        <div class="brand-badge badge-gold">🎯 KINETIC AIM TRAINER</div>
        <h1 class="brand-title text-gold-glow">AIM MASTER</h1>
        <p class="brand-subtitle">Concentric Bullseye Strikes • 10x Combos • 8 Difficulty Tiers</p>

        <!-- Best Stats Banner -->
        <div class="menu-best-stats">
          <div class="best-stat-pill">
            <span class="best-stat-label">HIGH SCORE</span>
            <span class="best-stat-val highlight-gold" id="menu-high-score">${stats.bestScore.toLocaleString()}</span>
          </div>
          <div class="best-stat-pill">
            <span class="best-stat-label">PEAK ACCURACY</span>
            <span class="best-stat-val highlight-cyan" id="menu-best-acc">${stats.bestAccuracy}%</span>
          </div>
          <div class="best-stat-pill">
            <span class="best-stat-label">MAX STREAK</span>
            <span class="best-stat-val highlight-gold" id="menu-best-combo">${stats.bestCombo}x</span>
          </div>
        </div>

        <!-- Mode Select Grid -->
        <div class="modes-selection-grid">
          <button class="mode-select-card active" data-mode="classic">
            <span class="mode-icon">⚡</span>
            <span class="mode-name">CLASSIC RUSH</span>
            <span class="mode-desc">45s score attack with escalating 8-tier progression</span>
          </button>
          <button class="mode-select-card" data-mode="precision">
            <span class="mode-icon">🎯</span>
            <span class="mode-name">PRECISION</span>
            <span class="mode-desc">35s precision drill: Misses incur -50pt penalties</span>
          </button>
          <button class="mode-select-card" data-mode="speed">
            <span class="mode-icon">🚀</span>
            <span class="mode-name">SPEED BLITZ</span>
            <span class="mode-desc">30s high-velocity flurry with fast target decay</span>
          </button>
          <button class="mode-select-card" data-mode="survival">
            <span class="mode-icon">🛡️</span>
            <span class="mode-name">SURVIVAL</span>
            <span class="mode-desc">3 Lives: Misses and hazard decoys cost hearts</span>
          </button>
        </div>

        <!-- Start Game CTA -->
        <button class="btn btn-gold-hero" id="menu-start-btn">START AIM DRILL</button>

        <!-- Secondary Menu Controls -->
        <div class="menu-aux-actions">
          <button class="btn-action" id="menu-howtoplay-btn">RULES</button>
          <button class="btn-action" id="menu-stats-btn">STATS</button>
          <button class="btn-action" id="menu-settings-btn">SETTINGS</button>
        </div>
      </div>
    `;

    this.container.appendChild(this.menuContainer);

    // Bind Mode Selection
    const modeCards = this.menuContainer.querySelectorAll('.mode-select-card');
    modeCards.forEach((card) => {
      card.addEventListener('click', (e) => {
        e.stopPropagation();
        modeCards.forEach((c) => c.classList.remove('active'));
        card.classList.add('active');
        this.soundManager.playHit();
      });
    });

    // Start Button
    this.menuContainer.querySelector('#menu-start-btn')!.addEventListener('click', (e) => {
      e.stopPropagation();
      const activeCard = this.menuContainer.querySelector('.mode-select-card.active') as HTMLElement;
      const mode = (activeCard?.dataset.mode || 'classic') as AimGameMode;
      if (this.onStartGameClicked) {
        this.onStartGameClicked(mode);
      }
    });

    // Auxiliary Buttons
    this.menuContainer.querySelector('#menu-howtoplay-btn')!.addEventListener('click', (e) => {
      e.stopPropagation();
      this.modalManager.showHowToPlay();
    });

    this.menuContainer.querySelector('#menu-stats-btn')!.addEventListener('click', (e) => {
      e.stopPropagation();
      this.modalManager.showStats(this.storageManager.getStats());
    });

    this.menuContainer.querySelector('#menu-settings-btn')!.addEventListener('click', (e) => {
      e.stopPropagation();
      this.modalManager.showSettings(this.storageManager.getSettings());
    });
  }

  private createCountdownOverlay(): void {
    this.countdownOverlay = document.createElement('div');
    this.countdownOverlay.className = 'countdown-root';
    this.countdownOverlay.style.display = 'none';
    this.countdownOverlay.innerHTML = `<div class="countdown-num" id="countdown-num">3</div>`;
    this.container.appendChild(this.countdownOverlay);
  }

  public showMenu(): void {
    const stats = this.storageManager.getStats();
    (this.menuContainer.querySelector('#menu-high-score') as HTMLElement).textContent = stats.bestScore.toLocaleString();
    (this.menuContainer.querySelector('#menu-best-acc') as HTMLElement).textContent = `${stats.bestAccuracy}%`;
    (this.menuContainer.querySelector('#menu-best-combo') as HTMLElement).textContent = `${stats.bestCombo}x`;

    this.menuContainer.style.display = 'flex';
    this.hud.hide();
  }

  public hideMenu(): void {
    this.menuContainer.style.display = 'none';
  }

  public showCountdown(count: number): void {
    if (count > 0) {
      this.countdownOverlay.style.display = 'flex';
      const numEl = this.countdownOverlay.querySelector('#countdown-num') as HTMLElement;
      numEl.textContent = `${count}`;
      numEl.className = 'countdown-num pulse-in';
    } else if (count === 0) {
      this.countdownOverlay.style.display = 'flex';
      const numEl = this.countdownOverlay.querySelector('#countdown-num') as HTMLElement;
      numEl.textContent = 'GO!';
      numEl.className = 'countdown-num go-pulse';
    } else {
      this.countdownOverlay.style.display = 'none';
    }
  }
}
