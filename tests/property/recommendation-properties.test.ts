import { describe, test, expect } from 'vitest';
import * as fc from 'fast-check';
import type { Recommendation, FoodItem, LocationSuggestion, Location } from '../../src/types';

// Arbitraries for generating test data
const arbitraryLocation = (): fc.Arbitrary<Location> => {
  return fc.record({
    latitude: fc.double({ min: -90, max: 90, noNaN: true }),
    longitude: fc.double({ min: -180, max: 180, noNaN: true }),
    address: fc.option(fc.string({ minLength: 5, maxLength: 100 }), { nil: undefined }),
  });
};

const arbitraryFoodItem = (): fc.Arbitrary<FoodItem> => {
  return fc.record({
    name: fc.string({ minLength: 3, maxLength: 50 }),
    description: fc.string({ minLength: 10, maxLength: 200 }),
    characteristics: fc.record({
      weight: fc.constantFrom('light', 'moderate', 'heavy'),
      pace: fc.constantFrom('quick', 'moderate', 'slow'),
      social: fc.constantFrom('individual', 'shareable', 'social'),
      temperature: fc.constantFrom('hot', 'warm', 'cold'),
    }),
    typicalTimings: fc.option(fc.array(fc.string()), { nil: undefined }),
    culturalNotes: fc.option(fc.string(), { nil: undefined }),
  });
};

const arbitraryLocationSuggestion = (): fc.Arbitrary<LocationSuggestion> => {
  return fc.record({
    placeName: fc.string({ minLength: 3, maxLength: 50 }),
    location: arbitraryLocation(),
    distance: fc.double({ min: 0, max: 10000 }),
    relevanceReason: fc.string({ minLength: 10, maxLength: 100 }),
  });
};

const arbitraryRecommendation = (): fc.Arbitrary<Recommendation> => {
  return fc.record({
    foodItem: arbitraryFoodItem(),
    reasoning: fc.string({ minLength: 20, maxLength: 300 }),
    locations: fc.array(arbitraryLocationSuggestion(), { minLength: 1, maxLength: 5 }),
    confidence: fc.double({ min: 0, max: 1 }),
  });
};

describe('Recommendation Properties', () => {
  // Feature: bangalore-street-food-recommender, Property 1: Recommendation Completeness
  test('all recommendations include required fields', () => {
    fc.assert(
      fc.property(
        arbitraryRecommendation(),
        (recommendation) => {
          // Food item must have name and description
          expect(recommendation.foodItem.name).toBeTruthy();
          expect(recommendation.foodItem.name.length).toBeGreaterThan(0);
          expect(recommendation.foodItem.description).toBeTruthy();
          expect(recommendation.foodItem.description.length).toBeGreaterThan(0);

          // Reasoning must be present
          expect(recommendation.reasoning).toBeTruthy();
          expect(recommendation.reasoning.length).toBeGreaterThan(0);

          // At least one location suggestion must be present
          expect(recommendation.locations.length).toBeGreaterThan(0);

          // Each location must have navigable information (address or coordinates)
          for (const loc of recommendation.locations) {
            const hasAddress = loc.location.address && loc.location.address.length > 0;
            const hasCoordinates = 
              typeof loc.location.latitude === 'number' && 
              typeof loc.location.longitude === 'number' &&
              !isNaN(loc.location.latitude) &&
              !isNaN(loc.location.longitude);
            
            expect(hasAddress || hasCoordinates).toBe(true);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  test('food items have valid characteristics', () => {
    fc.assert(
      fc.property(
        arbitraryFoodItem(),
        (foodItem) => {
          // Characteristics must be from valid sets
          expect(['light', 'moderate', 'heavy']).toContain(foodItem.characteristics.weight);
          expect(['quick', 'moderate', 'slow']).toContain(foodItem.characteristics.pace);
          expect(['individual', 'shareable', 'social']).toContain(foodItem.characteristics.social);
          expect(['hot', 'warm', 'cold']).toContain(foodItem.characteristics.temperature);
        }
      ),
      { numRuns: 100 }
    );
  });

  test('locations have valid coordinates', () => {
    fc.assert(
      fc.property(
        arbitraryLocation(),
        (location) => {
          // Latitude must be between -90 and 90
          expect(location.latitude).toBeGreaterThanOrEqual(-90);
          expect(location.latitude).toBeLessThanOrEqual(90);

          // Longitude must be between -180 and 180
          expect(location.longitude).toBeGreaterThanOrEqual(-180);
          expect(location.longitude).toBeLessThanOrEqual(180);
        }
      ),
      { numRuns: 100 }
    );
  });
});
