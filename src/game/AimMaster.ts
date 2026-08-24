/**
 * Aim Master - Master Game Engine Controller
 */

import { AimTargetManager, AimActiveTarget } from './AimTargetManager';
import { AimDifficultyManager } from './AimDifficultyManager';
import { AimScoreManager, AimSummaryStats } from './AimScoreManager';
import { EffectsManager } from '../rendering/EffectsManager';
import { CameraManager } from '../rendering/CameraManager';
import { SoundManager } from '../audio/SoundManager';
import { CONFIG } from '../config/Config';

export type AimGameMode = 'classic' | 'precision' | 'speed' | 'survival';

export interface AimGameOptions {
  onScoreUpdate?: (
    score: number,
    combo: number,
    accuracy: number,
    tier: number,
    timeRemaining: number,
    lives: number
  ) => void;
  onRatingPopup?: (rating: string, points: number, color: string, combo: number) => void;
  onTierUp?: (tier: number, name: string) => void;
  onCountdownTick?: (count: number) => void;
  onGameOver?: (stats: AimSummaryStats) => void;
}

export class AimMaster {
  public targetManager: AimTargetManager;
  public difficultyManager: AimDifficultyManager;
  public scoreManager: AimScoreManager;
  private effectsManager: EffectsManager;
  private cameraManager: CameraManager;
  private soundManager: SoundManager;

  public mode: AimGameMode = 'classic';
  public isRunning: boolean = false;
  public isPaused: boolean = false;

  private roundDurationSec: number = 45;
  public timeRemainingSec: number = 45;
  public lives: number = 3;

  private countdownTimer: number | null = null;
  private countdownValue: number = 3;
  private lastTime: number = 0;

  private options: AimGameOptions = {};

  constructor(
    targetManager: AimTargetManager,
    effectsManager: EffectsManager,
    cameraManager: CameraManager
  ) {
    this.targetManager = targetManager;
    this.effectsManager = effectsManager;
    this.cameraManager = cameraManager;
    this.soundManager = SoundManager.getInstance();

    this.difficultyManager = new AimDifficultyManager();
    this.scoreManager = new AimScoreManager();

    this.targetManager.onTargetExpired = (target) => this.handleTargetExpired(target);
  }

  public setOptions(options: AimGameOptions): void {
    this.options = { ...this.options, ...options };
  }

  public startCountdown(mode: AimGameMode = 'classic'): void {
    this.mode = mode;
    this.reset();

    if (mode === 'classic') this.roundDurationSec = CONFIG.ROUNDS.CLASSIC_DURATION_SEC;
    else if (mode === 'precision') this.roundDurationSec = CONFIG.ROUNDS.PRECISION_DURATION_SEC;
    else if (mode === 'speed') this.roundDurationSec = CONFIG.ROUNDS.SPEED_DURATION_SEC;
    else if (mode === 'survival') {
      this.roundDurationSec = 9999;
      this.lives = CONFIG.ROUNDS.SURVIVAL_START_LIVES;
    }

    this.timeRemainingSec = this.roundDurationSec;
    this.countdownValue = CONFIG.ROUNDS.COUNTDOWN_SECONDS;

    if (this.options.onCountdownTick) {
      this.options.onCountdownTick(this.countdownValue);
    }
    this.soundManager.playCountdownTick(false);

    this.countdownTimer = window.setInterval(() => {
      this.countdownValue--;
      if (this.countdownValue > 0) {
        if (this.options.onCountdownTick) {
          this.options.onCountdownTick(this.countdownValue);
        }
        this.soundManager.playCountdownTick(false);
      } else if (this.countdownValue === 0) {
        if (this.options.onCountdownTick) {
          this.options.onCountdownTick(0);
        }
        this.soundManager.playCountdownTick(true);
      } else {
        if (this.countdownTimer !== null) {
          clearInterval(this.countdownTimer);
          this.countdownTimer = null;
        }
        this.beginPlay();
      }
    }, 1000);
  }

  private beginPlay(): void {
    this.isRunning = true;
    this.isPaused = false;
    this.lastTime = performance.now();

    this.ensureTargetQuota();
    this.notifyScoreUpdate();
  }

  public reset(): void {
    this.isRunning = false;
    this.isPaused = false;
    if (this.countdownTimer !== null) {
      clearInterval(this.countdownTimer);
      this.countdownTimer = null;
    }

    this.targetManager.clear();
    this.difficultyManager.reset();
    this.scoreManager.reset();
    this.effectsManager.clear();
  }

  public pause(): void {
    if (!this.isRunning || this.isPaused) return;
    this.isPaused = true;
  }

  public resume(): void {
    if (!this.isRunning || !this.isPaused) return;
    this.isPaused = false;
    this.lastTime = performance.now();
  }

  public stop(): void {
    this.reset();
  }

  private ensureTargetQuota(): void {
    if (!this.isRunning || this.isPaused) return;
    const config = this.difficultyManager.getCurrentConfig();
    const needed = config.maxConcurrent - this.targetManager.activeTargets.length;
    if (needed > 0) {
      this.targetManager.spawn(config, needed);
      this.soundManager.playTargetSpawn();
    }
  }

