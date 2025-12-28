import type { Location, Recommendation } from './types.js';
import { ContextAgent } from './agents/context-agent.js';
import { TimeIntelligenceAgent } from './agents/time-intelligence-agent.js';
import { LocationIntelligenceAgent } from './agents/location-intelligence-agent.js';
import { FoodDiscoveryAgent } from './agents/food-discovery-agent.js';
import { ReasoningAgent } from './agents/reasoning-agent.js';
import { LLMService } from './services/llm-service.js';

/**
 * AI Orchestrator
 * Coordinates all agents to generate recommendations
 * This is the new architecture: Agents → Signals → LLM Reasoning
 */
export class AIOrchestrator {
  private contextAgent: ContextAgent;
  private timeAgent: TimeIntelligenceAgent;
  private locationAgent: LocationIntelligenceAgent;
  private foodDiscoveryAgent: FoodDiscoveryAgent;
  private reasoningAgent: ReasoningAgent;
  private llm: LLMService;

  constructor() {
    // Initialize LLM service
    this.llm = new LLMService();

    // Initialize all agents
    this.contextAgent = new ContextAgent();
    this.timeAgent = new TimeIntelligenceAgent();
    this.locationAgent = new LocationIntelligenceAgent();
    this.foodDiscoveryAgent = new FoodDiscoveryAgent();
    this.reasoningAgent = new ReasoningAgent(this.llm);

    console.log('🤖 AI Orchestrator initialized');
    console.log(`📡 LLM Status: ${this.llm.isAvailable() ? 'Connected' : 'Using fallback reasoning'}`);
  }

  /**
   * Generate recommendations using agent-based architecture
   * Flow: User Input → Agents → Signals → LLM → Recommendations
   */
  async getRecommendations(
    location: Location,
    neighborhood?: string,
    count: number = 15, // Increased from 5 to 15
    radiusKm: number = 5 // Increased to 5km for better coverage
  ): Promise<Recommendation[]> {
    console.log(`\n🎯 Processing recommendation request for ${neighborhood || 'location'}`);

    // Step 1: Context Agent - Get cultural grounding
    console.log('📚 Context Agent: Loading cultural context...');
    const culturalContext = this.contextAgent.getContext();

    // Step 2: Time Intelligence Agent - Infer food intent from time
    console.log('⏰ Time Agent: Analyzing time intent...');
    const currentTime = new Date();
    const timeIntent = this.timeAgent.inferTimeIntent(currentTime);
    const timeMetadata = this.timeAgent.getTimeMetadata(currentTime);
    console.log(`   Intent: ${timeIntent.intent}`);

    // Step 3: Location Intelligence Agent - Understand area behavior
    console.log('📍 Location Agent: Analyzing area characteristics...');
    const locationAnalysis = this.locationAgent.analyzeLocation(location, neighborhood);
    console.log(`   Area Type: ${locationAnalysis.areaType}`);
    console.log(`   Food Density: ${locationAnalysis.foodDensity}`);

    // Step 4: Food Discovery Agent - Aggregate food sources
    console.log('🍽️  Food Discovery Agent: Finding food sources...');
    const foodEntities = await this.foodDiscoveryAgent.discoverFoodSources(location, radiusKm);
    console.log(`   Found ${foodEntities.length} food sources`);

    // Step 5: Reasoning Agent - LLM generates recommendations
    console.log('🧠 Reasoning Agent: Generating AI recommendations...');
    const recommendations = await this.reasoningAgent.generateRecommendations({
      culturalContext,
      timeIntent,
      timeMetadata,
      locationAnalysis,
      foodEntities,
      userLocation: location,
      neighborhood,
      count,
    });

    console.log(`✅ Generated ${recommendations.length} recommendations\n`);

    return recommendations;
  }

  /**
   * Get orchestrator status
   */
  getStatus(): {
    llmAvailable: boolean;
    llmInfo: { provider: string; model: string; available: boolean };
    agentsInitialized: boolean;
  } {
    return {
      llmAvailable: this.llm.isAvailable(),
      llmInfo: this.llm.getModelInfo(),
      agentsInitialized: true,
    };
  }
}
