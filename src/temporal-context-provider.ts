import type { TemporalContext } from './types.js';

export class TemporalContextProvider {
  /**
   * Get current temporal context including time and time of day category
   */
  getCurrentContext(): TemporalContext {
    const currentTime = new Date();
    const timeOfDay = this.categorizeTimeOfDay(currentTime);

    return {
      currentTime,
      timeOfDay,
    };
  }

  /**
   * Categorize time into morning, afternoon, evening, or night
   * Morning: 5 AM - 11 AM
   * Afternoon: 11 AM - 4 PM
   * Evening: 4 PM - 8 PM
   * Night: 8 PM - 5 AM
   */
  private categorizeTimeOfDay(time: Date): 'morning' | 'afternoon' | 'evening' | 'night' {
    const hour = time.getHours();

    if (hour >= 5 && hour < 11) {
      return 'morning';
    } else if (hour >= 11 && hour < 16) {
      return 'afternoon';
    } else if (hour >= 16 && hour < 20) {
      return 'evening';
    } else {
      return 'night';
    }
  }

  /**
   * Get time of day category for a specific time (useful for testing)
   */
  getTimeOfDay(time: Date): 'morning' | 'afternoon' | 'evening' | 'night' {
    return this.categorizeTimeOfDay(time);
  }
}
