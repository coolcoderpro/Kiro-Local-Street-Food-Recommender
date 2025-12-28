// Quick test of Foursquare API authentication
import 'dotenv/config';

const API_KEY = process.env.FOURSQUARE_API_KEY;

console.log('🔑 Testing Foursquare API Key...');
console.log('API Key:', API_KEY ? `${API_KEY.substring(0, 10)}...` : 'NOT FOUND');

const url = 'https://places-api.foursquare.com/places/search?ll=12.9716,77.5946&radius=2000&limit=5';

try {
  const response = await fetch(url, {
    headers: {
      'Authorization': `Bearer ${API_KEY}`,
      'Accept': 'application/json',
      'fsq-api-version': '20241201',
    },
  });

  console.log('\n📡 Response Status:', response.status, response.statusText);
  
  const text = await response.text();
  console.log('\n📄 Response Body:');
  console.log(text);

  if (response.ok) {
    const data = JSON.parse(text);
    console.log('\n✅ Success! Found', data.results?.length || 0, 'places');
  } else {
    console.log('\n❌ Error - Please check:');
    console.log('1. Is this a valid Foursquare Places API key?');
    console.log('2. Did you copy the full key from the Developer Console?');
    console.log('3. Try regenerating the API key at: https://foursquare.com/developers/');
  }
} catch (error) {
  console.error('\n💥 Request failed:', error.message);
}
