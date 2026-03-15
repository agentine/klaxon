import { describe, it, expect, afterEach } from 'vitest';
import {
  setColorsEnabled,
  colorsEnabled,
  red,
  green,
  bold,
  underline,
  applyColor,
  grey,
  yellow,
  blue,
  magenta,
  cyan,
} from '../src/colors.js';

describe('colors', () => {
  afterEach(() => {
    // Reset to disabled for other tests
    setColorsEnabled(false);
  });

  describe('colorsEnabled / setColorsEnabled', () => {
    it('can enable colors', () => {
      setColorsEnabled(true);
      expect(colorsEnabled()).toBe(true);
    });

    it('can disable colors', () => {
      setColorsEnabled(false);
      expect(colorsEnabled()).toBe(false);
    });
  });

  describe('color functions with colors disabled', () => {
    it('returns plain text when disabled', () => {
      setColorsEnabled(false);
      expect(red('hello')).toBe('hello');
      expect(green('hello')).toBe('hello');
      expect(bold('hello')).toBe('hello');
    });
  });

  describe('color functions with colors enabled', () => {
    it('wraps text with ANSI codes when enabled', () => {
      setColorsEnabled(true);
      const result = red('hello');
      expect(result).toContain('\x1b[');
      expect(result).toContain('hello');
      expect(result).not.toBe('hello');
    });

    it('bold adds ANSI codes', () => {
      setColorsEnabled(true);
      expect(bold('x')).toContain('\x1b[1m');
    });

    it('underline adds ANSI codes', () => {
      setColorsEnabled(true);
      expect(underline('x')).toContain('\x1b[4m');
    });

    it('each color produces different output', () => {
      setColorsEnabled(true);
      const colors = [red, green, yellow, blue, magenta, cyan, grey];
      const results = colors.map(c => c('x'));
      const unique = new Set(results);
      expect(unique.size).toBe(colors.length);
    });
  });

  describe('applyColor', () => {
    it('applies named color', () => {
      setColorsEnabled(true);
      const result = applyColor('red', 'test');
      expect(result).toContain('\x1b[');
    });

    it('returns plain text for unknown color', () => {
      setColorsEnabled(true);
      expect(applyColor('nonexistent', 'test')).toBe('test');
    });

    it('returns plain text when colors disabled', () => {
      setColorsEnabled(false);
      expect(applyColor('red', 'test')).toBe('test');
    });
  });
});
