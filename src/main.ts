/**
 * Aim Master - Application Bootstrap
 */

import './index.css';
import { Game } from './core/Game';

document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('app');
  if (!container) {
    throw new Error('Application container #app not found');
  }

  // Initialize Game Orchestrator
  Game.getInstance(container);
});
