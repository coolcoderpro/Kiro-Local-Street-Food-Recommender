// Core location and place types
export interface Location {
  latitude: number;
  longitude: number;
  address?: string;
}

export interface PlaceInfo {
  id: string;
  name: string;
  location: Location;
  types: string[];
  rating?: number;
  userRatingsTotal?: number;
}

export interface PlaceDetails extends PlaceInfo {
  openingHours?: string[];
  phoneNumber?: string;
  website?: string;
}

// Food item types
export interface FoodCharacteristics {
  weight: 'light' | 'moderate' | 'heavy';
  pace: 'quick' | 'moderate' | 'slow';
  social: 'individual' | 'shareable' | 'social';
  temperature: 'hot' | 'warm' | 'cold';
}

export interface FoodItem {
  name: string;
  description: string;
  characteristics: FoodCharacteristics;
  typicalTimings?: string[];
  culturalNotes?: string;
}

// Context types
export interface TemporalContext {
  currentTime: Date;
  timeOfDay: 'morning' | 'afternoon' | 'evening' | 'night';
}

export interface SpatialContext {
  userLocation: Location;
  neighborhood?: string;
  nearbyPlaces: PlaceInfo[];
}

export interface NeighborhoodPattern {
  name: string;
  characteristics: string[];
  peakTimes: TimeRange[];
  foodCulture: string;
}

export interface FoodZone {
  name: string;
  location: Location;
  activeHours: TimeRange[];
  density: 'high' | 'medium' | 'low';
  specialties: string[];
}

export interface FoodAnchor {
  name: string;
  location: Location;
  specialties: string[];
  culturalSignificance: string;
}

export interface TemporalPattern {
  timeOfDay: string;
  energyLevel: string;
  typicalBehavior: string;
  foodPreferences: string[];
}

export interface CulturalContext {
  knownFoodZones: FoodZone[];
  neighborhoodPatterns: NeighborhoodPattern[];
  foodItems: FoodItem[];
  foodAnchors: FoodAnchor[];
  temporalPatterns: TemporalPattern[];
}

export interface RecommendationContext {
  temporal: TemporalContext;
  spatial: SpatialContext;
  cultural: CulturalContext;
}

// Recommendation types
export interface LocationSuggestion {
  placeName: string;
  location: Location;
  distance: number;
  relevanceReason: string;
  googleMapsUrl?: string; // NEW: Google Maps link
}

export interface Recommendation {
  foodItem: FoodItem;
  reasoning: string;
  locations: LocationSuggestion[];
  confidence: number;
}

export interface UserInput {
  location?: Location;
  useSystemLocation?: boolean;
  preferences?: UserPreferences;
}

export interface UserPreferences {
  dietaryRestrictions?: string[];
  spiceLevel?: 'mild' | 'medium' | 'spicy';
}

export interface RecommendationResult {
  recommendations: Recommendation[];
  context: RecommendationContext;
  timestamp: Date;
  errors?: string[];
}

// Utility types
export interface TimeRange {
  start: string; // HH:MM format
  end: string;
}

// Error types
export interface ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    userMessage: string;
    recoverable: boolean;
  };
}
