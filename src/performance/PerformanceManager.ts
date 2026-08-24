/**
 * Aim Master - Performance Manager
 */

import { ResponsiveManager } from '../core/ResponsiveManager';
import { SceneManager } from '../rendering/SceneManager';

export type QualityTier = 'high' | 'medium' | 'low';

export class PerformanceManager {
  private static instance: PerformanceManager | null = null;
  private responsiveManager: ResponsiveManager;
  private sceneManager: SceneManager | null = null;
  private quality: QualityTier = 'high';

  private lowFpsCount: number = 0;

  private constructor() {
    this.responsiveManager = ResponsiveManager.getInstance();
  }

  public static getInstance(): PerformanceManager {
    if (!PerformanceManager.instance) {
      PerformanceManager.instance = new PerformanceManager();
    }
    return PerformanceManager.instance;
  }

  public setSceneManager(sceneManager: SceneManager): void {
    this.sceneManager = sceneManager;
  }

  public recordFPS(fps: number): void {
    if (fps < 45) {
      this.lowFpsCount++;
      if (this.lowFpsCount > 5 && this.quality === 'high') {
        this.setQuality('medium');
      } else if (this.lowFpsCount > 10 && this.quality === 'medium') {
        this.setQuality('low');
      }
    } else {
      this.lowFpsCount = Math.max(0, this.lowFpsCount - 1);
    }
  }

  public setQuality(quality: QualityTier): void {
    this.quality = quality;
    if (quality === 'high') {
      this.responsiveManager.setQualityDPRCap(2.0);
    } else if (quality === 'medium') {
      this.responsiveManager.setQualityDPRCap(1.5);
    } else {
      this.responsiveManager.setQualityDPRCap(1.0);
    }

    if (this.sceneManager) {
      this.sceneManager.onResize();
    }
  }
}
