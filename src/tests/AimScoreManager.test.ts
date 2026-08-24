/**
 * Unit Tests - AimScoreManager
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { AimScoreManager } from '../game/AimScoreManager';

describe('AimScoreManager', () => {
  let scoreManager: AimScoreManager;

  beforeEach(() => {
    scoreManager = new AimScoreManager();
  });

  it('initializes with zero score, combo, hits, and misses', () => {
    expect(scoreManager.score).toBe(0);
    expect(scoreManager.combo).toBe(0);
    expect(scoreManager.hits).toBe(0);
    expect(scoreManager.misses).toBe(0);
    expect(scoreManager.getAccuracy()).toBe(100);
  });

  it('awards base hit points and increments combo', () => {
    const result = scoreManager.evaluateHit(0.8, 800, 2000, false);
    expect(result.points).toBe(100);
    expect(result.totalAwarded).toBe(100);
    expect(scoreManager.score).toBe(100);
    expect(scoreManager.combo).toBe(1);
    expect(scoreManager.hits).toBe(1);
    expect(scoreManager.getAccuracy()).toBe(100);
  });

  it('awards bullseye center bonus for precision hits', () => {
    // distanceRatio <= 0.28 is Bullseye (+100 bonus), 900ms reaction has no fast bonus
    const result = scoreManager.evaluateHit(0.15, 900, 2000, false);
    expect(result.isBullseye).toBe(true);
    expect(result.isFast).toBe(false);
    expect(result.points).toBe(200); // 100 base + 100 bullseye
    expect(scoreManager.bullseyes).toBe(1);
  });

  it('awards both bullseye and fast reaction bonuses for perfect hits', () => {
    // Bullseye (+100) + Fast reaction (+50)
    const result = scoreManager.evaluateHit(0.15, 200, 2000, false);
    expect(result.isBullseye).toBe(true);
    expect(result.isFast).toBe(true);
    expect(result.points).toBe(250); // 100 + 100 + 50
    expect(result.ratingText).toBe('PERFECT!');
  });

  it('escalates combo multipliers on consecutive hits', () => {
    for (let i = 0; i < 3; i++) {
      scoreManager.evaluateHit(0.8, 800, 2000, false);
    }
    expect(scoreManager.combo).toBe(3);

    const hit4 = scoreManager.evaluateHit(0.8, 800, 2000, false);
    expect(hit4.comboMultiplier).toBe(2);
    expect(hit4.totalAwarded).toBe(200);
  });

  it('resets combo on miss and updates accuracy calculation', () => {
    scoreManager.evaluateHit(0.8, 800, 2000, false);
    scoreManager.evaluateHit(0.8, 800, 2000, false);
    expect(scoreManager.combo).toBe(2);

    scoreManager.registerMiss();
    expect(scoreManager.combo).toBe(0);
    expect(scoreManager.hits).toBe(2);
    expect(scoreManager.misses).toBe(1);
    expect(scoreManager.getAccuracy()).toBe(67);
  });

  it('deducts penalty on decoy hazard hits and resets combo', () => {
    scoreManager.evaluateHit(0.8, 800, 2000, false);
    scoreManager.evaluateHit(0.8, 800, 2000, false);
    const prevScore = scoreManager.score;

    const penalty = scoreManager.registerDecoyHit();
    expect(penalty).toBe(-150);
    expect(scoreManager.score).toBe(Math.max(0, prevScore - 150));
    expect(scoreManager.combo).toBe(0);
  });

  it('calculates competitive letter grades correctly', () => {
    expect(scoreManager.calculateGrade(13000, 96)).toBe('S+');
    expect(scoreManager.calculateGrade(9500, 90)).toBe('S');
    expect(scoreManager.calculateGrade(6500, 80)).toBe('A');
    expect(scoreManager.calculateGrade(4000, 70)).toBe('B');
    expect(scoreManager.calculateGrade(2200, 50)).toBe('C');
    expect(scoreManager.calculateGrade(1000, 40)).toBe('D');
  });
});
