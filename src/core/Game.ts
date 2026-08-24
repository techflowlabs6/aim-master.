/**
 * Aim Master - Master Game Orchestrator
 */

import { GameState } from './GameState';
import { GameLoop } from './GameLoop';
import { ResponsiveManager } from './ResponsiveManager';
import { InputManager } from '../input/InputManager';
import { SoundManager } from '../audio/SoundManager';
import { SceneManager } from '../rendering/SceneManager';
import { EffectsManager } from '../rendering/EffectsManager';
import { AimTargetManager } from '../game/AimTargetManager';
import { AimMaster, AimGameMode } from '../game/AimMaster';
import { AimSummaryStats } from '../game/AimScoreManager';
import { UIManager } from '../ui/UIManager';
import { StorageManager } from '../storage/StorageManager';
import { AnalyticsManager } from '../analytics/AnalyticsManager';
import { PerformanceManager } from '../performance/PerformanceManager';
import { CONFIG } from '../config/Config';

export class Game {
  private static instance: Game | null = null;
  private container: HTMLElement;

  private targetsCanvas: HTMLCanvasElement;
  private effectsCanvas: HTMLCanvasElement;

  public state: GameState;
  public loop: GameLoop;
  public responsiveManager: ResponsiveManager;
  public inputManager: InputManager;
  public soundManager: SoundManager;
  public sceneManager: SceneManager;
  public effectsManager: EffectsManager;

  public aimTargetManager: AimTargetManager;
  public aimMaster: AimMaster;

  public uiManager: UIManager;
  public storageManager: StorageManager;
  public analyticsManager: AnalyticsManager;
  public performanceManager: PerformanceManager;

  private constructor(container: HTMLElement) {
    this.container = container;

    // 1. Storage & Analytics
    this.storageManager = StorageManager.getInstance();
    this.analyticsManager = AnalyticsManager.getInstance();

    // 2. Responsive & State
    this.responsiveManager = ResponsiveManager.getInstance();
    this.state = new GameState('MENU');

    // 3. 3D Background Scene
    this.sceneManager = new SceneManager(this.container);

    // 4. 2D Target & Effects Canvases
    this.targetsCanvas = this.createLayerCanvas('targets-canvas', '5');
    this.effectsCanvas = this.createLayerCanvas('effects-canvas', '6');
    this.container.appendChild(this.targetsCanvas);
    this.container.appendChild(this.effectsCanvas);

    // 5. Target & Effects Managers
    this.aimTargetManager = new AimTargetManager(this.targetsCanvas);
    this.effectsManager = new EffectsManager(this.effectsCanvas);

    // 6. Audio & Input
    this.soundManager = SoundManager.getInstance();
    const settings = this.storageManager.getSettings();
    this.soundManager.setMuted(!settings.soundEnabled);
    this.soundManager.setVolume(settings.soundVolume);

    this.inputManager = InputManager.getInstance();
    this.inputManager.setArenaElement(this.container);

    // 7. Performance Manager
    this.performanceManager = PerformanceManager.getInstance();
    this.performanceManager.setSceneManager(this.sceneManager);

    // 8. Aim Master Game Engine
    this.aimMaster = new AimMaster(
      this.aimTargetManager,
      this.effectsManager,
      this.sceneManager.cameraManager
    );

    // 9. UI Layer
    this.uiManager = new UIManager(this.container);

    // 10. Bind Events
    this.bindEvents();
    this.applyTheme(settings.theme);

    // 11. Start Loop
    this.loop = new GameLoop(
      (dt) => this.update(dt),
      () => this.render()
    );
    this.loop.start();
  }

  public static getInstance(container?: HTMLElement): Game {
    if (!Game.instance) {
      if (!container) {
        throw new Error('Container required for initial Game instantiation');
      }
      Game.instance = new Game(container);
    }
    return Game.instance;
  }

