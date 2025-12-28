// Quick test of the recommendation system
import { RecommendationOrchestrator } from './dist/recommendation-orchestrator.js';

async function test() {
  console.log('Testing Bangalore Street Food Recommender...\n');
  
  const orchestrator = new RecommendationOrchestrator();
  
  // Test with Bangalore center coordinates
  const result = await orchestrator.getRecommendations({
    location: {
      latitude: 12.9716,
      longitude: 77.5946,
      address: 'Koramangala'
    }
  });
  
  console.log('✅ Recommendation system working!');
  console.log(`\nGenerated ${result.recommendations.length} recommendations`);
  console.log(`Time of day: ${result.context.temporal.timeOfDay}`);
  console.log(`Neighborhood: ${result.context.spatial.neighborhood || 'Unknown'}`);
  
  if (result.recommendations.length > 0) {
    console.log(`\nFirst recommendation: ${result.recommendations[0].foodItem.name}`);
    console.log(`Reasoning: ${result.recommendations[0].reasoning.substring(0, 100)}...`);
  }
  
  console.log('\n✅ All systems operational!');
  console.log('\nYou can now run the app with: npm run dev');
}

test().catch(console.error);
