/**
 * Aim Master - Safe Versioned Storage Manager
 */

import { CONFIG, ThemeConfig } from '../config/Config';

export interface AimStats {
  totalGames: number;
  bestScore: number;
  bestAccuracy: number;
  bestCombo: number;
  totalHits: number;
  highestTier: number;
  modeBestScores: Record<string, number>;
}

export interface UserSettings {
  soundEnabled: boolean;
  soundVolume: number;
  theme: string;
  quality: 'high' | 'medium' | 'low';
}

export interface SaveDataSchema {
  version: number;
  updatedAt: string;
  stats: AimStats;
  settings: UserSettings;
}

export const DEFAULT_STATS: AimStats = {
  totalGames: 0,
  bestScore: 0,
  bestAccuracy: 0,
  bestCombo: 0,
  totalHits: 0,
  highestTier: 1,
  modeBestScores: {
    classic: 0,
    precision: 0,
    speed: 0,
    survival: 0,
  },
};

export const DEFAULT_SETTINGS: UserSettings = {
  soundEnabled: true,
  soundVolume: 0.7,
  theme: 'cyber-gold',
  quality: 'high',
};

export const DEFAULT_SAVE_DATA: SaveDataSchema = {
  version: CONFIG.STORAGE_VERSION,
  updatedAt: new Date().toISOString(),
  stats: DEFAULT_STATS,
  settings: DEFAULT_SETTINGS,
};

export class StorageManager {
  private static instance: StorageManager | null = null;
  private memoryCache: SaveDataSchema;
  private isLocalStorageAvailable: boolean = true;

  private constructor() {
    this.memoryCache = this.load();
  }

  public static getInstance(): StorageManager {
    if (!StorageManager.instance) {
      StorageManager.instance = new StorageManager();
    }
    return StorageManager.instance;
  }

  private load(): SaveDataSchema {
    try {
      const serialized = localStorage.getItem(CONFIG.STORAGE_KEY);
      if (!serialized) {
        return { ...DEFAULT_SAVE_DATA };
      }
      const parsed = JSON.parse(serialized);
      return {
        version: CONFIG.STORAGE_VERSION,
        updatedAt: parsed.updatedAt || new Date().toISOString(),
        stats: { ...DEFAULT_STATS, ...parsed.stats },
        settings: { ...DEFAULT_SETTINGS, ...parsed.settings },
      };
    } catch {
      this.isLocalStorageAvailable = false;
      return { ...DEFAULT_SAVE_DATA };
    }
  }

  public save(): boolean {
    this.memoryCache.updatedAt = new Date().toISOString();
    if (!this.isLocalStorageAvailable) return true;
    try {
      localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(this.memoryCache));
      return true;
    } catch {
      return false;
    }
  }

  public getStats(): AimStats {
    return { ...this.memoryCache.stats };
  }

  public updateStats(updater: (prev: AimStats) => Partial<AimStats>): { stats: AimStats; isNewBest: boolean } {
    const prev = this.memoryCache.stats;
    const updates = updater(prev);
    const prevBest = prev.bestScore;

    const newStats: AimStats = {
      ...prev,
      ...updates,
      modeBestScores: {
        ...prev.modeBestScores,
        ...updates.modeBestScores,
      },
    };


    const isNewBest = (updates.bestScore !== undefined && updates.bestScore > prevBest);
    this.memoryCache.stats = newStats;
    this.save();

    return { stats: newStats, isNewBest };
  }

  public getSettings(): UserSettings {
    return { ...this.memoryCache.settings };
  }

  public updateSettings(settings: Partial<UserSettings>): UserSettings {
    this.memoryCache.settings = {
      ...this.memoryCache.settings,
      ...settings,
    };
    this.save();
    return this.getSettings();
  }

  public getActiveTheme(): ThemeConfig {
    const themeId = this.memoryCache.settings.theme;
    return CONFIG.THEMES.find((t) => t.id === themeId) || CONFIG.THEMES[0];
  }
}
