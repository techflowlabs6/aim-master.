/**
 * Aim Master - High-Performance Game Loop
 */

export type UpdateCallback = (dt: number, time: number) => void;
export type RenderCallback = (interpolation: number) => void;

export class GameLoop {
  private updateFn: UpdateCallback;
  private renderFn: RenderCallback;
  private rafId: number | null = null;
  private isRunning: boolean = false;
  private lastTime: number = 0;
  private accumulatedTime: number = 0;
  private readonly fixedTimeStep: number = 1000 / 60; // 16.666ms

  private frameCount: number = 0;
  private lastFpsUpdate: number = 0;
  public currentFps: number = 60;

  constructor(updateFn: UpdateCallback, renderFn: RenderCallback) {
    this.updateFn = updateFn;
    this.renderFn = renderFn;
  }

  public start(): void {
    if (this.isRunning) return;
    this.isRunning = true;
    this.lastTime = performance.now();
    this.lastFpsUpdate = this.lastTime;
    this.frameCount = 0;
    this.accumulatedTime = 0;
    this.tick(this.lastTime);
  }

  public stop(): void {
    this.isRunning = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private tick = (currentTime: number): void => {
    if (!this.isRunning) return;

    let frameDelta = currentTime - this.lastTime;
    this.lastTime = currentTime;

    // Spiral-of-death clamp
    if (frameDelta > 250) {
      frameDelta = 250;
    }

    this.accumulatedTime += frameDelta;

    // Fixed update steps
    while (this.accumulatedTime >= this.fixedTimeStep) {
      this.updateFn(this.fixedTimeStep, currentTime);
      this.accumulatedTime -= this.fixedTimeStep;
    }

    // Render interpolation
    const alpha = this.accumulatedTime / this.fixedTimeStep;
    this.renderFn(alpha);

    // FPS Meter
    this.frameCount++;
    if (currentTime - this.lastFpsUpdate >= 1000) {
      this.currentFps = Math.round((this.frameCount * 1000) / (currentTime - this.lastFpsUpdate));
      this.frameCount = 0;
      this.lastFpsUpdate = currentTime;
    }

    this.rafId = requestAnimationFrame(this.tick);
  };
}
