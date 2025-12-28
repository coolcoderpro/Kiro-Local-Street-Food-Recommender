import * as readline from 'readline';
import type { RecommendationResult, Location } from './types.js';
import { RecommendationOrchestrator } from './recommendation-orchestrator.js';
import { SpatialContextProvider } from './spatial-context-provider.js';
import { ExternalAPIClient } from './external-api-client.js';
import { CulturalContextProvider } from './cultural-context-provider.js';
import { GeocodingService } from './geocoding-service.js';

export class UserInterface {
  private orchestrator: RecommendationOrchestrator;
  private rl: readline.Interface;
  private spatialProvider: SpatialContextProvider;
  private geocodingService: GeocodingService;

  constructor() {
    this.orchestrator = new RecommendationOrchestrator();
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    const culturalProvider = new CulturalContextProvider();
    const apiClient = new ExternalAPIClient();
    this.spatialProvider = new SpatialContextProvider(
      apiClient,
      culturalProvider.getCulturalContext()
    );
    this.geocodingService = new GeocodingService();
  }

  async start(): Promise<void> {
    console.log('\n🍛 Bangalore Street Food Recommender 🍛\n');
    console.log('Welcome! I\'ll help you discover amazing street food in Bangalore.\n');

    await this.mainLoop();
  }

  private async mainLoop(): Promise<void> {
    while (true) {
      try {
        const location = await this.promptForLocation();
        if (!location) {
          console.log('\nThank you for using the Bangalore Street Food Recommender!\n');
          this.rl.close();
          break;
        }

        const result = await this.orchestrator.getRecommendations({ location });
        this.displayRecommendations(result);

        const again = await this.askQuestion('\nWould you like another recommendation? (yes/no): ');
        if (again.toLowerCase() !== 'yes' && again.toLowerCase() !== 'y') {
          console.log('\nThank you for using the Bangalore Street Food Recommender!\n');
          this.rl.close();
          break;
        }
      } catch (error) {
        console.error('\nAn error occurred:', error instanceof Error ? error.message : error);
        const retry = await this.askQuestion('\nWould you like to try again? (yes/no): ');
        if (retry.toLowerCase() !== 'yes' && retry.toLowerCase() !== 'y') {
          this.rl.close();
          break;
        }
      }
    }
  }

  private async promptForLocation(): Promise<Location | null> {
    console.log('\n📍 Enter your location in Bangalore:');
    console.log('   (e.g., Koramangala, Indiranagar, MG Road, Whitefield)');
    console.log('   Type "exit" to quit or "list" to see all known locations\n');

    const input = await this.askQuestion('Location: ');

    if (input.toLowerCase() === 'exit') {
      return null;
    }

    if (input.toLowerCase() === 'list') {
      console.log('\n📋 Known locations:');
      const locations = this.geocodingService.getKnownLocations();
      const columns = 3;
      for (let i = 0; i < locations.length; i += columns) {
        const row = locations.slice(i, i + columns);
        console.log('   ' + row.map(loc => loc.padEnd(25)).join(''));
      }
      console.log('');
      return this.promptForLocation();
    }

    // Try to geocode the location
    const location = this.geocodingService.geocode(input);
    
    if (location) {
      console.log(`✓ Found: ${location.address}`);
      return location;
    } else {
      console.log(`⚠️  Location "${input}" not found in our database.`);
      const useDefault = await this.askQuestion('Use default location (MG Road)? (yes/no): ');
      
      if (useDefault.toLowerCase() === 'yes' || useDefault.toLowerCase() === 'y') {
        return {
          latitude: 12.9716,
          longitude: 77.5946,
          address: 'MG Road',
        };
      }
      
      return this.promptForLocation();
    }
  }

  private displayRecommendations(result: RecommendationResult): void {
    console.log('\n' + '='.repeat(60));
    console.log('🍽️  FOOD RECOMMENDATIONS FOR YOU');
    console.log('='.repeat(60));

    if (result.errors && result.errors.length > 0) {
      console.log('\n⚠️  Errors:');
      result.errors.forEach(error => console.log(`  - ${error}`));
    }

    if (result.recommendations.length === 0) {
      console.log('\nNo recommendations available at this time.');
      return;
    }

    console.log(`\n📍 Location: ${result.context.spatial.neighborhood || 'Bangalore'}`);
    console.log(`🕐 Time: ${result.context.temporal.timeOfDay} (${result.context.temporal.currentTime.toLocaleTimeString()})`);
    console.log('\n');

    result.recommendations.forEach((rec, index) => {
      console.log(`${index + 1}. ${rec.foodItem.name}`);
      console.log(`   ${'-'.repeat(50)}`);
      console.log(`   📝 ${rec.foodItem.description}`);
      console.log(`\n   💭 Why this fits:`);
      console.log(`   ${rec.reasoning}`);
      
      if (rec.locations.length > 0) {
        console.log(`\n   📍 Where to find it:`);
        rec.locations.forEach(loc => {
          const distanceKm = (loc.distance / 1000).toFixed(2);
          console.log(`      • ${loc.placeName} (${distanceKm} km away)`);
          console.log(`        ${loc.relevanceReason}`);
        });
      }
      console.log('\n');
    });

    console.log('='.repeat(60));
  }

  private displayError(error: string): void {
    console.error(`\n❌ Error: ${error}\n`);
  }

  private askQuestion(question: string): Promise<string> {
    return new Promise((resolve) => {
      this.rl.question(question, (answer) => {
        resolve(answer.trim());
      });
    });
  }
}
