import { readFileSync } from 'fs';
import { join } from 'path';
import type {
  CulturalContext,
  NeighborhoodPattern,
  FoodItem,
  FoodZone,
  FoodAnchor,
  TemporalPattern,
  Location,
  TimeRange,
  FoodCharacteristics,
} from './types';
import { BANGALORE_STREET_FOODS } from './expanded-food-items.js';

export class CulturalContextProvider {
  private culturalKnowledge: CulturalContext | null = null;

  constructor(private productMdPath: string = 'product.md.txt') {}

  /**
   * Load and parse cultural knowledge from product.md
   */
  loadCulturalKnowledge(): CulturalContext {
    if (this.culturalKnowledge) {
      return this.culturalKnowledge;
    }

    try {
      const content = readFileSync(this.productMdPath, 'utf-8');
      const parsedContext = this.parseCulturalKnowledge(content);
      
      // Merge with expanded food items
      this.culturalKnowledge = {
        ...parsedContext,
        foodItems: BANGALORE_STREET_FOODS, // Use comprehensive food list
      };
      
      return this.culturalKnowledge;
    } catch (error) {
      console.error('Error loading cultural knowledge:', error);
      // Return context with expanded food items
      return {
        ...this.getEmptyCulturalContext(),
        foodItems: BANGALORE_STREET_FOODS,
      };
    }
  }

  private parseCulturalKnowledge(content: string): CulturalContext {
    return {
      neighborhoodPatterns: this.parseNeighborhoods(content),
      foodItems: this.parseFoodItems(content),
      knownFoodZones: this.parseFoodZones(content),
      foodAnchors: this.parseFoodAnchors(content),
      temporalPatterns: this.parseTemporalPatterns(content),
    };
  }

  private parseNeighborhoods(content: string): NeighborhoodPattern[] {
    const neighborhoods: NeighborhoodPattern[] = [];
    
    // Find all ### headers after the Key Neighborhoods section
    const lines = content.split('\n');
    let inSection = false;
    let currentNeighborhood: Partial<NeighborhoodPattern> | null = null;
    
    for (const line of lines) {
      const trimmed = line.trim();
      
      // Check for neighborhood header (###) - must check before ## to avoid false matches
      if (trimmed.startsWith('###')) {
        if (inSection) {
          // Save previous neighborhood if exists
          if (currentNeighborhood && currentNeighborhood.name) {
            neighborhoods.push({
              name: currentNeighborhood.name,
              characteristics: currentNeighborhood.characteristics || [],
              peakTimes: [],
              foodCulture: currentNeighborhood.foodCulture || (currentNeighborhood.characteristics || []).join(', '),
            });
          }
          
          // Start new neighborhood
          currentNeighborhood = {
            name: trimmed.substring(3).trim(),
            characteristics: [],
            foodCulture: '',
          };
        }
        continue;
      }
      
      // Check if we're entering the neighborhoods section - match "Key Neighborhoods & Food Context"
      if (trimmed.startsWith('##') && !trimmed.startsWith('###') && trimmed.toLowerCase().includes('key neighborhood')) {
        inSection = true;
        continue;
      }
      
      // Check if we're leaving the section (next ## header, but not ###)
      if (inSection && trimmed.startsWith('##') && !trimmed.startsWith('###') && !trimmed.toLowerCase().includes('key neighborhood')) {
        break;
      }
      
      if (!inSection) continue;
      
      // Skip separator lines
      if (trimmed === '---' || trimmed === '') continue;
      
      // Add characteristics to current neighborhood
      if (currentNeighborhood && trimmed.startsWith('-')) {
        const characteristic = trimmed.substring(1).trim();
        currentNeighborhood.characteristics!.push(characteristic);
        
        // Extract food culture
        if (characteristic.toLowerCase().includes('food') || 
            characteristic.toLowerCase().includes('eating') ||
            characteristic.toLowerCase().includes('snack')) {
          currentNeighborhood.foodCulture = characteristic;
        }
      }
    }
    
    // Don't forget the last neighborhood
    if (currentNeighborhood && currentNeighborhood.name) {
      neighborhoods.push({
        name: currentNeighborhood.name,
        characteristics: currentNeighborhood.characteristics || [],
        peakTimes: [],
        foodCulture: currentNeighborhood.foodCulture || (currentNeighborhood.characteristics || []).join(', '),
      });
    }
    
    return neighborhoods;
  }

