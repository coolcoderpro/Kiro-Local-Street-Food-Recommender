import type { Location } from './types.js';
import { BANGALORE_RESTAURANTS, type Restaurant } from './expanded-restaurant-data.js';

export type { Restaurant };

export class RestaurantDataService {
  private restaurants: Restaurant[] = BANGALORE_RESTAURANTS;

  /**
   * Get restaurants near a location
   */
  getRestaurantsNearLocation(location: Location, radiusKm: number = 5): Restaurant[] {
    return this.restaurants.filter(restaurant => {
      const distance = this.calculateDistance(
        location.latitude,
        location.longitude,
        restaurant.location.latitude,
        restaurant.location.longitude
      );
      return distance <= radiusKm;
    });
  }

  /**
   * Get restaurants by neighborhood
   */
  getRestaurantsByNeighborhood(neighborhood: string): Restaurant[] {
    const normalizedNeighborhood = neighborhood.toLowerCase().trim();
    return this.restaurants.filter(
      r => r.neighborhood.toLowerCase() === normalizedNeighborhood
    );
  }

  /**
   * Get restaurants by cuisine type
   */
  getRestaurantsByCuisine(cuisine: string): Restaurant[] {
    const normalizedCuisine = cuisine.toLowerCase();
    return this.restaurants.filter(r =>
      r.cuisines.some(c => c.toLowerCase().includes(normalizedCuisine))
    );
  }

  /**
   * Get all unique cuisines available
   */
  getAllCuisines(): string[] {
    const cuisines = new Set<string>();
    this.restaurants.forEach(r => {
      r.cuisines.forEach(c => cuisines.add(c));
    });
    return Array.from(cuisines).sort();
  }

  /**
   * Get all unique food specialties
   */
  getAllSpecialties(): string[] {
    const specialties = new Set<string>();
    this.restaurants.forEach(r => {
      r.specialties.forEach(s => specialties.add(s));
    });
    return Array.from(specialties).sort();
  }

  /**
   * Get restaurants by specialty
   */
  getRestaurantsBySpecialty(specialty: string): Restaurant[] {
    const normalizedSpecialty = specialty.toLowerCase();
    return this.restaurants.filter(r =>
      r.specialties.some(s => s.toLowerCase().includes(normalizedSpecialty))
    );
  }

  /**
   * Calculate distance between two coordinates using Haversine formula
   */
  private calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number {
    const R = 6371; // Earth's radius in km
    const dLat = this.toRad(lat2 - lat1);
    const dLon = this.toRad(lon2 - lon1);

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) *
        Math.cos(this.toRad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private toRad(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  /**
   * Get all restaurants
   */
  getAllRestaurants(): Restaurant[] {
    return this.restaurants;
  }
}
