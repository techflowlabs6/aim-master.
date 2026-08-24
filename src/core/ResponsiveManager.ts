/**
 * Aim Master - Responsive & Viewport Manager (100dvh)
 */

import { CONFIG } from '../config/Config';

export interface SafeAreaInsets {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

export interface ArenaBounds {
  left: number;
  right: number;
  top: number;
  bottom: number;
  width: number;
  height: number;
  centerX: number;
  centerY: number;
}

export type ResponsiveChangeCallback = () => void;

export class ResponsiveManager {
  private static instance: ResponsiveManager | null = null;

  public viewportWidth: number = window.innerWidth;
  public viewportHeight: number = window.innerHeight;
  public aspectRatio: number = window.innerWidth / Math.max(1, window.innerHeight);

  public isMobile: boolean = false;
  public isTablet: boolean = false;
  public isDesktop: boolean = false;
  public isPortrait: boolean = true;
  public isLandscape: boolean = false;

  public safeArea: SafeAreaInsets = { top: 0, bottom: 0, left: 0, right: 0 };
  public arenaBounds: ArenaBounds = {
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    width: 0,
    height: 0,
    centerX: 0,
    centerY: 0,
  };

  public dpr: number = 1;
  public maxDpr: number = 2;
  public scaleFactor: number = 1;

  private listeners: Set<ResponsiveChangeCallback> = new Set();
  private resizeDebounceTimer: number | null = null;

  private constructor() {
    this.updateDimensions();
    this.bindEvents();
  }

  public static getInstance(): ResponsiveManager {
    if (!ResponsiveManager.instance) {
      ResponsiveManager.instance = new ResponsiveManager();
    }
    return ResponsiveManager.instance;
  }

  private bindEvents(): void {
    const handleResize = () => {
      if (this.resizeDebounceTimer) {
        cancelAnimationFrame(this.resizeDebounceTimer);
      }
      this.resizeDebounceTimer = requestAnimationFrame(() => {
        this.updateDimensions();
        this.notifyListeners();
      });
    };

    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('orientationchange', () => {
      setTimeout(handleResize, 100);
    });

    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', handleResize);
    }
  }

  public setQualityDPRCap(maxDPR: number): void {
    this.maxDpr = maxDPR;
    this.updateDimensions();
  }

  public updateDimensions(): void {
    const vw = Math.max(320, window.innerWidth || document.documentElement.clientWidth || 320);
    const vh = Math.max(480, window.innerHeight || document.documentElement.clientHeight || 480);

    this.viewportWidth = vw;
    this.viewportHeight = vh;
    this.aspectRatio = vw / vh;

    this.isPortrait = vh >= vw;
    this.isLandscape = vw > vh;

    const minDim = Math.min(vw, vh);
    const maxDim = Math.max(vw, vh);

    if (minDim < 600) {
      this.isMobile = true;
      this.isTablet = false;
      this.isDesktop = false;
    } else if (minDim < 960 && maxDim < 1380) {
      this.isMobile = false;
      this.isTablet = true;
      this.isDesktop = false;
    } else {
      this.isMobile = false;
      this.isTablet = false;
      this.isDesktop = true;
    }

    const rawDPR = window.devicePixelRatio || 1;
    this.dpr = Math.min(this.maxDpr, Math.max(1, rawDPR));

    this.detectSafeArea();
    this.scaleFactor = Math.min(1.4, Math.max(0.75, vw / 1200));
    this.calculateArenaBounds();
  }

  private detectSafeArea(): void {
    const computed = getComputedStyle(document.documentElement);
    const topSafe = parseFloat(computed.getPropertyValue('--safe-top')) || 0;
    const bottomSafe = parseFloat(computed.getPropertyValue('--safe-bottom')) || 0;
    const leftSafe = parseFloat(computed.getPropertyValue('--safe-left')) || 0;
    const rightSafe = parseFloat(computed.getPropertyValue('--safe-right')) || 0;

    this.safeArea = {
      top: topSafe > 0 ? topSafe : this.isMobile && this.isPortrait ? 24 : 12,
      bottom: bottomSafe > 0 ? bottomSafe : this.isMobile ? 18 : 12,
      left: leftSafe > 0 ? leftSafe : 12,
      right: rightSafe > 0 ? rightSafe : 12,
    };
  }

  private calculateArenaBounds(): void {
    const vw = this.viewportWidth;
    const vh = this.viewportHeight;

    const topOffset = this.safeArea.top + (this.isMobile ? 80 : 96);
    const bottomOffset = this.safeArea.bottom + (this.isMobile ? 24 : 32);
    const sideMargin = Math.max(this.safeArea.left, this.safeArea.right) + (this.isMobile ? 12 : 24);

    let arenaW = vw - sideMargin * 2;
    let arenaH = vh - topOffset - bottomOffset;

    if (this.isDesktop) {
      arenaW = Math.min(arenaW, CONFIG.ARENA.DESKTOP_MAX_WIDTH_PX);
      arenaH = Math.min(arenaH, CONFIG.ARENA.DESKTOP_MAX_HEIGHT_PX);
    }

    const arenaLeft = (vw - arenaW) / 2;
    const arenaTop = topOffset + (vh - topOffset - bottomOffset - arenaH) / 2;
    const arenaRight = arenaLeft + arenaW;
    const arenaBottom = arenaTop + arenaH;

    this.arenaBounds = {
      left: arenaLeft,
      right: arenaRight,
      top: arenaTop,
      bottom: arenaBottom,
      width: arenaW,
      height: arenaH,
      centerX: arenaLeft + arenaW / 2,
      centerY: arenaTop + arenaH / 2,
    };
  }

  public getSafeTargetPosition(targetSizePx: number): { x: number; y: number } {
    const b = this.arenaBounds;
    const halfSize = targetSizePx / 2;
    const padding = 16;

    const minX = b.left + halfSize + padding;
    const maxX = b.right - halfSize - padding;
    const minY = b.top + halfSize + padding;
    const maxY = b.bottom - halfSize - padding;

    const safeMaxX = Math.max(minX + 10, maxX);
    const safeMaxY = Math.max(minY + 10, maxY);

    return {
      x: minX + Math.random() * (safeMaxX - minX),
      y: minY + Math.random() * (safeMaxY - minY),
    };
  }

  public subscribe(callback: ResponsiveChangeCallback): () => void {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  private notifyListeners(): void {
    this.listeners.forEach((cb) => cb());
  }
}
