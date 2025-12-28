import type { RecommendationContext, Recommendation, FoodItem, LocationSuggestion } from './types.js';
import { RestaurantDataService } from './restaurant-data-service.js';

export class ReasoningEngine {
  private restaurantService: RestaurantDataService;

  constructor() {
    this.restaurantService = new RestaurantDataService();
  }

  async generateRecommendations(
    context: RecommendationContext,
    count: number = 5  // Increased from 3 to 5
  ): Promise<Recommendation[]> {
    const recommendations: Recommendation[] = [];

    // Get restaurants near the user's location
    const nearbyRestaurants = this.restaurantService.getRestaurantsNearLocation(
      context.spatial.userLocation,
      5 // 5km radius
    );

    // Get suitable food items based on time of day
    const suitableFoods = this.selectSuitableFoods(context);

    // Match food items with nearby restaurants
    for (let i = 0; i < Math.min(count, suitableFoods.length); i++) {
      const foodItem = suitableFoods[i];
      const reasoning = this.generateReasoning(foodItem, context);
      const locations = this.generateLocationSuggestions(
        foodItem,
        context,
        nearbyRestaurants
      );

      recommendations.push({
        foodItem,
        reasoning,
        locations,
        confidence: 0.8,
      });
    }

    return recommendations;
  }

  private selectSuitableFoods(context: RecommendationContext): FoodItem[] {
    const { temporal, cultural, spatial } = context;
    const { timeOfDay } = temporal;

    // Get restaurants near the user
    const nearbyRestaurants = this.restaurantService.getRestaurantsNearLocation(
      spatial.userLocation,
      5
    );

    // Get available specialties from nearby restaurants
    const availableSpecialties = new Set<string>();
    nearbyRestaurants.forEach(r => {
      r.specialties.forEach(s => availableSpecialties.add(s.toLowerCase()));
    });

    // Score ALL foods, not just available ones, to ensure variety
    const scoredFoods = cultural.foodItems.map(food => {
      const { characteristics } = food;
      let score = 0;

      // Bonus for being available nearby
      const isAvailable = availableSpecialties.has(food.name.toLowerCase()) ||
        Array.from(availableSpecialties).some(s => 
          s.includes(food.name.toLowerCase()) || 
          food.name.toLowerCase().includes(s)
        );
      
      if (isAvailable) {
        score += 10; // Strong bonus for availability
      }

      // Score based on time of day
      switch (timeOfDay) {
        case 'morning':
          if (characteristics.weight === 'light') score += 5;
          if (characteristics.pace === 'quick') score += 3;
          if (characteristics.temperature === 'hot') score += 2;
          // Bonus for typical morning foods
          if (food.typicalTimings?.includes('morning')) score += 5;
          break;
        case 'afternoon':
          if (characteristics.weight === 'heavy') score += 5;
          if (characteristics.weight === 'moderate') score += 3;
          if (characteristics.weight === 'light') score += 1;
          if (food.typicalTimings?.includes('afternoon')) score += 5;
          break;
        case 'evening':
          if (characteristics.weight === 'light') score += 3;
          if (characteristics.social === 'social') score += 5;
          if (characteristics.pace === 'quick') score += 2;
          if (food.typicalTimings?.includes('evening')) score += 5;
          break;
        case 'night':
          if (characteristics.temperature === 'hot') score += 5;
          if (characteristics.weight === 'moderate' || characteristics.weight === 'heavy') score += 3;
          if (food.typicalTimings?.includes('night')) score += 5;
          break;
      }

      // Add randomness for variety (0-2 points)
      score += Math.random() * 2;

      return { food, score };
    });

    // Sort by score and return diverse selection
    scoredFoods.sort((a, b) => b.score - a.score);
    
    // Ensure variety by avoiding too many similar items
    const selectedFoods: FoodItem[] = [];
    const usedNames = new Set<string>();
    
    for (const { food } of scoredFoods) {
      // Skip if already selected
      if (usedNames.has(food.name)) continue;
      
      selectedFoods.push(food);
      usedNames.add(food.name);
      
      if (selectedFoods.length >= 10) break; // Get top 10 for selection
    }
    
    return selectedFoods;
  }

