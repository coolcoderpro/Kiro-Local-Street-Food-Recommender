/**
 * Foursquare Data Fetcher
 * Fetches restaurant data from Foursquare API and saves to database
 * Run with: tsx scripts/fetch-foursquare-data.ts
 */

import 'dotenv/config';
import { writeFileSync } from 'fs';
import { FoursquareService } from '../src/services/foursquare-service.js';
import { GeocodingService } from '../src/geocoding-service.js';
import type { Restaurant } from '../src/expanded-restaurant-data.js';

const foursquare = new FoursquareService();
const geocoding = new GeocodingService();

interface FetchedRestaurant {
  name: string;
  address: string;
  location: {
    latitude: number;
    longitude: number;
    address?: string;
  };
  rating?: number;
  priceLevel?: number;
  categories: string[];
  fsqId: string;
}

/**
 * Generate Google Maps URL from coordinates
 */
function generateGoogleMapsUrl(lat: number, lng: number, name: string): string {
  const encodedName = encodeURIComponent(name);
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}&query_place_id=${encodedName}`;
}

/**
 * Convert Foursquare restaurant to our Restaurant format
 */
function convertToRestaurant(
  fsqRestaurant: FetchedRestaurant,
  neighborhood: string,
  index: number
): Restaurant {
  const priceRange = fsqRestaurant.priceLevel 
    ? (fsqRestaurant.priceLevel === 1 ? 'budget' : fsqRestaurant.priceLevel === 2 ? 'moderate' : 'premium')
    : 'moderate';

  // Infer specialties from name and categories
  const specialties: string[] = [];
  const nameLower = fsqRestaurant.name.toLowerCase();
  
  if (nameLower.includes('dosa')) specialties.push('Dosa', 'South Indian');
  if (nameLower.includes('biryani')) specialties.push('Biryani');
  if (nameLower.includes('chaat')) specialties.push('Chaat', 'Street Food');
  if (nameLower.includes('kebab') || nameLower.includes('kabab')) specialties.push('Kebab');
  if (nameLower.includes('shawarma')) specialties.push('Shawarma');
  if (nameLower.includes('burger')) specialties.push('Burgers');
  if (nameLower.includes('pizza')) specialties.push('Pizza');
  if (nameLower.includes('momos')) specialties.push('Momos');
  if (nameLower.includes('idli')) specialties.push('Idli', 'Vada');
  if (nameLower.includes('coffee')) specialties.push('Coffee');
  
  // Add from categories
  fsqRestaurant.categories.forEach(cat => {
    const catLower = cat.toLowerCase();
    if (catLower.includes('indian') && !specialties.includes('Indian Cuisine')) {
      specialties.push('Indian Cuisine');
    }
    if (catLower.includes('street') && !specialties.includes('Street Food')) {
      specialties.push('Street Food');
    }
    if (catLower.includes('fast') && !specialties.includes('Fast Food')) {
      specialties.push('Fast Food');
    }
  });

  if (specialties.length === 0) {
    specialties.push('Local Cuisine', 'Street Food');
  }

  const neighborhoodClean = neighborhood.toLowerCase().replace(/\s+/g, '-');
  
  return {
    id: `fsq-${neighborhoodClean}-${index.toString().padStart(3, '0')}`,
    name: fsqRestaurant.name,
    location: {
      latitude: fsqRestaurant.location.latitude,
      longitude: fsqRestaurant.location.longitude,
      address: fsqRestaurant.address,
    },
    neighborhood: neighborhood,
    cuisines: fsqRestaurant.categories.length > 0 ? fsqRestaurant.categories : ['Street Food'],
    specialties: specialties,
    rating: fsqRestaurant.rating,
    priceRange: priceRange,
    googleMapsUrl: generateGoogleMapsUrl(
      fsqRestaurant.location.latitude,
      fsqRestaurant.location.longitude,
      fsqRestaurant.name
    ),
    foursquareId: fsqRestaurant.fsqId,
  };
}

/**
 * Fetch restaurants for all Bangalore neighborhoods
 */
async function fetchAllRestaurants(): Promise<Restaurant[]> {
  if (!foursquare.isConfigured()) {
    console.error('❌ Foursquare API key not configured!');
    console.log('Add FOURSQUARE_API_KEY to your .env file');
    process.exit(1);
  }

  const allRestaurants: Restaurant[] = [];
  const locations = geocoding.getKnownLocations();
  
  console.log(`🍴 Fetching restaurants from Foursquare for ${locations.length} neighborhoods...\n`);

  for (const locationName of locations) {
    const location = geocoding.geocode(locationName);
    if (!location) continue;

    console.log(`📍 Fetching ${locationName}...`);
    
    try {
      // Fetch street food and restaurants
      const restaurants = await foursquare.searchNearby(
        location,
        2000, // 2km radius
        'street food restaurant'
      );

      console.log(`   ✓ Found ${restaurants.length} places`);

      // Convert to our format
      restaurants.forEach((r, index) => {
        allRestaurants.push(convertToRestaurant(r, locationName, allRestaurants.length + index));
      });

      // Rate limit: wait 1 second between requests
      await new Promise(resolve => setTimeout(resolve, 1000));
      
    } catch (error) {
      console.error(`   ❌ Error fetching ${locationName}:`, error);
    }
  }

  return allRestaurants;
}

/**
 * Generate TypeScript file with restaurant data
 */
function generateRestaurantFile(restaurants: Restaurant[]): string {
  const restaurantObjects = restaurants.map(r => {
    return `  {
    id: '${r.id}',
    name: '${r.name.replace(/'/g, "\\'")}',
    location: { latitude: ${r.location.latitude}, longitude: ${r.location.longitude}, address: '${(r.location.address || '').replace(/'/g, "\\'")}' },
    neighborhood: '${r.neighborhood}',
    cuisines: [${r.cuisines.map(c => `'${c}'`).join(', ')}],
    specialties: [${r.specialties.map(s => `'${s}'`).join(', ')}],
    ${r.rating ? `rating: ${r.rating},` : ''}
    priceRange: '${r.priceRange}',
    googleMapsUrl: '${r.googleMapsUrl}',
    foursquareId: '${r.foursquareId}',
  }`;
  }).join(',\n');

  return `import type { Location } from './types.js';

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
// Total: ${restaurants.length} restaurants across ${new Set(restaurants.map(r => r.neighborhood)).size} neighborhoods
// Last updated: ${new Date().toISOString()}
export const BANGALORE_RESTAURANTS: Restaurant[] = [
${restaurantObjects}
];
`;
}

/**
 * Main function
 */
async function main() {
  console.log('🚀 Starting Foursquare data fetch...\n');
  
  const restaurants = await fetchAllRestaurants();
  
  console.log(`\n✅ Fetched ${restaurants.length} restaurants`);
  console.log(`📊 Neighborhoods covered: ${new Set(restaurants.map(r => r.neighborhood)).size}`);
  
  // Generate TypeScript file
  const fileContent = generateRestaurantFile(restaurants);
  
  // Save to file
  writeFileSync('src/expanded-restaurant-data.ts', fileContent, 'utf-8');
  
  console.log('\n💾 Saved to src/expanded-restaurant-data.ts');
  console.log('✨ Done! Restart your server to use the new data.');
}

main().catch(console.error);
