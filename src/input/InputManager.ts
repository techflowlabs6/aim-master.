/**
 * Aim Master - Pointer & Touch Isolation Manager
 * Features a 450ms synthetic touch bleed-through shield and UI element bypass filtering.
 */

export interface TapEvent {
  x: number;
  y: number;
  isTouch: boolean;
  target: EventTarget | null;
}

export type TapCallback = (event: TapEvent) => void;
export type KeyActionCallback = (action: 'START' | 'PAUSE' | 'RESTART' | 'MUTE') => void;

export class InputManager {
  private static instance: InputManager | null = null;
  private arenaElement: HTMLElement | null = null;

  private tapCallbacks: Set<TapCallback> = new Set();
  private keyActionCallbacks: Set<KeyActionCallback> = new Set();

  private pauseShieldActive: boolean = false;
  private pauseShieldTimer: number | null = null;
  private lastTouchEndTime: number = 0;

  private constructor() {
    this.bindGlobalKeyboardEvents();
  }

  public static getInstance(): InputManager {
    if (!InputManager.instance) {
      InputManager.instance = new InputManager();
    }
    return InputManager.instance;
  }

  public setArenaElement(element: HTMLElement): void {
    this.arenaElement = element;
    this.bindPointerEvents();
  }

  public triggerPauseShield(durationMs: number = 450): void {
    this.pauseShieldActive = true;
    if (this.pauseShieldTimer !== null) {
      clearTimeout(this.pauseShieldTimer);
    }
    this.pauseShieldTimer = window.setTimeout(() => {
      this.pauseShieldActive = false;
      this.pauseShieldTimer = null;
    }, durationMs);
  }

  private isClickOnInteractiveUI(target: EventTarget | null): boolean {
    if (!target || !(target instanceof HTMLElement)) return false;
    return !!target.closest(
      'button, .btn, .icon-btn, .modal-backdrop, .modal-container, .modal-box, input, select, .clickable, .hud-btn'
    );
  }

  private bindPointerEvents(): void {
    if (!this.arenaElement) return;

    // Pointerdown for low-latency taps
    this.arenaElement.addEventListener(
      'pointerdown',
      (e: PointerEvent) => {
        if (this.pauseShieldActive) return;
        if (this.isClickOnInteractiveUI(e.target)) return;

        const isTouch = e.pointerType === 'touch';
        if (isTouch) {
          this.lastTouchEndTime = performance.now();
        }

        const rect = this.arenaElement!.getBoundingClientRect();
        const tapEvent: TapEvent = {
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
          isTouch,
          target: e.target,
        };

        this.tapCallbacks.forEach((cb) => cb(tapEvent));
      },
      { passive: true }
    );
  }

  private bindGlobalKeyboardEvents(): void {
    window.addEventListener('keydown', (e: KeyboardEvent) => {
      // Ignore when typing in inputs
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        this.notifyKeyAction('START');
      } else if (e.code === 'KeyP' || e.code === 'Escape') {
        e.preventDefault();
        this.notifyKeyAction('PAUSE');
      } else if (e.code === 'KeyR') {
        e.preventDefault();
        this.notifyKeyAction('RESTART');
      } else if (e.code === 'KeyM') {
        e.preventDefault();
        this.notifyKeyAction('MUTE');
      }
    });
  }

  public onArenaTap(callback: TapCallback): () => void {
    this.tapCallbacks.add(callback);
    return () => this.tapCallbacks.delete(callback);
  }

  public onKeyAction(callback: KeyActionCallback): () => void {
    this.keyActionCallbacks.add(callback);
    return () => this.keyActionCallbacks.delete(callback);
  }

  private notifyKeyAction(action: 'START' | 'PAUSE' | 'RESTART' | 'MUTE'): void {
    this.keyActionCallbacks.forEach((cb) => cb(action));
  }
}
