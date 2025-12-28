import type { Location } from '../types.js';

/**
 * Foursquare Places Service
 * Free tier: 100,000 requests/month (no billing required!)
 * Get API key from: https://foursquare.com/developers/
 */
export class FoursquareService {
  private apiKey: string | undefined;
  private baseUrl = 'https://places-api.foursquare.com/places';

  constructor(apiKey?: string) {
    this.apiKey = apiKey || process.env.FOURSQUARE_API_KEY;
  }

  /**
   * Check if API is configured
   */
  isConfigured(): boolean {
    return !!this.apiKey;
  }

  /**
   * Search for restaurants near a location
   */
  async searchNearby(
    location: Location,
    radius: number = 2000, // 2km default
    query: string = 'street food'
  ): Promise<Array<{
    name: string;
    address: string;
    location: Location;
    rating?: number;
    priceLevel?: number;
    categories: string[];
    fsqId: string;
  }>> {
    if (!this.apiKey) {
      console.log('⚠️  Foursquare API key not configured');
      return [];
    }

    try {
      const url = new URL(`${this.baseUrl}/search`);
      url.searchParams.append('ll', `${location.latitude},${location.longitude}`);
      url.searchParams.append('radius', radius.toString());
      url.searchParams.append('query', query);
      url.searchParams.append('categories', '13000,13065'); // Food, Street Food
      url.searchParams.append('limit', '50');

      const response = await fetch(url.toString(), {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`, // New format: Bearer token
          'Accept': 'application/json',
          'Fsq-Version': '20241201', // Date-based versioning
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Foursquare API error:', response.status, response.statusText);
        console.error('Error details:', errorText);
        console.error('Request URL:', url.toString());
        return [];
      }

      const data = await response.json() as {
        results: Array<{
          fsq_id: string;
          name: string;
          location: {
            address?: string;
            locality?: string;
            region?: string;
            postcode?: string;
            formatted_address?: string;
          };
          geocodes: {
            main: {
              latitude: number;
              longitude: number;
            };
          };
          categories: Array<{
            id: number;
            name: string;
          }>;
          rating?: number;
          price?: number;
        }>;
      };

      return data.results.map(place => ({
        name: place.name,
        address: place.location.formatted_address || place.location.address || 'Bangalore',
        location: {
          latitude: place.geocodes.main.latitude,
          longitude: place.geocodes.main.longitude,
          address: place.location.formatted_address || place.location.address,
        },
        rating: place.rating ? place.rating / 2 : undefined, // Convert 0-10 to 0-5
        priceLevel: place.price,
        categories: place.categories.map(c => c.name),
        fsqId: place.fsq_id,
      }));
    } catch (error) {
      console.error('Error fetching from Foursquare:', error);
      return [];
    }
  }

  /**
   * Search for specific food types
   */
  async searchByFoodType(
    location: Location,
    foodType: string,
    radius: number = 2000
  ): Promise<Array<{
    name: string;
    address: string;
    location: Location;
    rating?: number;
  }>> {
    return this.searchNearby(location, radius, foodType);
  }
}
