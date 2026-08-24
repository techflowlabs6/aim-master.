/**
 * Aim Master - Strict State Machine
 */

export type StateName = 'MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

export type StateChangeCallback = (from: StateName, to: StateName) => void;

export class GameState {
  private currentState: StateName;
  private listeners: Set<StateChangeCallback> = new Set();

  private readonly VALID_TRANSITIONS: Record<StateName, StateName[]> = {
    MENU: ['PLAYING'],
    PLAYING: ['PAUSED', 'GAME_OVER', 'MENU'],
    PAUSED: ['PLAYING', 'MENU', 'GAME_OVER'],
    GAME_OVER: ['PLAYING', 'MENU'],
  };

  constructor(initialState: StateName = 'MENU') {
    this.currentState = initialState;
  }

  public get current(): StateName {
    return this.currentState;
  }

  public is(state: StateName): boolean {
    return this.currentState === state;
  }

  public transitionTo(nextState: StateName): boolean {
    if (this.currentState === nextState) return true;

    const allowed = this.VALID_TRANSITIONS[this.currentState];
    if (!allowed || !allowed.includes(nextState)) {
      console.warn(`[GameState] Illegal state transition attempted: ${this.currentState} -> ${nextState}`);
      return false;
    }

    const previous = this.currentState;
    this.currentState = nextState;
    this.notify(previous, nextState);
    return true;
  }

  public subscribe(callback: StateChangeCallback): () => void {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  private notify(from: StateName, to: StateName): void {
    this.listeners.forEach((cb) => cb(from, to));
  }
}
