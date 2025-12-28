import { describe, test, expect } from 'vitest';
import { TemporalContextProvider } from '../../src/temporal-context-provider';

describe('TemporalContextProvider', () => {
  const provider = new TemporalContextProvider();

  describe('boundary cases', () => {
    test('midnight (00:00) is categorized as night', () => {
      const date = new Date();
      date.setHours(0, 0, 0, 0);
      expect(provider.getTimeOfDay(date)).toBe('night');
    });

    test('just before midnight (23:59) is categorized as night', () => {
      const date = new Date();
      date.setHours(23, 59, 59, 999);
      expect(provider.getTimeOfDay(date)).toBe('night');
    });

    test('5:00 AM is categorized as morning', () => {
      const date = new Date();
      date.setHours(5, 0, 0, 0);
      expect(provider.getTimeOfDay(date)).toBe('morning');
    });

    test('4:59 AM is categorized as night', () => {
      const date = new Date();
      date.setHours(4, 59, 59, 999);
      expect(provider.getTimeOfDay(date)).toBe('night');
    });

    test('11:00 AM is categorized as afternoon', () => {
      const date = new Date();
      date.setHours(11, 0, 0, 0);
      expect(provider.getTimeOfDay(date)).toBe('afternoon');
    });

    test('10:59 AM is categorized as morning', () => {
      const date = new Date();
      date.setHours(10, 59, 59, 999);
      expect(provider.getTimeOfDay(date)).toBe('morning');
    });

    test('4:00 PM (16:00) is categorized as evening', () => {
      const date = new Date();
      date.setHours(16, 0, 0, 0);
      expect(provider.getTimeOfDay(date)).toBe('evening');
    });

    test('3:59 PM (15:59) is categorized as afternoon', () => {
      const date = new Date();
      date.setHours(15, 59, 59, 999);
      expect(provider.getTimeOfDay(date)).toBe('afternoon');
    });

    test('8:00 PM (20:00) is categorized as night', () => {
      const date = new Date();
      date.setHours(20, 0, 0, 0);
      expect(provider.getTimeOfDay(date)).toBe('night');
    });

    test('7:59 PM (19:59) is categorized as evening', () => {
      const date = new Date();
      date.setHours(19, 59, 59, 999);
      expect(provider.getTimeOfDay(date)).toBe('evening');
    });
  });

  describe('typical times', () => {
    test('7:00 AM is morning', () => {
      const date = new Date();
      date.setHours(7, 0, 0, 0);
      expect(provider.getTimeOfDay(date)).toBe('morning');
    });

    test('1:00 PM (13:00) is afternoon', () => {
      const date = new Date();
      date.setHours(13, 0, 0, 0);
      expect(provider.getTimeOfDay(date)).toBe('afternoon');
    });

    test('6:00 PM (18:00) is evening', () => {
      const date = new Date();
      date.setHours(18, 0, 0, 0);
      expect(provider.getTimeOfDay(date)).toBe('evening');
    });

    test('10:00 PM (22:00) is night', () => {
      const date = new Date();
      date.setHours(22, 0, 0, 0);
      expect(provider.getTimeOfDay(date)).toBe('night');
    });
  });

  test('getCurrentContext returns current time', () => {
    const before = new Date();
    const context = provider.getCurrentContext();
    const after = new Date();

    expect(context.currentTime.getTime()).toBeGreaterThanOrEqual(before.getTime());
    expect(context.currentTime.getTime()).toBeLessThanOrEqual(after.getTime());
  });
});
