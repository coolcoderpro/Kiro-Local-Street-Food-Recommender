# Design Document: Bangalore Street Food Recommender

## Overview

The Bangalore Street Food Recommender is an AI-first local application that provides contextually-aware street food recommendations. The system combines temporal context (time of day), spatial context (user location and neighborhood), and cultural intelligence (Bangalore street food patterns) to generate reasoned recommendations rather than rule-based suggestions.

The architecture emphasizes AI reasoning over deterministic logic, treating external API data as signals rather than decision inputs. The system is designed to feel like an intelligent local guide that understands both the user's context and Bangalore's street food culture.

## Architecture

The system follows a layered architecture with clear separation between context gathering, reasoning, and presentation:

```
┌─────────────────────────────────────────┐
│         User Interface Layer            │
│  (CLI/Terminal - Input/Output)          │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│      Recommendation Orchestrator        │
│  (Coordinates context → reasoning)      │
└─────────────────┬───────────────────────┘
                  │
        ┌─────────┴─────────┐
        │                   │
┌───────▼────────┐  ┌──────▼──────────┐
│ Context Layer  │  │ Reasoning Layer │
│                │  │                 │
│ - Temporal     │  │ - AI Inference  │
│ - Spatial      │  │ - Cultural      │
│ - External API │  │   Grounding     │
└────────────────┘  └─────────────────┘
```

### Key Architectural Principles

1. **Context as Input, Not Rules**: All contextual information (time, location, cultural patterns) is provided to the reasoning engine as input signals, not as conditional branches
2. **AI-First Reasoning**: The reasoning layer uses language model inference to combine signals and generate recommendations
3. **External APIs as Signals**: Third-party services provide data that informs reasoning but doesn't dictate decisions
4. **Local-First Operation**: Core reasoning happens locally; external APIs enhance but don't block functionality

## Components and Interfaces

### 1. Context Collector

**Responsibility**: Gather all contextual signals needed for recommendation generation

**Interface**:
```typescript
interface ContextCollector {
  getCurrentContext(): Promise<RecommendationContext>
}

interface RecommendationContext {
  temporal: TemporalContext
  spatial: SpatialContext
  cultural: CulturalContext
}

interface TemporalContext {
  currentTime: Date
  timeOfDay: 'morning' | 'afternoon' | 'evening' | 'night'
}

interface SpatialContext {
  userLocation: Location
  neighborhood?: string
  nearbyPlaces: PlaceInfo[]
}

interface CulturalContext {
  knownFoodZones: FoodZone[]
  neighborhoodPatterns: NeighborhoodPattern[]
}
```

**Sub-components**:
- **Temporal Context Provider**: Retrieves system time and categorizes time of day
- **Spatial Context Provider**: Gets user location and queries external APIs for nearby places
- **Cultural Context Provider**: Loads cultural intelligence from the product context document

### 2. External API Client

**Responsibility**: Interface with third-party services for location and business data

**Interface**:
```typescript
interface ExternalAPIClient {
  searchNearbyPlaces(location: Location, radius: number): Promise<PlaceInfo[]>
  getPlaceDetails(placeId: string): Promise<PlaceDetails>
}

interface PlaceInfo {
  id: string
  name: string
  location: Location
  types: string[]
  rating?: number
  userRatingsTotal?: number
}

interface Location {
  latitude: number
  longitude: number
  address?: string
}
```

**Implementation Notes**:
- Supports Google Maps API or OpenStreetMap as backend
- Implements caching to reduce redundant API calls
- Handles rate limiting and errors gracefully
- Returns empty results rather than throwing errors when API is unavailable

### 3. Reasoning Engine

**Responsibility**: Generate food recommendations using AI inference based on contextual signals

**Interface**:
```typescript
interface ReasoningEngine {
  generateRecommendations(
    context: RecommendationContext,
    count: number
  ): Promise<Recommendation[]>
}

interface Recommendation {
  foodItem: FoodItem
  reasoning: string
  locations: LocationSuggestion[]
  confidence: number
}

interface FoodItem {
  name: string
  description: string
  characteristics: FoodCharacteristics
}

interface FoodCharacteristics {
  weight: 'light' | 'moderate' | 'heavy'
  pace: 'quick' | 'moderate' | 'slow'
  social: 'individual' | 'shareable' | 'social'
  temperature: 'hot' | 'warm' | 'cold'
}

interface LocationSuggestion {
  placeName: string
  location: Location
  distance: number
  relevanceReason: string
}
```

