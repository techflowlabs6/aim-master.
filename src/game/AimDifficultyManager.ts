/**
 * Aim Master - 8-Tier Progression Manager
 */

import { CONFIG, AimTierConfig } from '../config/Config';

export class AimDifficultyManager {
  private currentTierIndex: number = 0;
  private hitsInTier: number = 0;
  private totalHitsCount: number = 0;

  constructor() {
    this.reset();
  }

  public reset(): void {
    this.currentTierIndex = 0;
    this.hitsInTier = 0;
    this.totalHitsCount = 0;
  }

  public getCurrentConfig(): AimTierConfig {
    return CONFIG.TIERS[this.currentTierIndex];
  }

  public get currentTier(): number {
    return this.currentTierIndex + 1;
  }

  public get totalHits(): number {
    return this.totalHitsCount;
  }

  public registerHit(): { tierUp: boolean; newTier: number; tierName: string } {
    this.hitsInTier++;
    this.totalHitsCount++;

    const currentConfig = this.getCurrentConfig();
    const canProgress = this.currentTierIndex < CONFIG.TIERS.length - 1;

    if (canProgress && this.hitsInTier >= currentConfig.hitsRequiredForNext) {
      this.currentTierIndex++;
      this.hitsInTier = 0;
      const nextConfig = this.getCurrentConfig();
      return {
        tierUp: true,
        newTier: this.currentTier,
        tierName: nextConfig.name,
      };
    }

    return {
      tierUp: false,
      newTier: this.currentTier,
      tierName: currentConfig.name,
    };
  }
}
