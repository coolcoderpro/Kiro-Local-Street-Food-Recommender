import { describe, test, expect } from 'vitest';
import * as fc from 'fast-check';
import { TemporalContextProvider } from '../../src/temporal-context-provider';

describe('Temporal Context Properties', () => {
  const provider = new TemporalContextProvider();

  // Feature: bangalore-street-food-recommender, Property 9: Time Categorization
  test('all times are correctly categorized into time of day', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 23 }), // hour
        fc.integer({ min: 0, max: 59 }), // minute
        (hour, minute) => {
          const date = new Date();
          date.setHours(hour, minute, 0, 0);
          
          const timeOfDay = provider.getTimeOfDay(date);

          // Verify categorization based on hour
          if (hour >= 5 && hour < 11) {
            expect(timeOfDay).toBe('morning');
          } else if (hour >= 11 && hour < 16) {
            expect(timeOfDay).toBe('afternoon');
          } else if (hour >= 16 && hour < 20) {
            expect(timeOfDay).toBe('evening');
          } else {
            expect(timeOfDay).toBe('night');
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  test('time categorization is consistent for same hour', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 23 }),
        (hour) => {
          const date1 = new Date();
          date1.setHours(hour, 0, 0, 0);
          
          const date2 = new Date();
          date2.setHours(hour, 59, 59, 999);
          
          const timeOfDay1 = provider.getTimeOfDay(date1);
          const timeOfDay2 = provider.getTimeOfDay(date2);
          
          // Same hour should always give same category
          expect(timeOfDay1).toBe(timeOfDay2);
        }
      ),
      { numRuns: 100 }
    );
  });

  test('getCurrentContext returns valid temporal context', () => {
    const context = provider.getCurrentContext();
    
    expect(context.currentTime).toBeInstanceOf(Date);
    expect(['morning', 'afternoon', 'evening', 'night']).toContain(context.timeOfDay);
  });
});