**Implementation Approach**:
- Uses a language model (local or API-based) to perform inference
- Provides cultural context document as system prompt/grounding
- Constructs prompts that include all contextual signals
- Parses structured recommendations from model output
- Validates that recommendations include required fields

### 4. Recommendation Orchestrator

**Responsibility**: Coordinate the recommendation flow from context gathering to result presentation

**Interface**:
```typescript
interface RecommendationOrchestrator {
  getRecommendations(userInput: UserInput): Promise<RecommendationResult>
}

interface UserInput {
  location?: Location
  useSystemLocation?: boolean
  preferences?: UserPreferences
}

interface UserPreferences {
  dietaryRestrictions?: string[]
  spiceLevel?: 'mild' | 'medium' | 'spicy'
}

interface RecommendationResult {
  recommendations: Recommendation[]
  context: RecommendationContext
  timestamp: Date
  errors?: string[]
}
```

**Workflow**:
1. Accept user input (location or request to use system location)
2. Invoke Context Collector to gather all signals
3. Pass context to Reasoning Engine
4. Receive and validate recommendations
5. Return structured result to UI layer

### 5. User Interface

**Responsibility**: Provide terminal-based interface for user interaction

**Interface**:
```typescript
interface UserInterface {
  start(): Promise<void>
  displayRecommendations(result: RecommendationResult): void
  promptForLocation(): Promise<Location>
  displayError(error: string): void
}
```

**Features**:
- Clear welcome message explaining the app
- Location input (manual entry or system location)
- Formatted display of recommendations with reasoning
- Error handling with user-friendly messages
- Option to request new recommendations

## Data Models

### Core Domain Models

```typescript
// Food Item with cultural characteristics
interface FoodItem {
  name: string
  description: string
  characteristics: FoodCharacteristics
  typicalTimings: string[]  // e.g., ["morning", "evening"]
  culturalNotes: string
}

// Neighborhood with cultural patterns
interface NeighborhoodPattern {
  name: string
  characteristics: string[]  // e.g., ["student-heavy", "tech-crowd"]
  peakTimes: TimeRange[]
  foodCulture: string
}

// Food zone (e.g., VV Puram Food Street)
interface FoodZone {
  name: string
  location: Location
  activeHours: TimeRange[]
  density: 'high' | 'medium' | 'low'
  specialties: string[]
}

// Time range for temporal patterns
interface TimeRange {
  start: string  // HH:MM format
  end: string
}
```

### Configuration Models

```typescript
// Cultural context loaded from product.md
interface CulturalKnowledge {
  neighborhoods: NeighborhoodPattern[]
  foodItems: FoodItem[]
  foodZones: FoodZone[]
  foodAnchors: FoodAnchor[]
  temporalPatterns: TemporalPattern[]
}

interface FoodAnchor {
  name: string
  location: Location
  specialties: string[]
  culturalSignificance: string
}

interface TemporalPattern {
  timeOfDay: string
  energyLevel: string
  typicalBehavior: string
  foodPreferences: string[]
}
```

## Data Flow

### Recommendation Generation Flow

```
User Request
    │
    ▼
[Get User Location]
    │
    ▼
[Collect Temporal Context] ──┐
    │                         │
    ▼                         │
[Collect Spatial Context] ────┤
    │                         │
    ▼                         ├──► [Build Complete Context]
[Load Cultural Context] ──────┘         │
                                        ▼
                              [Reasoning Engine]
                                        │
                                        ▼
                              [Generate Recommendations]
                                        │
                                        ▼
                              [Format & Display Results]
```

### External API Integration Flow

```
[Spatial Context Provider]
    │
    ▼
[Check Cache] ──► Cache Hit ──► Return Cached Data
    │
    │ Cache Miss
    ▼
[Query External API]
    │
    ├──► Success ──► [Cache Response] ──► Return Data
    │
    └──► Failure ──► [Log Error] ──► Return Empty Result
```

## Implementation Details

### AI Reasoning Implementation

The reasoning engine will use a language model with the following prompt structure:

