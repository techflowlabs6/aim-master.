/**
 * Aim Master - Zero-Allocation Particle & Effects Engine
 */

export interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  decay: number;
}

export interface FloatingText {
  active: boolean;
  x: number;
  y: number;
  text: string;
  color: string;
  alpha: number;
  scale: number;
  vy: number;
  life: number;
}

export interface Shockwave {
  active: boolean;
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  alpha: number;
  speed: number;
}

export class EffectsManager {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;

  private particlePool: Particle[] = [];
  private textPool: FloatingText[] = [];
  private shockwavePool: Shockwave[] = [];

  private readonly MAX_PARTICLES = 250;
  private readonly MAX_TEXTS = 30;
  private readonly MAX_SHOCKWAVES = 15;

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
        fillText: () => {},
      } as unknown as CanvasRenderingContext2D);
    this.ctx = context;

    this.initPools();
  }

  private initPools(): void {
    for (let i = 0; i < this.MAX_PARTICLES; i++) {
      this.particlePool.push({
        active: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        size: 3,
        color: '#facc15',
        alpha: 1,
        decay: 1.5,
      });
    }

    for (let i = 0; i < this.MAX_TEXTS; i++) {
      this.textPool.push({
        active: false,
        x: 0,
        y: 0,
        text: '',
        color: '#ffffff',
        alpha: 1,
        scale: 1,
        vy: -40,
        life: 0.8,
      });
    }

    for (let i = 0; i < this.MAX_SHOCKWAVES; i++) {
      this.shockwavePool.push({
        active: false,
        x: 0,
        y: 0,
        radius: 0,
        maxRadius: 60,
        color: '#facc15',
        alpha: 1,
        speed: 180,
      });
    }
  }

  public spawnBurst(x: number, y: number, color: string = '#facc15', count: number = 20): void {
    let spawned = 0;
    for (const p of this.particlePool) {
      if (!p.active) {
        p.active = true;
        p.x = x;
        p.y = y;

        const angle = Math.random() * Math.PI * 2;
        const speed = 60 + Math.random() * 180;
        p.vx = Math.cos(angle) * speed;
        p.vy = Math.sin(angle) * speed;

        p.size = 2 + Math.random() * 4;
        p.color = color;
        p.alpha = 1.0;
        p.decay = 1.8 + Math.random() * 1.2;

        spawned++;
        if (spawned >= count) break;
      }
    }

    this.spawnShockwave(x, y, color);
  }

  public spawnFloatingText(x: number, y: number, text: string, color: string = '#facc15', ratingText?: string): void {
    const fullText = ratingText ? `${ratingText} ${text}` : text;

    for (const t of this.textPool) {
      if (!t.active) {
        t.active = true;
        t.x = x;
        t.y = y - 10;
        t.text = fullText;
        t.color = color;
        t.alpha = 1.0;
        t.scale = ratingText === 'PERFECT!' ? 1.3 : 1.0;
        t.vy = -55;
        t.life = 0.75;
        break;
      }
    }
  }

  public spawnShockwave(x: number, y: number, color: string = '#facc15'): void {
    for (const s of this.shockwavePool) {
      if (!s.active) {
        s.active = true;
        s.x = x;
        s.y = y;
        s.radius = 10;
        s.maxRadius = 75;
        s.color = color;
        s.alpha = 0.9;
        s.speed = 190;
        break;
      }
    }
  }

  public update(dt: number): void {
    const deltaSec = dt / 1000;

    for (const p of this.particlePool) {
      if (p.active) {
        p.x += p.vx * deltaSec;
        p.y += p.vy * deltaSec;
        p.vx *= 0.94;
        p.vy *= 0.94;
        p.alpha -= deltaSec * p.decay;

        if (p.alpha <= 0) {
          p.active = false;
        }
      }
    }

    for (const t of this.textPool) {
      if (t.active) {
        t.y += t.vy * deltaSec;
        t.life -= deltaSec;
        t.alpha = Math.max(0, t.life / 0.75);

        if (t.life <= 0) {
          t.active = false;
        }
      }
    }

    for (const s of this.shockwavePool) {
      if (s.active) {
        s.radius += s.speed * deltaSec;
        s.alpha = 1 - s.radius / s.maxRadius;

        if (s.radius >= s.maxRadius || s.alpha <= 0) {
          s.active = false;
        }
      }
    }
  }

  public render(): void {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Render Shockwaves
    for (const s of this.shockwavePool) {
      if (s.active && s.alpha > 0) {
        this.ctx.save();
        this.ctx.beginPath();
        this.ctx.arc(s.x, s.y, Math.max(0, s.radius), 0, Math.PI * 2);
        this.ctx.strokeStyle = s.color;
        this.ctx.globalAlpha = Math.max(0, Math.min(1, s.alpha * 0.7));
        this.ctx.lineWidth = 2.5;
        this.ctx.stroke();
        this.ctx.restore();
      }
    }

    // Render Particles
    for (const p of this.particlePool) {
      if (p.active && p.alpha > 0) {
        this.ctx.save();
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        this.ctx.fillStyle = p.color;
        this.ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));
        this.ctx.fill();
        this.ctx.restore();
      }
    }

    // Render Floating Text
    for (const t of this.textPool) {
      if (t.active && t.alpha > 0) {
        this.ctx.save();
        this.ctx.font = `800 ${Math.round(14 * t.scale)}px "JetBrains Mono", monospace`;
        this.ctx.fillStyle = t.color;
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.globalAlpha = Math.max(0, Math.min(1, t.alpha));
        this.ctx.shadowColor = t.color;
        this.ctx.shadowBlur = 10;
        this.ctx.fillText(t.text, t.x, t.y);
        this.ctx.restore();
      }
    }
  }

  public clear(): void {
    this.particlePool.forEach((p) => (p.active = false));
    this.textPool.forEach((t) => (t.active = false));
    this.shockwavePool.forEach((s) => (s.active = false));
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }
}
