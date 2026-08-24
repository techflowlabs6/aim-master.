/**
 * Unit Tests - AimTargetManager
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { AimTargetManager } from '../game/AimTargetManager';
import { CONFIG } from '../config/Config';

describe('AimTargetManager', () => {
  let canvas: HTMLCanvasElement;
  let targetManager: AimTargetManager;

  beforeEach(() => {
    canvas = document.createElement('canvas');
    canvas.width = 1000;
    canvas.height = 800;
    targetManager = new AimTargetManager(canvas);
  });

  it('initializes with empty active target list', () => {
    expect(targetManager.activeTargets.length).toBe(0);
  });

  it('spawns target respecting tier configuration', () => {
    const tier1Config = CONFIG.TIERS[0];
    targetManager.spawn(tier1Config, 1);
    expect(targetManager.activeTargets.length).toBe(1);

    const target = targetManager.activeTargets[0];
    expect(target.id).toContain('aim-target-');
    expect(target.radius).toBeGreaterThanOrEqual(tier1Config.targetSizePx / 2);
    expect(target.durationMs).toBe(tier1Config.durationMs);
    expect(target.x).toBeGreaterThan(0);
    expect(target.y).toBeGreaterThan(0);
  });

  it('correctly registers hits on active targets and calculates distance ratio', () => {
    const tier1Config = CONFIG.TIERS[0];
    targetManager.spawn(tier1Config, 1);
    const target = targetManager.activeTargets[0];

    const hitResult = targetManager.checkHit(target.x, target.y);
    expect(hitResult.hit).toBe(true);
    expect(hitResult.target?.id).toBe(target.id);
    expect(hitResult.distanceRatio).toBeCloseTo(0, 1);
    expect(targetManager.activeTargets.length).toBe(0);
  });

  it('returns hit=false when tapping outside active target radius', () => {
    const tier1Config = CONFIG.TIERS[0];
    targetManager.spawn(tier1Config, 1);
    const target = targetManager.activeTargets[0];

    const missResult = targetManager.checkHit(target.x + 300, target.y + 300);
    expect(missResult.hit).toBe(false);
    expect(missResult.target).toBeNull();
    expect(targetManager.activeTargets.length).toBe(1);
  });

  it('clears all targets on reset', () => {
    const tierConfig = CONFIG.TIERS[6];
    targetManager.spawn(tierConfig, 2);
    expect(targetManager.activeTargets.length).toBe(2);

    targetManager.clear();
    expect(targetManager.activeTargets.length).toBe(0);
  });
});