```
System Context:
- Cultural knowledge from product.md (neighborhoods, food items, temporal patterns)
- Design principle: Use inference, not rules

User Context:
- Current time: {time}
- Time of day: {timeOfDay}
- Location: {location}
- Neighborhood: {neighborhood}
- Nearby places: {places}

Task:
Generate 3 street food recommendations that fit this context.
For each recommendation:
1. Choose a food item that suits the time, location, and cultural patterns
2. Explain WHY it fits using inference about human behavior and preferences
3. Suggest specific nearby locations
4. Avoid rule-based language like "because it's evening, you should eat X"

Output format: JSON array of recommendations
```

### Cultural Context Loading

The cultural knowledge from product.md will be structured and loaded at application startup:

1. Parse product.md into structured data (neighborhoods, food items, patterns)
2. Store in memory for fast access
3. Include relevant portions in reasoning prompts
4. Update without code changes by modifying product.md

### Caching Strategy

To minimize external API calls:
- Cache nearby places for 15 minutes per location (rounded to ~100m grid)
- Cache place details for 1 hour per place ID
- Use in-memory cache with LRU eviction
- Persist cache to disk for faster startup (optional)

### Error Handling

The system handles errors gracefully:
- **API unavailable**: Proceed with reasoning using only temporal and cultural context
- **Invalid location**: Prompt user to re-enter or use system location
- **Reasoning failure**: Retry once, then show generic error message
- **No recommendations**: Explain why (e.g., "No street food typically available at 3 AM")



## Correctness Properties

A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.

### Property 1: Recommendation Completeness

*For any* valid recommendation context, all generated recommendations should include a food item name, description, reasoning text, and at least one location suggestion with navigable information (address or coordinates).

**Validates: Requirements 1.3, 2.1, 3.1, 3.5**

### Property 2: Context Completeness

*For any* recommendation request, the context passed to the reasoning engine should include temporal information (current time and time of day category), spatial information (user location), and cultural information (neighborhood patterns and food characteristics when available).

**Validates: Requirements 1.2, 1.5, 5.1, 5.3**

### Property 3: External API Integration

*For any* valid location, querying the External API client should return a structured response (either place data or an empty result) without throwing unhandled exceptions, and the response should conform to the PlaceInfo interface.

**Validates: Requirements 1.1, 3.3, 8.1**

### Property 4: Location Prioritization

*For any* recommendation with multiple location suggestions, locations should be ordered by proximity to the user's location, with closer locations appearing first in the list.

**Validates: Requirements 3.2**

### Property 5: Food Anchor Context Inclusion

*For any* user location, when a well-known food anchor exists within a reasonable radius (e.g., 2km), that food anchor should be included in the cultural context provided to the reasoning engine.

**Validates: Requirements 3.4**

### Property 6: Location Input Handling

*For any* valid location input (either text-based address or coordinate pair), the system should successfully parse it into a Location object with latitude and longitude values.

**Validates: Requirements 6.3**

### Property 7: Graceful Error Handling

*For any* External API failure (network error, rate limit, timeout), the system should return a graceful error message or empty result rather than crashing or throwing unhandled exceptions.

**Validates: Requirements 6.4, 8.3**

### Property 8: API Response Caching

*For any* location query, making the same query twice within the cache validity period should result in only one actual API call, with the second request served from cache.

**Validates: Requirements 8.4**

### Property 9: Time Categorization

*For any* time of day, the temporal context should correctly categorize it as morning (5 AM - 11 AM), afternoon (11 AM - 4 PM), evening (4 PM - 8 PM), or night (8 PM - 5 AM).

**Validates: Requirements 4.1, 4.2, 4.3, 4.4**

## Error Handling

### Error Categories

1. **External API Errors**
   - Network failures
   - Rate limiting (429 responses)
   - Invalid API keys
   - Timeout errors
   - **Handling**: Log error, return empty result, continue with reasoning using available context

2. **Location Errors**
   - Invalid location format
   - Unparseable addresses
   - Out-of-bounds coordinates
   - **Handling**: Prompt user to re-enter location or use system location service

3. **Reasoning Errors**
   - AI model unavailable
   - Malformed model response
   - Timeout during inference
   - **Handling**: Retry once with simplified prompt, then show user-friendly error message

