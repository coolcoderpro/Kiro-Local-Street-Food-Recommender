# Project Structure

## Directory Layout

```
src/                          # Source code
├── agents/                   # AI Agent Layer
│   ├── context-agent.ts              # Cultural grounding
│   ├── time-intelligence-agent.ts    # Time intent inference
│   ├── location-intelligence-agent.ts # Area analysis
│   ├── food-discovery-agent.ts       # Food source aggregation
│   └── reasoning-agent.ts            # LLM reasoning
├── services/                 # Service Layer
│   ├── llm-service.ts                # Groq LLM integration
│   └── openstreetmap-service.ts      # OpenStreetMap API client
├── index.ts                  # CLI entry point
├── web-server.ts             # Web server (Express.js on port 3003)
├── types.ts                  # TypeScript type definitions
├── user-interface.ts         # Terminal UI layer
├── geocoding-service.ts      # Location name to coordinates mapping
├── ai-orchestrator.ts        # AI Agent Coordinator
├── area-food-config.ts       # Hardcoded area-to-food mappings (single source of truth)
├── recommendation-orchestrator.ts  # Legacy coordinator (kept for compatibility)
├── reasoning-engine.ts       # Legacy reasoning (kept for compatibility)
├── context-collector.ts      # Aggregates all context providers
├── temporal-context-provider.ts    # Time-based context
├── spatial-context-provider.ts     # Location-based context
├── cultural-context-provider.ts    # Cultural knowledge
├── restaurant-data-service.ts      # Restaurant database
├── expanded-restaurant-data.ts     # 50+ restaurants
└── expanded-food-items.ts          # 50+ food items

public/                       # Web UI assets
├── index.html                # Main HTML page (modal at body level)
├── styles.css                # CSS styling (optimized for 100% zoom)
└── app.js                    # Frontend JavaScript (vanilla JS, no framework)

tests/
├── unit/                     # Unit tests for specific scenarios
└── property/                 # Property-based tests (fast-check)

dist/                         # Compiled JavaScript output
```

## Architecture Pattern

**AI-Native Agent-Based Architecture** with clear separation of concerns:

1. **UI Layer**: 
   - `user-interface.ts`: Terminal CLI
   - `web-server.ts` + `public/`: Web interface with REST API
   - **Web UI Features**:
     - Optimized for 100% browser zoom (no need to zoom out)
     - Sticky search section (stays visible while scrolling)
     - Modal at body level (proper viewport positioning)
     - Body scroll lock when modal open
     - Keyboard accessible (ESC closes modal)
     - Clean time display (HH:MM format, no seconds)
     - No distance labels (cleaner UI)
     - Grouped locations by 6 area categories

2. **Geocoding Layer** (`geocoding-service.ts`): 
   - Converts location names to coordinates
   - 30+ Bangalore neighborhoods
   - 6 area categories

3. **AI Orchestration Layer** (`ai-orchestrator.ts`): 
   - Coordinates all AI agents
   - Manages signal flow to LLM

4. **Agent Layer**:
   - `context-agent.ts`: Cultural grounding from product.md
   - `time-intelligence-agent.ts`: Semantic time intent (no rules)
   - `location-intelligence-agent.ts`: Area behavior analysis
   - `food-discovery-agent.ts`: Multi-source food aggregation
   - `reasoning-agent.ts`: LLM-driven recommendation generation

5. **Service Layer**:
   - `llm-service.ts`: Groq API integration (llama-3.1-70b-versatile)
   - `openstreetmap-service.ts`: Free restaurant data (no API key)

6. **Data Layer**:
   - `area-food-config.ts`: **Single source of truth** for food mappings
   - `restaurant-data-service.ts`: Restaurant queries
   - `expanded-restaurant-data.ts`: 50+ real restaurants
   - `expanded-food-items.ts`: 50+ food items
   - `geocoding-service.ts`: 30+ locations in 6 categories

## Key Design Principles

- **Agent-Based**: Each agent provides signals, not decisions
- **LLM-Driven**: Reasoning agent uses LLM for final decisions
- **No Hard-Coded Rules**: Replaced if/else with semantic understanding
- **Deterministic Food Selection**: Area-to-food mappings are hardcoded for consistency
- **Signal Aggregation**: Multiple data sources feed into reasoning
- **Graceful Degradation**: Works without LLM using fallback
- **Dependency Injection**: Components receive dependencies via constructor
- **Single Responsibility**: Each agent handles one type of intelligence
- **Type Safety**: Comprehensive TypeScript types in `types.ts`
- **Error Handling**: Graceful degradation with error collection
- **Testability**: Pure functions and mockable dependencies
- **UI Optimization**: Scaled for 100% zoom, sticky navigation, proper modal positioning

## AI Architecture Flow

```
User Input (Location)
        ↓
   Geocoding Service (30+ locations)
        ↓
   AI Orchestrator
        ↓
   ┌─────────────────────────────┐
   │  Context Agent              │ → Cultural grounding
   │  Time Intelligence Agent    │ → Food intent
   │  Location Intelligence Agent│ → Area signals
   │  Food Discovery Agent       │ → Available foods (from area-food-config.ts)
   └─────────────────────────────┘
        ↓
   OpenStreetMap Service (nearby restaurants)
        ↓
   Reasoning Agent (Groq LLM)
        ↓
   5 Recommendations + Reasoning + Restaurant Matches
```

## File Naming Conventions

- Kebab-case for filenames: `context-agent.ts`, `ai-orchestrator.ts`
- PascalCase for class names: `ContextAgent`, `AIOrchestrator`
- Interfaces defined in `types.ts` with descriptive names

## Import Style

- Use `.js` extension in imports (ES modules requirement)
- Import types with `type` keyword: `import type { ... }`
- Relative imports for local modules: `'./types.js'`

## Key Differences from Traditional Architecture

### ❌ Old (Rule-Based)
```typescript
if (time === 'evening') {
  score += 5;
}
if (area === 'Koramangala') {
  recommend('trendy food');
}
```

### ✅ New (AI-Native)
```typescript
// Get deterministic foods from config
const areaFoods = areaFoodConfig.getAreaFoods(location);

// Agents collect signals
const timeIntent = timeAgent.inferIntent(currentTime);
const locationSignals = locationAgent.analyze(area);
const restaurants = await openStreetMapService.getNearbyRestaurants(coords);

// LLM reasons over signals
const recommendations = await reasoningAgent.generate({
  culturalContext,
  timeIntent,
  locationSignals,
  availableFoods: areaFoods,
  nearbyRestaurants: restaurants
});
```

## Recent Improvements

### UI Enhancements
- **100% Zoom Optimization**: Reduced all sizing by 10-15% to fit standard zoom
- **Modal Positioning Fix**: Moved modal to body level for proper viewport centering
- **Sticky Search**: Search section stays at top while scrolling results
- **Clean Time Display**: Removed seconds (shows "3:45 PM" instead of "3:45:23 PM")
- **No Distance Labels**: Removed "0.0 km" and all distance displays for cleaner UI
- **Body Scroll Lock**: Background doesn't scroll when modal is open
- **Keyboard Accessibility**: ESC key closes modal

### Data Architecture
- **Hardcoded Food Mappings**: `area-food-config.ts` as single source of truth
- **6 Area Categories**: Organized locations into logical groups
- **30+ Locations**: Comprehensive coverage of Bangalore neighborhoods
- **OpenStreetMap Integration**: Free restaurant data with retry logic
