import { describe, it, expect, beforeEach } from 'vitest';
import { Writable } from 'node:stream';
import { Signale } from '../src/logger.js';
import { setColorsEnabled } from '../src/colors.js';

// Disable colors for predictable test output
setColorsEnabled(false);

/** Capture stream output into a string array. */
function captureStream(): { stream: Writable; lines: string[] } {
  const lines: string[] = [];
  const stream = new Writable({
    write(chunk, _encoding, callback) {
      lines.push(chunk.toString());
      callback();
    },
  });
  return { stream, lines };
}

describe('Signale', () => {
  let out: ReturnType<typeof captureStream>;
  let logger: Signale;

  beforeEach(() => {
    out = captureStream();
    logger = new Signale({ stream: out.stream });
  });

  describe('constructor', () => {
    it('creates an instance with default options', () => {
      const s = new Signale({ stream: out.stream });
      expect(s).toBeInstanceOf(Signale);
    });

    it('accepts no arguments', () => {
      const s = new Signale();
      expect(s).toBeInstanceOf(Signale);
    });

    it('accepts disabled option', () => {
      const s = new Signale({ stream: out.stream, disabled: true });
      expect(s.isEnabled()).toBe(false);
    });
  });

  describe('19 built-in log methods', () => {
    const methods = [
      'error', 'fatal', 'flair', 'warn', 'success', 'info', 'note',
      'debug', 'pending', 'watch', 'complete', 'start', 'pause',
      'star', 'log', 'awaiting', 'fire', 'like', 'remind',
    ];

    for (const method of methods) {
      it(`has ${method}() method`, () => {
        expect(typeof (logger as unknown as Record<string, unknown>)[method]).toBe('function');
      });
    }

    it('all 19 methods exist', () => {
      expect(methods.length).toBe(19);
    });
  });

  describe('basic logging', () => {
    it('writes to the configured stream', () => {
      logger.success('hello world');
      expect(out.lines.length).toBe(1);
      expect(out.lines[0]).toContain('hello world');
    });

    it('includes label in output', () => {
      logger.success('test');
      expect(out.lines[0]).toContain('success');
    });

    it('includes badge in output', () => {
      logger.success('test');
      expect(out.lines[0]).toContain('✔');
    });

    it('handles multiple arguments', () => {
      logger.info('hello', 'world');
      expect(out.lines[0]).toContain('hello');
      expect(out.lines[0]).toContain('world');
    });

    it('handles Error objects', () => {
      const err = new Error('boom');
      logger.error(err);
      expect(out.lines[0]).toContain('boom');
    });

    it('handles numeric arguments', () => {
      logger.info(42);
      expect(out.lines[0]).toContain('42');
    });

    it('log type has no badge or label', () => {
      logger.log('plain message');
      expect(out.lines[0]).toContain('plain message');
    });
  });

  describe('log levels', () => {
    it('filters messages below configured level', () => {
      const s = new Signale({ stream: out.stream, logLevel: 'warn' });
      s.info('should not appear');
      expect(out.lines.length).toBe(0);
    });

    it('allows messages at configured level', () => {
      const s = new Signale({ stream: out.stream, logLevel: 'warn' });
      s.warn('should appear');
      expect(out.lines.length).toBe(1);
    });

    it('allows messages above configured level', () => {
      const s = new Signale({ stream: out.stream, logLevel: 'warn' });
      s.error('should appear');
      expect(out.lines.length).toBe(1);
    });

    it('debug level shows all messages', () => {
      const s = new Signale({ stream: out.stream, logLevel: 'debug' });
      s.debug('debug msg');
      s.info('info msg');
      s.warn('warn msg');
      s.error('error msg');
      expect(out.lines.length).toBe(4);
    });

    it('error level shows only errors', () => {
      const s = new Signale({ stream: out.stream, logLevel: 'error' });
      s.debug('debug msg');
      s.info('info msg');
      s.warn('warn msg');
      s.error('error msg');
      s.fatal('fatal msg');
      expect(out.lines.length).toBe(2);
    });
  });

  describe('disable / enable', () => {
    it('suppresses output when disabled', () => {
      logger.disable();
      logger.info('suppressed');
      expect(out.lines.length).toBe(0);
    });

    it('resumes output when re-enabled', () => {
      logger.disable();
      logger.info('suppressed');
      logger.enable();
      logger.info('visible');
      expect(out.lines.length).toBe(1);
      expect(out.lines[0]).toContain('visible');
    });

    it('isEnabled reflects state', () => {
      expect(logger.isEnabled()).toBe(true);
      logger.disable();
      expect(logger.isEnabled()).toBe(false);
      logger.enable();
      expect(logger.isEnabled()).toBe(true);
    });

    it('can be constructed disabled', () => {
      const s = new Signale({ stream: out.stream, disabled: true });
      s.info('nope');
      expect(out.lines.length).toBe(0);
    });
  });

  describe('config', () => {
    it('can disable badge display', () => {
      logger.config({ displayBadge: false });
      logger.success('test');
      expect(out.lines[0]).not.toContain('✔');
    });

    it('can disable label display', () => {
      logger.config({ displayLabel: false });
      logger.success('test');
      expect(out.lines[0]).not.toContain('success');
    });

    it('can enable uppercase labels', () => {
      logger.config({ uppercaseLabel: true });
      logger.success('test');
      expect(out.lines[0]).toContain('SUCCESS');
    });

    it('can enable timestamp display', () => {
      logger.config({ displayTimestamp: true });
      logger.info('test');
      // Should have some time-like content
      expect(out.lines[0].length).toBeGreaterThan(10);
    });

    it('returns this for chaining', () => {
      const result = logger.config({ displayBadge: false });
      expect(result).toBe(logger);
    });

    it('can be set via constructor', () => {
      const s = new Signale({
        stream: out.stream,
        config: { displayBadge: false, displayLabel: false },
      });
      s.success('test');
      expect(out.lines[0]).not.toContain('✔');
      expect(out.lines[0]).not.toContain('success');
    });
  });

  describe('secrets', () => {
    it('filters secrets from output', () => {
      const s = new Signale({
        stream: out.stream,
        secrets: ['my-api-key'],
      });
      s.info('key is my-api-key');
      expect(out.lines[0]).not.toContain('my-api-key');
      expect(out.lines[0]).toContain('[secure]');
    });

    it('filters numeric secrets', () => {
      const s = new Signale({
        stream: out.stream,
        secrets: [12345],
      });
      s.info('code is 12345');
      expect(out.lines[0]).not.toContain('12345');
    });

    it('addSecrets adds new secrets', () => {
      logger.addSecrets(['secret1']);
      logger.info('secret1 revealed');
      expect(out.lines[0]).not.toContain('secret1');
      expect(out.lines[0]).toContain('[secure]');
    });

    it('clearSecrets removes all secrets', () => {
      const s = new Signale({
        stream: out.stream,
        secrets: ['hidden'],
      });
      s.clearSecrets();
      s.info('hidden text');
      expect(out.lines[0]).toContain('hidden');
    });

    it('filters multiple secrets', () => {
      const s = new Signale({
        stream: out.stream,
        secrets: ['key1', 'key2'],
      });
      s.info('key1 and key2');
      expect(out.lines[0]).not.toContain('key1');
      expect(out.lines[0]).not.toContain('key2');
    });
  });

  describe('custom types', () => {
    it('supports custom log types', () => {
      const s = new Signale({
        stream: out.stream,
        types: {
          deploy: {
            badge: '🚀',
            color: 'magenta',
            label: 'deploy',
            logLevel: 'info',
          },
        } as Record<string, { badge: string; color: string; label: string; logLevel: 'info' }>,
      });
      (s as unknown as Record<string, (...args: unknown[]) => void>)['deploy']('started');
      expect(out.lines[0]).toContain('deploy');
      expect(out.lines[0]).toContain('started');
    });

    it('overrides built-in types', () => {
      const s = new Signale({
        stream: out.stream,
        types: {
          success: { badge: '👍', label: 'ok' },
        },
      });
      s.success('done');
      expect(out.lines[0]).toContain('👍');
      expect(out.lines[0]).toContain('ok');
    });
  });

  describe('multiple streams', () => {
    it('writes to multiple streams', () => {
      const out2 = captureStream();
      const s = new Signale({ stream: [out.stream, out2.stream] });
      s.info('multi');
      expect(out.lines.length).toBe(1);
      expect(out2.lines.length).toBe(1);
    });
  });
});
