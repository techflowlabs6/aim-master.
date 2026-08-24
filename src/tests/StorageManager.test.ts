/**
 * Unit Tests - StorageManager
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { StorageManager } from '../storage/StorageManager';

describe('StorageManager', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('provides safe default stats when empty', () => {
    const sm = StorageManager.getInstance();
    const stats = sm.getStats();
    expect(stats.totalGames).toBeDefined();
    expect(stats.bestScore).toBeGreaterThanOrEqual(0);
    expect(stats.modeBestScores).toBeDefined();
  });

  it('updates stats and detects new best scores', () => {
    const sm = StorageManager.getInstance();
    const { stats, isNewBest } = sm.updateStats((prev) => ({
      bestScore: 9200,
      bestAccuracy: 95,
      totalHits: prev.totalHits + 50,
      totalGames: prev.totalGames + 1,
    }));

    expect(stats.bestScore).toBe(9200);
    expect(stats.bestAccuracy).toBe(95);
    expect(isNewBest).toBe(true);
  });

  it('persists and updates settings', () => {
    const sm = StorageManager.getInstance();
    sm.updateSettings({ theme: 'synthwave', soundEnabled: false });

    const settings = sm.getSettings();
    expect(settings.theme).toBe('synthwave');
    expect(settings.soundEnabled).toBe(false);
  });
});