  private parseFoodItems(content: string): FoodItem[] {
    const foodItems: FoodItem[] = [];
    
    // Find all ### headers after the Core Street Foods section
    const lines = content.split('\n');
    let inSection = false;
    let currentFood: { name: string; notes: string[] } | null = null;
    
    for (const line of lines) {
      const trimmed = line.trim();
      
      // Check for food item header (###) - must check before ## to avoid false matches
      if (trimmed.startsWith('###')) {
        if (inSection) {
          // Save previous food item if exists
          if (currentFood && currentFood.name) {
            const characteristics = this.inferFoodCharacteristics(currentFood.name, currentFood.notes);
            const description = currentFood.notes.join('. ');
            
            foodItems.push({
              name: currentFood.name,
              description,
              characteristics,
              culturalNotes: description,
            });
          }
          
          // Start new food item
          currentFood = {
            name: trimmed.substring(3).trim(),
            notes: [],
          };
        }
        continue;
      }
      
      // Check if we're entering the food items section - match "Core Street Foods (Semantic Knowledge)"
      if (trimmed.startsWith('##') && !trimmed.startsWith('###') && trimmed.toLowerCase().includes('core street food')) {
        inSection = true;
        continue;
      }
      
      // Check if we're leaving the section (next ## header, but not ###)
      if (inSection && trimmed.startsWith('##') && !trimmed.startsWith('###') && !trimmed.toLowerCase().includes('core street food')) {
        break;
      }
      
      if (!inSection) continue;
      
      // Skip separator lines
      if (trimmed === '---' || trimmed === '') continue;
      
      // Add notes to current food
      if (currentFood && trimmed.startsWith('-')) {
        currentFood.notes.push(trimmed.substring(1).trim());
      }
    }
    
    // Don't forget the last food item
    if (currentFood && currentFood.name) {
      const characteristics = this.inferFoodCharacteristics(currentFood.name, currentFood.notes);
      const description = currentFood.notes.join('. ');
      
      foodItems.push({
        name: currentFood.name,
        description,
        characteristics,
        culturalNotes: description,
      });
    }
    
    return foodItems;
  }

  private inferFoodCharacteristics(name: string, notes: string[]): FoodCharacteristics {
    const notesText = notes.join(' ').toLowerCase();
    
    // Infer weight
    let weight: 'light' | 'moderate' | 'heavy' = 'moderate';
    if (notesText.includes('light') || notesText.includes('snack')) {
      weight = 'light';
    } else if (notesText.includes('heavy') || notesText.includes('filling')) {
      weight = 'heavy';
    }

    // Infer pace
    let pace: 'quick' | 'moderate' | 'slow' = 'moderate';
    if (notesText.includes('quick') || notesText.includes('snack')) {
      pace = 'quick';
    }

    // Infer social
    let social: 'individual' | 'shareable' | 'social' = 'individual';
    if (notesText.includes('social') || notesText.includes('shareable')) {
      social = 'social';
    }

    // Infer temperature
    let temperature: 'hot' | 'warm' | 'cold' = 'hot';
    if (notesText.includes('fresh and hot') || notesText.includes('hot')) {
      temperature = 'hot';
    } else if (notesText.includes('cold')) {
      temperature = 'cold';
    }

    return { weight, pace, social, temperature };
  }

  private parseFoodZones(content: string): FoodZone[] {
    const foodZones: FoodZone[] = [];
    
    // Find all ### headers after the Well-Known Food Zones section
    const lines = content.split('\n');
    let inSection = false;
    let currentZone: { name: string; specialties: string[]; density: 'high' | 'medium' | 'low' } | null = null;
    
    for (const line of lines) {
      const trimmed = line.trim();
      
      // Check for zone header (###) - must check before ## to avoid false matches
      if (trimmed.startsWith('###')) {
        if (inSection) {
          // Save previous zone if exists
          if (currentZone && currentZone.name) {
            foodZones.push({
              name: currentZone.name,
              location: { latitude: 0, longitude: 0 },
              activeHours: [],
              density: currentZone.density,
              specialties: currentZone.specialties,
            });
          }
          
          // Start new zone
          currentZone = {
            name: trimmed.substring(3).trim(),
            specialties: [],
            density: 'medium',
          };
        }
        continue;
      }
      
      // Check if we're entering the food zones section - match "Well-Known Food Zones & Anchors"
      if (trimmed.startsWith('##') && !trimmed.startsWith('###') && trimmed.toLowerCase().includes('well-known food zone')) {
        inSection = true;
        continue;
      }
      
      // Check if we're leaving the section (next ## header, but not ###)
      if (inSection && trimmed.startsWith('##') && !trimmed.startsWith('###') && !trimmed.toLowerCase().includes('well-known food zone')) {
        break;
      }
      
      if (!inSection) continue;
      
      // Skip separator lines
      if (trimmed === '---' || trimmed === '') continue;
      
      // Add specialties to current zone
      if (currentZone && trimmed.startsWith('-')) {
        const note = trimmed.substring(1).trim();
        currentZone.specialties.push(note);
        
        if (note.toLowerCase().includes('high density')) {
          currentZone.density = 'high';
        }
      }
    }
    
    // Don't forget the last zone
    if (currentZone && currentZone.name) {
      foodZones.push({
        name: currentZone.name,
        location: { latitude: 0, longitude: 0 },
        activeHours: [],
        density: currentZone.density,
        specialties: currentZone.specialties,
      });
    }
    
    return foodZones;
  }

