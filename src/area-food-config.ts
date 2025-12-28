/**
 * Area-specific food configuration
 * This is the single source of truth for area-to-food mappings
 */

export interface AreaConfig {
  areas: string[];
  street_foods: string[];
  best_time: string[];
}

export interface AreaFoodMapping {
  [key: string]: AreaConfig;
}

/**
 * Hardcoded area-to-food mapping
 * This configuration determines which foods are shown for each area
 */
export const AREA_FOOD_CONFIG: AreaFoodMapping = {
  Central_Commercial: {
    areas: ['MG Road', 'Brigade Road', 'Church Street', 'Commercial Street', 'Cubbon Park'],
    street_foods: ['Pani Puri', 'Chaat', 'Pav Bhaji', 'Frankie Rolls', 'Momos', 'Burgers', 'Fresh Juices'],
    best_time: ['Evening', 'Night'],
  },
  Traditional_South_Bangalore: {
    areas: ['VV Puram', 'Basavanagudi', 'Jayanagar', 'Banashankari', 'JP Nagar', 'Chamarajpet'],
    street_foods: ['Masala Dosa', 'Idli', 'Vada', 'Bisi Bele Bath', 'Bajji', 'Bonda', 'Filter Coffee'],
    best_time: ['Morning', 'Evening'],
  },
  Residential_Student: {
    areas: ['BTM Layout', 'Koramangala', 'HSR Layout', 'Indiranagar'],
    street_foods: ['Momos', 'Shawarma', 'Rolls and Wraps', 'Maggi', 'Chaat', 'Cold Coffee'],
    best_time: ['Evening', 'Night'],
  },
  Old_Market_Heritage: {
    areas: ['Shivajinagar', 'Mosque Road', 'KR Market', 'Chickpet', 'Avenue Road'],
    street_foods: ['Chicken Kebabs', 'Mutton Kebabs', 'Sheekh Kebabs', 'Samosa', 'Cutlets', 'Tea'],
    best_time: ['Evening', 'Night'],
  },
  North_West_Bangalore: {
    areas: ['Malleshwaram', 'Rajajinagar', 'Yeshwanthpur', 'Vijayanagar', 'Mahalakshmi Layout'],
    street_foods: ['Chaat', 'Masala Puri', 'Dosa Varieties', 'South Indian Snacks', 'Sugarcane Juice'],
    best_time: ['Morning', 'Evening'],
  },
  IT_Tech_Corridor: {
    areas: ['Whitefield', 'Marathahalli', 'Bellandur', 'Hebbal', 'Electronic City'],
    street_foods: ['Food Truck Burgers', 'Momos', 'Wraps', 'Chaat', 'Fries', 'Fresh Juices'],
    best_time: ['Evening'],
  },
};

/**
 * Get area category for a given location name
 */
export function getAreaCategory(locationName: string): string | null {
  const normalizedLocation = locationName.trim();
  
  for (const [category, config] of Object.entries(AREA_FOOD_CONFIG)) {
    // Case-insensitive comparison
    if (config.areas.some(area => area.toLowerCase() === normalizedLocation.toLowerCase())) {
      return category;
    }
  }
  
  return null;
}

/**
 * Get street foods for a given location
 */
export function getStreetFoodsForLocation(locationName: string): string[] {
  const category = getAreaCategory(locationName);
  if (!category) {
    return [];
  }
  
  return AREA_FOOD_CONFIG[category].street_foods;
}

/**
 * Get best time for a given location
 */
export function getBestTimeForLocation(locationName: string): string[] {
  const category = getAreaCategory(locationName);
  if (!category) {
    return [];
  }
  
  return AREA_FOOD_CONFIG[category].best_time;
}

/**
 * Get all locations grouped by category
 */
export function getAllLocationsByCategory(): { [category: string]: string[] } {
  const result: { [category: string]: string[] } = {};
  
  for (const [category, config] of Object.entries(AREA_FOOD_CONFIG)) {
    result[category] = config.areas;
  }
  
  return result;
}

/**
 * Get friendly category name
 */
export function getFriendlyCategoryName(category: string): string {
  const nameMap: { [key: string]: string } = {
    Central_Commercial: 'Central / Commercial Areas',
    Traditional_South_Bangalore: 'Traditional South Bengaluru',
    Residential_Student: 'Residential + Student Areas',
    Old_Market_Heritage: 'Old Market / Heritage Areas',
    North_West_Bangalore: 'North & West Bengaluru',
    IT_Tech_Corridor: 'IT / Tech Corridor Areas',
  };
  
  return nameMap[category] || category;
}
