import type { Location } from '../types.js';

interface PlaceResult {
  name: string;
  vicinity: string;
  geometry: {
    location: {
      lat: number;
      lng: number;
    };
  };
  rating?: number;
  price_level?: number;
  types: string[];
  place_id: string;
}

interface GooglePlacesResponse {
  results: PlaceResult[];
  status: string;
}

/**
 * Google Places Service
 * Fetches real restaurant data from Google Places API
 */
export class GooglePlacesService {
  private apiKey: string | undefined;
  private baseUrl = 'https://maps.googleapis.com/maps/api/place';

  constructor(apiKey?: string) {
    this.apiKey = apiKey || process.env.GOOGLE_PLACES_API_KEY;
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
    keyword: string = 'street food'
  ): Promise<Array<{
    name: string;
    address: string;
    location: Location;
    rating?: number;
    priceLevel?: number;
    types: string[];
    placeId: string;
  }>> {
    if (!this.apiKey) {
      console.log('⚠️  Google Places API key not configured');
      return [];
    }

    try {
      const url = new URL(`${this.baseUrl}/nearbysearch/json`);
      url.searchParams.append('location', `${location.latitude},${location.longitude}`);
      url.searchParams.append('radius', radius.toString());
      url.searchParams.append('keyword', keyword);
      url.searchParams.append('type', 'restaurant');
      url.searchParams.append('key', this.apiKey);

      const response = await fetch(url.toString());
      
      if (!response.ok) {
        console.error('Google Places API error:', response.statusText);
        return [];
      }

      const data = await response.json() as GooglePlacesResponse;

      if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
        console.error('Google Places API status:', data.status);
        return [];
      }

      return data.results.map(place => ({
        name: place.name,
        address: place.vicinity,
        location: {
          latitude: place.geometry.location.lat,
          longitude: place.geometry.location.lng,
          address: place.vicinity,
        },
        rating: place.rating,
        priceLevel: place.price_level,
        types: place.types,
        placeId: place.place_id,
      }));
    } catch (error) {
      console.error('Error fetching from Google Places:', error);
      return [];
    }
  }

  /**
   * Get place details
   */
  async getPlaceDetails(placeId: string): Promise<any> {
    if (!this.apiKey) {
      return null;
    }

    try {
      const url = new URL(`${this.baseUrl}/details/json`);
      url.searchParams.append('place_id', placeId);
      url.searchParams.append('fields', 'name,formatted_address,rating,price_level,opening_hours,photos');
      url.searchParams.append('key', this.apiKey);

      const response = await fetch(url.toString());
      
      if (!response.ok) {
        return null;
      }

      const data = await response.json() as { result: any };
      return data.result;
    } catch (error) {
      console.error('Error fetching place details:', error);
      return null;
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
