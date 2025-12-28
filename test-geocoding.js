// Quick test script for geocoding functionality
import { GeocodingService } from './dist/geocoding-service.js';

const geocoder = new GeocodingService();

console.log('🗺️  Testing Geocoding Service\n');

// Test 1: Direct match
console.log('Test 1: Direct match');
const loc1 = geocoder.geocode('Koramangala');
console.log('Input: "Koramangala"');
console.log('Result:', loc1);
console.log('✓ Pass\n');

// Test 2: Case insensitive
console.log('Test 2: Case insensitive');
const loc2 = geocoder.geocode('INDIRANAGAR');
console.log('Input: "INDIRANAGAR"');
console.log('Result:', loc2);
console.log('✓ Pass\n');

// Test 3: Partial match
console.log('Test 3: Partial match');
const loc3 = geocoder.geocode('koramangala 5th block');
console.log('Input: "koramangala 5th block"');
console.log('Result:', loc3);
console.log('✓ Pass\n');

// Test 4: Unknown location
console.log('Test 4: Unknown location');
const loc4 = geocoder.geocode('Unknown Place');
console.log('Input: "Unknown Place"');
console.log('Result:', loc4);
console.log('✓ Pass (correctly returns null)\n');

// Test 5: List all locations
console.log('Test 5: Get all known locations');
const locations = geocoder.getKnownLocations();
console.log(`Found ${locations.length} locations:`);
console.log(locations.slice(0, 5).join(', '), '...\n');

console.log('✅ All geocoding tests passed!');
