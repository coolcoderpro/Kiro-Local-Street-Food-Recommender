import type { SpatialContext, Location, CulturalContext } from './types.js';
import { ExternalAPIClient } from './external-api-client.js';
import { GeocodingService } from './geocoding-service.js';

export class SpatialContextProvider {
  private geocodingService: GeocodingService;

  constructor(
    private apiClient: ExternalAPIClient,
    private culturalContext: CulturalContext
  ) {
    this.geocodingService = new GeocodingService();
  }

  async getSpatialContext(userLocation: Location): Promise<SpatialContext> {
    const nearbyPlaces = await this.apiClient.searchNearbyPlaces(userLocation);
    const neighborhood = this.identifyNeighborhood(userLocation);

    return {
      userLocation,
      neighborhood,
      nearbyPlaces,
    };
  }

  private identifyNeighborhood(location: Location): string | undefined {
    // If location already has an address, use it
    if (location.address) {
      return location.address;
    }

    // Try to find the closest known neighborhood based on coordinates
    const knownLocations = this.geocodingService.getKnownLocations();
    let closestNeighborhood: string | undefined;
    let minDistance = Infinity;

    for (const locationName of knownLocations) {
      const knownLocation = this.geocodingService.geocode(locationName);
      if (knownLocation) {
        const distance = this.calculateDistance(
          location.latitude,
          location.longitude,
          knownLocation.latitude,
          knownLocation.longitude
        );
        
        if (distance < minDistance) {
          minDistance = distance;
          closestNeighborhood = locationName;
        }
      }
    }

    // If within 5km, use the closest neighborhood
    if (minDistance < 5000) {
      return closestNeighborhood;
    }

    return 'Bangalore';
  }

  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    // Haversine formula for distance calculation
    const R = 6371e3; // Earth's radius in meters
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  }

  parseLocationInput(input: string): Location | null {
    // Try to parse as coordinates (lat,long)
    const coordMatch = input.match(/^(-?\d+\.?\d*),\s*(-?\d+\.?\d*)$/);
    if (coordMatch) {
      return {
        latitude: parseFloat(coordMatch[1]),
        longitude: parseFloat(coordMatch[2]),
      };
    }

    // Try to parse as address (for now, return Bangalore center as default)
    return {
      latitude: 12.9716,
      longitude: 77.5946,
      address: input,
    };
  }
}
