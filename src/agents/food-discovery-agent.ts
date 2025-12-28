import type { Location } from '../types.js';
import { RestaurantDataService } from '../restaurant-data-service.js';
import { OpenStreetMapService } from '../services/openstreetmap-service.js';

export interface FoodEntity {
  name: string;
  type: 'restaurant' | 'street_vendor' | 'food_stall' | 'food_cart';
  location: Location;
  signals: string[];
  specialties: string[];
  source: string;
  metadata: {
    rating?: number;
    priceRange?: string;
    cuisines?: string[];
    distance?: number;
  };
}

/**
 * Food Discovery Agent
 * Purpose: Aggregate food sources from multiple APIs
 * Collects signals, does NOT rank or filter
 */
export class FoodDiscoveryAgent {
  private restaurantService: RestaurantDataService;
  private osmService: OpenStreetMapService;

  constructor() {
    this.restaurantService = new RestaurantDataService();
    this.osmService = new OpenStreetMapService();
  }

  /**
   * Discover all food sources near location
   * Uses OpenStreetMap API (free, no API key!) + local database
   */
  async discoverFoodSources(
    location: Location,
    radiusKm: number = 5
  ): Promise<FoodEntity[]> {
    const entities: FoodEntity[] = [];

    // Source 1: OpenStreetMap API (always available - free!)
    console.log('   🗺️  Fetching from OpenStreetMap API...');
    const osmPlaces = await this.fetchFromOpenStreetMap(location, radiusKm);
    entities.push(...osmPlaces);
    console.log(`   ✓ Found ${osmPlaces.length} places from OpenStreetMap`);

    // Source 2: Local restaurant database (primary source)
    const localRestaurants = this.getLocalRestaurants(location, radiusKm);
    entities.push(...localRestaurants);
    console.log(`   ✓ Found ${localRestaurants.length} places from local DB`);

    return entities;
  }

  /**
   * Fetch from OpenStreetMap API (FREE - No API key required!)
   */
  private async fetchFromOpenStreetMap(
    location: Location,
    radiusKm: number
  ): Promise<FoodEntity[]> {
    try {
      const radiusMeters = radiusKm * 1000;
      
      // Search for restaurants, cafes, fast food, and food courts
      const places = await this.osmService.searchNearby(
        location,
        radiusMeters
      );

      return places.map(place => {
        const placeType = place.amenity === 'fast_food' ? 'street_vendor' : 'restaurant';
        return {
          name: place.name,
          type: placeType as 'street_vendor' | 'restaurant',
          location: place.location,
          signals: this.generateSignalsFromOSM(place),
          specialties: this.inferSpecialtiesFromName(place.name, place.cuisines),
          source: 'openstreetmap',
          metadata: {
            cuisines: place.cuisines,
            distance: this.calculateDistance(location, place.location),
            priceRange: place.amenity === 'fast_food' ? '₹' : '₹₹',
          },
        };
      });
    } catch (error) {
      console.error('Error fetching from OpenStreetMap:', error);
      return [];
    }
  }

  /**
   * Generate signals from OpenStreetMap data
   */
  private generateSignalsFromOSM(place: {
    name: string;
    amenity: string;
    cuisines: string[];
  }): string[] {
    const signals: string[] = [];

    if (place.amenity === 'fast_food') {
      signals.push('quick service', 'affordable', 'budget-friendly');
    }

    if (place.amenity === 'cafe') {
      signals.push('casual dining', 'beverages');
    }

    if (place.cuisines.some(c => c.toLowerCase().includes('street'))) {
      signals.push('street food specialist');
    }

    if (place.cuisines.some(c => c.toLowerCase().includes('indian'))) {
      signals.push('local cuisine');
    }

    return signals;
  }

