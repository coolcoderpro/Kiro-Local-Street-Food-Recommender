/**
 * LLM Service
 * Handles communication with LLM providers (Groq, Ollama, or Fallback)
 */

interface LLMConfig {
  provider: 'groq' | 'ollama' | 'fallback';
  groqApiKey?: string;
  groqModel?: string;
  ollamaUrl?: string;
  ollamaModel?: string;
}

export class LLMService {
  private config: LLMConfig;
  private available: boolean = false;

  constructor(config?: Partial<LLMConfig>) {
    this.config = {
      provider: (process.env.LLM_PROVIDER as any) || 'groq',
      groqApiKey: process.env.GROQ_API_KEY,
      groqModel: process.env.GROQ_MODEL || 'llama-3.1-70b-versatile',
      ollamaUrl: 'http://localhost:11434',
      ollamaModel: 'llama2',
      ...config,
    };
    this.checkAvailability();
  }

  /**
   * Check if LLM is available
   */
  private async checkAvailability(): Promise<void> {
    if (this.config.provider === 'groq' && this.config.groqApiKey) {
      this.available = true;
      console.log('✅ Groq LLM configured');
    } else if (this.config.provider === 'ollama') {
      try {
        const response = await fetch(`${this.config.ollamaUrl}/api/tags`);
        this.available = response.ok;
        if (this.available) {
          console.log('✅ Ollama LLM connected');
        }
      } catch (error) {
        this.available = false;
      }
    } else {
      this.available = false;
      console.log('⚠️  No LLM configured, using fallback reasoning');
    }
  }

  /**
   * Generate completion from LLM
   */
  async generate(prompt: string): Promise<string> {
    // Try Groq first (fast and free)
    if (this.config.provider === 'groq' && this.config.groqApiKey) {
      try {
        const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${this.config.groqApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: this.config.groqModel,
            messages: [
              {
                role: 'system',
                content: 'You are a knowledgeable Bangalore street food guide. Provide concise, authentic recommendations.',
              },
              {
                role: 'user',
                content: prompt,
              },
            ],
            temperature: 0.7,
            max_tokens: 1000,
          }),
        });

        if (response.ok) {
          const data = await response.json() as {
            choices: Array<{ message: { content: string } }>;
          };
          return data.choices[0].message.content;
        }
      } catch (error) {
        console.log('⚠️  Groq request failed:', error);
      }
    }

    // Try Ollama
    if (this.config.provider === 'ollama' && this.available) {
      try {
        const response = await fetch(`${this.config.ollamaUrl}/api/generate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: this.config.ollamaModel,
            prompt,
            stream: false,
          }),
        });

        if (response.ok) {
          const data = await response.json() as { response: string };
          return data.response;
        }
      } catch (error) {
        console.log('⚠️  Ollama request failed');
      }
    }

    // Fallback: Use template-based reasoning
    return this.fallbackReasoning(prompt);
  }

  /**
   * Fallback reasoning when LLM is unavailable
   * Extracts key information and generates reasonable response
   */
  private fallbackReasoning(prompt: string): string {
    // Extract key context from prompt
    const timeMatch = prompt.match(/Time Intent:\s*([^\n]+)/);
    const locationMatch = prompt.match(/Area Type:\s*([^\n]+)/);
    const foodMatch = prompt.match(/Food:\s*([^\n]+)/);

    const timeIntent = timeMatch ? timeMatch[1] : 'current time';
    const areaType = locationMatch ? locationMatch[1] : 'this area';
    const foodName = foodMatch ? foodMatch[1] : 'this dish';

    // Generate contextual reasoning
    return `${foodName} is an excellent choice for ${timeIntent} in ${areaType}. This recommendation considers the local food culture, timing preferences, and area characteristics to provide an authentic Bangalore street food experience.`;
  }

  /**
   * Check if LLM is available
   */
  isAvailable(): boolean {
    return this.available;
  }

  /**
   * Get model info
   */
  getModelInfo(): { provider: string; model: string; available: boolean } {
    return {
      provider: this.config.provider,
      model: this.config.provider === 'groq' 
        ? this.config.groqModel! 
        : this.config.ollamaModel!,
      available: this.available,
    };
  }
}

