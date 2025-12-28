import type { Location } from './types.js';

export interface Restaurant {
  id: string;
  name: string;
  location: Location;
  neighborhood: string;
  cuisines: string[];
  specialties: string[];
  rating?: number;
  priceRange?: 'budget' | 'moderate' | 'premium';
  openingHours?: string;
  phoneNumber?: string;
  famousFor?: string;
  googleMapsUrl?: string;
  foursquareId?: string;
}

// Bangalore street food database - Fetched from Foursquare API
// Total: 0 restaurants across 0 neighborhoods
// Last updated: 2025-12-27T18:16:32.970Z
export const BANGALORE_RESTAURANTS: Restaurant[] = [

];
