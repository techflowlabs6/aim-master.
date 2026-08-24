/**
 * Aim Master - Master Configuration
 */

export interface AimTierConfig {
  tier: number;
  name: string;
  targetSizePx: number;
  durationMs: number;
  moving: boolean;
  moveSpeedPx: number;
  maxConcurrent: number;
  hitsRequiredForNext: number;
  decoyProbability: number;
  bonusProbability: number;
}

export interface ThemeConfig {
  id: string;
  name: string;
  primary: string;
  primaryGlow: string;
  secondary: string;
  accent: string;
  gold: string;
  background: string;
  cardBg: string;
  gridColor: string;
}

export const CONFIG = {
  APP_NAME: 'AIM MASTER',
  VERSION: '1.0.0',
  STORAGE_KEY: 'aim_master_save_v1',
  STORAGE_VERSION: 1,

  SCORING: {
    BASE_HIT_POINTS: 100,
    BULLSEYE_BONUS: 100,
    INNER_RING_BONUS: 50,
    FAST_REACTION_BONUS: 50,
    GOLDEN_BONUS_MULTIPLIER: 2.0,
    HAZARD_DECOY_PENALTY: -150,
    PRECISION_MISS_PENALTY: -50,
    COMBO_MAX_MULTIPLIER: 10,
    COMBO_TIER_STEP: 3,
  },

  ROUNDS: {
    CLASSIC_DURATION_SEC: 45,
    PRECISION_DURATION_SEC: 35,
    SPEED_DURATION_SEC: 30,
    SURVIVAL_START_LIVES: 3,
    COUNTDOWN_SECONDS: 3,
  },

  ARENA: {
    DESKTOP_MAX_WIDTH_PX: 1080,
    DESKTOP_MAX_HEIGHT_PX: 760,
    MIN_TOUCH_TARGET_SIZE_PX: 44,
  },

  TIERS: [
    {
      tier: 1,
      name: 'STATIONARY BASICS',
      targetSizePx: 96,
      durationMs: 2500,
      moving: false,
      moveSpeedPx: 0,
      maxConcurrent: 1,
      hitsRequiredForNext: 6,
      decoyProbability: 0,
      bonusProbability: 0.1,
    },
    {
      tier: 2,
      name: 'FOCUSED STRIKE',
      targetSizePx: 84,
      durationMs: 2200,
      moving: false,
      moveSpeedPx: 0,
      maxConcurrent: 1,
      hitsRequiredForNext: 8,
      decoyProbability: 0.05,
      bonusProbability: 0.12,
    },
    {
      tier: 3,
      name: 'TWIN TARGETS',
      targetSizePx: 74,
      durationMs: 1900,
      moving: false,
      moveSpeedPx: 0,
      maxConcurrent: 2,
      hitsRequiredForNext: 12,
      decoyProbability: 0.08,
      bonusProbability: 0.14,
    },
    {
      tier: 4,
      name: 'KINETIC GLIDE',
      targetSizePx: 66,
      durationMs: 1700,
      moving: true,
      moveSpeedPx: 60,
      maxConcurrent: 2,
      hitsRequiredForNext: 14,
      decoyProbability: 0.1,
      bonusProbability: 0.15,
    },
    {
      tier: 5,
      name: 'RAPID VECTOR',
      targetSizePx: 58,
      durationMs: 1500,
      moving: true,
      moveSpeedPx: 90,
      maxConcurrent: 2,
      hitsRequiredForNext: 16,
      decoyProbability: 0.12,
      bonusProbability: 0.16,
    },
    {
      tier: 6,
      name: 'TRI-SPAWN FLURRY',
      targetSizePx: 52,
      durationMs: 1300,
      moving: true,
      moveSpeedPx: 115,
      maxConcurrent: 3,
      hitsRequiredForNext: 20,
      decoyProbability: 0.15,
      bonusProbability: 0.18,
    },
    {
      tier: 7,
      name: 'HYPER VELOCITY',
      targetSizePx: 46,
      durationMs: 1150,
      moving: true,
      moveSpeedPx: 140,
      maxConcurrent: 3,
      hitsRequiredForNext: 24,
      decoyProbability: 0.18,
      bonusProbability: 0.2,
    },
    {
      tier: 8,
      name: 'APEX MASTER',
      targetSizePx: 44,
      durationMs: 1000,
      moving: true,
      moveSpeedPx: 160,
      maxConcurrent: 3,
      hitsRequiredForNext: 9999,
      decoyProbability: 0.2,
      bonusProbability: 0.22,
    },
  ] as AimTierConfig[],

  THEMES: [
    {
      id: 'cyber-gold',
      name: 'Apex Gold',
      primary: '#facc15',
      primaryGlow: 'rgba(250, 204, 21, 0.4)',
      secondary: '#00f0ff',
      accent: '#a855f7',
      gold: '#facc15',
      background: '#07090e',
      cardBg: 'rgba(12, 17, 26, 0.85)',
      gridColor: 'rgba(250, 204, 21, 0.15)',
    },
    {
      id: 'neon-cyan',
      name: 'Neon Horizon',
      primary: '#00f0ff',
      primaryGlow: 'rgba(0, 240, 255, 0.4)',
      secondary: '#facc15',
      accent: '#ec4899',
      gold: '#facc15',
      background: '#040814',
      cardBg: 'rgba(7, 14, 30, 0.85)',
      gridColor: 'rgba(0, 240, 255, 0.15)',
    },
    {
      id: 'synthwave',
      name: 'Synthwave Night',
      primary: '#ec4899',
      primaryGlow: 'rgba(236, 72, 153, 0.4)',
      secondary: '#8b5cf6',
      accent: '#06b6d4',
      gold: '#facc15',
      background: '#0f051d',
      cardBg: 'rgba(26, 11, 48, 0.85)',
      gridColor: 'rgba(236, 72, 153, 0.15)',
    },
  ] as ThemeConfig[],
};
