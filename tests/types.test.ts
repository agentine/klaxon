import { describe, it, expect } from 'vitest';
import { LOG_LEVELS } from '../src/types.js';

describe('types', () => {
  describe('LOG_LEVELS', () => {
    it('has all 5 levels', () => {
      expect(Object.keys(LOG_LEVELS)).toHaveLength(5);
    });

    it('debug is lowest', () => {
      expect(LOG_LEVELS.debug).toBe(0);
    });

    it('error is highest', () => {
      expect(LOG_LEVELS.error).toBe(4);
    });

    it('levels are ordered', () => {
      expect(LOG_LEVELS.debug).toBeLessThan(LOG_LEVELS.info);
      expect(LOG_LEVELS.info).toBeLessThan(LOG_LEVELS.timer);
      expect(LOG_LEVELS.timer).toBeLessThan(LOG_LEVELS.warn);
      expect(LOG_LEVELS.warn).toBeLessThan(LOG_LEVELS.error);
    });
  });
});
