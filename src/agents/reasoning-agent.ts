import type { Recommendation, FoodItem, Location } from '../types.js';
import type { FoodEntity } from './food-discovery-agent.js';
import { LLMService } from '../services/llm-service.js';
import { getStreetFoodsForLocation, getAreaCategory } from '../area-food-config.js';

/**
 * Reasoning Agent (THE HEART)
 * Purpose: Generate recommendations using hardcoded area-food mappings
 * Food selection is now deterministic based on area configuration
 */
export class ReasoningAgent {
  private llm: LLMService;

  constructor(llm?: LLMService) {
    this.llm = llm || new LLMService();
  }

  /**
   * Generate recommendations using hardcoded area-food configuration
   * Food selection is deterministic - AI only generates reasoning
   */
  async generateRecommendations(input: {
    culturalContext: string;
    timeIntent: { intent: string; signals: string[]; context: string };
    timeMetadata: { hour: number; dayOfWeek: string; timeDescription: string };
    locationAnalysis: {
      areaType: string;
      signals: string[];
      characteristics: string[];
      foodDensity: string;
    };
    foodEntities: FoodEntity[];
    userLocation: Location;
    neighborhood?: string;
    count?: number;
  }): Promise<Recommendation[]> {
    const {
      culturalContext,
      timeIntent,
      timeMetadata,
      locationAnalysis,
      foodEntities,
      userLocation,
      neighborhood,
      count = 7,
    } = input;

    // Step 1: Get hardcoded street foods for this location
    const streetFoods = neighborhood ? getStreetFoodsForLocation(neighborhood) : [];
    const areaCategory = neighborhood ? getAreaCategory(neighborhood) : null;
    
    console.log(`   📋 Area: ${areaCategory || 'Unknown'}`);
    console.log(`   🍽️  Street foods: ${streetFoods.length} items - ${streetFoods.join(', ')}`);

    // If no street foods found, return empty
    if (streetFoods.length === 0) {
      console.log(`   ⚠️  No street foods configured for this location`);
      return [];
    }

    // Step 2: Match street foods to nearby restaurants
    const recommendations = this.matchFoodsToRestaurants(
      streetFoods,
      foodEntities,
      userLocation,
      locationAnalysis,
      neighborhood,
      Math.min(count, streetFoods.length)
    );

    console.log(`   ✅ Generated ${recommendations.length} recommendations`);
    return recommendations;
  }

  /**
   * Match hardcoded street foods to nearby restaurants
   */
  private matchFoodsToRestaurants(
    streetFoods: string[],
    foodEntities: FoodEntity[],
    userLocation: Location,
    locationAnalysis: { areaType: string; signals: string[]; characteristics: string[]; foodDensity: string },
    neighborhood: string | undefined,
    count: number
  ): Recommendation[] {
    const recommendations: Recommendation[] = [];

    // Take first 'count' foods from street food list
    const selectedFoods = streetFoods.slice(0, count);

    for (const foodName of selectedFoods) {
      // Find restaurants that likely serve this food
      const matchingRestaurants = this.findRestaurantsForFood(foodName, foodEntities, userLocation);

      const foodItem: FoodItem = {
        name: foodName,
        description: this.getFoodDescription(foodName),
        characteristics: {
          weight: 'moderate',
          pace: 'quick',
          temperature: 'hot',
          social: 'social',
        },
        culturalNotes: this.getFoodCulturalNotes(foodName, locationAnalysis.areaType),
      };

      recommendations.push({
        foodItem,
        reasoning: this.getFoodReasoning(foodName, locationAnalysis.areaType, neighborhood),
        locations: matchingRestaurants.length > 0 ? matchingRestaurants : [{
          placeName: `Local ${foodName} vendors`,
          location: userLocation,
          distance: 0,
          relevanceReason: `Look for street food stalls and local vendors serving ${foodName} in ${neighborhood || 'the area'}.`,
        }],
        confidence: matchingRestaurants.length > 0 ? 0.9 : 0.7,
      });
    }

    return recommendations;
  }

