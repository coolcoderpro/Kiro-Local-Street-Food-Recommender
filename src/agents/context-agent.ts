import { readFileSync } from 'fs';
import { join } from 'path';

/**
 * Context Agent
 * Purpose: Provides cultural grounding from product.md
 * This agent never changes - it only informs others
 */
export class ContextAgent {
  private culturalContext: string;

  constructor() {
    // Load product.md as semantic grounding (no parsing, no rules)
    try {
      this.culturalContext = readFileSync(
        join(process.cwd(), '.kiro', 'steering', 'product.md'),
        'utf-8'
      );
    } catch (error) {
      // Fallback context
      this.culturalContext = `
Bangalore Street Food Culture:
- Diverse food scene with South Indian, North Indian, Mughlai influences
- Street food is social and accessible
- Different neighborhoods have different specialties
- Time of day influences food choices
- Mix of traditional and modern fusion foods
      `.trim();
    }
  }

  /**
   * Get cultural context for LLM reasoning
   * Returns raw context, no interpretation
   */
  getContext(): string {
    return this.culturalContext;
  }

  /**
   * Get structured context summary
   */
  getContextSummary(): {
    culturalNotes: string;
    foodBehaviors: string;
    localPatterns: string;
  } {
    return {
      culturalNotes: 'Bangalore has diverse street food culture',
      foodBehaviors: 'Social eating, time-sensitive preferences',
      localPatterns: 'Neighborhood-specific specialties',
    };
  }
}