  private parseFoodAnchors(content: string): FoodAnchor[] {
    const foodAnchors: FoodAnchor[] = [];
    
    // Extract food anchors section
    const anchorSection = this.extractSection(content, '## Iconic Food Anchors');
    if (!anchorSection) return foodAnchors;

    // Parse anchors (format: "- Name — Description")
    const lines = anchorSection.split('\n');
    
    for (const line of lines) {
      if (line.trim().startsWith('-')) {
        const content = line.substring(1).trim();
        const parts = content.split('—');
        
        if (parts.length >= 2) {
          const name = parts[0].trim();
          const description = parts.slice(1).join('—').trim();
          
          foodAnchors.push({
            name,
            location: { latitude: 0, longitude: 0 }, // Placeholder
            specialties: [description],
            culturalSignificance: description,
          });
        }
      }
    }

    return foodAnchors;
  }

  private parseTemporalPatterns(content: string): TemporalPattern[] {
    const patterns: TemporalPattern[] = [];
    
    // Extract temporal patterns section
    const temporalSection = this.extractSection(content, '## Temporal Food Behavior');
    if (!temporalSection) return patterns;

    // Parse general patterns
    const lines = temporalSection.split('\n');
    let currentPattern: Partial<TemporalPattern> | null = null;

    for (const line of lines) {
      const trimmed = line.trim();
      
      if (trimmed.startsWith('- Mornings')) {
        currentPattern = { timeOfDay: 'morning', foodPreferences: [] };
        const desc = trimmed.substring(trimmed.indexOf('→') + 1).trim();
        currentPattern.typicalBehavior = desc;
        patterns.push(currentPattern as TemporalPattern);
      } else if (trimmed.startsWith('- Afternoons')) {
        currentPattern = { timeOfDay: 'afternoon', foodPreferences: [] };
        const desc = trimmed.substring(trimmed.indexOf('→') + 1).trim();
        currentPattern.typicalBehavior = desc;
        patterns.push(currentPattern as TemporalPattern);
      } else if (trimmed.startsWith('- Evenings')) {
        currentPattern = { timeOfDay: 'evening', foodPreferences: [] };
        const desc = trimmed.substring(trimmed.indexOf('→') + 1).trim();
        currentPattern.typicalBehavior = desc;
        patterns.push(currentPattern as TemporalPattern);
      } else if (trimmed.startsWith('- Nights')) {
        currentPattern = { timeOfDay: 'night', foodPreferences: [] };
        const desc = trimmed.substring(trimmed.indexOf('→') + 1).trim();
        currentPattern.typicalBehavior = desc;
        patterns.push(currentPattern as TemporalPattern);
      }
    }

    return patterns;
  }

  private extractSection(content: string, sectionHeader: string): string | null {
    // Try to find the section header (with or without parenthetical)
    let startIndex = content.indexOf(sectionHeader);
    
    // If not found, try without the parenthetical part
    if (startIndex === -1 && sectionHeader.includes('(')) {
      const baseHeader = sectionHeader.substring(0, sectionHeader.indexOf('(')).trim();
      startIndex = content.indexOf(baseHeader);
    }
    
    if (startIndex === -1) return null;

    // Find the next ## header or end of file
    let endIndex = content.indexOf('\n##', startIndex + sectionHeader.length);
    if (endIndex === -1) {
      endIndex = content.length;
    }

    return content.substring(startIndex, endIndex);
  }

  private getEmptyCulturalContext(): CulturalContext {
    return {
      neighborhoodPatterns: [],
      foodItems: [],
      knownFoodZones: [],
      foodAnchors: [],
      temporalPatterns: [],
    };
  }

  getCulturalContext(): CulturalContext {
    return this.loadCulturalKnowledge();
  }
}
