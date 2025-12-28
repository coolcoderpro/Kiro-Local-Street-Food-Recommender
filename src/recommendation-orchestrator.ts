import type { UserInput, RecommendationResult, Location } from './types.js';
import { ContextCollector } from './context-collector.js';
import { ReasoningEngine } from './reasoning-engine.js';

export class RecommendationOrchestrator {
  private contextCollector: ContextCollector;
  private reasoningEngine: ReasoningEngine;

  constructor() {
    this.contextCollector = new ContextCollector();
    this.reasoningEngine = new ReasoningEngine();
  }

  async getRecommendations(userInput: UserInput): Promise<RecommendationResult> {
    const errors: string[] = [];

    try {
      // Get user location
      const location = userInput.location;
      if (!location) {
        throw new Error('Location is required');
      }

      // Gather context
      const context = await this.contextCollector.getCurrentContext(location);

      // Generate recommendations
      const recommendations = await this.reasoningEngine.generateRecommendations(context, 3);

      // Sort locations by proximity
      for (const rec of recommendations) {
        rec.locations.sort((a, b) => a.distance - b.distance);
      }

      return {
        recommendations,
        context,
        timestamp: new Date(),
        errors: errors.length > 0 ? errors : undefined,
      };
    } catch (error) {
      errors.push(error instanceof Error ? error.message : 'Unknown error occurred');
      
      // Return empty result with error
      return {
        recommendations: [],
        context: await this.contextCollector.getCurrentContext(
          userInput.location || { latitude: 12.9716, longitude: 77.5946 }
        ),
        timestamp: new Date(),
        errors,
      };
    }
  }
}
