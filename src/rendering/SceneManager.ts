/**
 * Aim Master - Three.js 3D Background Scene
 * Renders an animated neon cyber grid horizon with floating embers.
 */

import * as THREE from 'three';
import { CameraManager } from './CameraManager';
import { ResponsiveManager } from '../core/ResponsiveManager';
import { ThemeConfig } from '../config/Config';

export class SceneManager {
  private container: HTMLElement;
  private scene: THREE.Scene;
  private renderer: THREE.WebGLRenderer;
  public cameraManager: CameraManager;
  private responsiveManager: ResponsiveManager;

  private gridHelper!: THREE.GridHelper;
  private particlesMesh!: THREE.Points;
  private particlePositions!: Float32Array;

  constructor(container: HTMLElement) {
    this.container = container;
    this.responsiveManager = ResponsiveManager.getInstance();

    // 1. Scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x07090e);
    this.scene.fog = new THREE.FogExp2(0x07090e, 0.025);

    // 2. Camera Manager
    this.cameraManager = new CameraManager();

    // 3. WebGL Renderer
    this.renderer = new THREE.WebGLRenderer({
      antialias: false,
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.renderer.setPixelRatio(this.responsiveManager.dpr);
    this.renderer.setSize(this.responsiveManager.viewportWidth, this.responsiveManager.viewportHeight);

    const dom = this.renderer.domElement;
    dom.id = 'webgl-canvas';
    dom.style.position = 'absolute';
    dom.style.top = '0';
    dom.style.left = '0';
    dom.style.width = '100%';
    dom.style.height = '100%';
    dom.style.zIndex = '1';
    dom.style.pointerEvents = 'none';

    this.container.appendChild(dom);

    // 4. Construct Environment
    this.createHorizonGrid();
    this.createFloatingEmbers();
  }

  private createHorizonGrid(): void {
    const size = 120;
    const divisions = 60;
    this.gridHelper = new THREE.GridHelper(size, divisions, 0xfacc15, 0x1f293d);
    this.gridHelper.position.set(0, -10, -20);
    this.gridHelper.rotation.x = 0;
    this.scene.add(this.gridHelper);
  }

  private createFloatingEmbers(): void {
    const count = 180;
    const geometry = new THREE.BufferGeometry();
    this.particlePositions = new Float32Array(count * 3);

    for (let i = 0; i < count * 3; i += 3) {
      this.particlePositions[i] = (Math.random() - 0.5) * 60;
      this.particlePositions[i + 1] = Math.random() * 30 - 10;
      this.particlePositions[i + 2] = (Math.random() - 0.5) * 50 - 15;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(this.particlePositions, 3));

    const material = new THREE.PointsMaterial({
      color: 0xfacc15,
      size: 0.28,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
    });

    this.particlesMesh = new THREE.Points(geometry, material);
    this.scene.add(this.particlesMesh);
  }

  public applyTheme(theme: ThemeConfig): void {
    const hexBg = parseInt(theme.background.replace('#', '0x'), 16);
    this.scene.background = new THREE.Color(hexBg);
    if (this.scene.fog) {
      this.scene.fog.color = new THREE.Color(hexBg);
    }
  }

  public onResize(): void {
    const { viewportWidth, viewportHeight, dpr } = this.responsiveManager;
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(viewportWidth, viewportHeight);
    this.cameraManager.onResize(viewportWidth, viewportHeight);
  }

  public update(dt: number): void {
    this.cameraManager.update(dt);

    // Animate Grid Velocity
    if (this.gridHelper) {
      this.gridHelper.position.z += (dt / 1000) * 4.5;
      if (this.gridHelper.position.z > 0) {
        this.gridHelper.position.z = -2;
      }
    }

    // Animate Floating Embers
    if (this.particlesMesh && this.particlePositions) {
      const positions = this.particlePositions;
      const count = positions.length / 3;
      const deltaSec = dt / 1000;

      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        positions[i3 + 1] += deltaSec * 0.8;
        if (positions[i3 + 1] > 20) {
          positions[i3 + 1] = -10;
        }
      }
      this.particlesMesh.geometry.attributes.position.needsUpdate = true;
    }
  }

  public render(): void {
    this.renderer.render(this.scene, this.cameraManager.camera);
  }
}