  /**
   * Get description for a food item
   */
  private getFoodDescription(foodName: string): string {
    const descriptions: { [key: string]: string } = {
      'Pani Puri': 'Crispy puris filled with spicy tangy water',
      'Chaat': 'Tangy, spicy snack mix with various toppings',
      'Pav Bhaji': 'Spicy vegetable curry served with buttered bread',
      'Frankie Rolls': 'Indian wrap with spicy filling rolled in flatbread',
      'Momos': 'Steamed or fried dumplings with spicy chutney',
      'Burgers': 'Indian-style spicy burgers with local flavors',
      'Fresh Juices': 'Seasonal fruit juices freshly squeezed',
      'Masala Dosa': 'Crispy rice crepe with spiced potato filling',
      'Idli': 'Steamed rice cakes served with sambar and chutney',
      'Vada': 'Crispy lentil fritters, perfect with coffee',
      'Bisi Bele Bath': 'Spicy rice and lentil dish, Karnataka specialty',
      'Bajji': 'Batter-fried vegetables, monsoon favorite',
      'Bonda': 'Spicy potato fritters with crispy coating',
      'Filter Coffee': 'Strong South Indian coffee, traditional preparation',
      'Shawarma': 'Middle Eastern wrap with meat or paneer',
      'Rolls and Wraps': 'Indian wraps with various fillings',
      'Maggi': 'Instant noodles with Indian spices',
      'Cold Coffee': 'Iced coffee drink, refreshing and sweet',
      'Chicken Kebabs': 'Grilled spiced chicken skewers',
      'Mutton Kebabs': 'Tender mutton pieces on skewers',
      'Sheekh Kebabs': 'Minced meat kebabs with aromatic spices',
      'Samosa': 'Crispy pastry with spiced potato filling',
      'Cutlets': 'Fried patties with various fillings',
      'Tea': 'Sweet milky Irani chai, traditional preparation',
      'Masala Puri': 'Crispy puris with spicy gravy topping',
      'Dosa Varieties': 'Different types of dosas with unique fillings',
      'South Indian Snacks': 'Various traditional South Indian snacks',
      'Sugarcane Juice': 'Fresh pressed sugarcane juice, natural sweetness',
      'Food Truck Burgers': 'Gourmet burgers from food trucks',
      'Wraps': 'Various filling options in tortilla wraps',
      'Fries': 'Crispy potato fries with seasoning',
    };
    
    return descriptions[foodName] || `Delicious ${foodName}`;
  }

  /**
   * Get cultural notes for a food item
   */
  private getFoodCulturalNotes(foodName: string, areaType: string): string {
    return `Popular street food in ${areaType} areas of Bangalore`;
  }

  /**
   * Get reasoning for why this food fits the area
   */
  private getFoodReasoning(foodName: string, areaType: string, neighborhood?: string): string {
    return `${foodName} is a signature street food in ${areaType} areas like ${neighborhood || 'this location'}. Perfect for the local food culture and atmosphere.`;
  }

  /**
   * Find restaurants that likely serve a specific food
   */
  private findRestaurantsForFood(
    foodName: string,
    foodEntities: FoodEntity[],
    userLocation: Location
  ): Array<{
    placeName: string;
    location: Location;
    distance: number;
    relevanceReason: string;
    googleMapsUrl?: string;
  }> {
    const MAX_DISTANCE_KM = 3;
    const matches: Array<{
      placeName: string;
      location: Location;
      distance: number;
      relevanceReason: string;
      googleMapsUrl?: string;
    }> = [];

    // Keywords to match food to restaurant
    const foodKeywords = this.getFoodKeywords(foodName);

    for (const entity of foodEntities) {
      const distance = entity.metadata.distance || 0;
      if (distance > MAX_DISTANCE_KM * 1000) continue; // Skip if too far

      // Check if restaurant name or specialties match the food
      const nameMatch = foodKeywords.some(keyword => 
        entity.name.toLowerCase().includes(keyword.toLowerCase())
      );
      
      const specialtyMatch = foodKeywords.some(keyword =>
        entity.specialties.some(s => s.toLowerCase().includes(keyword.toLowerCase()))
      );

      const cuisineMatch = entity.metadata.cuisines?.some(c =>
        foodKeywords.some(keyword => c.toLowerCase().includes(keyword.toLowerCase()))
      );

      if (nameMatch || specialtyMatch || cuisineMatch) {
        matches.push({
          placeName: entity.name,
          location: entity.location,
          distance: distance,
          relevanceReason: `Known for ${entity.specialties.slice(0, 3).join(', ')}. ${entity.signals.join(', ')}.`,
          googleMapsUrl: this.generateGoogleMapsUrl(
            entity.location.latitude,
            entity.location.longitude,
            entity.name
          ),
        });

        if (matches.length >= 5) break; // Max 5 restaurants per food
      }
    }

    // Sort by distance
    matches.sort((a, b) => a.distance - b.distance);

    return matches;
  }

