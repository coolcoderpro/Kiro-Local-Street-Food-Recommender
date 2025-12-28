# Product Overview

Bangalore Street Food Recommender is an **AI-native, agent-based** recommendation system that suggests street food based on contextual awareness and LLM reasoning.

## Core Functionality

- Provides 5 contextually-aware street food recommendations
- **Web interface** with modern, responsive design optimized for 100% zoom
- **Terminal interface** for CLI users
- Accepts location names and automatically geocodes them to coordinates
- **AI-driven reasoning** using Groq LLM (llama-3.1-70b-versatile)
- Considers time of day, location, and cultural patterns through specialized agents
- Generates natural language reasoning for each suggestion
- Suggests nearby restaurants with Google Maps integration
- Runs entirely locally with free external APIs (no paid services)

## Key Differentiators

- **AI-Native Architecture**: Agent-based system with LLM reasoning (not rule-based)
- **Multiple Intelligence Agents**: 
  - Context Agent (cultural grounding)
  - Time Intelligence Agent (semantic time understanding)
  - Location Intelligence Agent (area behavior analysis)
  - Food Discovery Agent (multi-source aggregation)
  - Reasoning Agent (LLM-driven recommendations)
- **Modern Web UI**: 
  - Beautiful gradient design with Bengaluru street food theme
  - Optimized for 100% browser zoom (no need to zoom out)
  - Sticky search section for easy access while scrolling
  - Modal-based location browser with 6 area categories
  - Body scroll lock when modals open
  - Keyboard accessible (ESC to close modals)
  - Clean time display (no seconds)
  - No distance labels (cleaner UI)
- **Dual Interface**: Both web browser and terminal CLI options
- **Simple Location Input**: Users just type neighborhood names (e.g., "Koramangala") - no coordinates needed
- **Built-in Geocoding**: Local database of 30+ Bangalore neighborhoods with coordinates
- **Deterministic Food Selection**: Hardcoded area-to-food mappings ensure consistent, accurate recommendations
- **Contextual Intelligence**: Recommendations adapt to time intent, location characteristics, and food availability
- **Cultural Knowledge**: Built-in understanding of Bangalore neighborhoods, food zones, and local eating patterns
- **Explainable AI**: Every recommendation includes LLM-generated reasoning based on multiple signals
- **Graceful Degradation**: Works with or without LLM (Ollama)
- **Mobile-Responsive**: Works perfectly on desktop, tablet, and mobile devices
- **Real Data**: 50+ authentic Bangalore restaurants and food items
- **Free APIs**: Uses OpenStreetMap (no API key) and Groq (free tier)

## AI Architecture

```
User → Frontend → AI Orchestrator → Agents → LLM → Recommendations
```

**No hard-coded rules** - all decisions made by LLM reasoning over agent signals.

## Target Use Case

Users in Bangalore seeking authentic street food recommendations that match their current context (where they are, what time it is, and local food culture), powered by AI reasoning rather than static rules.

## Technical Highlights

- **Port**: 3003
- **LLM**: Groq API with llama-3.1-70b-versatile
- **Maps**: OpenStreetMap Overpass API (free, no key required)
- **Geocoding**: Local database with 30+ locations in 6 area categories
- **Food Mapping**: Deterministic area-to-food configuration
- **UI**: Vanilla JavaScript (no framework), optimized for performance
- **Backend**: Express.js with TypeScript
- **Testing**: Vitest with property-based testing (fast-check)
