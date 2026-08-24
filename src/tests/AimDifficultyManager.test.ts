/**
 * Unit Tests - AimDifficultyManager
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { AimDifficultyManager } from '../game/AimDifficultyManager';

describe('AimDifficultyManager', () => {
  let difficultyManager: AimDifficultyManager;

  beforeEach(() => {
    difficultyManager = new AimDifficultyManager();
  });

  it('initializes at Tier 1 with correct default configuration', () => {
    expect(difficultyManager.currentTier).toBe(1);
    const config = difficultyManager.getCurrentConfig();
    expect(config.tier).toBe(1);
    expect(config.name).toBe('STATIONARY BASICS');
    expect(config.targetSizePx).toBe(96);
    expect(config.durationMs).toBe(2500);
    expect(config.moving).toBe(false);
    expect(config.maxConcurrent).toBe(1);
  });

  it('progresses to higher tiers as hits accumulate', () => {
    for (let i = 0; i < 5; i++) {
      const res = difficultyManager.registerHit();
      expect(res.tierUp).toBe(false);
    }
    const tierUpRes = difficultyManager.registerHit();
    expect(tierUpRes.tierUp).toBe(true);
    expect(tierUpRes.newTier).toBe(2);
    expect(difficultyManager.currentTier).toBe(2);
    expect(difficultyManager.getCurrentConfig().name).toBe('FOCUSED STRIKE');
  });

  it('caps at maximum tier without errors', () => {
    for (let i = 0; i < 200; i++) {
      difficultyManager.registerHit();
    }
    expect(difficultyManager.currentTier).toBe(8);
    const config = difficultyManager.getCurrentConfig();
    expect(config.name).toBe('APEX MASTER');
    expect(config.maxConcurrent).toBe(3);
    expect(config.moving).toBe(true);
  });

  it('resets correctly back to Tier 1', () => {
    for (let i = 0; i < 15; i++) {
      difficultyManager.registerHit();
    }
    expect(difficultyManager.currentTier).toBeGreaterThan(1);
    difficultyManager.reset();
    expect(difficultyManager.currentTier).toBe(1);
    expect(difficultyManager.totalHits).toBe(0);
  });
});