  public handleTap(x: number, y: number): void {
    if (!this.isRunning || this.isPaused) return;

    const result = this.targetManager.checkHit(x, y);
    const now = performance.now();

    if (result.hit && result.target) {
      const target = result.target;
      const reactionMs = Math.round(now - target.spawnTime);

      if (target.type === 'decoy') {
        const penalty = this.scoreManager.registerDecoyHit();
        this.soundManager.playHazardHit();
        this.cameraManager.triggerPunch(0.4);
        this.effectsManager.spawnBurst(target.x, target.y, '#ef4444', 24);
        this.effectsManager.spawnFloatingText(target.x, target.y, `${penalty}`, '#ef4444', 'HAZARD');

        if (this.options.onRatingPopup) {
          this.options.onRatingPopup('HAZARD!', penalty, '#ef4444', 0);
        }

        if (this.mode === 'survival') {
          this.lives--;
          if (this.lives <= 0) {
            this.endGame();
            return;
          }
        }
      } else {
        const isGold = target.type === 'gold';
        const evalResult = this.scoreManager.evaluateHit(
          result.distanceRatio,
          reactionMs,
          target.durationMs,
          isGold
        );

        if (evalResult.isBullseye) {
          this.soundManager.playBullseyeHit();
        } else if (evalResult.isFast) {
          this.soundManager.playPerfect();
        } else {
          this.soundManager.playHit();
        }

        if (evalResult.comboMultiplier > 1) {
          this.soundManager.playCombo(this.scoreManager.combo);
        }

        const particleCount = evalResult.isBullseye ? 28 : isGold ? 32 : 18;
        this.effectsManager.spawnBurst(target.x, target.y, target.color, particleCount);
        this.effectsManager.spawnFloatingText(
          target.x,
          target.y,
          `+${evalResult.totalAwarded}`,
          evalResult.ratingColor,
          evalResult.ratingText
        );

        if (evalResult.isBullseye || evalResult.comboMultiplier >= 4) {
          this.cameraManager.triggerPunch(0.18);
        }

        if (this.options.onRatingPopup) {
          this.options.onRatingPopup(
            evalResult.ratingText,
            evalResult.totalAwarded,
            evalResult.ratingColor,
            this.scoreManager.combo
          );
        }

        const tierProgress = this.difficultyManager.registerHit();
        if (tierProgress.tierUp) {
          this.soundManager.playLevelUp();
          if (this.options.onTierUp) {
            this.options.onTierUp(tierProgress.newTier, tierProgress.tierName);
          }
        }
      }

      this.ensureTargetQuota();
      this.notifyScoreUpdate();
    } else {
      const isPrecision = this.mode === 'precision';
      const penalty = isPrecision ? CONFIG.SCORING.PRECISION_MISS_PENALTY : 0;
      this.scoreManager.registerMiss(penalty);
      this.soundManager.playMiss();

      this.effectsManager.spawnFloatingText(x, y, isPrecision ? `${penalty}` : 'MISS', '#ef4444');

      if (this.mode === 'survival') {
        this.lives--;
        if (this.lives <= 0) {
          this.endGame();
          return;
        }
      }

      this.notifyScoreUpdate();
    }
  }

  private handleTargetExpired(target: AimActiveTarget): void {
    if (!this.isRunning || this.isPaused) return;

    if (target.type !== 'decoy') {
      this.scoreManager.registerMiss();
      this.effectsManager.spawnFloatingText(target.x, target.y, 'EXPIRED', '#ef4444');

      if (this.mode === 'survival') {
        this.lives--;
        if (this.lives <= 0) {
          this.endGame();
          return;
        }
      }
    }

    this.ensureTargetQuota();
    this.notifyScoreUpdate();
  }

  public update(dt: number): void {
    if (!this.isRunning || this.isPaused) return;

    const now = performance.now();

    if (this.mode !== 'survival') {
      this.timeRemainingSec -= dt / 1000;
      if (this.timeRemainingSec <= 0) {
        this.timeRemainingSec = 0;
        this.endGame();
        return;
      }
    }

    this.targetManager.update(dt, now);
    this.effectsManager.update(dt);
    this.ensureTargetQuota();
  }

  public render(): void {
    const now = performance.now();
    this.targetManager.render(now);
    this.effectsManager.render();
  }

  private notifyScoreUpdate(): void {
    if (this.options.onScoreUpdate) {
      this.options.onScoreUpdate(
        this.scoreManager.score,
        this.scoreManager.combo,
        this.scoreManager.getAccuracy(),
        this.difficultyManager.currentTier,
        Math.ceil(this.timeRemainingSec),
        this.lives
      );
    }
  }

  private endGame(): void {
    this.isRunning = false;
    this.soundManager.playGameOver();

    const summary = this.scoreManager.getSummaryStats(this.difficultyManager.currentTier);
    if (this.options.onGameOver) {
      this.options.onGameOver(summary);
    }
  }
}
