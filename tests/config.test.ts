import { describe, it, expect } from 'vitest';
import { mergeConfig } from '../src/config.js';
import type { SignaleConfig } from '../src/types.js';

describe('config', () => {
  describe('mergeConfig', () => {
    const base: SignaleConfig = {
      displayBadge: true,
      displayTimestamp: false,
      displayLabel: true,
      displayScope: true,
    };

    it('merges display options from file config', () => {
      const result = mergeConfig(base, { displayBadge: false });
      expect(result.displayBadge).toBe(false);
      expect(result.displayLabel).toBe(true);
    });

    it('merges uppercaseLabel', () => {
      const result = mergeConfig(base, { uppercaseLabel: true });
      expect(result.uppercaseLabel).toBe(true);
    });

    it('preserves base values not in file config', () => {
      const result = mergeConfig(base, {});
      expect(result.displayBadge).toBe(true);
      expect(result.displayScope).toBe(true);
    });

    it('ignores non-display fields from file config', () => {
      const result = mergeConfig(base, { secrets: [123] } as Record<string, unknown> & { secrets: number[] });
      expect(result).not.toHaveProperty('secrets');
    });
  });
});
