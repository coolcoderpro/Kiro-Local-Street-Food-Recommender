// Quick test of OpenStreetMap API
import { OpenStreetMapService } from './src/services/openstreetmap-service.js';

const osm = new OpenStreetMapService();

console.log('🗺️  Testing OpenStreetMap API (No API key needed!)...\n');

// Test location: Koramangala, Bangalore
const location = {
  latitude: 12.9352,
  longitude: 77.6245,
  address: 'Koramangala, Bangalore'
};

console.log('📍 Searching near Koramangala...');
console.log('   Coordinates:', location.latitude, location.longitude);
console.log('   Radius: 2km\n');

try {
  const places = await osm.searchNearby(location, 2000);
  
  console.log(`\n✅ Success! Found ${places.length} places\n`);
  
  if (places.length > 0) {
    console.log('📋 Sample results (first 5):');
    places.slice(0, 5).forEach((place, i) => {
      console.log(`\n${i + 1}. ${place.name}`);
      console.log(`   Address: ${place.address}`);
      console.log(`   Cuisines: ${place.cuisines.join(', ')}`);
      console.log(`   Type: ${place.amenity}`);
      console.log(`   OSM ID: ${place.osmId}`);
    });
  }
  
  console.log('\n🎉 OpenStreetMap API is working perfectly!');
  console.log('💡 No API key required - completely free!');
  
} catch (error) {
  console.error('\n❌ Error:', error.message);
}
