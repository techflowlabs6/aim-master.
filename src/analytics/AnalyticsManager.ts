/**
 * Aim Master - Analytics & Privacy Manager
 */

export class AnalyticsManager {
  private static instance: AnalyticsManager | null = null;

  private constructor() {}

  public static getInstance(): AnalyticsManager {
    if (!AnalyticsManager.instance) {
      AnalyticsManager.instance = new AnalyticsManager();
    }
    return AnalyticsManager.instance;
  }

  public track(eventName: string, params: Record<string, unknown> = {}): void {
    if (import.meta.env.DEV) {
      console.log(`[Analytics] ${eventName}`, params);
    }
  }
}