  private createLayerCanvas(id: string, zIndex: string): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.id = id;
    canvas.style.position = 'absolute';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.pointerEvents = 'none';
    canvas.style.zIndex = zIndex;

    const { viewportWidth, viewportHeight } = this.responsiveManager;
    canvas.width = viewportWidth;
    canvas.height = viewportHeight;

    return canvas;
  }

  private bindEvents(): void {
    // 1. Resizing
    this.responsiveManager.subscribe(() => {
      const { viewportWidth, viewportHeight } = this.responsiveManager;
      this.targetsCanvas.width = viewportWidth;
      this.targetsCanvas.height = viewportHeight;
      this.effectsCanvas.width = viewportWidth;
      this.effectsCanvas.height = viewportHeight;
      this.sceneManager.onResize();
    });

    // 2. Arena Input
    this.inputManager.onArenaTap((e) => {
      if (this.state.is('PLAYING')) {
        this.aimMaster.handleTap(e.x, e.y);
      }
    });

    // 3. Desktop Shortcuts
    this.inputManager.onKeyAction((action) => {
      if (action === 'PAUSE') {
        if (this.state.is('PLAYING')) {
          this.pauseGame();
        } else if (this.state.is('PAUSED')) {
          this.resumeGame();
        }
      } else if (action === 'START') {
        if (this.state.is('MENU')) {
          this.startGame('classic');
        } else if (this.state.is('PAUSED')) {
          this.resumeGame();
        } else if (this.state.is('GAME_OVER')) {
          this.startGame(this.aimMaster.mode);
        }
      } else if (action === 'RESTART') {
        if (this.state.is('PLAYING') || this.state.is('PAUSED') || this.state.is('GAME_OVER')) {
          this.startGame(this.aimMaster.mode);
        }
      } else if (action === 'MUTE') {
        this.toggleAudio();
      }
    });

    // 4. UI Callbacks
    this.uiManager.onStartGameClicked = (mode) => {
      this.startGame(mode);
    };

    this.uiManager.hud.onPauseClicked = () => {
      this.pauseGame();
    };

    this.uiManager.hud.onAudioClicked = () => {
      this.toggleAudio();
    };

    this.uiManager.modalManager.onResumeClicked = () => {
      this.resumeGame();
    };

    this.uiManager.modalManager.onRestartClicked = () => {
      this.startGame(this.aimMaster.mode);
    };

    this.uiManager.modalManager.onHomeClicked = () => {
      this.returnToMenu();
    };

    this.uiManager.modalManager.onPlayAgainClicked = () => {
      this.startGame(this.aimMaster.mode);
    };

    this.uiManager.modalManager.onSettingChanged = (newSettings) => {
      this.storageManager.updateSettings(newSettings);
      if (newSettings.theme) {
        this.applyTheme(newSettings.theme);
      }
      if (newSettings.soundEnabled !== undefined) {
        this.soundManager.setMuted(!newSettings.soundEnabled);
        this.uiManager.hud.setAudioMuted(!newSettings.soundEnabled);
      }
    };

    // 5. Game Engine Callbacks
    this.aimMaster.setOptions({
      onScoreUpdate: (score, combo, accuracy, tier, timeRemaining, lives) => {
        this.uiManager.hud.updateStats(score, combo, accuracy, tier, timeRemaining, lives);
      },
      onRatingPopup: (rating, points, color, combo) => {
        this.uiManager.hud.showRatingPopup(rating, points, color, combo);
      },
      onTierUp: (tier, name) => {
        this.uiManager.hud.showAnnouncement(`TIER ${tier}: ${name}`);
        this.analyticsManager.track('aim_tier_reached', { tier, name });
      },
      onCountdownTick: (count) => {
        this.uiManager.showCountdown(count);
      },
      onGameOver: (stats) => {
        this.handleGameOver(stats);
      },
    });

    // 6. Visibility Auto-Pause
    this.setupVisibilityAutoPause();
  }

  private setupVisibilityAutoPause(): void {
    const handleHide = () => {
      if (this.state.is('PLAYING')) {
        this.pauseGame();
      }
    };

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) handleHide();
    });

    window.addEventListener('blur', handleHide);
    window.addEventListener('pagehide', handleHide);
  }

  public startGame(mode: AimGameMode = 'classic'): void {
    this.state.transitionTo('PLAYING');
    this.analyticsManager.track('game_started', { mode });

    this.uiManager.hideMenu();
    this.uiManager.modalManager.closeAll();
    this.uiManager.hud.show();
    this.uiManager.hud.updateStats(0, 0, 100, 1, 45, mode === 'survival' ? 3 : 0);

    this.aimMaster.startCountdown(mode);
  }

  public pauseGame(): void {
    if (!this.state.is('PLAYING')) return;
    this.state.transitionTo('PAUSED');
    this.analyticsManager.track('pause_opened');

    this.inputManager.triggerPauseShield();
    this.aimMaster.pause();
    this.uiManager.hud.hide();
    this.uiManager.modalManager.showPause(
      this.aimMaster.scoreManager.score,
      this.aimMaster.difficultyManager.currentTier
    );
  }

  public resumeGame(): void {
    if (!this.state.is('PAUSED')) return;
    this.state.transitionTo('PLAYING');

    this.uiManager.modalManager.closeAll();
    this.uiManager.hud.show();
    this.aimMaster.resume();
  }

  public returnToMenu(): void {
    this.state.transitionTo('MENU');
    this.analyticsManager.track('returned_to_menu');

    this.aimMaster.stop();
    this.uiManager.showMenu();
  }

  private handleGameOver(stats: AimSummaryStats): void {
    this.state.transitionTo('GAME_OVER');

    const { isNewBest } = this.storageManager.updateStats((prev) => {
      const modeKey = this.aimMaster.mode;
      const prevModeBest = prev.modeBestScores[modeKey] || 0;
      const newModeBest = Math.max(prevModeBest, stats.score);

      return {
        totalGames: prev.totalGames + 1,
        bestScore: Math.max(prev.bestScore, stats.score),
        bestAccuracy: Math.max(prev.bestAccuracy, stats.accuracy),
        bestCombo: Math.max(prev.bestCombo, stats.maxCombo),
        totalHits: prev.totalHits + stats.targetsHit,
        highestTier: Math.max(prev.highestTier, stats.highestTier),
        modeBestScores: {
          ...prev.modeBestScores,
          [modeKey]: newModeBest,
        },
      };
    });

    const enrichedStats: AimSummaryStats = {
      ...stats,
      isNewBest,
    };

    this.analyticsManager.track('game_completed', {
      mode: this.aimMaster.mode,
      score: stats.score,
      accuracy: stats.accuracy,
      avgReactionMs: stats.avgReactionMs,
      maxCombo: stats.maxCombo,
      grade: stats.grade,
      isNewBest,
    });

    this.uiManager.hud.hide();
    this.uiManager.modalManager.showGameOver(enrichedStats);
  }

  public toggleAudio(): void {
    const isMuted = this.soundManager.toggleMute();
    this.storageManager.updateSettings({ soundEnabled: !isMuted });
    this.uiManager.hud.setAudioMuted(isMuted);
  }

  public applyTheme(themeId: string): void {
    const theme = CONFIG.THEMES.find((t) => t.id === themeId) || CONFIG.THEMES[0];
    document.documentElement.setAttribute('data-theme', theme.id);
    this.sceneManager.applyTheme(theme);
  }

  private update(dt: number): void {
    this.sceneManager.update(dt);

    if (this.state.is('PLAYING')) {
      this.aimMaster.update(dt);
    }
  }

  private render(): void {
    this.sceneManager.render();

    if (this.state.is('PLAYING')) {
      this.aimMaster.render();
    }

    this.performanceManager.recordFPS(this.loop.currentFps);
  }
}