  /**
   * Infer specialties from name and cuisines
   */
  private inferSpecialtiesFromName(name: string, cuisines: string[]): string[] {
    const specialties: string[] = [];
    const nameLower = name.toLowerCase();

    // Common food keywords
    const foodKeywords: Record<string, string[]> = {
      'dosa': ['dosa', 'masala dosa'],
      'biryani': ['biryani'],
      'chaat': ['chaat', 'pani puri'],
      'idli': ['idli', 'vada'],
      'kebab': ['kebab'],
      'shawarma': ['shawarma'],
      'momos': ['momos'],
      'pizza': ['pizza'],
      'burger': ['burger'],
      'sandwich': ['sandwich'],
      'coffee': ['coffee'],
      'tea': ['tea', 'chai'],
    };

    for (const [key, items] of Object.entries(foodKeywords)) {
      if (nameLower.includes(key)) {
        specialties.push(...items);
      }
    }

    // Add from cuisines
    cuisines.forEach(cuisine => {
      const cuisineLower = cuisine.toLowerCase();
      if (cuisineLower.includes('indian')) specialties.push('indian cuisine');
      if (cuisineLower.includes('street')) specialties.push('street food');
      if (cuisineLower.includes('fast')) specialties.push('quick meals');
      if (!specialties.includes(cuisine)) specialties.push(cuisine);
    });

    if (specialties.length === 0) {
      specialties.push('local cuisine');
    }

    return [...new Set(specialties)]; // Remove duplicates
  }

  /**
   * Convert Foursquare price level to our format (kept for compatibility)
   */
  private convertFoursquarePrice(priceLevel?: number): string {
    if (priceLevel === undefined) return '₹₹';
    if (priceLevel === 1) return '₹';
    if (priceLevel === 2) return '₹₹';
    if (priceLevel === 3) return '₹₹₹';
    return '₹₹₹₹';
  }

  /**
   * Get restaurants from local database
   */
  private getLocalRestaurants(location: Location, radiusKm: number): FoodEntity[] {
    const restaurants = this.restaurantService.getRestaurantsNearLocation(
      location,
      radiusKm
    );

    return restaurants.map(r => {
      const distance = this.calculateDistance(location, r.location);
      
      return {
        name: r.name,
        type: 'restaurant' as const,
        location: r.location,
        signals: this.generateSignals(r),
        specialties: r.specialties,
        source: 'local_database',
        metadata: {
          rating: r.rating,
          priceRange: this.convertPriceRange(r.priceRange),
          cuisines: r.cuisines,
          distance: distance * 1000, // Convert km to meters
        },
      };
    });
  }

  /**
   * Convert price range to rupee format
   */
  private convertPriceRange(priceRange?: string): string {
    if (!priceRange) return '₹₹';
    if (priceRange === 'budget') return '₹';
    if (priceRange === 'moderate') return '₹₹';
    if (priceRange === 'premium') return '₹₹₹';
    return '₹₹';
  }

  /**
   * Generate behavioral signals from restaurant data
   */
  private generateSignals(restaurant: any): string[] {
    const signals: string[] = [];

    if (restaurant.rating && restaurant.rating >= 4.5) {
      signals.push('highly rated');
    }
    if (restaurant.priceRange === '₹' || restaurant.priceRange === '₹₹') {
      signals.push('affordable');
    }
    if (restaurant.priceRange === '₹₹₹₹') {
      signals.push('premium');
    }
    if (restaurant.specialties.length > 5) {
      signals.push('diverse menu');
    }
    if (restaurant.cuisines.includes('Street Food')) {
      signals.push('street food specialist');
    }

    return signals;
  }

  /**
   * Calculate distance between two locations (returns kilometers)
   */
  private calculateDistance(
    loc1: Location,
    loc2: Location
  ): number {
    const R = 6371; // Earth's radius in km
    const dLat = this.toRad(loc2.latitude - loc1.latitude);
    const dLon = this.toRad(loc2.longitude - loc1.longitude);

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(loc1.latitude)) *
        Math.cos(this.toRad(loc2.latitude)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Returns distance in kilometers
  }

  private toRad(degrees: number): number {
    return degrees * (Math.PI / 180);
  }
}