  private generateReasoning(foodItem: FoodItem, context: RecommendationContext): string {
    const { temporal, spatial } = context;
    const { timeOfDay } = temporal;

    let reasoning = `${foodItem.name} is a great choice for ${timeOfDay}. `;

    // Add time-based reasoning
    switch (timeOfDay) {
      case 'morning':
        reasoning += 'Mornings call for light, energizing food that gets you ready for the day. ';
        break;
      case 'afternoon':
        reasoning += 'Afternoons are perfect for a filling meal that sustains you through the rest of the day. ';
        break;
      case 'evening':
        reasoning += 'Evenings in this area attract people looking for quick, shareable snacks. ';
        break;
      case 'night':
        reasoning += 'Nights are ideal for hot, comforting food that satisfies after a long day. ';
        break;
    }

    // Add food characteristics
    reasoning += `This ${foodItem.characteristics.weight} dish is ${foodItem.characteristics.pace} to consume`;
    
    if (foodItem.characteristics.social === 'social') {
      reasoning += ' and perfect for sharing with friends';
    }

    reasoning += '. ';

    // Add cultural notes if available
    if (foodItem.culturalNotes) {
      reasoning += foodItem.culturalNotes;
    }

    // Add neighborhood context if available
    if (spatial.neighborhood) {
      reasoning += ` Popular in ${spatial.neighborhood}.`;
    }

    return reasoning;
  }

  private generateLocationSuggestions(
    foodItem: FoodItem,
    context: RecommendationContext,
    nearbyRestaurants: any[]
  ): LocationSuggestion[] {
    const { spatial } = context;
    const suggestions: LocationSuggestion[] = [];

    // Find restaurants that serve this food item
    const matchingRestaurants = nearbyRestaurants.filter(restaurant =>
      restaurant.specialties.some((specialty: string) =>
        foodItem.name.toLowerCase().includes(specialty.toLowerCase()) ||
        specialty.toLowerCase().includes(foodItem.name.toLowerCase())
      )
    );

    // Add matching restaurants
    for (const restaurant of matchingRestaurants.slice(0, 3)) {
      const distance = this.calculateDistance(
        spatial.userLocation,
        restaurant.location
      );

      suggestions.push({
        placeName: restaurant.name,
        location: restaurant.location,
        distance,
        relevanceReason: `Known for ${restaurant.specialties.join(', ')}. Rating: ${restaurant.rating || 'N/A'}/5`,
      });
    }

    // If no specific matches, add general nearby restaurants
    if (suggestions.length === 0) {
      for (const restaurant of nearbyRestaurants.slice(0, 2)) {
        const distance = this.calculateDistance(
          spatial.userLocation,
          restaurant.location
        );

        suggestions.push({
          placeName: restaurant.name,
          location: restaurant.location,
          distance,
          relevanceReason: `Nearby restaurant serving ${restaurant.cuisines.join(', ')}`,
        });
      }
    }

    // If still no suggestions, add generic location
    if (suggestions.length === 0) {
      suggestions.push({
        placeName: spatial.neighborhood || 'Local area',
        location: spatial.userLocation,
        distance: 0,
        relevanceReason: `Available in your area`,
      });
    }

    return suggestions;
  }

  private calculateDistance(loc1: { latitude: number; longitude: number }, loc2: { latitude: number; longitude: number }): number {
    // Haversine formula for distance calculation
    const R = 6371; // Earth's radius in km
    const dLat = this.toRad(loc2.latitude - loc1.latitude);
    const dLon = this.toRad(loc2.longitude - loc1.longitude);
    
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(loc1.latitude)) *
        Math.cos(this.toRad(loc2.latitude)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c * 1000; // Return distance in meters
  }

  private toRad(degrees: number): number {
    return degrees * (Math.PI / 180);
  }
}
