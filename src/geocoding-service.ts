import type { Location } from './types.js';

interface NeighborhoodCoordinates {
  [key: string]: { latitude: number; longitude: number };
}

export class GeocodingService {
  private neighborhoodCoordinates: NeighborhoodCoordinates = {
    // Central / Commercial Areas
    'mg road': { latitude: 12.9716, longitude: 77.5946 },
    'brigade road': { latitude: 12.9716, longitude: 77.6079 },
    'church street': { latitude: 12.9730, longitude: 77.6080 },
    'commercial street': { latitude: 12.9817, longitude: 77.6082 },
    'cubbon park': { latitude: 12.9762, longitude: 77.5929 },
    
    // Traditional South Bengaluru
    'vv puram': { latitude: 12.9350, longitude: 77.5700 },
    'basavanagudi': { latitude: 12.9423, longitude: 77.5742 },
    'jayanagar': { latitude: 12.9250, longitude: 77.5838 },
    'banashankari': { latitude: 12.9250, longitude: 77.5487 },
    'jp nagar': { latitude: 12.9081, longitude: 77.5858 },
    'chamarajpet': { latitude: 12.9600, longitude: 77.5750 },
    
    // Residential + Student Areas
    'btm layout': { latitude: 12.9165, longitude: 77.6101 },
    'koramangala': { latitude: 12.9352, longitude: 77.6245 },
    'hsr layout': { latitude: 12.9121, longitude: 77.6446 },
    'indiranagar': { latitude: 12.9719, longitude: 77.6412 },
    
    // Old Market / Heritage Areas
    'shivajinagar': { latitude: 13.0050, longitude: 77.6050 },
    'mosque road': { latitude: 12.9850, longitude: 77.6200 },
    'kr market': { latitude: 12.9591, longitude: 77.5750 },
    'chickpet': { latitude: 12.9698, longitude: 77.5800 },
    'avenue road': { latitude: 12.9850, longitude: 77.5950 },
    
    // North & West Bengaluru
    'malleshwaram': { latitude: 13.0029, longitude: 77.5705 },
    'rajajinagar': { latitude: 12.9915, longitude: 77.5526 },
    'yeshwanthpur': { latitude: 13.0280, longitude: 77.5385 },
    'vijayanagar': { latitude: 12.9698, longitude: 77.5312 },
    'mahalakshmi layout': { latitude: 12.9779, longitude: 77.5154 },
    
    // IT / Tech Corridor Areas
    'whitefield': { latitude: 12.9698, longitude: 77.7499 },
    'marathahalli': { latitude: 12.9591, longitude: 77.6974 },
    'bellandur': { latitude: 12.9260, longitude: 77.6747 },
    'hebbal': { latitude: 13.0358, longitude: 77.5970 },
    'electronic city': { latitude: 12.8399, longitude: 77.6770 },
  };

  /**
   * Geocode a location name to coordinates
   * @param locationName - The name of the location (neighborhood, area, landmark)
   * @returns Location with coordinates, or null if not found
   */
  geocode(locationName: string): Location | null {
    const normalized = locationName.toLowerCase().trim();
    
    // Direct match
    if (this.neighborhoodCoordinates[normalized]) {
      return {
        ...this.neighborhoodCoordinates[normalized],
        address: locationName,
      };
    }

    // Partial match (e.g., "koramangala 5th block" matches "koramangala")
    for (const [key, coords] of Object.entries(this.neighborhoodCoordinates)) {
      if (normalized.includes(key) || key.includes(normalized)) {
        return {
          ...coords,
          address: locationName,
        };
      }
    }

    return null;
  }

  /**
   * Get all known locations
   */
  getKnownLocations(): string[] {
    return Object.keys(this.neighborhoodCoordinates).map(
      key => key.charAt(0).toUpperCase() + key.slice(1)
    );
  }

  /**
   * Check if a location name is known
   */
  isKnownLocation(locationName: string): boolean {
    return this.geocode(locationName) !== null;
  }
}
