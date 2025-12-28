# Architecture Overview

## System Design Philosophy

The Bangalore Street Food Recommender is built on an **AI-native, agent-based architecture** that replaces traditional rule-based systems with intelligent reasoning powered by Large Language Models (LLMs).

## Core Architecture Layers

### 1. Presentation Layer
**Purpose**: User interaction and display

**Components**:
- **Web UI** (`public/index.html`, `public/styles.css`, `public/app.js`)
  - Modern gradient design with Bengaluru street food theme
  - Responsive layout optimized for 100% zoom
  - Modal-based location browser with 6 area categories
  - Real-time search with autocomplete
  - Sticky search section for easy access
  
- **CLI Interface** (`src/user-interface.ts`)
  - Terminal-based interaction
  - Color-coded output
  - Interactive prompts

**Key Features**:
- Dual interface (web + CLI)
- Mobile-responsive design
- Keyboard accessibility (ESC to close modals)
- Body scroll lock when modals open
- Smooth animations and transitions

---

### 2. API Layer
**Purpose**: HTTP endpoints for frontend communication

**Implementation**: `src/web-server.ts` (Express.js)

**Endpoints**:
```
GET  /api/locations          → List all available locations
POST /api/geocode            → Convert location name to coordinates
POST /api/recommendations    → Get food recommendations
```

**Features**:
- CORS enabled
- JSON request/response
- Error handling with proper HTTP status codes
- Port 3003 (configurable)

---

### 3. Orchestration Layer
**Purpose**: Coordinate AI agents and manage data flow

**Main Component**: `src/ai-orchestrator.ts`

**Responsibilities**:
1. Initialize all AI agents
2. Collect context from multiple sources
3. Coordinate agent signal generation
4. Pass signals to reasoning agent
5. Return structured recommendations

**Flow**:
```
User Input → Geocoding → Context Collection → Agent Signals → LLM Reasoning → Recommendations
```

---

### 4. Agent Layer (AI Intelligence)
**Purpose**: Provide specialized intelligence signals

#### Context Agent (`src/agents/context-agent.ts`)
- Provides cultural grounding from product knowledge
- Understands Bangalore food culture
- No hard-coded rules, just context

#### Time Intelligence Agent (`src/agents/time-intelligence-agent.ts`)
- Infers semantic time intent (morning, afternoon, evening, night)
- Understands food preferences by time
- Uses LLM for interpretation, not if/else rules

#### Location Intelligence Agent (`src/agents/location-intelligence-agent.ts`)
- Analyzes area characteristics
- Provides signals about neighborhood behavior
- Considers location type (commercial, residential, heritage, etc.)

#### Food Discovery Agent (`src/agents/food-discovery-agent.ts`)
- Aggregates food sources from multiple channels
- Uses hardcoded area-to-food mappings (`src/area-food-config.ts`)
- Queries OpenStreetMap for nearby restaurants
- Matches foods to available restaurants

#### Reasoning Agent (`src/agents/reasoning-agent.ts`)
- **The Decision Maker**
- Receives all signals from other agents
- Uses LLM (Groq API) to generate recommendations
- Provides natural language reasoning for each suggestion
- Graceful fallback if LLM unavailable

**Agent Design Principles**:
- Single Responsibility: Each agent handles one type of intelligence
- Signal-Based: Agents provide signals, not decisions
- LLM-Driven: Final decisions made by reasoning agent using LLM
- Dependency Injection: Agents receive dependencies via constructor
- Testable: Pure functions with mockable dependencies

---

### 5. Service Layer
**Purpose**: External integrations and utilities

#### LLM Service (`src/services/llm-service.ts`)
- Integrates with Groq API (free tier)
- Model: `llama-3.1-70b-versatile`
- Handles API calls, retries, and errors
- Graceful degradation if API unavailable

#### OpenStreetMap Service (`src/services/openstreetmap-service.ts`)
- Queries Overpass API for nearby restaurants
- 60-second timeout with 3 automatic retries
- Completely free, no API key required
- Returns restaurant names, coordinates, and metadata

---

### 6. Data Layer
**Purpose**: Store and query application data

#### Geocoding Service (`src/geocoding-service.ts`)
- Maps 30+ Bangalore location names to coordinates
- Grouped by 6 area categories:
  - Central/Commercial
  - Traditional South Bengaluru
  - Residential/Student
  - Old Market/Heritage
  - North & West Bengaluru
  - IT/Tech Corridor

#### Area Food Configuration (`src/area-food-config.ts`)
- **Single source of truth** for area-to-food mappings
- Hardcoded JSON structure
- 6 area categories with specific street foods
- Deterministic food selection (no AI randomness)

#### Restaurant Data Service (`src/restaurant-data-service.ts`)
- Queries restaurant database
- Filters by location, food type, distance
- Returns structured restaurant data

#### Food & Restaurant Databases
- `src/expanded-food-items.ts`: 50+ street food items with descriptions
- `src/expanded-restaurant-data.ts`: 50+ authentic Bangalore restaurants

---

## Data Flow Architecture

### Request Flow
```
1. User enters location (e.g., "Koramangala")
   ↓
2. Frontend sends POST /api/geocode
   ↓
3. Geocoding Service converts name → coordinates
   ↓
4. Frontend sends POST /api/recommendations with coordinates
   ↓
5. AI Orchestrator initializes
   ↓
6. Context Collection:
   - Temporal context (current time, time of day)
   - Spatial context (neighborhood, coordinates)
   - Cultural context (Bangalore food knowledge)
   ↓
7. Agent Signal Generation:
   - Context Agent → Cultural grounding
   - Time Intelligence Agent → Time intent
   - Location Intelligence Agent → Area signals
   - Food Discovery Agent → Available foods + restaurants
   ↓
8. Reasoning Agent:
   - Receives all signals
   - Calls LLM with structured prompt
   - Generates 5 recommendations with reasoning
   ↓
9. Response sent to frontend
   ↓
10. UI displays recommendations with:
    - Food name & description
    - AI-generated reasoning
    - Nearby restaurants with Google Maps links
```

