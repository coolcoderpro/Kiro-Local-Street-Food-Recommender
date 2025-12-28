import 'dotenv/config';
import express from 'express';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { AIOrchestrator } from './ai-orchestrator.js';
import { GeocodingService } from './geocoding-service.js';
import { RestaurantDataService } from './restaurant-data-service.js';
import { AREA_FOOD_CONFIG, getAreaCategory, getStreetFoodsForLocation, getFriendlyCategoryName } from './area-food-config.js';
import type { Location } from './types.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const port = 3003; // New port to run alongside existing server

// Middleware
app.use(express.json());
app.use(express.static(join(__dirname, '../public')));

// Disable caching for API routes
app.use('/api', (_req, res, next) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.set('Pragma', 'no-cache');
  res.set('Expires', '0');
  next();
});

// Initialize services with new AI architecture
const aiOrchestrator = new AIOrchestrator();
const geocodingService = new GeocodingService();
const restaurantService = new RestaurantDataService();

// API Routes
app.get('/api/locations', (_req, res) => {
  const locations = geocodingService.getKnownLocations();
  res.json({ locations });
});

// New endpoint: Get area-food configuration
app.get('/api/area-foods', (_req, res) => {
  // Transform config for frontend
  const areaFoods: { [key: string]: { areas: string[]; foods: string[]; bestTime: string[] } } = {};
  
  for (const [category, config] of Object.entries(AREA_FOOD_CONFIG)) {
    areaFoods[getFriendlyCategoryName(category)] = {
      areas: config.areas,
      foods: config.street_foods,
      bestTime: config.best_time,
    };
  }
  
  res.json({ areaFoods });
});

// New endpoint: Get foods for a specific location
app.get('/api/location-foods/:locationName', (req, res) => {
  const { locationName } = req.params;
  const foods = getStreetFoodsForLocation(locationName);
  const category = getAreaCategory(locationName);
  
  if (!category) {
    return res.status(404).json({ error: 'Location not found in configuration' });
  }
  
  res.json({
    location: locationName,
    category: getFriendlyCategoryName(category),
    foods,
    bestTime: AREA_FOOD_CONFIG[category].best_time,
  });
});

app.get('/api/restaurants', (req, res) => {
  const { neighborhood, latitude, longitude, radius } = req.query;

  if (neighborhood) {
    const restaurants = restaurantService.getRestaurantsByNeighborhood(neighborhood as string);
    return res.json({ restaurants });
  }

  if (latitude && longitude) {
    const location: Location = {
      latitude: parseFloat(latitude as string),
      longitude: parseFloat(longitude as string),
    };
    const radiusKm = radius ? parseFloat(radius as string) : 5;
    const restaurants = restaurantService.getRestaurantsNearLocation(location, radiusKm);
    return res.json({ restaurants });
  }

  // Return all restaurants if no filter
  const restaurants = restaurantService.getAllRestaurants();
  res.json({ restaurants });
});

app.post('/api/geocode', (req, res) => {
  const { locationName } = req.body;
  
  if (!locationName) {
    return res.status(400).json({ error: 'Location name is required' });
  }

  const location = geocodingService.geocode(locationName);
  
  if (!location) {
    return res.status(404).json({ error: 'Location not found' });
  }

  res.json({ location });
});

app.post('/api/recommendations', async (req, res) => {
  try {
    const { location } = req.body;

    if (!location || !location.latitude || !location.longitude) {
      return res.status(400).json({ error: 'Valid location is required' });
    }

    // Use new AI orchestrator
    const recommendations = await aiOrchestrator.getRecommendations(
      location,
      location.address,
      5
    );

    // Build context for frontend compatibility
    const currentTime = new Date();
    const context = {
      temporal: {
        currentTime: currentTime.toISOString(),
        timeOfDay: getTimeOfDay(currentTime),
      },
      spatial: {
        userLocation: location,
        neighborhood: location.address || 'Bangalore',
      },
    };

    res.json({
      recommendations,
      context,
      aiStatus: aiOrchestrator.getStatus(),
    });
  } catch (error) {
    console.error('Error generating recommendations:', error);
    res.status(500).json({ 
      error: 'Failed to generate recommendations',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// GET endpoint for recommendations (used by frontend)
app.get('/api/recommendations', async (req, res) => {
  try {
    const locationName = req.query.location as string;

    if (!locationName) {
      return res.status(400).json({ error: 'Location parameter is required' });
    }

    const location = geocodingService.geocode(locationName);
    
    if (!location) {
      return res.status(404).json({ 
        error: 'Location not found',
        message: `Could not find coordinates for "${locationName}". Try: ${geocodingService.getKnownLocations().slice(0, 5).join(', ')}`,
      });
    }

    // Get recommendations using new AI orchestrator
    const recommendations = await aiOrchestrator.getRecommendations(
      location,
      locationName,
      5,
      2 // 2km radius for nearby restaurants only
    );

    // Build context for frontend compatibility
    const currentTime = new Date();
    const context = {
      temporal: {
        currentTime: currentTime.toISOString(),
        timeOfDay: getTimeOfDay(currentTime),
      },
      spatial: {
        userLocation: location,
        neighborhood: locationName,
      },
    };

    res.json({
      location: locationName,
      coordinates: {
        latitude: location.latitude,
        longitude: location.longitude,
      },
      recommendations,
      context,
      aiStatus: aiOrchestrator.getStatus(),
    });
  } catch (error) {
    console.error('Error generating recommendations:', error);
    res.status(500).json({ 
      error: 'Failed to generate recommendations',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// Helper function to get time of day
function getTimeOfDay(date: Date): string {
  const hour = date.getHours();
  if (hour >= 5 && hour < 11) return 'morning';
  if (hour >= 11 && hour < 14) return 'afternoon';
  if (hour >= 14 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 20) return 'evening';
  return 'night';
}

// Start server
app.listen(port, () => {
  console.log('\n🍛 Bangalore Street Food Recommender - AI-Native Architecture');
  console.log(`🌐 Server running at: http://localhost:${port}`);
  console.log('📱 Open your browser and visit the URL above');
  console.log('\n🤖 AI Architecture Status:');
  const status = aiOrchestrator.getStatus();
  console.log(`   LLM: ${status.llmAvailable ? '✅ Connected' : '⚠️  Fallback mode'}`);
  console.log(`   Provider: ${status.llmInfo.provider}`);
  console.log(`   Model: ${status.llmInfo.model}`);
  console.log(`   Agents: ${status.agentsInitialized ? '✅ Initialized' : '❌ Failed'}\n`);
});
