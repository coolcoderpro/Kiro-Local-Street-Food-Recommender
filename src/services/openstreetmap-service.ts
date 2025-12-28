import type { Location } from '../types.js';

/**
 * OpenStreetMap Service (via Overpass API)
 * Completely free, no API key required!
 * Documentation: https://wiki.openstreetmap.org/wiki/Overpass_API
 */
export class OpenStreetMapService {
  private overpassUrl = 'https://overpass-api.de/api/interpreter';
  private maxRetries = 3;
  private retryDelay = 2000; // 2 seconds between retries

  /**
   * Fetch with retry logic and longer timeout
   */
  private async fetchWithRetry(
    url: string,
    options: RequestInit,
    retries: number = this.maxRetries
  ): Promise<Response> {
    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        console.log(`   🔄 Attempt ${attempt}/${retries}...`);
        
        // Create abort controller with 60 second timeout
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 60000);
        
        const response = await fetch(url, {
          ...options,
          signal: controller.signal,
        });
        
        clearTimeout(timeoutId);
        
        if (response.ok) {
          console.log(`   ✅ Success on attempt ${attempt}`);
          return response;
        }
        
        console.log(`   ⚠️  Attempt ${attempt} failed: ${response.statusText}`);
        
        // If not the last attempt, wait before retrying
        if (attempt < retries) {
          console.log(`   ⏳ Waiting ${this.retryDelay / 1000}s before retry...`);
          await new Promise(resolve => setTimeout(resolve, this.retryDelay));
        }
      } catch (error: any) {
        if (error.name === 'AbortError') {
          console.log(`   ⏱️  Attempt ${attempt} timed out after 60s`);
        } else {
          console.log(`   ❌ Attempt ${attempt} error:`, error.message);
        }
        
        // If not the last attempt, wait before retrying
        if (attempt < retries) {
          console.log(`   ⏳ Waiting ${this.retryDelay / 1000}s before retry...`);
          await new Promise(resolve => setTimeout(resolve, this.retryDelay));
        } else {
          throw error;
        }
      }
    }
    
    throw new Error(`Failed after ${retries} attempts`);
  }

  /**
   * Search for restaurants and food places near a location
   */
  async searchNearby(
    location: Location,
    radius: number = 2000 // 2km default
  ): Promise<Array<{
    name: string;
    address: string;
    location: Location;
    cuisines: string[];
    amenity: string;
    osmId: string;
  }>> {
    try {
      // Increased timeout to 60 seconds for better reliability
      const query = `
        [out:json][timeout:60];
        node["amenity"="restaurant"](around:${radius},${location.latitude},${location.longitude});
        out body;
      `;

      const response = await this.fetchWithRetry(this.overpassUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: `data=${encodeURIComponent(query)}`,
      });

      const data = await response.json() as {
        elements: Array<{
          type: string;
          id: number;
          lat?: number;
          lon?: number;
          tags?: {
            name?: string;
            'addr:street'?: string;
            'addr:housenumber'?: string;
            'addr:city'?: string;
            cuisine?: string;
            amenity?: string;
          };
        }>;
      };

      // Filter and map results
      const places = data.elements
        .filter(el => el.tags?.name && el.lat && el.lon)
        .map(el => {
          const tags = el.tags!;
          const street = tags['addr:street'] || '';
          const houseNumber = tags['addr:housenumber'] || '';
          const city = tags['addr:city'] || 'Bangalore';
          
          const address = [houseNumber, street, city]
            .filter(Boolean)
            .join(', ') || 'Bangalore';

          // Parse cuisines (can be semicolon-separated)
          const cuisines = tags.cuisine
            ? tags.cuisine.split(';').map(c => c.trim())
            : ['restaurant'];

          return {
            name: tags.name!,
            address,
            location: {
              latitude: el.lat!,
              longitude: el.lon!,
              address,
            },
            cuisines,
            amenity: tags.amenity || 'restaurant',
            osmId: `${el.type}/${el.id}`,
          };
        });

      console.log(`✓ Found ${places.length} places from OpenStreetMap`);
      return places;
    } catch (error) {
      console.error('Error fetching from OpenStreetMap:', error);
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
    cuisines: string[];
  }>> {
    try {
      // Increased timeout to 60 seconds for better reliability
      const query = `
        [out:json][timeout:60];
        (
          node["amenity"~"restaurant|cafe|fast_food|food_court"]["cuisine"~"${foodType}",i](around:${radius},${location.latitude},${location.longitude});
          way["amenity"~"restaurant|cafe|fast_food|food_court"]["cuisine"~"${foodType}",i](around:${radius},${location.latitude},${location.longitude});
          node["amenity"~"restaurant|cafe|fast_food|food_court"]["name"~"${foodType}",i](around:${radius},${location.latitude},${location.longitude});
          way["amenity"~"restaurant|cafe|fast_food|food_court"]["name"~"${foodType}",i](around:${radius},${location.latitude},${location.longitude});
        );
        out body;
        >;
        out skel qt;
      `;

      const response = await this.fetchWithRetry(this.overpassUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: `data=${encodeURIComponent(query)}`,
      });

      const data = await response.json() as {
        elements: Array<{
          type: string;
          id: number;
          lat?: number;
          lon?: number;
          tags?: {
            name?: string;
            'addr:street'?: string;
            'addr:housenumber'?: string;
            'addr:city'?: string;
            cuisine?: string;
            amenity?: string;
          };
        }>;
      };

      return data.elements
        .filter(el => el.tags?.name && el.lat && el.lon)
        .map(el => {
          const tags = el.tags!;
          const street = tags['addr:street'] || '';
          const houseNumber = tags['addr:housenumber'] || '';
          const city = tags['addr:city'] || 'Bangalore';
          
          const address = [houseNumber, street, city]
            .filter(Boolean)
            .join(', ') || 'Bangalore';

          const cuisines = tags.cuisine
            ? tags.cuisine.split(';').map(c => c.trim())
            : [tags.amenity || 'restaurant'];

          return {
            name: tags.name!,
            address,
            location: {
              latitude: el.lat!,
              longitude: el.lon!,
              address,
            },
            cuisines,
          };
        });
    } catch (error) {
      console.error('Error fetching from OpenStreetMap:', error);
      return [];
    }
  }
}
