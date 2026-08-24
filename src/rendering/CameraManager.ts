/**
 * Aim Master - Dynamic Camera Manager
 */

import * as THREE from 'three';
import { ResponsiveManager } from '../core/ResponsiveManager';

export class CameraManager {
  public camera: THREE.PerspectiveCamera;
  private responsiveManager: ResponsiveManager;

  private shakeIntensity: number = 0;
  private shakeDecay: number = 5.0;
  private punchAmount: number = 0;
  private defaultZ: number = 18;

  constructor() {
    this.responsiveManager = ResponsiveManager.getInstance();
    const aspect = this.responsiveManager.aspectRatio;

    this.camera = new THREE.PerspectiveCamera(55, aspect, 0.1, 1000);
    this.camera.position.set(0, 0, this.defaultZ);
    this.camera.lookAt(0, 0, -10);
  }

  public triggerPunch(intensity: number = 0.25): void {
    this.punchAmount = intensity;
    this.shakeIntensity = intensity * 0.4;
  }

  public triggerShake(intensity: number = 0.2): void {
    this.shakeIntensity = intensity;
  }

  public onResize(width: number, height: number): void {
    this.camera.aspect = width / Math.max(1, height);
    this.camera.updateProjectionMatrix();
  }

  public update(dt: number): void {
    const deltaSec = dt / 1000;

    // Decay Punch
    if (this.punchAmount > 0) {
      this.punchAmount -= deltaSec * 3.0;
      if (this.punchAmount < 0) this.punchAmount = 0;
    }

    // Decay Shake
    if (this.shakeIntensity > 0) {
      this.shakeIntensity -= deltaSec * this.shakeDecay;
      if (this.shakeIntensity < 0) this.shakeIntensity = 0;
    }

    const shakeX = (Math.random() - 0.5) * this.shakeIntensity;
    const shakeY = (Math.random() - 0.5) * this.shakeIntensity;

    this.camera.position.x = shakeX;
    this.camera.position.y = shakeY;
    this.camera.position.z = this.defaultZ - this.punchAmount * 1.5;
  }
}
