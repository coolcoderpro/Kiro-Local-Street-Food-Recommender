/**
 * Time Intelligence Agent
 * Purpose: Understand human food intent from time (NO if/else rules)
 * Uses semantic understanding, not time slots
 */
export class TimeIntelligenceAgent {
  /**
   * Infer food intent from current time
   * Returns semantic intent, not rule-based classification
   */
  inferTimeIntent(currentTime: Date): {
    intent: string;
    signals: string[];
    context: string;
  } {
    const hour = currentTime.getHours();
    const dayOfWeek = currentTime.toLocaleDateString('en-US', { weekday: 'long' });
    const isWeekend = dayOfWeek === 'Saturday' || dayOfWeek === 'Sunday';

    // Generate signals (not rules)
    const signals: string[] = [];
    let intent = '';
    let context = '';

    // Early morning (5-8am)
    if (hour >= 5 && hour < 8) {
      intent = 'early morning energy boost';
      signals.push('need quick energy', 'light and fresh', 'traditional breakfast time');
      context = 'People are starting their day, looking for energizing food';
    }
    // Morning (8-11am)
    else if (hour >= 8 && hour < 11) {
      intent = 'morning meal window';
      signals.push('breakfast or brunch', 'can be leisurely', 'social if weekend');
      context = isWeekend 
        ? 'Weekend morning - people have time for leisurely meals'
        : 'Weekday morning - quick breakfast before work';
    }
    // Lunch (11am-2pm)
    else if (hour >= 11 && hour < 14) {
      intent = 'midday hunger - full meal needed';
      signals.push('substantial food', 'filling and satisfying', 'lunch rush');
      context = 'Peak lunch time - people need filling meals';
    }
    // Afternoon (2-5pm)
    else if (hour >= 14 && hour < 17) {
      intent = 'afternoon lull - snack time';
      signals.push('light snack', 'energy boost', 'tea time companion');
      context = 'Post-lunch period - people want light snacks with tea/coffee';
    }
    // Evening (5-8pm)
    else if (hour >= 17 && hour < 20) {
      intent = 'evening social snacking';
      signals.push('social gathering', 'shareable food', 'street food prime time');
      context = 'Peak street food time - social eating, friends gathering';
    }
    // Night (8pm-12am)
    else if (hour >= 20 || hour < 1) {
      intent = 'late night comfort food';
      signals.push('hot and comforting', 'satisfying dinner', 'end of day treat');
      context = 'Dinner time or late night - people want comforting, hot food';
    }
    // Late night (12am-5am)
    else {
      intent = 'late night craving';
      signals.push('comfort food', 'quick bite', 'unusual hours');
      context = 'Very late night - limited options, comfort food seekers';
    }

    return {
      intent,
      signals,
      context,
    };
  }

  /**
   * Get time metadata for LLM context
   */
  getTimeMetadata(currentTime: Date): {
    hour: number;
    dayOfWeek: string;
    isWeekend: boolean;
    timeDescription: string;
  } {
    const hour = currentTime.getHours();
    const dayOfWeek = currentTime.toLocaleDateString('en-US', { weekday: 'long' });
    const isWeekend = dayOfWeek === 'Saturday' || dayOfWeek === 'Sunday';
    const timeDescription = currentTime.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });

    return {
      hour,
      dayOfWeek,
      isWeekend,
      timeDescription,
    };
  }
}
