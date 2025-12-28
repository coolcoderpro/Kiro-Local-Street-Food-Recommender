// Test the web API with OpenStreetMap integration
console.log('🧪 Testing Web API with OpenStreetMap integration...\n');

const testLocation = 'Koramangala';

console.log(`📍 Requesting recommendations for: ${testLocation}`);
console.log('🌐 Server: http://localhost:3003\n');

try {
  const response = await fetch(`http://localhost:3003/api/recommendations?location=${encodeURIComponent(testLocation)}`);
  
  if (!response.ok) {
    console.error('❌ API Error:', response.status, response.statusText);
    process.exit(1);
  }
  
  const data = await response.json();
  
  console.log('✅ API Response received!\n');
  console.log('📊 Summary:');
  console.log(`   Location: ${data.location}`);
  console.log(`   Coordinates: ${data.coordinates.latitude}, ${data.coordinates.longitude}`);
  console.log(`   Recommendations: ${data.recommendations.length}`);
  console.log(`   Timestamp: ${data.timestamp}\n`);
  
  if (data.recommendations.length > 0) {
    console.log('🍽️  Sample Recommendations:\n');
    data.recommendations.slice(0, 3).forEach((rec, i) => {
      console.log(`${i + 1}. ${rec.food}`);
      console.log(`   Reasoning: ${rec.reasoning.substring(0, 100)}...`);
      if (rec.locations && rec.locations.length > 0) {
        console.log(`   Where: ${rec.locations[0].name}`);
        console.log(`   Distance: ${rec.locations[0].distance}`);
        if (rec.locations[0].googleMapsUrl) {
          console.log(`   Maps: ${rec.locations[0].googleMapsUrl.substring(0, 50)}...`);
        }
      }
      console.log('');
    });
  }
  
  console.log('🎉 Web API is working with OpenStreetMap!');
  console.log('💡 OpenStreetMap provides real restaurant data - no API key needed!');
  
} catch (error) {
  console.error('❌ Error:', error.message);
  console.log('\n💡 Make sure the server is running: npm run web');
}