  /**
   * Get keywords to match food to restaurants
   */
  private getFoodKeywords(foodName: string): string[] {
    const keywords: string[] = [foodName];
    const nameLower = foodName.toLowerCase();

    // Add related keywords for better matching
    const keywordMap: Record<string, string[]> = {
      'momos': ['momo', 'dumpling', 'tibetan', 'chinese'],
      'shawarma': ['shawarma', 'arabic', 'middle eastern', 'kebab'],
      'burger': ['burger', 'burgers', 'american'],
      'pizza': ['pizza', 'italian'],
      'dosa': ['dosa', 'south indian', 'indian'],
      'idli': ['idli', 'south indian', 'indian'],
      'biryani': ['biryani', 'indian', 'rice'],
      'chaat': ['chaat', 'pani puri', 'indian'],
      'pani puri': ['pani puri', 'chaat', 'indian'],
      'pav bhaji': ['pav bhaji', 'indian'],
      'kebab': ['kebab', 'kebabs', 'meat', 'grill'],
      'rolls': ['roll', 'wrap', 'frankie'],
      'sandwich': ['sandwich', 'cafe'],
      'noodles': ['noodles', 'chinese', 'asian'],
      'fried rice': ['fried rice', 'chinese', 'asian'],
      'maggi': ['maggi', 'noodles'],
      'coffee': ['coffee', 'cafe'],
      'juice': ['juice', 'fresh'],
      'milkshake': ['milkshake', 'shake', 'beverage'],
    };

    // Find matching keywords
    for (const [key, values] of Object.entries(keywordMap)) {
      if (nameLower.includes(key)) {
        keywords.push(...values);
        break;
      }
    }

    return keywords;
  }

  /**
   * Generate area-specific recommendations when no food entities are available
   */
  private generateAreaSpecificRecommendations(
    locationAnalysis: { areaType: string; signals: string[]; characteristics: string[]; foodDensity: string },
    neighborhood: string | undefined,
    userLocation: Location,
    timeIntent: { intent: string; signals: string[]; context: string },
    count: number
  ): Recommendation[] {
    const recommendations: Recommendation[] = [];
    
    // Get area-specific foods
    const areaFoods = this.getAreaSpecificFoodList(locationAnalysis.areaType, neighborhood);
    
    // Generate recommendations for each food
    for (let i = 0; i < Math.min(count, areaFoods.length); i++) {
      const food = areaFoods[i];
      
      const foodItem: FoodItem = {
        name: food.name,
        description: food.description,
        characteristics: {
          weight: 'moderate',
          pace: 'quick',
          temperature: 'hot',
          social: 'social',
        },
        culturalNotes: food.culturalNotes,
      };

      recommendations.push({
        foodItem,
        reasoning: `${food.name} is perfect for ${locationAnalysis.areaType} areas. ${food.reasoning}`,
        locations: [{
          placeName: `${neighborhood || 'Local'} street food vendors`,
          location: userLocation,
          distance: 0,
          relevanceReason: `Popular street food in ${neighborhood || 'this area'}. Look for local vendors and food stalls.`,
        }],
        confidence: 0.75,
      });
    }
    
    return recommendations;
  }

