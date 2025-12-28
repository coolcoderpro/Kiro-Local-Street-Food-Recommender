import type { RecommendationContext, Location } from './types.js';
import { TemporalContextProvider } from './temporal-context-provider.js';
import { SpatialContextProvider } from './spatial-context-provider.js';
import { CulturalContextProvider } from './cultural-context-provider.js';
import { ExternalAPIClient } from './external-api-client.js';

export class ContextCollector {
  private temporalProvider: TemporalContextProvider;
  private spatialProvider: SpatialContextProvider;
  private culturalProvider: CulturalContextProvider;

  constructor(productMdPath: string = 'product.md.txt') {
    this.temporalProvider = new TemporalContextProvider();
    this.culturalProvider = new CulturalContextProvider(productMdPath);
    
    const culturalContext = this.culturalProvider.getCulturalContext();
    const apiClient = new ExternalAPIClient();
    this.spatialProvider = new SpatialContextProvider(apiClient, culturalContext);
  }

  async getCurrentContext(userLocation: Location): Promise<RecommendationContext> {
    const temporal = this.temporalProvider.getCurrentContext();
    const spatial = await this.spatialProvider.getSpatialContext(userLocation);
    const cultural = this.culturalProvider.getCulturalContext();

    return {
      temporal,
      spatial,
      cultural,
    };
  }
}
