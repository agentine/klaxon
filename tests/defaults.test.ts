import { describe, it, expect } from 'vitest';
import { defaultTypes } from '../src/defaults.js';

describe('defaultTypes', () => {
  const allTypes = [
    'error', 'fatal', 'flair', 'warn', 'success', 'info', 'note',
    'debug', 'pending', 'watch', 'complete', 'start', 'pause',
    'star', 'log', 'awaiting', 'fire', 'like', 'remind',
  ];

  it('has all 19 types', () => {
    expect(Object.keys(defaultTypes)).toHaveLength(19);
  });

  for (const name of allTypes) {
    it(`defines ${name} type`, () => {
      const type = defaultTypes[name as keyof typeof defaultTypes];
      expect(type).toBeDefined();
      expect(type).toHaveProperty('badge');
      expect(type).toHaveProperty('color');
      expect(type).toHaveProperty('label');
      expect(type).toHaveProperty('logLevel');
    });
  }

  it('error types have error logLevel', () => {
    expect(defaultTypes.error.logLevel).toBe('error');
    expect(defaultTypes.fatal.logLevel).toBe('error');
  });

  it('warn type has warn logLevel', () => {
    expect(defaultTypes.warn.logLevel).toBe('warn');
  });

  it('debug type has debug logLevel', () => {
    expect(defaultTypes.debug.logLevel).toBe('debug');
  });

  it('info types have info logLevel', () => {
    expect(defaultTypes.success.logLevel).toBe('info');
    expect(defaultTypes.info.logLevel).toBe('info');
    expect(defaultTypes.note.logLevel).toBe('info');
    expect(defaultTypes.pending.logLevel).toBe('info');
    expect(defaultTypes.star.logLevel).toBe('info');
  });

  it('log type has empty badge and label', () => {
    expect(defaultTypes.log.badge).toBe('');
    expect(defaultTypes.log.label).toBe('');
  });
});