4. **Data Errors**
   - Missing cultural context file
   - Corrupted cache data
   - Invalid configuration
   - **Handling**: Log error, use fallback defaults, notify user if critical

### Error Response Format

All errors should be returned in a consistent format:

```typescript
interface ErrorResponse {
  success: false
  error: {
    code: string
    message: string
    userMessage: string
    recoverable: boolean
  }
}
```

### Retry Strategy

- **API calls**: Retry once with exponential backoff (1 second delay)
- **Reasoning**: Retry once with simplified context
- **Location parsing**: No retry, prompt user immediately
- **Cache operations**: No retry, proceed without cache

## Testing Strategy

### Dual Testing Approach

The system will be validated using both unit tests and property-based tests, which are complementary and necessary for comprehensive coverage:

- **Unit tests**: Verify specific examples, edge cases, and error conditions
- **Property tests**: Verify universal properties across all inputs

Together, these approaches provide comprehensive coverage where unit tests catch concrete bugs and property tests verify general correctness.

### Property-Based Testing

Property-based testing will be implemented using **fast-check** (for TypeScript/JavaScript). Each property test will:

- Run a minimum of 100 iterations with randomized inputs
- Reference the corresponding design property in a comment
- Use the tag format: **Feature: bangalore-street-food-recommender, Property {number}: {property_text}**

Example property test structure:

```typescript
// Feature: bangalore-street-food-recommender, Property 1: Recommendation Completeness
test('all recommendations include required fields', async () => {
  await fc.assert(
    fc.asyncProperty(
      arbitraryRecommendationContext(),
      async (context) => {
        const recommendations = await reasoningEngine.generateRecommendations(context, 3);
        
        for (const rec of recommendations) {
          expect(rec.foodItem.name).toBeTruthy();
          expect(rec.foodItem.description).toBeTruthy();
          expect(rec.reasoning).toBeTruthy();
          expect(rec.locations.length).toBeGreaterThan(0);
          
          for (const loc of rec.locations) {
            expect(
              loc.location.address || 
              (loc.location.latitude && loc.location.longitude)
            ).toBeTruthy();
          }
        }
      }
    ),
    { numRuns: 100 }
  );
});
```

### Unit Testing Focus

Unit tests should focus on:

1. **Specific Examples**: Concrete scenarios that demonstrate correct behavior
   - Example: "Morning in Koramangala should suggest light breakfast options"
   - Example: "Evening in Indiranagar should suggest social snacks"

2. **Edge Cases**: Boundary conditions and special cases
   - Empty API responses
   - Midnight time boundary (11:59 PM → 12:00 AM)
   - Location exactly on neighborhood boundary
   - Single location result vs multiple locations

3. **Integration Points**: Component interactions
   - Context collector assembling data from multiple providers
   - Orchestrator coordinating full recommendation flow
   - UI formatting and displaying results

4. **Error Conditions**: Specific error scenarios
   - API returns 429 rate limit
   - Invalid JSON in API response
   - Reasoning engine timeout
   - Missing cultural context file

### Test Organization

```
tests/
├── unit/
│   ├── context/
│   │   ├── temporal-context.test.ts
│   │   ├── spatial-context.test.ts
│   │   └── cultural-context.test.ts
│   ├── reasoning/
│   │   └── reasoning-engine.test.ts
│   ├── api/
│   │   └── external-api-client.test.ts
│   └── orchestrator/
│       └── recommendation-orchestrator.test.ts
├── property/
│   ├── recommendation-properties.test.ts
│   ├── context-properties.test.ts
│   ├── api-properties.test.ts
│   └── error-handling-properties.test.ts
└── integration/
    └── end-to-end.test.ts
```

### Testing Guidelines

- **Avoid over-testing**: Focus on high-value tests rather than exhaustive coverage
- **No mocking for property tests**: Property tests should validate real functionality
- **Mock external APIs in unit tests**: Use test doubles for API clients to avoid external dependencies
- **Test data generators**: Create smart generators that produce realistic test data within valid input spaces
- **Fast execution**: All tests should complete in under 30 seconds total
- **Clear failure messages**: Test assertions should provide actionable error messages

### Continuous Validation

- Run unit tests on every code change
- Run property tests before commits
- Run full test suite (including integration tests) before releases
- Monitor test execution time and optimize slow tests
