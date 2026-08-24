/**
 * Unit Tests - ResponsiveManager
 */

import { describe, it, expect } from 'vitest';
import { ResponsiveManager } from '../core/ResponsiveManager';

describe('ResponsiveManager', () => {
  it('instantiates as a singleton with safe default viewport dimensions', () => {
    const rm = ResponsiveManager.getInstance();
    expect(rm.viewportWidth).toBeGreaterThanOrEqual(320);
    expect(rm.viewportHeight).toBeGreaterThanOrEqual(480);
    expect(rm.aspectRatio).toBeGreaterThan(0);
    expect(rm.arenaBounds.width).toBeGreaterThan(0);
    expect(rm.arenaBounds.height).toBeGreaterThan(0);
  });

  it('clamps device pixel ratio within safe performance bounds', () => {
    const rm = ResponsiveManager.getInstance();
    expect(rm.dpr).toBeGreaterThanOrEqual(1);
    expect(rm.dpr).toBeLessThanOrEqual(2);
  });

  it('generates target coordinates strictly within arena bounds', () => {
    const rm = ResponsiveManager.getInstance();
    const pos = rm.getSafeTargetPosition(60);
    expect(pos.x).toBeGreaterThanOrEqual(rm.arenaBounds.left);
    expect(pos.x).toBeLessThanOrEqual(rm.arenaBounds.right);
    expect(pos.y).toBeGreaterThanOrEqual(rm.arenaBounds.top);
    expect(pos.y).toBeLessThanOrEqual(rm.arenaBounds.bottom);
  });
});