  /**
   * Get list of area-specific foods with details
   */
  private getAreaSpecificFoodList(areaType: string, neighborhood?: string): Array<{
    name: string;
    description: string;
    reasoning: string;
    culturalNotes: string;
  }> {
    const areaTypeLower = areaType.toLowerCase();
    const neighborhoodLower = (neighborhood || '').toLowerCase();

    // Central / Commercial Areas
    if (areaTypeLower.includes('central') || areaTypeLower.includes('business') || areaTypeLower.includes('commercial') ||
        neighborhoodLower.includes('mg road') || neighborhoodLower.includes('brigade') || 
        neighborhoodLower.includes('church street') || neighborhoodLower.includes('commercial street') ||
        neighborhoodLower.includes('cubbon park')) {
      return [
        { name: 'Pani Puri', description: 'Crispy puris filled with spicy tangy water', reasoning: 'Perfect quick snack for shoppers and office workers', culturalNotes: 'Popular evening snack in commercial areas' },
        { name: 'Chaat', description: 'Tangy, spicy snack mix', reasoning: 'Variety of flavors in one dish', culturalNotes: 'North Indian street food classic' },
        { name: 'Pav Bhaji', description: 'Spicy vegetable curry with buttered bread', reasoning: 'Filling and satisfying for busy professionals', culturalNotes: 'Mumbai street food favorite in Bangalore' },
        { name: 'Frankie Rolls', description: 'Indian wrap with spicy filling', reasoning: 'Easy to eat while walking or shopping', culturalNotes: 'Perfect grab-and-go food' },
        { name: 'Momos', description: 'Steamed dumplings with spicy chutney', reasoning: 'Quick, portable, and loved by all age groups', culturalNotes: 'Tibetan-origin snack hugely popular in Bangalore' },
        { name: 'Burgers', description: 'Indian-style spicy burger', reasoning: 'Familiar yet local flavors', culturalNotes: 'Fusion street food' },
        { name: 'Fresh Juices', description: 'Seasonal fruit juices', reasoning: 'Refreshing in busy commercial areas', culturalNotes: 'Healthy option for health-conscious crowd' },
      ];
    }

    // Traditional South Bengaluru
    if (areaTypeLower.includes('traditional') || areaTypeLower.includes('south') ||
        neighborhoodLower.includes('vv puram') || neighborhoodLower.includes('basavanagudi') ||
        neighborhoodLower.includes('jayanagar') || neighborhoodLower.includes('banashankari') ||
        neighborhoodLower.includes('jp nagar') || neighborhoodLower.includes('chamarajpet')) {
      return [
        { name: 'Masala Dosa', description: 'Crispy rice crepe with spiced potato filling', reasoning: 'Iconic South Indian breakfast', culturalNotes: 'Must-try in traditional Bangalore neighborhoods' },
        { name: 'Idli', description: 'Steamed rice cakes with sambar and chutney', reasoning: 'Light, healthy, and authentic', culturalNotes: 'Traditional South Indian staple' },
        { name: 'Vada', description: 'Crispy lentil fritters', reasoning: 'Perfect with filter coffee', culturalNotes: 'Classic South Indian snack' },
        { name: 'Bisi Bele Bath', description: 'Spicy rice and lentil dish', reasoning: 'Comfort food of Karnataka', culturalNotes: 'Traditional one-pot meal' },
        { name: 'Bajji', description: 'Batter-fried vegetables', reasoning: 'Perfect evening snack with tea', culturalNotes: 'Monsoon favorite' },
        { name: 'Bonda', description: 'Spicy potato fritters', reasoning: 'Crispy outside, soft inside', culturalNotes: 'Tea-time classic' },
        { name: 'Filter Coffee', description: 'Strong South Indian coffee', reasoning: 'Essential morning ritual', culturalNotes: 'Bangalore coffee culture' },
      ];
    }

    // Residential + Student Areas (Koramangala, BTM, HSR, Indiranagar)
    if (areaTypeLower.includes('residential') || areaTypeLower.includes('upscale') || areaTypeLower.includes('student') ||
        neighborhoodLower.includes('btm') || neighborhoodLower.includes('koramangala') ||
        neighborhoodLower.includes('hsr') || neighborhoodLower.includes('indiranagar')) {
      return [
        { name: 'Momos', description: 'Steamed or fried dumplings', reasoning: 'Student favorite, affordable and tasty', culturalNotes: 'Found at every corner in student areas' },
        { name: 'Shawarma', description: 'Middle Eastern wrap with meat/paneer', reasoning: 'Late-night favorite for young professionals', culturalNotes: 'Popular post-work snack' },
        { name: 'Rolls and Wraps', description: 'Indian wrap with various fillings', reasoning: 'Quick meal for busy lifestyle', culturalNotes: 'Kolkata-style rolls popular here' },
        { name: 'Maggi', description: 'Instant noodles with Indian spices', reasoning: 'Comfort food for students', culturalNotes: 'Late-night study fuel' },
        { name: 'Chaat', description: 'Tangy, spicy snack', reasoning: 'Variety of flavors', culturalNotes: 'Evening hangout food' },
        { name: 'Cold Coffee', description: 'Iced coffee drink', reasoning: 'Refreshing in Bangalore weather', culturalNotes: 'Cafe culture staple' },
      ];
    }

    // Old Market / Heritage Areas
    if (areaTypeLower.includes('market') || areaTypeLower.includes('heritage') || areaTypeLower.includes('old') ||
        neighborhoodLower.includes('shivajinagar') || neighborhoodLower.includes('mosque road') ||
        neighborhoodLower.includes('kr market') || neighborhoodLower.includes('chickpet') ||
        neighborhoodLower.includes('avenue road')) {
      return [
        { name: 'Chicken Kebabs', description: 'Grilled spiced chicken skewers', reasoning: 'Authentic meat preparation', culturalNotes: 'Heritage area specialty' },
        { name: 'Mutton Kebabs', description: 'Tender mutton pieces on skewers', reasoning: 'Traditional recipe', culturalNotes: 'Old Bangalore favorite' },
        { name: 'Sheekh Kebabs', description: 'Minced meat on skewers', reasoning: 'Aromatic and flavorful', culturalNotes: 'Mughlai influence' },
        { name: 'Samosa', description: 'Crispy pastry with spiced filling', reasoning: 'Classic tea-time snack', culturalNotes: 'Found everywhere' },
        { name: 'Cutlets', description: 'Fried patties with various fillings', reasoning: 'Crispy and satisfying', culturalNotes: 'Evening snack favorite' },
        { name: 'Tea', description: 'Sweet milky Irani chai', reasoning: 'Traditional tea preparation', culturalNotes: 'Heritage cafe culture' },
      ];
    }

    // North & West Bengaluru
    if (areaTypeLower.includes('north') || areaTypeLower.includes('west') ||
        neighborhoodLower.includes('malleshwaram') || neighborhoodLower.includes('rajajinagar') ||
        neighborhoodLower.includes('yeshwanthpur') || neighborhoodLower.includes('vijayanagar') ||
        neighborhoodLower.includes('mahalakshmi layout')) {
      return [
        { name: 'Chaat', description: 'Tangy, spicy snack mix', reasoning: 'Variety of flavors in one dish', culturalNotes: 'North Indian street food classic' },
        { name: 'Masala Puri', description: 'Crispy puris with spicy gravy', reasoning: 'North Karnataka specialty', culturalNotes: 'Breakfast favorite' },
        { name: 'Dosa Varieties', description: 'Different types of dosas', reasoning: 'Traditional breakfast', culturalNotes: 'Each shop has specialty' },
        { name: 'South Indian Snacks', description: 'Various traditional snacks', reasoning: 'Authentic local flavors', culturalNotes: 'Traditional neighborhood food' },
        { name: 'Sugarcane Juice', description: 'Fresh pressed sugarcane juice', reasoning: 'Natural energy drink', culturalNotes: 'Summer refresher' },
      ];
    }

    // IT / Tech Corridor
    if (areaTypeLower.includes('tech') || areaTypeLower.includes('it') || areaTypeLower.includes('mixed') ||
        neighborhoodLower.includes('whitefield') || neighborhoodLower.includes('marathahalli') ||
        neighborhoodLower.includes('bellandur') || neighborhoodLower.includes('hebbal') ||
        neighborhoodLower.includes('electronic city')) {
      return [
        { name: 'Food Truck Burgers', description: 'Gourmet burgers from food trucks', reasoning: 'Modern street food', culturalNotes: 'Tech park favorite' },
        { name: 'Momos', description: 'Steamed dumplings', reasoning: 'Quick office lunch', culturalNotes: 'Affordable and filling' },
        { name: 'Wraps', description: 'Various filling options', reasoning: 'Healthy fast food', culturalNotes: 'Lunch hour favorite' },
        { name: 'Chaat', description: 'Tangy snack mix', reasoning: 'Evening snack', culturalNotes: 'Post-work treat' },
        { name: 'Fries', description: 'Crispy potato fries', reasoning: 'Universal favorite', culturalNotes: 'Goes with everything' },
        { name: 'Fresh Juices', description: 'Seasonal fruit juices', reasoning: 'Healthy option', culturalNotes: 'Fitness-conscious choice' },
      ];
    }

    // Default fallback
    return [
      { name: 'Masala Dosa', description: 'Crispy rice crepe', reasoning: 'Bangalore classic', culturalNotes: 'Must-try' },
      { name: 'Pani Puri', description: 'Crispy puris with spicy water', reasoning: 'Popular everywhere', culturalNotes: 'Street food favorite' },
      { name: 'Momos', description: 'Steamed dumplings', reasoning: 'Loved by all', culturalNotes: 'Affordable snack' },
      { name: 'Shawarma', description: 'Middle Eastern wrap', reasoning: 'Late-night favorite', culturalNotes: 'Popular snack' },
      { name: 'Idli', description: 'Steamed rice cakes', reasoning: 'Healthy breakfast', culturalNotes: 'South Indian staple' },
    ];
  }

