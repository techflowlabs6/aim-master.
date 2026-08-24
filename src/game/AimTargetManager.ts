/**
 * Aim Master - High-DPR 2D Canvas Target Lifecycle Manager
 * Concentric bullseye rings, spawn pop, breathing pulse, shrink urgency ring, and kinetic bounce.
 */

import { ResponsiveManager } from '../core/ResponsiveManager';
import { CONFIG, AimTierConfig } from '../config/Config';

export type AimTargetType = 'standard' | 'gold' | 'speed' | 'decoy';

export interface AimActiveTarget {
  id: string;
  x: number;
  y: number;
  radius: number;
  hitRadius: number;
  type: AimTargetType;
  color: string;
  glowColor: string;
  spawnTime: number;
  durationMs: number;
  expiresAt: number;
  vx: number;
  vy: number;
  motionType: 'stationary' | 'linear' | 'bounce' | 'wave';
  pulsePhase: number;
  initialX: number;
  initialY: number;
}

export type AimTargetExpireCallback = (target: AimActiveTarget) => void;

export class AimTargetManager {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private responsiveManager: ResponsiveManager;

  public activeTargets: AimActiveTarget[] = [];
  private nextTargetId: number = 1;

  public onTargetExpired?: AimTargetExpireCallback;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const context =
      canvas.getContext('2d', { alpha: true }) ||
      ({
        clearRect: () => {},
        beginPath: () => {},
        arc: () => {},
        fill: () => {},
        stroke: () => {},
        save: () => {},
        restore: () => {},
        moveTo: () => {},
        lineTo: () => {},
      } as unknown as CanvasRenderingContext2D);
    this.ctx = context;
    this.responsiveManager = ResponsiveManager.getInstance();
  }

  public clear(): void {
    this.activeTargets = [];
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  public spawn(tierConfig: AimTierConfig, targetCount: number = 1): void {
    const isMobile = this.responsiveManager.isMobile;
    const now = performance.now();

    for (let i = 0; i < targetCount; i++) {
      if (this.activeTargets.length >= tierConfig.maxConcurrent) {
        break;
      }

      const roll = Math.random();
      let type: AimTargetType = 'standard';
      let color = '#00f0ff';
      let glowColor = 'rgba(0, 240, 255, 0.7)';

      if (tierConfig.decoyProbability > 0 && roll < tierConfig.decoyProbability) {
        type = 'decoy';
        color = '#ef4444';
        glowColor = 'rgba(239, 68, 68, 0.8)';
      } else if (roll < tierConfig.decoyProbability + tierConfig.bonusProbability) {
        type = 'gold';
        color = '#facc15';
        glowColor = 'rgba(250, 204, 21, 0.8)';
      } else if (tierConfig.moving && roll < tierConfig.decoyProbability + tierConfig.bonusProbability + 0.25) {
        type = 'speed';
        color = '#a855f7';
        glowColor = 'rgba(168, 85, 247, 0.75)';
      }

      let baseSize = tierConfig.targetSizePx;
      if (type === 'gold') baseSize *= 1.1;
      if (type === 'speed') baseSize *= 0.9;
      if (type === 'decoy') baseSize *= 0.95;

      const minSize = isMobile ? CONFIG.ARENA.MIN_TOUCH_TARGET_SIZE_PX : 38;
      baseSize = Math.max(minSize, baseSize);
      const radius = baseSize / 2;
      const hitRadius = isMobile ? Math.max(radius * 1.35, 28) : radius * 1.05;

      const pos = this.responsiveManager.getSafeTargetPosition(baseSize);
      let x = pos.x;
      let y = pos.y;

      for (const existing of this.activeTargets) {
        const dist = Math.hypot(x - existing.x, y - existing.y);
        if (dist < radius + existing.radius + 16) {
          const alternatePos = this.responsiveManager.getSafeTargetPosition(baseSize);
          x = alternatePos.x;
          y = alternatePos.y;
          break;
        }
      }

      let vx = 0;
      let vy = 0;
      let motionType: 'stationary' | 'linear' | 'bounce' | 'wave' = 'stationary';

      if (tierConfig.moving && tierConfig.moveSpeedPx > 0) {
        const speed = type === 'speed' ? tierConfig.moveSpeedPx * 1.3 : tierConfig.moveSpeedPx;
        const angle = Math.random() * Math.PI * 2;
        vx = Math.cos(angle) * speed;
        vy = Math.sin(angle) * speed;
        motionType = tierConfig.tier >= 6 ? 'wave' : 'bounce';
      }

      const target: AimActiveTarget = {
        id: `aim-target-${this.nextTargetId++}`,
        x,
        y,
        radius,
        hitRadius,
        type,
        color,
        glowColor,
        spawnTime: now,
        durationMs: tierConfig.durationMs,
        expiresAt: now + tierConfig.durationMs,
        vx,
        vy,
        motionType,
        pulsePhase: Math.random() * Math.PI,
        initialX: x,
        initialY: y,
      };

      this.activeTargets.push(target);
    }
  }

  public update(dt: number, now: number): void {
    const bounds = this.responsiveManager.arenaBounds;
    const expired: AimActiveTarget[] = [];

    for (let i = this.activeTargets.length - 1; i >= 0; i--) {
      const target = this.activeTargets[i];

      if (now >= target.expiresAt) {
        expired.push(target);
        this.activeTargets.splice(i, 1);
        continue;
      }

      if (target.motionType !== 'stationary') {
        const deltaSec = dt / 1000;
        target.x += target.vx * deltaSec;
        target.y += target.vy * deltaSec;

        if (target.motionType === 'wave') {
          target.pulsePhase += deltaSec * 3.5;
          target.y += Math.sin(target.pulsePhase) * 0.8;
        }

        const pad = target.radius + 8;
        if (target.x - pad < bounds.left) {
          target.x = bounds.left + pad;
          target.vx = Math.abs(target.vx);
        } else if (target.x + pad > bounds.right) {
          target.x = bounds.right - pad;
          target.vx = -Math.abs(target.vx);
        }

        if (target.y - pad < bounds.top) {
          target.y = bounds.top + pad;
          target.vy = Math.abs(target.vy);
        } else if (target.y + pad > bounds.bottom) {
          target.y = bounds.bottom - pad;
          target.vy = -Math.abs(target.vy);
        }
      }
    }

    for (const exp of expired) {
      if (this.onTargetExpired) {
        this.onTargetExpired(exp);
      }
    }
  }

  public checkHit(tapX: number, tapY: number): { hit: boolean; target: AimActiveTarget | null; distanceRatio: number } {
    let closestTarget: AimActiveTarget | null = null;
    let minDistance = Infinity;
    let closestIndex = -1;

    for (let i = 0; i < this.activeTargets.length; i++) {
      const t = this.activeTargets[i];
      const dist = Math.hypot(tapX - t.x, tapY - t.y);

      if (dist <= t.hitRadius && dist < minDistance) {
        minDistance = dist;
        closestTarget = t;
        closestIndex = i;
      }
    }

    if (closestTarget && closestIndex >= 0) {
      this.activeTargets.splice(closestIndex, 1);
      const distanceRatio = minDistance / closestTarget.radius;
      return {
        hit: true,
        target: closestTarget,
        distanceRatio: Math.min(1.0, distanceRatio),
      };
    }

    return {
      hit: false,
      target: null,
      distanceRatio: 1.0,
    };
  }

  public render(now: number): void {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    for (const t of this.activeTargets) {
      this.renderTarget(t, now);
    }
  }

  private renderTarget(t: AimActiveTarget, now: number): void {
    const elapsed = now - t.spawnTime;
    const progress = Math.min(1.0, elapsed / t.durationMs);

    let scale = 1.0;
    if (elapsed < 140) {
      const spawnRatio = elapsed / 140;
      scale = 0.4 + 0.6 * Math.sin((spawnRatio * Math.PI) / 2);
    }

    const currentRadius = t.radius * scale;
    const ctx = this.ctx;

    ctx.save();
    ctx.translate(t.x, t.y);

    if (t.type === 'decoy') {
      // Render Hazard Decoy (✕)
      ctx.beginPath();
      ctx.arc(0, 0, currentRadius, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(239, 68, 68, 0.2)';
      ctx.fill();
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      const crossSize = currentRadius * 0.55;
      ctx.beginPath();
      ctx.moveTo(-crossSize, -crossSize);
      ctx.lineTo(crossSize, crossSize);
      ctx.moveTo(crossSize, -crossSize);
      ctx.lineTo(-crossSize, crossSize);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 3.5;
      ctx.stroke();
    } else {
      // Outer Target Disc
      ctx.beginPath();
      ctx.arc(0, 0, currentRadius, 0, Math.PI * 2);
      ctx.fillStyle = t.type === 'gold' ? 'rgba(250, 204, 21, 0.22)' : 'rgba(7, 14, 26, 0.85)';
      ctx.fill();
      ctx.strokeStyle = t.color;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Middle Ring
      const middleRadius = currentRadius * 0.65;
      ctx.beginPath();
      ctx.arc(0, 0, middleRadius, 0, Math.PI * 2);
      ctx.fillStyle = t.type === 'gold' ? 'rgba(250, 204, 21, 0.4)' : 'rgba(0, 240, 255, 0.15)';
      ctx.fill();
      ctx.strokeStyle = t.type === 'gold' ? '#facc15' : 'rgba(255, 255, 255, 0.5)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Bullseye Center Pin
      const bullseyeRadius = currentRadius * 0.28;
      ctx.beginPath();
      ctx.arc(0, 0, bullseyeRadius, 0, Math.PI * 2);
      ctx.fillStyle = t.type === 'gold' ? '#facc15' : '#ffffff';
      ctx.shadowColor = t.glowColor;
      ctx.shadowBlur = 12;
      ctx.fill();

      // Center Core Dot
      ctx.beginPath();
      ctx.arc(0, 0, bullseyeRadius * 0.4, 0, Math.PI * 2);
      ctx.fillStyle = '#07090e';
      ctx.shadowBlur = 0;
      ctx.fill();

      // Shrinking Lifetime Urgency Ring
      const shrinkRadius = currentRadius + (1.0 - progress) * (currentRadius * 0.7);
      ctx.beginPath();
      ctx.arc(0, 0, shrinkRadius, 0, Math.PI * 2);
      ctx.strokeStyle = progress > 0.75 ? '#ef4444' : t.color;
      ctx.globalAlpha = Math.max(0.2, 1.0 - progress * 0.6);
      ctx.lineWidth = 2.0;
      ctx.stroke();
    }

    ctx.restore();
  }
}