---

## Key Architectural Decisions

### 1. Why Agent-Based?
**Problem**: Traditional rule-based systems are rigid and hard to maintain
**Solution**: Agents provide signals that LLM reasons over
**Benefit**: Flexible, explainable, easy to extend

### 2. Why Hardcoded Food Mappings?
**Problem**: AI was generating inconsistent food recommendations
**Solution**: Use deterministic area-to-food configuration
**Benefit**: Predictable, accurate, user-tested results

### 3. Why OpenStreetMap?
**Problem**: Foursquare API requires paid tier for production
**Solution**: OpenStreetMap Overpass API is completely free
**Benefit**: No API keys, no rate limits, no costs

### 4. Why Groq?
**Problem**: Need fast, free LLM for reasoning
**Solution**: Groq provides free tier with fast inference
**Benefit**: 70B parameter model, low latency, generous limits

### 5. Why Dual Interface?
**Problem**: Different users prefer different interfaces
**Solution**: Build both web UI and CLI
**Benefit**: Accessibility, developer-friendly, demo-ready

---

## Scalability Considerations

### Current Architecture
- Single-server deployment
- In-memory data storage
- Synchronous request handling
- No caching layer

### Future Enhancements
1. **Database**: Move from in-memory to PostgreSQL/MongoDB
2. **Caching**: Redis for geocoding and restaurant queries
3. **Queue**: Bull/BullMQ for async LLM calls
4. **Load Balancing**: Multiple server instances
5. **CDN**: Static asset delivery
6. **Monitoring**: Logging, metrics, error tracking

---

## Security Considerations

### Current Implementation
- No authentication (public demo)
- CORS enabled for all origins
- No rate limiting
- API keys in environment variables

### Production Requirements
1. **Authentication**: JWT-based user auth
2. **Rate Limiting**: Per-user/IP limits
3. **Input Validation**: Sanitize all user inputs
4. **HTTPS**: TLS encryption
5. **API Key Rotation**: Automated key management
6. **CORS**: Restrict to specific domains

---

## Testing Strategy

### Unit Tests (`tests/unit/`)
- Test individual functions
- Mock external dependencies
- Fast execution

### Property-Based Tests (`tests/property/`)
- Use fast-check library
- Test universal properties
- Edge case discovery

### Integration Tests
- Test API endpoints
- Test agent coordination
- Test LLM integration

### Manual Testing
- UI/UX testing
- Cross-browser testing
- Mobile responsiveness

---

## Deployment Architecture

### Development
```
npm run web → tsx src/web-server.ts → http://localhost:3003
```

### Production
```
npm run build → tsc → dist/
npm start → node dist/web-server.js → http://0.0.0.0:3003
```

### Environment Variables
```
GROQ_API_KEY=<your-key>
PORT=3003
NODE_ENV=production
```

---

## Performance Characteristics

### Response Times
- Geocoding: <10ms (in-memory lookup)
- OpenStreetMap: 1-5s (external API, with retries)
- LLM Reasoning: 2-4s (Groq API)
- Total: 3-9s per recommendation request

### Optimization Opportunities
1. Cache OpenStreetMap results (1 hour TTL)
2. Parallel agent execution
3. Stream LLM responses
4. Preload common locations
5. CDN for static assets

---

## Error Handling Strategy

### Graceful Degradation
1. **LLM Unavailable**: Use fallback reasoning
2. **OpenStreetMap Timeout**: Return cached/default restaurants
3. **Invalid Location**: Return helpful error message
4. **Network Errors**: Retry with exponential backoff

### Error Boundaries
- Frontend: Try-catch with user-friendly messages
- Backend: Express error middleware
- Agents: Collect errors, continue execution
- LLM: Fallback to rule-based reasoning

---

## Monitoring & Observability

### Current State
- Console logging
- Error messages to user
- No metrics collection

### Recommended Additions
1. **Logging**: Winston/Pino structured logging
2. **Metrics**: Prometheus + Grafana
3. **Tracing**: OpenTelemetry
4. **Alerts**: PagerDuty/Slack notifications
5. **Health Checks**: `/health` endpoint

---

## Technology Choices Rationale

| Technology | Why Chosen | Alternatives Considered |
|------------|-----------|------------------------|
| TypeScript | Type safety, better DX | JavaScript |
| Express.js | Simple, mature, fast | Fastify, Koa |
| Groq | Free, fast LLM | OpenAI, Anthropic |
| OpenStreetMap | Free, no API key | Google Places, Foursquare |
| Vitest | Fast, modern | Jest, Mocha |
| Vanilla JS (frontend) | No build step, simple | React, Vue, Svelte |

---

## Future Architecture Vision

### Phase 1: Current (MVP)
- Single server
- In-memory data
- Basic UI
- Free APIs

### Phase 2: Enhanced (Next 3 months)
- Database integration
- User accounts
- Favorites/history
- Mobile app

### Phase 3: Scale (Next 6 months)
- Multi-region deployment
- Real-time updates
- Social features
- Premium tier

### Phase 4: Advanced (Next 12 months)
- ML-based personalization
- Voice interface
- AR navigation
- Partner integrations
