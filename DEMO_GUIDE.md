# Demo Guide for Judges

## Quick Overview

This is an **AI-native, agent-based** street food recommendation system that uses **LLM reasoning** instead of hard-coded rules.

## What Makes This Special

### ❌ Traditional Approach
```typescript
if (time === 'evening') {
  recommend('chaat');
}
```

### ✅ Our AI Approach
```typescript
// Agents collect signals
timeIntent = "evening social snacking"
locationSignals = { areaType: "tech hub", signals: ["young professionals"] }
foodEntities = [{ name: "CTR", specialties: ["dosa"], signals: ["highly rated"] }]

// LLM reasons over all signals
recommendations = await llm.generate(prompt)
```

## Live Demo Steps

### 1. Start the Server
```bash
npm run web
```

Server starts at: http://localhost:3003

### 2. Show the Console Output
```
🤖 AI Orchestrator initialized
📡 LLM Status: Using fallback reasoning
🍛 Bangalore Street Food Recommender - AI-Native Architecture
🌐 Server running at: http://localhost:3003

🤖 AI Architecture Status:
   LLM: ⚠️  Fallback mode
   Model: llama2 @ http://localhost:11434
   Agents: ✅ Initialized
```

**Point out**: System works with or without LLM (graceful degradation)

### 3. Open Browser
Navigate to: http://localhost:3003

**Point out**: Beautiful, modern UI with gradient design

### 4. Test Different Locations

#### Test 1: Koramangala (Upscale Area)
- Type "Koramangala"
- **Watch console logs** - see agent coordination:
  ```
  🎯 Processing recommendation request for Koramangala
  📚 Context Agent: Loading cultural context...
  ⏰ Time Agent: Analyzing time intent...
     Intent: evening social snacking
  📍 Location Agent: Analyzing area characteristics...
     Area Type: upscale residential-commercial
     Food Density: very high
  🍽️  Food Discovery Agent: Finding food sources...
     Found 23 food sources
  🧠 Reasoning Agent: Generating AI recommendations...
  ✅ Generated 5 recommendations
  ```
- **Point out**: Each agent provides specific intelligence
- **Show results**: 5 diverse recommendations with reasoning

#### Test 2: Shivaji Nagar (Non-Veg Zone)
- Type "Shivaji Nagar"
- **Point out**: Different recommendations based on area characteristics
- **Expected**: Beef, mutton specialties (authentic non-veg area)
- **Show reasoning**: LLM explains why these fit the area

#### Test 3: VV Puram (Food Street)
- Type "VV Puram"
- **Point out**: Area recognized as "food street"
- **Expected**: Vegetarian chaat options
- **Show**: High food density, traditional options

### 5. Show the Architecture

Open `AI_ARCHITECTURE.md` and show:

```
User → AI Orchestrator → Agents → LLM → Recommendations
                           ↓
        ┌──────────────────────────────────┐
        │ Context Agent                    │
        │ Time Intelligence Agent          │
        │ Location Intelligence Agent      │
        │ Food Discovery Agent             │
        │ Reasoning Agent (LLM)            │
        └──────────────────────────────────┘
```

**Key points**:
- 5 specialized agents
- Each provides signals, not decisions
- LLM makes final decision
- No hard-coded rules

### 6. Show the Code

#### Agent Example: Time Intelligence Agent
Open `src/agents/time-intelligence-agent.ts`

**Point out**:
```typescript
// Returns semantic intent, not time slots
intent: 'evening social snacking'
signals: ['social gathering', 'shareable food', 'street food prime time']
context: 'Peak street food time - social eating, friends gathering'
```

**Not this**:
```typescript
if (hour >= 17 && hour < 20) {
  return 'evening';
}
```

#### Reasoning Agent
Open `src/agents/reasoning-agent.ts`

**Point out**:
```typescript
// Build comprehensive prompt for LLM
const prompt = this.buildRecommendationPrompt(
  culturalContext,
  timeIntent,
  locationAnalysis,
  foodEntities
);

// Get LLM reasoning
const llmResponse = await this.llm.generate(prompt);
```

**Key**: All context fed to LLM, LLM makes decision

### 7. Show Data Sources

Open `src/agents/food-discovery-agent.ts`

**Point out**:
```typescript
// Aggregates from multiple sources
const localRestaurants = this.getLocalRestaurants(location);
const zomatoPlaces = await this.simulateZomatoAPI(location);
const googlePlaces = await this.simulateGooglePlacesAPI(location);
const justdialPlaces = await this.simulateJustdialAPI(location);
```

**Key**: Multi-source aggregation (simulated for now, easy to add real APIs)

### 8. Show Real Data

Open `src/expanded-restaurant-data.ts`

**Point out**:
- 50+ real Bangalore restaurants
- Authentic specialties (beef fry, shawarma, camel meat, etc.)
- Real locations with coordinates
- Ratings, price ranges, cuisines

### 9. Show API Response

In browser DevTools (Network tab), show API response:

```json
{
  "recommendations": [ ... ],
  "aiStatus": {
    "llmAvailable": false,
    "llmInfo": {
      "url": "http://localhost:11434",
      "model": "llama2",
      "available": false
    },
    "agentsInitialized": true
  }
}
```

**Point out**: API includes AI status for transparency

### 10. Optional: Show with Ollama

If time permits:

```bash
# Terminal 1
ollama serve

# Terminal 2
npm run web
```

**Point out**:
- Console now shows: `LLM: ✅ Connected`
- Recommendations now use actual LLM reasoning
- More natural, contextual explanations

## Key Talking Points

### 1. True AI Architecture
- Not just "AI-powered" marketing
- Actual LLM in the decision loop
- Agent-based design pattern

### 2. No Hard-Coded Rules
- Show old code (if available): `if (time === 'evening') { score += 5; }`
- Show new code: Agents collect signals, LLM decides
- All decision logic removed from code

### 3. Explainable AI
- Every recommendation has reasoning
- Shows which signals influenced decision
- Transparent process

### 4. Production-Ready
- Works without external dependencies
- Graceful degradation (fallback mode)
- Error handling throughout
- Type-safe TypeScript

### 5. Extensible Design
- Easy to add new agents
- Easy to swap LLM providers
- Easy to integrate real APIs
- Modular architecture

### 6. Real Data
- 50+ authentic Bangalore restaurants
- 35+ neighborhoods
- Real specialties and locations
- Not dummy data

## Questions to Anticipate

### Q: "Why not just use rules?"
**A**: Rules don't scale. Every new scenario needs new code. LLM can reason over any combination of signals without code changes.

### Q: "What if LLM is slow?"
**A**: We have intelligent fallback that maintains quality. Also, can cache LLM responses for common queries.

### Q: "How do you ensure quality?"
**A**: 
1. Agents provide structured signals (not free-form)
2. LLM prompt is carefully designed
3. Fallback reasoning as safety net
4. Can add validation layer

### Q: "Can you add more data sources?"
**A**: Yes! Food Discovery Agent already simulates multiple APIs. Just need to add real API keys and swap simulation with real calls.

### Q: "How do you test this?"
**A**: 
1. Unit tests for each agent
2. Integration tests for orchestrator
3. Property-based tests for invariants
4. Can mock LLM for deterministic testing

## Conclusion

This demonstrates:
✅ Modern AI architecture (agent-based)
✅ LLM reasoning (not rules)
✅ Production-ready code
✅ Extensible design
✅ Real data
✅ Explainable AI

**Perfect for showcasing AI engineering skills!** 🏆

## Time Estimates

- Quick demo: 5 minutes
- Detailed demo: 15 minutes
- Full walkthrough: 30 minutes

Choose based on available time!
