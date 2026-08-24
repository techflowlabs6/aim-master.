/**
 * Unit Tests - GameState
 */

import { describe, it, expect } from 'vitest';
import { GameState } from '../core/GameState';

describe('GameState State Machine', () => {
  it('initializes in MENU state by default', () => {
    const state = new GameState();
    expect(state.current).toBe('MENU');
    expect(state.is('MENU')).toBe(true);
  });

  it('allows legal state transitions', () => {
    const state = new GameState();
    expect(state.transitionTo('PLAYING')).toBe(true);
    expect(state.current).toBe('PLAYING');

    expect(state.transitionTo('PAUSED')).toBe(true);
    expect(state.current).toBe('PAUSED');

    expect(state.transitionTo('PLAYING')).toBe(true);
    expect(state.current).toBe('PLAYING');

    expect(state.transitionTo('GAME_OVER')).toBe(true);
    expect(state.current).toBe('GAME_OVER');

    expect(state.transitionTo('MENU')).toBe(true);
    expect(state.current).toBe('MENU');
  });

  it('blocks illegal state transitions', () => {
    const state = new GameState('MENU');
    expect(state.transitionTo('PAUSED')).toBe(false);
    expect(state.current).toBe('MENU');

    expect(state.transitionTo('GAME_OVER')).toBe(false);
    expect(state.current).toBe('MENU');
  });

  it('notifies subscribers on state change', () => {
    const state = new GameState('MENU');
    let notifiedFrom = '';
    let notifiedTo = '';

    state.subscribe((from, to) => {
      notifiedFrom = from;
      notifiedTo = to;
    });

    state.transitionTo('PLAYING');
    expect(notifiedFrom).toBe('MENU');
    expect(notifiedTo).toBe('PLAYING');
  });
});