  /**
   * Build comprehensive prompt for LLM
   */
  private buildRecommendationPrompt(
    culturalContext: string,
    timeIntent: { intent: string; signals: string[]; context: string },
    timeMetadata: { hour: number; dayOfWeek: string; timeDescription: string },
    locationAnalysis: {
      areaType: string;
      signals: string[];
      characteristics: string[];
      foodDensity: string;
    },
    foodEntities: FoodEntity[],
    neighborhood?: string
  ): string {
    // Extract available foods
    const availableFoods = foodEntities
      .flatMap(e => e.specialties)
      .filter((v, i, a) => a.indexOf(v) === i)
      .slice(0, 20);

    // Get area-specific street foods based on location type
    const areaStreetFoods = this.getAreaSpecificStreetFoods(locationAnalysis.areaType, neighborhood);

    return `You are an AI local food guide for Bangalore street food.

CULTURAL CONTEXT:
${culturalContext.substring(0, 500)}

CURRENT TIME:
- Time: ${timeMetadata.timeDescription} (${timeMetadata.dayOfWeek})
- Intent: ${timeIntent.intent}
- Context: ${timeIntent.context}
- Signals: ${timeIntent.signals.join(', ')}

LOCATION:
- Area: ${neighborhood || 'Bangalore'}
- Type: ${locationAnalysis.areaType}
- Characteristics: ${locationAnalysis.characteristics.join(', ')}
- Signals: ${locationAnalysis.signals.join(', ')}
- Food Density: ${locationAnalysis.foodDensity}

AREA-SPECIFIC STREET FOODS FOR ${locationAnalysis.areaType.toUpperCase()}:
${areaStreetFoods}

TASK:
Recommend 10-15 SPECIFIC street food dishes from the AREA-SPECIFIC list above.
YOU MUST ONLY recommend foods from the area-specific list provided above.
DO NOT recommend: "restaurant", "indian cuisine", "asian cuisine", "fast food", or any generic terms.
ONLY recommend actual dish names like: Masala Dosa, Pani Puri, Momos, Shawarma, etc.

For each recommendation, explain WHY it fits using the context above.
Consider: area characteristics, local culture, and food availability.

Format your response EXACTLY as:
1. Masala Dosa: [Reasoning why this specific dish fits the moment and location]
2. Pani Puri: [Reasoning why this specific dish fits the moment and location]
...

CRITICAL: Only use dish names from the area-specific street foods list above.
Be specific with dish names, authentic, and explain your reasoning clearly.
Recommend 10-15 different street food dishes from the area-specific list.`;
  }

