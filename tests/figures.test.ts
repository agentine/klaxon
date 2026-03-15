import { describe, it, expect } from 'vitest';
import { figures } from '../src/figures.js';

describe('figures', () => {
  it('exports a figures object', () => {
    expect(figures).toBeDefined();
    expect(typeof figures).toBe('object');
  });

  it('has tick symbol', () => {
    expect(figures.tick).toBeDefined();
    expect(typeof figures.tick).toBe('string');
    expect(figures.tick.length).toBeGreaterThan(0);
  });

  it('has cross symbol', () => {
    expect(figures.cross).toBeDefined();
  });

  it('has star symbol', () => {
    expect(figures.star).toBeDefined();
  });

  it('has info symbol', () => {
    expect(figures.info).toBeDefined();
  });

  it('has warning symbol', () => {
    expect(figures.warning).toBeDefined();
  });

  it('has all expected symbols', () => {
    const expected = [
      'tick', 'cross', 'star', 'square', 'squareSmall', 'circle',
      'circleFilled', 'bullet', 'ellipsis', 'pointer', 'info',
      'warning', 'heart', 'arrowRight', 'arrowLeft', 'arrowUp',
      'arrowDown', 'radioOn', 'radioOff', 'play', 'pause',
    ];
    for (const name of expected) {
      expect((figures as unknown as Record<string, string>)[name]).toBeDefined();
    }
  });

  it('unicode symbols on non-windows', () => {
    // On macOS/Linux, should be unicode
    if (process.platform !== 'win32') {
      expect(figures.tick).toBe('✔');
      expect(figures.cross).toBe('✖');
    }
  });
});
