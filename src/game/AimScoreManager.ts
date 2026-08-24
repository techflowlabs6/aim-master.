/**
 * Aim Master - Precision Scoring, Accuracy & Combo Engine
 */

import { CONFIG } from '../config/Config';

export interface AimHitEvaluation {
  points: number;
  totalAwarded: number;
  comboMultiplier: number;
  isBullseye: boolean;
  isInnerRing: boolean;
  isFast: boolean;
  ratingText: string;
  ratingColor: string;
}

export interface AimSummaryStats {
  score: number;
  accuracy: number;
  maxCombo: number;
  targetsHit: number;
  totalAttempts: number;
  bullseyes: number;
  avgReactionMs: number;
  bestReactionMs: number;
  highestTier: number;
  grade: 'S+' | 'S' | 'A' | 'B' | 'C' | 'D';
  isNewBest?: boolean;
}

export class AimScoreManager {
  public score: number = 0;
  public combo: number = 0;
  public maxCombo: number = 0;
  public hits: number = 0;
  public misses: number = 0;
  public bullseyes: number = 0;

  private reactionTimes: number[] = [];

  constructor() {
    this.reset();
  }

  public reset(): void {
    this.score = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.hits = 0;
    this.misses = 0;
    this.bullseyes = 0;
    this.reactionTimes = [];
  }

  public get comboMultiplier(): number {
    const raw = 1 + Math.floor(this.combo / CONFIG.SCORING.COMBO_TIER_STEP);
    return Math.min(CONFIG.SCORING.COMBO_MAX_MULTIPLIER, raw);
  }

  public getAccuracy(): number {
    const total = this.hits + this.misses;
    if (total === 0) return 100;
    return Math.round((this.hits / total) * 100);
  }

  public evaluateHit(
    distanceRatio: number,
    reactionMs: number,
    durationMs: number,
    isGoldenBonus: boolean = false
  ): AimHitEvaluation {
    this.hits++;
    this.combo++;
    if (this.combo > this.maxCombo) {
      this.maxCombo = this.combo;
    }
    this.reactionTimes.push(reactionMs);

    let points = CONFIG.SCORING.BASE_HIT_POINTS;
    const isBullseye = distanceRatio <= 0.28;
    const isInnerRing = !isBullseye && distanceRatio <= 0.65;
    const isFast = reactionMs <= durationMs * 0.35 || reactionMs <= 220;

    let ratingText = 'HIT';
    let ratingColor = '#00f0ff'; // Cyan

    if (isBullseye) {
      this.bullseyes++;
      points += CONFIG.SCORING.BULLSEYE_BONUS;
      ratingText = isFast ? 'PERFECT!' : 'BULLSEYE!';
      ratingColor = '#facc15'; // Gold
    } else if (isInnerRing) {
      points += CONFIG.SCORING.INNER_RING_BONUS;
      ratingText = 'GREAT!';
      ratingColor = '#a855f7'; // Purple
    }

    if (isFast) {
      points += CONFIG.SCORING.FAST_REACTION_BONUS;
    }

    if (isGoldenBonus) {
      points = Math.round(points * CONFIG.SCORING.GOLDEN_BONUS_MULTIPLIER);
      ratingText = 'GOLDEN BONUS!';
      ratingColor = '#facc15';
    }

    const multiplier = this.comboMultiplier;
    const totalAwarded = points * multiplier;
    this.score += totalAwarded;

    return {
      points,
      totalAwarded,
      comboMultiplier: multiplier,
      isBullseye,
      isInnerRing,
      isFast,
      ratingText,
      ratingColor,
    };
  }

  public registerMiss(penalty: number = 0): void {
    this.misses++;
    this.combo = 0;
    if (penalty !== 0) {
      this.score = Math.max(0, this.score + penalty);
    }
  }

  public registerDecoyHit(): number {
    this.misses++;
    this.combo = 0;
    const penalty = CONFIG.SCORING.HAZARD_DECOY_PENALTY;
    this.score = Math.max(0, this.score + penalty);
    return penalty;
  }

  public getSummaryStats(highestTier: number): AimSummaryStats {
    const accuracy = this.getAccuracy();
    const totalAttempts = this.hits + this.misses;

    let avgReactionMs = 0;
    let bestReactionMs = 0;

    if (this.reactionTimes.length > 0) {
      const sum = this.reactionTimes.reduce((a, b) => a + b, 0);
      avgReactionMs = Math.round(sum / this.reactionTimes.length);
      bestReactionMs = Math.min(...this.reactionTimes);
    }

    const grade = this.calculateGrade(this.score, accuracy);

    return {
      score: this.score,
      accuracy,
      maxCombo: this.maxCombo,
      targetsHit: this.hits,
      totalAttempts,
      bullseyes: this.bullseyes,
      avgReactionMs,
      bestReactionMs,
      highestTier,
      grade,
    };
  }

  public calculateGrade(score: number, accuracy: number): 'S+' | 'S' | 'A' | 'B' | 'C' | 'D' {
    if (score >= 12000 && accuracy >= 95) return 'S+';
    if (score >= 9000 && accuracy >= 88) return 'S';
    if (score >= 6000 && accuracy >= 80) return 'A';
    if (score >= 3500 && accuracy >= 65) return 'B';
    if (score >= 2000) return 'C';
    return 'D';
  }
}
