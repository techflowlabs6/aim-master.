# AIM MASTER 🎯

[![Vite](https://img.shields.io/badge/Vite-8.x-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL-000000?style=for-the-badge&logo=three.js&logoColor=white)](https://threejs.org/)
[![Vitest](https://img.shields.io/badge/Vitest-Passing-green?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev/)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](https://opensource.org/licenses/MIT)

> **High-Speed 60 FPS Aiming & Kinetic Precision Trainer.** Test pixel accuracy, strike concentric bullseyes, chain 10x combo multipliers, evade hazard decoys, and conquer 8 escalating difficulty tiers.

---

## 🕹️ Game Features

- 🎯 **Concentric 3-Ring Bullseye Scoring**: Dead center hits award +100 Bullseye bonus; inner rings award +50; rapid strikes award +50 fast bonuses.
- ⚡ **Combo Multiplier Engine**: Consecutive hits scale your multiplier from 1x up to 10x. Missing resets the streak.
- 🚫 **Hazard Decoy Nodes (✕)**: Red hazard decoys inflict -150 point penalties and break combo streaks.
- 🏆 **8-Tier Progression Curve**: Target sizes shrink from 96px down to 44px, lifetimes decay from 2500ms down to 1000ms, and moving target velocities increase up to 160px/s.
- 📐 **Universal Dynamic Viewport (`100dvh`)**: Zero global scrollbars, automatic safe-area notch compensation (`--safe-top/bottom/left/right`), responsive bounds across 320px micro-phones to 3440px ultrawide monitors.
- 🛡️ **Zero-Latency Pointer & Touch Isolation**: 450ms synthetic touch-click bleed-through shield and UI element bypass filtering.
- 🎵 **100% Procedural Web Audio Engine**: Zero external MP3 downloads. Custom synthesized bullseye pings, chords, and ambient pulses.
- 🌌 **Three.js 3D Cyber Environment**: Animated cyber gold grid horizon, floating embers, and combo punch impulse physics.
- 💾 **Versioned Local Storage**: Safe record tracking, custom settings, and in-memory fallback.

---

## 🕹️ Game Modes

- ⚡ **Classic Rush**: 45-second score attack with escalating 8-tier progression.
- 🎯 **Precision Drill**: 35-second precision test where misses incur -50 point penalties.
- 🚀 **Speed Blitz**: 30-second high-velocity sprint with tight reaction windows.
- 🛡️ **Survival**: 3 Lives. Every miss or hazard node costs a heart.

---

## 🚀 Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Run local dev server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 3. Run automated tests & linter
```bash
npm run lint
npm test
```

### 4. Build for production
```bash
npm run build
```

---

## 🐳 Docker Deployment

Run Aim Master in a hardened, unprivileged container:

```bash
docker compose up --build -d
```
Access the application at [http://localhost:8080](http://localhost:8080).

---

## ⌨️ Desktop Keyboard Shortcuts

- <kbd>Space</kbd> — Start Game / Resume / Instant Restart
- <kbd>P</kbd> or <kbd>Esc</kbd> — Pause Game / Resume
- <kbd>R</kbd> — Instant Quick Restart
- <kbd>M</kbd> — Mute / Unmute Sound

---

## 📄 License

MIT License © 2026. Built with ❤️ for speed & precision.
