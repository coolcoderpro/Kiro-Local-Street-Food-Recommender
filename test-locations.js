// Test script to verify different locations show different restaurants
import { RestaurantDataService } from './dist/restaurant-data-service.js';
import { GeocodingService } from './dist/geocoding-service.js';
import { RecommendationOrchestrator } from './dist/recommendation-orchestrator.js';

console.log('🧪 Testing Location-Specific Recommendations\n');

const geocoder = new GeocodingService();
const restaurantService = new RestaurantDataService();
const orchestrator = new RecommendationOrchestrator();

// Test locations
const testLocations = ['Koramangala', 'Jayanagar', 'Indiranagar', 'Whitefield'];

for (const locationName of testLocations) {
  console.log(`\n${'='.repeat(60)}`);
  console.log(`📍 Testing: ${locationName}`);
  console.log('='.repeat(60));
  
  // Geocode location
  const location = geocoder.geocode(locationName);
  if (!location) {
    console.log(`❌ Could not geocode ${locationName}`);
    continue;
  }
  
  console.log(`Coordinates: ${location.latitude}, ${location.longitude}`);
  
  // Get nearby restaurants
  const restaurants = restaurantService.getRestaurantsByNeighborhood(locationName);
  console.log(`\n🏪 Restaurants in ${locationName}:`);
  restaurants.forEach(r => {
    console.log(`  - ${r.name}: ${r.specialties.join(', ')}`);
  });
  
  // Get recommendations
  const result = await orchestrator.getRecommendations({ location });
  console.log(`\n🍽️  Recommendations (${result.recommendations.length}):`);
  result.recommendations.forEach((rec, i) => {
    console.log(`\n${i + 1}. ${rec.foodItem.name}`);
    if (rec.locations.length > 0) {
      console.log(`   Restaurants:`);
      rec.locations.forEach(loc => {
        console.log(`   - ${loc.placeName} (${(loc.distance / 1000).toFixed(2)} km)`);
      });
    }
  });
}

console.log('\n\n✅ Test complete!');