  /**
   * Get area-specific street foods based on location type
   */
  private getAreaSpecificStreetFoods(areaType: string, neighborhood?: string): string {
    const areaTypeLower = areaType.toLowerCase();
    const neighborhoodLower = (neighborhood || '').toLowerCase();

    // Central / Commercial Areas
    if (areaTypeLower.includes('central') || areaTypeLower.includes('business') || areaTypeLower.includes('commercial') ||
        neighborhoodLower.includes('mg road') || neighborhoodLower.includes('brigade') || 
        neighborhoodLower.includes('church street') || neighborhoodLower.includes('commercial street') ||
        neighborhoodLower.includes('cubbon')) {
      return `Central/Commercial Area Street Foods:
- Pani Puri / Chaat
- Pav Bhaji
- Frankie / Rolls
- Momos
- Burgers & Sandwiches
- Fresh juices & milkshakes
(High footfall area with shopping, offices, and tourists)`;
    }

    // Traditional South Bengaluru
    if (areaTypeLower.includes('traditional') || areaTypeLower.includes('south') ||
        neighborhoodLower.includes('vv puram') || neighborhoodLower.includes('basavanagudi') ||
        neighborhoodLower.includes('jayanagar') || neighborhoodLower.includes('banashankari') ||
        neighborhoodLower.includes('jp nagar') || neighborhoodLower.includes('chamarajpet')) {
      return `Traditional South Bangalore Street Foods:
- Masala Dosa
- Idli, Vada
- Bisi Bele Bath
- Khara Bath / Kesari Bath
- Bajji & Bonda
- Filter Coffee
(Strong South Indian food culture)`;
    }

    // Residential + Student Areas
    if (areaTypeLower.includes('residential') || areaTypeLower.includes('upscale') ||
        neighborhoodLower.includes('btm') || neighborhoodLower.includes('koramangala') ||
        neighborhoodLower.includes('hsr') || neighborhoodLower.includes('indiranagar')) {
      return `Residential/Student Area Street Foods:
- Momos
- Shawarma
- Rolls & Wraps
- Maggi / Noodles
- Chaat
- Bubble tea / Cold coffee
(Popular with students and young professionals)`;
    }

    // Old Market / Heritage Areas
    if (areaTypeLower.includes('market') || areaTypeLower.includes('heritage') || areaTypeLower.includes('old') ||
        neighborhoodLower.includes('shivaji') || neighborhoodLower.includes('mosque road') ||
        neighborhoodLower.includes('kr market') || neighborhoodLower.includes('chickpet') ||
        neighborhoodLower.includes('avenue road') || neighborhoodLower.includes('fraser')) {
      return `Old Market/Heritage Area Street Foods:
- Kebabs (chicken, mutton)
- Sheekh kebabs
- Haleem (seasonal)
- Samosa & cutlets
- Tea & sweet buns
(Historic food clusters with meat-centric street food)`;
    }

    // North & West Bengaluru
    if (areaTypeLower.includes('north') || areaTypeLower.includes('west') ||
        neighborhoodLower.includes('malleshwaram') || neighborhoodLower.includes('rajajinagar') ||
        neighborhoodLower.includes('yeshwanthpur') || neighborhoodLower.includes('vijayanagar') ||
        neighborhoodLower.includes('mahalakshmi')) {
      return `North/West Bangalore Street Foods:
- Chaat (Masala Puri, Sev Puri)
- Dosa varieties
- South Indian snacks
- Sweet dishes (holige, laddoos)
- Sugarcane juice
(Traditional neighborhoods with diverse snacks)`;
    }

    // IT / Tech Corridor Areas
    if (areaTypeLower.includes('tech') || areaTypeLower.includes('it') || areaTypeLower.includes('mixed') ||
        neighborhoodLower.includes('whitefield') || neighborhoodLower.includes('marathahalli') ||
        neighborhoodLower.includes('bellandur') || neighborhoodLower.includes('hebbal') ||
        neighborhoodLower.includes('electronic city')) {
      return `IT/Tech Corridor Street Foods:
- Food truck burgers
- Momos
- Wraps & rolls
- Chaat
- Fries & fast food
- Fresh juices
(Modern area with office workers)`;
    }

    // Default fallback - mix of popular items
    return `Popular Bangalore Street Foods:
- Masala Dosa
- Pani Puri / Chaat
- Momos
- Shawarma
- Idli, Vada
- Pav Bhaji
- Rolls & Wraps
- Filter Coffee
- Fresh juices
- Bajji & Bonda`;
  }

