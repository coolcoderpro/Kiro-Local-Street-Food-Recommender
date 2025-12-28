import type { PlaceInfo, Location } from './types.js';

export class ExternalAPIClient {
  private cache: Map<string, { data: PlaceInfo[]; timestamp: number }> = new Map();
  private readonly CACHE_TTL = 15 * 60 * 1000; // 15 minutes

  async searchNearbyPlaces(location: Location, radius: number = 2000): Promise<PlaceInfo[]> {
    const cacheKey = `${Math.round(location.latitude * 100) / 100},${Math.round(location.longitude * 100) / 100}`;
    
    // Check cache
    const cached = this.cache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < this.CACHE_TTL) {
      return cached.data;
    }

    try {
      // For now, return mock data since we don't have API keys
      // In production, this would call Google Maps API or similar
      const mockPlaces: PlaceInfo[] = [
        {
          id: '1',
          name: 'Local Street Food Stall',
          location: { latitude: location.latitude + 0.001, longitude: location.longitude + 0.001 },
          types: ['restaurant', 'food'],
          rating: 4.5,
          userRatingsTotal: 120,
        },
      ];

      // Cache the result
      this.cache.set(cacheKey, { data: mockPlaces, timestamp: Date.now() });
      
      return mockPlaces;
    } catch (error) {
      console.error('Error fetching nearby places:', error);
      return [];
    }
  }

  async getPlaceDetails(placeId: string): Promise<PlaceInfo | null> {
    try {
      // Mock implementation
      return null;
    } catch (error) {
      console.error('Error fetching place details:', error);
      return null;
    }
  }
}
