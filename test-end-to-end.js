/**
 * End-to-end test: Verify recommendations work with hardcoded foods
 */

async function testRecommendation(locationName) {
  console.log(`\n🧪 Testing: ${locationName}`);
  console.log('='.repeat(60));
  
  try {
    // Step 1: Geocode location
    const geocodeResponse = await fetch('http://localhost:3003/api/geocode', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ locationName })
    });
    
    if (!geocodeResponse.ok) {
      console.log(`❌ Geocoding failed`);
      return;
    }
    
    const { location } = await geocodeResponse.json();
    console.log(`✅ Geocoded: ${location.latitude}, ${location.longitude}`);
    
    // Step 2: Get recommendations
    const recResponse = await fetch('http://localhost:3003/api/recommendations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ location })
    });
    
    if (!recResponse.ok) {
      console.log(`❌ Recommendations failed`);
      return;
    }
    
    const result = await recResponse.json();
    const recommendations = result.recommendations;
    
    console.log(`✅ Got ${recommendations.length} recommendations:`);
    console.log('');
    
    recommendations.forEach((rec, index) => {
      console.log(`${index + 1}. ${rec.foodItem.name}`);
      console.log(`   📝 ${rec.foodItem.description}`);
      console.log(`   💭 ${rec.reasoning}`);
      if (rec.locations && rec.locations.length > 0) {
        console.log(`   📍 ${rec.locations.length} restaurant(s) found`);
        rec.locations.slice(0, 2).forEach(loc => {
          console.log(`      - ${loc.placeName} (${(loc.distance / 1000).toFixed(2)} km)`);
        });
      }
      console.log('');
    });
    
    // Step 3: Verify foods match expected area
    const foodsResponse = await fetch(`http://localhost:3003/api/location-foods/${encodeURIComponent(locationName)}`);
    if (foodsResponse.ok) {
      const foodsData = await foodsResponse.json();
      const expectedFoods = foodsData.foods;
      const actualFoods = recommendations.map(r => r.foodItem.name);
      
      const allMatch = actualFoods.every(food => expectedFoods.includes(food));
      
      if (allMatch) {
        console.log(`✅ All foods match area configuration`);
        console.log(`   Expected: ${expectedFoods.join(', ')}`);
        console.log(`   Got: ${actualFoods.join(', ')}`);
      } else {
        console.log(`❌ Food mismatch detected!`);
        console.log(`   Expected: ${expectedFoods.join(', ')}`);
        console.log(`   Got: ${actualFoods.join(', ')}`);
      }
    }
    
  } catch (error) {
    console.log(`❌ Error: ${error.message}`);
  }
}

async function runTests() {
  console.log('🚀 End-to-End Testing: Hardcoded Food System');
  console.log('Testing 3 different area types...\n');
  
  // Test one location from each major category
  await testRecommendation('Koramangala');  // Residential/Student
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  await testRecommendation('KR Market');    // Old Market/Heritage
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  await testRecommendation('VV Puram');     // Traditional South
  
  console.log('\n' + '='.repeat(60));
  console.log('✅ End-to-end testing complete!');
  console.log('='.repeat(60));
}

runTests().catch(console.error);