  /**
   * Parse LLM response into structured recommendations
   */
  private parseRecommendations(
    llmResponse: string,
    foodEntities: FoodEntity[],
    userLocation: Location,
    count: number
  ): Recommendation[] {
    const recommendations: Recommendation[] = [];
    
    // Parse numbered list from LLM response
    const lines = llmResponse.split('\n').filter(line => line.trim());
    
    for (const line of lines) {
      if (recommendations.length >= count) break;

      // Match pattern: "1. Food Name: Reasoning" or "Food Name: Reasoning"
      const match = line.match(/^\d*\.?\s*([^:]+):\s*(.+)$/);
      if (!match) continue;

      const foodName = match[1].trim();
      const reasoning = match[2].trim();

      // Skip if food name is too generic
      const genericTerms = ['restaurant', 'cuisine', 'food', 'fast food', 'indian', 'chinese', 'asian', 'continental', 'north indian', 'south indian', 'cafe', 'bakery'];
      if (genericTerms.some(term => foodName.toLowerCase() === term || foodName.toLowerCase().includes(term + ' cuisine'))) {
        console.log(`   ⚠️  Skipping generic term: ${foodName}`);
        continue;
      }

      // Find matching food entity (more flexible matching)
      const matchingEntity = foodEntities.find(e =>
        e.specialties.some(s =>
          s.toLowerCase().includes(foodName.toLowerCase()) ||
          foodName.toLowerCase().includes(s.toLowerCase())
        ) || e.name.toLowerCase().includes(foodName.toLowerCase())
      );

      // If no exact match, use the first entity with similar cuisine
      const fallbackEntity = matchingEntity || foodEntities[recommendations.length % foodEntities.length];

      if (fallbackEntity) {
        // Create food item
        const foodItem: FoodItem = {
          name: foodName,
          description: reasoning.substring(0, 100),
          characteristics: {
            weight: 'moderate',
            pace: 'quick',
            temperature: 'hot',
            social: 'social',
          },
          culturalNotes: reasoning,
        };

        // Create location suggestions
        const locations = this.createLocationSuggestions(
          fallbackEntity,
          foodEntities,
          userLocation
        );

        recommendations.push({
          foodItem,
          reasoning,
          locations,
          confidence: 0.85,
        });
      }
    }

    // If parsing failed or not enough recommendations, use fallback
    if (recommendations.length < Math.min(5, count)) {
      return this.fallbackRecommendations(
        foodEntities,
        userLocation,
        count,
        llmResponse
      );
    }

    return recommendations;
  }

