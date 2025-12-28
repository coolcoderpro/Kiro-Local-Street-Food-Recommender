/**
 * Test script to verify all locations return correct area-specific foods
 */

const AREA_CONFIG = {
  'Central_Commercial': {
    areas: ['MG Road', 'Brigade Road', 'Church Street', 'Commercial Street', 'Cubbon Park'],
    foods: ['Pani Puri', 'Chaat', 'Pav Bhaji', 'Frankie Rolls', 'Momos', 'Burgers', 'Fresh Juices']
  },
  'Traditional_South_Bangalore': {
    areas: ['VV Puram', 'Basavanagudi', 'Jayanagar', 'Banashankari', 'JP Nagar', 'Chamarajpet'],
    foods: ['Masala Dosa', 'Idli', 'Vada', 'Bisi Bele Bath', 'Bajji', 'Bonda', 'Filter Coffee']
  },
  'Residential_Student': {
    areas: ['BTM Layout', 'Koramangala', 'HSR Layout', 'Indiranagar'],
    foods: ['Momos', 'Shawarma', 'Rolls and Wraps', 'Maggi', 'Chaat', 'Cold Coffee']
  },
  'Old_Market_Heritage': {
    areas: ['Shivajinagar', 'Mosque Road', 'KR Market', 'Chickpet', 'Avenue Road'],
    foods: ['Chicken Kebabs', 'Mutton Kebabs', 'Sheekh Kebabs', 'Samosa', 'Cutlets', 'Tea']
  },
  'North_West_Bangalore': {
    areas: ['Malleshwaram', 'Rajajinagar', 'Yeshwanthpur', 'Vijayanagar', 'Mahalakshmi Layout'],
    foods: ['Chaat', 'Masala Puri', 'Dosa Varieties', 'South Indian Snacks', 'Sugarcane Juice']
  },
  'IT_Tech_Corridor': {
    areas: ['Whitefield', 'Marathahalli', 'Bellandur', 'Hebbal', 'Electronic City'],
    foods: ['Food Truck Burgers', 'Momos', 'Wraps', 'Chaat', 'Fries', 'Fresh Juices']
  }
};

async function testLocation(locationName, expectedFoods) {
  try {
    // Test location-foods endpoint
    const response = await fetch(`http://localhost:3003/api/location-foods/${encodeURIComponent(locationName)}`);
    
    if (!response.ok) {
      console.log(`❌ ${locationName}: API error (${response.status})`);
      return false;
    }
    
    const data = await response.json();
    const actualFoods = data.foods;
    
    // Check if foods match
    const foodsMatch = JSON.stringify(actualFoods.sort()) === JSON.stringify(expectedFoods.sort());
    
    if (foodsMatch) {
      console.log(`✅ ${locationName}: ${actualFoods.length} foods - ${actualFoods.join(', ')}`);
      return true;
    } else {
      console.log(`❌ ${locationName}: Food mismatch!`);
      console.log(`   Expected: ${expectedFoods.join(', ')}`);
      console.log(`   Got: ${actualFoods.join(', ')}`);
      return false;
    }
  } catch (error) {
    console.log(`❌ ${locationName}: ${error.message}`);
    return false;
  }
}

async function testAllLocations() {
  console.log('🧪 Testing all 30 locations for correct area-specific foods...\n');
  
  let passed = 0;
  let failed = 0;
  
  for (const [category, config] of Object.entries(AREA_CONFIG)) {
    console.log(`\n📍 ${category.replace(/_/g, ' ')}:`);
    
    for (const location of config.areas) {
      const success = await testLocation(location, config.foods);
      if (success) {
        passed++;
      } else {
        failed++;
      }
      
      // Small delay to avoid overwhelming the server
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }
  
  console.log(`\n${'='.repeat(60)}`);
  console.log(`📊 Test Results: ${passed} passed, ${failed} failed out of 30 locations`);
  console.log(`${'='.repeat(60)}`);
  
  if (failed === 0) {
    console.log('✅ All locations return correct area-specific foods!');
  } else {
    console.log('❌ Some locations have incorrect food mappings');
  }
}

// Run tests
testAllLocations().catch(console.error);