  /**
   * Create location suggestions for a food item (multiple restaurants)
   */
  private createLocationSuggestions(
    primaryEntity: FoodEntity,
    allEntities: FoodEntity[],
    userLocation: Location
  ): Array<{
    placeName: string;
    location: Location;
    distance: number;
    relevanceReason: string;
    googleMapsUrl?: string;
  }> {
    const suggestions = [];
    const MAX_DISTANCE_KM = 3; // Only show places within 3km

    // Add primary entity if within range
    const primaryDistance = primaryEntity.metadata.distance || 0;
    if (primaryDistance <= MAX_DISTANCE_KM * 1000) {
      suggestions.push({
        placeName: primaryEntity.name,
        location: primaryEntity.location,
        distance: primaryDistance,
        relevanceReason: `${primaryEntity.signals.join(', ')}. Specializes in ${primaryEntity.specialties.join(', ')}.`,
        googleMapsUrl: this.generateGoogleMapsUrl(
          primaryEntity.location.latitude,
          primaryEntity.location.longitude,
          primaryEntity.name
        ),
      });
    }

    // Add 3-5 more similar places within range (increased from 1-2)
    const similarEntities = allEntities
      .filter(e => e.name !== primaryEntity.name)
      .filter(e => {
        const distance = e.metadata.distance || 0;
        return distance <= MAX_DISTANCE_KM * 1000; // Within 3km
      })
      .filter(e =>
        e.specialties.some(s =>
          primaryEntity.specialties.some(ps =>
            s.toLowerCase().includes(ps.toLowerCase()) ||
            ps.toLowerCase().includes(s.toLowerCase())
          )
        )
      )
      .sort((a, b) => (a.metadata.distance || 0) - (b.metadata.distance || 0)) // Sort by distance
      .slice(0, 5); // Increased from 2 to 5

    for (const entity of similarEntities) {
      suggestions.push({
        placeName: entity.name,
        location: entity.location,
        distance: entity.metadata.distance || 0,
        relevanceReason: `${entity.signals.join(', ')}. Known for ${entity.specialties.join(', ')}.`,
        googleMapsUrl: this.generateGoogleMapsUrl(
          entity.location.latitude,
          entity.location.longitude,
          entity.name
        ),
      });
    }

    // If no nearby suggestions, add a generic note
    if (suggestions.length === 0) {
      suggestions.push({
        placeName: 'Nearby area',
        location: userLocation,
        distance: 0,
        relevanceReason: `Available in your neighborhood. Look for local street food vendors.`,
      });
    }

    return suggestions;
  }

  /**
   * Generate Google Maps URL
   */
  private generateGoogleMapsUrl(lat: number, lng: number, name: string): string {
    const encodedName = encodeURIComponent(name);
    return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}&query_place_id=${encodedName}`;
  }

  /**
   * Fallback recommendations if LLM parsing fails
   */
  private fallbackRecommendations(
    foodEntities: FoodEntity[],
    userLocation: Location,
    count: number,
    llmReasoning: string
  ): Recommendation[] {
    const recommendations: Recommendation[] = [];
    const usedFoods = new Set<string>();

    for (const entity of foodEntities) {
      if (recommendations.length >= count) break;

      for (const specialty of entity.specialties) {
        if (usedFoods.has(specialty)) continue;
        if (recommendations.length >= count) break;

        usedFoods.add(specialty);

        const foodItem: FoodItem = {
          name: specialty,
          description: `Popular ${entity.type} option`,
          characteristics: {
            weight: 'moderate',
            pace: 'quick',
            temperature: 'hot',
            social: 'social',
          },
          culturalNotes: `Popular ${entity.type} option`,
        };

        const locations = this.createLocationSuggestions(
          entity,
          foodEntities,
          userLocation
        );

        // Extract relevant reasoning from LLM response
        const reasoning = this.extractReasoningForFood(specialty, llmReasoning) ||
          `${specialty} is a great choice based on current context and local availability.`;

        recommendations.push({
          foodItem,
          reasoning,
          locations,
          confidence: 0.75,
        });
      }
    }

    return recommendations;
  }

  /**
   * Extract reasoning for specific food from LLM response
   */
  private extractReasoningForFood(foodName: string, llmResponse: string): string | null {
    const lines = llmResponse.split('\n');
    for (const line of lines) {
      if (line.toLowerCase().includes(foodName.toLowerCase())) {
        const match = line.match(/:\s*(.+)$/);
        if (match) return match[1].trim();
      }
    }
    return null;
  }
}
